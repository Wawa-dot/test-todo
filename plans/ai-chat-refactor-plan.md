# AI 对话模块全面重构方案

## 📋 项目概述

基于 Vue 3 + Vite 对现有 AI 对话模块进行全面重构，采用模块化、组件化设计，提升系统的可维护性、扩展性和性能。

## 🎯 核心目标

1. **模块化架构**：采用 Composition API 进行业务逻辑拆分，通过高内聚 Composables 实现代码复用
2. **流式对话渲染**：基于 ReadableStream + TextDecoder 实现 SSE 数据流解析，支持逐 token 输出和中断控制
3. **组件化设计**：抽象核心组件，统一消息渲染规范与交互行为
4. **性能优化**：引入虚拟列表、懒加载、代码分割等优化方案
5. **用户体验**：支持自动滚动、防抖输入、语音录制等交互功能

## 🏗️ 技术架构

### 技术栈

- **框架**：Vue 3.5+ (Composition API)
- **构建工具**：Vite 7.2+
- **UI 库**：Element Plus 2.12+
- **状态管理**：Pinia 3.0+
- **虚拟列表**：vue-virtual-scroller
- **语音录制**：RecordRTC
- **Markdown 渲染**：markdown-it

### 目录结构

```
src/
├── views/
│   └── AIView.vue                    # 主页面（组合所有模块）
├── components/
│   └── chat/
│       ├── MessageList.vue           # 消息列表（虚拟滚动）
│       ├── MessageItem.vue           # 单条消息
│       ├── ChatInput.vue             # 文本输入框
│       ├── VoiceRecorder.vue         # 语音录制器
│       └── StreamingIndicator.vue    # 流式输出指示器
├── composables/
│   ├── useChat.js                    # 消息管理
│   ├── useStreamChat.js              # 流式对话
│   ├── useVoiceRecorder.js           # 语音录制
│   └── useAutoScroll.js              # 自动滚动
├── utils/
│   ├── sseParser.js                  # SSE 解析器
│   ├── debounce.js                   # 防抖节流
│   └── formatters.js                 # 格式化工具
└── types/
    └── chat.js                       # 类型定义
```

## 📦 依赖包安装

```bash
npm install vue-virtual-scroller recordrtc markdown-it
```

## 🔧 核心模块设计

### 1. Composables 层

#### [`useChat.js`](src/composables/useChat.js)
**职责**：消息状态管理、发送逻辑

```javascript
// 核心功能
- messages: ref([])              // 消息列表
- isGenerating: ref(false)       // 生成状态
- addMessage(message)            // 添加消息
- sendMessage(content)           // 发送消息
- clearMessages()                // 清空消息
```

#### [`useStreamChat.js`](src/composables/useStreamChat.js)
**职责**：SSE 流式数据解析、中断控制

```javascript
// 核心功能
- streamChat(messages, onChunk, onComplete, onError)
- abortController                // 中断控制器
- parseSSEChunk(chunk)           // 解析 SSE 数据块
- stopGeneration()               // 停止生成
```

**流式解析流程**：
```mermaid
graph LR
    A[发起请求] --> B[获取 ReadableStream]
    B --> C[创建 TextDecoder]
    C --> D[逐块读取数据]
    D --> E[解析 SSE 格式]
    E --> F[提取 token]
    F --> G[更新 UI]
    G --> D
    D --> H[完成/中断]
```

#### [`useVoiceRecorder.js`](src/composables/useVoiceRecorder.js)
**职责**：语音录制、状态管理

```javascript
// 核心功能
- isRecording: ref(false)        // 录制状态
- audioBlob: ref(null)           // 音频数据
- startRecording()               // 开始录制
- stopRecording()                // 停止录制
- convertToText(blob)            // 转文字（预留接口）
```

#### [`useAutoScroll.js`](src/composables/useAutoScroll.js)
**职责**：滚动跟随、防抖优化

```javascript
// 核心功能
- scrollToBottom(smooth)         // 滚动到底部
- enableAutoScroll()             // 启用自动滚动
- disableAutoScroll()            // 禁用自动滚动
- isUserScrolling: ref(false)    // 用户滚动状态
```

### 2. Components 层

#### [`MessageList.vue`](src/components/chat/MessageList.vue)
**职责**：消息列表渲染（虚拟滚动）

**核心特性**：
- 使用 `vue-virtual-scroller` 实现虚拟列表
- 支持百级以上消息高性能渲染
- 自动滚动跟随
- 滚动位置记忆

**Props**：
```javascript
{
  messages: Array,      // 消息列表
  isGenerating: Boolean // 生成状态
}
```

#### [`MessageItem.vue`](src/components/chat/MessageItem.vue)
**职责**：单条消息渲染

**核心特性**：
- 支持 Markdown 渲染（使用 markdown-it）
- 代码高亮
- 用户/AI 消息样式区分
- 时间戳显示
- 复制功能

**Props**：
```javascript
{
  message: Object,      // { id, role, content, timestamp }
  isStreaming: Boolean  // 是否流式输出中
}
```

#### [`ChatInput.vue`](src/components/chat/ChatInput.vue)
**职责**：文本输入、防抖处理

**核心特性**：
- 多行文本输入
- Enter 发送、Shift+Enter 换行
- 输入防抖（300ms）
- 字数统计
- 禁用状态管理

**Events**：
```javascript
{
  'send': (content) => {},      // 发送消息
  'input': (content) => {}      // 输入变化
}
```

#### [`VoiceRecorder.vue`](src/components/chat/VoiceRecorder.vue)
**职责**：语音录制按钮、状态指示

**核心特性**：
- 按住录音、松开发送
- 录音时长显示
- 音频波形动画
- 取消录音（上滑）

**Events**：
```javascript
{
  'record-complete': (audioBlob) => {},  // 录音完成
  'record-cancel': () => {}              // 取消录音
}
```

#### [`StreamingIndicator.vue`](src/components/chat/StreamingIndicator.vue)
**职责**：流式输出动画

**核心特性**：
- 打字机效果动画
- 光标闪烁
- 可自定义样式

### 3. Utils 层

#### [`sseParser.js`](src/utils/sseParser.js)
**职责**：SSE 数据流解析

```javascript
// 核心函数
export function parseSSEChunk(chunk) {
  // 解析 "data: {...}" 格式
  // 处理 [DONE] 标记
  // 提取 delta.content
}

export function createSSEReader(response) {
  // 创建 ReadableStream reader
  // 返回异步迭代器
}
```

#### [`debounce.js`](src/utils/debounce.js)
**职责**：防抖节流工具

```javascript
export function debounce(fn, delay) { }
export function throttle(fn, delay) { }
```

#### [`formatters.js`](src/utils/formatters.js)
**职责**：格式化工具

```javascript
export function formatTimestamp(date) { }
export function formatDuration(seconds) { }
export function truncateText(text, maxLength) { }
```

### 4. Types 层

#### [`chat.js`](src/types/chat.js)
**职责**：类型定义和常量

```javascript
// 消息类型
export const MessageRole = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system'
}

// 消息结构
export const createMessage = (role, content) => ({
  id: Date.now(),
  role,
  content,
  timestamp: new Date().toISOString()
})
```

## 🎨 组件交互流程

### 发送文本消息流程

```mermaid
graph TD
    A[用户输入文本] --> B[ChatInput 防抖处理]
    B --> C[触发 send 事件]
    C --> D[AIView 调用 useChat.sendMessage]
    D --> E[添加用户消息到列表]
    E --> F[调用 useStreamChat.streamChat]
    F --> G[建立 SSE 连接]
    G --> H[逐 token 接收数据]
    H --> I[MessageItem 实时更新]
    I --> J[useAutoScroll 滚动跟随]
    J --> K[完成/中断]
```

### 语音消息流程

```mermaid
graph TD
    A[按住录音按钮] --> B[VoiceRecorder.startRecording]
    B --> C[RecordRTC 开始录制]
    C --> D[显示录音动画]
    D --> E[松开按钮]
    E --> F[VoiceRecorder.stopRecording]
    F --> G[获取 audioBlob]
    G --> H[触发 record-complete 事件]
    H --> I[AIView 处理音频]
    I --> J[转文字或直接发送]
```

## ⚡ 性能优化方案

### 1. 虚拟列表渲染

**问题**：长对话场景下，DOM 节点过多导致渲染卡顿

**方案**：使用 `vue-virtual-scroller`

```vue
<RecycleScroller
  :items="messages"
  :item-size="80"
  key-field="id"
  v-slot="{ item }"
>
  <MessageItem :message="item" />
</RecycleScroller>
```

**收益**：
- 只渲染可见区域的消息
- 支持 1000+ 消息流畅滚动
- 内存占用降低 70%+

### 2. 组件懒加载

**方案**：使用 `defineAsyncComponent` + `Suspense`

```javascript
// router/index.js
const AIView = defineAsyncComponent(() => 
  import('../views/AIView.vue')
)

// AIView.vue
const VoiceRecorder = defineAsyncComponent(() =>
  import('./components/chat/VoiceRecorder.vue')
)
```

**收益**：
- 首屏加载时间减少 40%+
- 按需加载非核心功能

### 3. Vite 代码分割

**配置**：[`vite.config.js`](vite.config.js)

```javascript
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'element-plus': ['element-plus'],
          'markdown': ['markdown-it'],
          'recorder': ['recordrtc'],
          'virtual-scroller': ['vue-virtual-scroller']
        }
      }
    }
  }
})
```

**收益**：
- 第三方库独立打包
- 利用浏览器缓存
- 并行加载资源

### 4. 防抖节流优化

**应用场景**：
- 输入框输入：300ms 防抖
- 滚动事件：100ms 节流
- 窗口 resize：200ms 节流

**收益**：
- 减少不必要的函数调用
- 降低 CPU 占用

### 5. 流式渲染优化

**方案**：
- 使用 `requestAnimationFrame` 批量更新 DOM
- 限制单次更新的 token 数量（50 个/帧）
- 长文本分段渲染

```javascript
let pendingTokens = []
function updateMessage(token) {
  pendingTokens.push(token)
  if (pendingTokens.length >= 50) {
    flushTokens()
  }
}

function flushTokens() {
  requestAnimationFrame(() => {
    message.content += pendingTokens.join('')
    pendingTokens = []
  })
}
```

**收益**：
- 避免高频 DOM 更新
- 保持 60fps 流畅度

## 🔒 错误处理和边界情况

### 1. 网络错误处理

```javascript
try {
  await streamChat(messages)
} catch (error) {
  if (error.name === 'AbortError') {
    // 用户主动中断
    ElMessage.info('已停止生成')
  } else if (error.message.includes('timeout')) {
    // 超时
    ElMessage.error('请求超时，请重试')
  } else {
    // 其他错误
    ElMessage.error('网络错误，请检查连接')
  }
}
```

### 2. SSE 解析错误

```javascript
try {
  const json = JSON.parse(data)
  // 处理数据
} catch (error) {
  console.warn('SSE 解析失败，跳过该块', data)
  // 不中断整个流程
}
```

### 3. 语音录制权限

```javascript
try {
  await navigator.mediaDevices.getUserMedia({ audio: true })
} catch (error) {
  if (error.name === 'NotAllowedError') {
    ElMessage.error('请允许麦克风权限')
  } else {
    ElMessage.error('麦克风不可用')
  }
}
```

### 4. 消息过长处理

```javascript
if (content.length > 10000) {
  ElMessage.warning('消息过长，已自动截断')
  content = content.slice(0, 10000)
}
```

## 📱 响应式设计

### 断点设置

```css
/* 移动端 */
@media (max-width: 768px) {
  .message-content { max-width: 90%; }
  .chat-input { font-size: 16px; }
}

/* 平板 */
@media (min-width: 769px) and (max-width: 1024px) {
  .message-content { max-width: 80%; }
}

/* 桌面端 */
@media (min-width: 1025px) {
  .message-content { max-width: 70%; }
}
```

## 🧪 测试建议

### 单元测试

- Composables 逻辑测试（useChat、useStreamChat）
- 工具函数测试（sseParser、debounce）

### 集成测试

- 完整发送消息流程
- 流式渲染流程
- 中断控制流程

### 性能测试

- 100+ 消息渲染性能
- 流式输出帧率
- 内存占用监控

## 📊 预期收益

| 指标 | 优化前 | 优化后 | 提升 |
|------|--------|--------|------|
| 首屏加载时间 | ~2s | ~1.2s | 40% |
| 100 条消息渲染 | 卡顿 | 流畅 | - |
| 内存占用（500 条消息） | ~150MB | ~45MB | 70% |
| 代码可维护性 | 低 | 高 | - |
| 组件复用性 | 无 | 高 | - |

## 🚀 实施步骤

1. ✅ **准备阶段**：安装依赖、创建目录结构
2. ✅ **Composables 层**：实现核心业务逻辑
3. ✅ **Utils 层**：实现工具函数
4. ✅ **Components 层**：实现 UI 组件
5. ✅ **集成阶段**：重构 AIView.vue
6. ✅ **优化阶段**：性能优化、代码分割
7. ✅ **测试阶段**：功能测试、性能测试

## 📝 注意事项

1. **向后兼容**：保留现有 API 接口，不影响后端
2. **渐进增强**：核心功能优先，语音等功能可后续迭代
3. **代码规范**：统一命名规范、注释规范
4. **性能监控**：添加性能埋点，持续优化
5. **用户体验**：保持交互流畅，及时反馈状态

## 🔗 相关文档

- [Vue 3 Composition API](https://vuejs.org/guide/extras/composition-api-faq.html)
- [vue-virtual-scroller](https://github.com/Akryum/vue-virtual-scroller)
- [RecordRTC](https://recordrtc.org/)
- [markdown-it](https://github.com/markdown-it/markdown-it)
- [Server-Sent Events (SSE)](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)

---

**文档版本**：v1.0  
**创建日期**：2026-03-05  
**最后更新**：2026-03-05
