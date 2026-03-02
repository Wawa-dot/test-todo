import { createRouter,createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";

const routes:RouteRecordRaw[] = [
    {
        path:'/',
        redirect:'/todo',    },
    {
        path:'/todo',
        name:'Todo',
        component:()=>import ('../views/TodoView.vue')  },
    {
        path:'/form',
        name:'Form',
        component: ()=>import ('../views/FormView.vue')  },
]

const router = createRouter({
    history:createWebHistory(),
    routes
})

export default router