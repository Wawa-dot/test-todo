# AI 对话模块架构图

## 整体架构层次

```mermaid
graph TB
    subgraph View层
        AIView[AIView.vue<br/>主页面容器]
    end
    
    subgraph Component层
        MessageList[MessageList.vue<br/>虚拟列表]
        MessageItem[MessageItem.vue<br/>消息项]
        ChatInput[ChatInput.vue<br/>输入框]
        VoiceRecorder[VoiceRecorder.vue<br/>语音录制]
        StreamingIndicator[StreamingIndicator.vue<br/>流式指示器]
    end
    
    subgraph Composable层
        useChat[useChat<br/>消息管理]
        useStreamChat[useStreamChat<br/>流式对话]
        useVoiceRecorder[useVoiceRecorder<br/>语音录制]
        useAutoScroll[useAutoScroll<br/>自动滚动]
    end
    
    subgraph Utils层
        sseParser[sseParser<br/>SSE解析]
        debounce[debounce<br/>防抖节流]
        formatters[formatters<br/>格式化]
    end
    
    subgraph 外部依赖
        VirtualScroller[vue-virtual-scroller]
        RecordRTC[RecordRTC]
        MarkdownIt[markdown-it]
        Backend[后端 API]
    end
    
    AIView --> MessageList
    AIView --> ChatInput
    AIView --> VoiceRecorder
    AIView --> useChat
    AIView --> useStreamChat
    AIView --> useAutoScroll
    
    MessageList --> MessageItem
    MessageList --> StreamingIndicator
    MessageList --> VirtualScroller
    MessageList --> useAutoScroll
    
    MessageItem --> MarkdownIt
    
    ChatInput --> debounce
    
    VoiceRecorder --> useVoiceRecorder
    useVoiceRecorder --> RecordRTC
    
    useChat --> useStreamChat
    useStreamChat --> sseParser
    useStreamChat --> Backend
    
    sseParser --> formatters
```

## 数据流向图

```mermaid
graph LR
    subgraph 用户交互
        A[用户输入]
        B[点击发送]
        C[语音录制]
    end
    
    subgraph 状态管理
        D[messages数组]
        E[isGenerating状态]
        F[audioBlob]
    end
    
    subgraph 网络层
        G[SSE连接]
        H[流式数据]
    end
    
    subgraph UI渲染
        I[虚拟列表]
        J[消息项]
        K[自动滚动]
    end
    
    A --> B
    B --> D
    D --> G
    G --> H
    H --> D
    D --> I
    I --> J
    J --> K
    
    C --> F
    F --> D
    
    E -.控制.-> B
    E -.控制.-> G
```

## 组件通信关系

```mermaid
graph TD
    AIView[AIView.vue]
    
    AIView -->|props: messages| MessageList
    AIView -->|props: isGenerating| ChatInput
    AIView -->|props: disabled| VoiceRecorder
    
    MessageList -->|无| AIView
    ChatInput -->|emit: send| AIView
    VoiceRecorder -->|emit: record-complete| AIView
    
    AIView -.使用.-> useChat
    AIView -.使用.-> useStreamChat
    AIView -.使用.-> useAutoScroll
    
    MessageList -.使用.-> useAutoScroll
    VoiceRecorder -.使用.-> useVoiceRecorder
```

## 核心 Composables 职责划分

```mermaid
mindmap
  root((Composables))
    useChat
      消息列表管理
      添加消息
      删除消息
      清空历史
    useStreamChat
      建立SSE连接
      解析流式数据
      中断控制
      错误处理
    useVoiceRecorder
      录音控制
      音频数据管理
      权限检查
      状态同步
    useAutoScroll
      滚动到底部
      用户滚动检测
      防抖优化
      平滑滚动
```

## 文件依赖关系

```
AIView.vue
├── components/
│   ├── MessageList.vue
│   │   ├── MessageItem.vue
│   │   │   └── markdown-it
│   │   ├── StreamingIndicator.vue
│   │   └── vue-virtual-scroller
│   ├── ChatInput.vue
│   │   └── utils/debounce.js
│   └── VoiceRecorder.vue
│       └── composables/useVoiceRecorder.js
│           └── recordrtc
├── composables/
│   ├── useChat.js
│   │   └── types/chat.js
│   ├── useStreamChat.js
│   │   ├── utils/sseParser.js
│   │   └── utils/formatters.js
│   └── useAutoScroll.js
│       └── utils/debounce.js
└── utils/
    ├── sseParser.js
    ├── debounce.js
    └── formatters.js
```

## 性能优化点分布

```mermaid
graph TB
    subgraph 渲染优化
        A1[虚拟列表]
        A2[组件懒加载]
        A3[防抖节流]
    end
    
    subgraph 网络优化
        B1[流式传输]
        B2[中断控制]
        B3[错误重试]
    end
    
    subgraph 打包优化
        C1[代码分割]
        C2[按需引入]
        C3[Tree Shaking]
    end
    
    subgraph 内存优化
        D1[虚拟滚动]
        D2[消息分页]
        D3[资源释放]
    end
    
    A1 --> 减少DOM节点
    A2 --> 减少首屏体积
    A3 --> 减少函数调用
    
    B1 --> 提升响应速度
    B2 --> 节省带宽
    B3 --> 提升可靠性
    
    C1 --> 并行加载
    C2 --> 减少体积
    C3 --> 移除死代码
    
    D1 --> 降低内存
    D2 --> 控制数据量
    D3 --> 避免泄漏
```

## 关键技术实现点

### 1. 流式渲染核心逻辑

```javascript
// useStreamChat.js 核心流程
async function streamChat(messages, callbacks) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ messages }),
    signal: abortController.signal
  })
  
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    
    const chunk = decoder.decode(value, { stream: true })
    const tokens = parseSSEChunk(chunk)
    
    for (const token of tokens) {
      callbacks.onChunk(token)
    }
  }
  
  callbacks.onComplete()
}
```

### 2. 虚拟列表集成

```vue
<!-- MessageList.vue -->
<template>
  <RecycleScroller
    :items="messages"
    :item-size="estimateItemSize"
    :buffer="200"
    key-field="id"
  >
    <template #default="{ item }">
      <MessageItem :message="item" />
    </template>
  </RecycleScroller>
</template>
```

### 3. 防抖输入处理

```javascript
// ChatInput.vue
const debouncedInput = debounce((value) => {
  emit('input', value)
}, 300)

watch(inputValue, (newValue) => {
  debouncedInput(newValue)
})
```

### 4. 自动滚动逻辑

```javascript
// useAutoScroll.js
function scrollToBottom(smooth = true) {
  if (!containerRef.value) return
  
  requestAnimationFrame(() => {
    containerRef.value.scrollTo({
      top: containerRef.value.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto'
    })
  })
}
```

## 状态管理策略

```mermaid
stateDiagram-v2
    [*] --> Idle: 初始化
    Idle --> Typing: 用户输入
    Typing --> Sending: 点击发送
    Sending --> Streaming: 建立连接
    Streaming --> Streaming: 接收token
    Streaming --> Complete: 接收完成
    Streaming --> Interrupted: 用户中断
    Complete --> Idle: 重置状态
    Interrupted --> Idle: 重置状态
    
    Idle --> Recording: 开始录音
    Recording --> Processing: 停止录音
    Processing --> Sending: 转换完成
```

## 错误处理流程

```mermaid
graph TD
    A[发起请求] --> B{网络正常?}
    B -->|是| C[建立SSE连接]
    B -->|否| D[显示网络错误]
    
    C --> E{解析成功?}
    E -->|是| F[更新UI]
    E -->|否| G[记录错误日志]
    
    F --> H{用户中断?}
    H -->|是| I[关闭连接]
    H -->|否| J{接收完成?}
    
    J -->|是| K[完成状态]
    J -->|否| F
    
    G --> F
    D --> L[重试提示]
    I --> M[清理资源]
    K --> M
```

---

**说明**：以上架构图展示了整个系统的层次结构、数据流向、组件关系和关键实现点，为后续开发提供清晰的技术蓝图。
