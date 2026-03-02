import { defineStore } from "pinia";

// 定义 Todo 的数据类型接口
export interface TodoItem {
    id:number
    text:string
    isDone:boolean
} 

// 定义pinia大函数的结构，有state存储，getters计算属性，actions方法
export const useTodoStore = defineStore ('todo',{
    // 1、先写state，返回一个对象，所以是 state: ()=> ( {} ),这样才是返回一个对象，里面是我们要存储的数据
    state:()=>({

            todos:[
                {id:1, text:'学习vue3', isDone:true},
                {id:1, text:'学习八股', isDone:false}
            ] as TodoItem[],

            nextId:3
    }),

    // 2、getters返回的是计算属性，所以不用括号括起来，一般用store.get1就可以用了,但是里面要用到state里面的数据，所以要箭头函数传入state
    getters:{
        // 统计总数
        totalCount: (state)=>state.todos.length,

        // 统计已完成数量
        hasDone:(state)=>state.todos.filter(d=>d.isDone).length,

        // 计算完成进度百分比，完成的除总数
        progress:(state)=>{
            const total = state.todos.length
            if (total === 0) return 0
            const done = state.todos.filter(d=>d.isDone).length
            return Math.round((done / total) * 100)
        }
    },

    // 3、actions：业务层面上，封装 对这个todo模块 数据 的 业务处理
    // 纯修改状态 → 不 return 校验逻辑 → return boolean 创建数据 → return 新对象 异步请求 → return Promise

    actions:{
        // 新增的内容  对应 todos中的text ，这就是传递给addtodo业务的数据
        addTodo(text:string) {
            this.todos.push({
                id:this.nextId++,
                text,
                isDone:false
            })

        },
        // 修改事项的状态，完成或者取消完成 
        // 用户点击的是某一个任务必须知道，通过这个id来锁定任务进行状态修改，isDone是我要修改的值，不是要传入的值
        toggleTodo(id: number){
            // 锁定任务，可以用find
            const todoItem = this.todos.find( item=>item.id === id )  
            // 如果有这个任务的话，就把他的isDone取反，
            if (todoItem) {todoItem.isDone = !todoItem.isDone}
        },

        // 删除，首先也是得找到对应任务，因此需要的输入数据是id，
        // 从总任务列表里面删除，因此需要获取的是这个删除任务的 索引， 因此用 findIndex
        removeTodo(id: number){
            const index = this.todos.findIndex( item=>item.id === id )  
            if (index !== -1) {this.todos.splice(index,1)}


        }


    }
 
})