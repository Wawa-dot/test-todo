<script setup lang='ts'>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()


const activeTab = computed({
  get: () => route.name,
  set: (val) => {
    // name 决定的是一条完整路由路径
    router.push({ name: val })
  }
})

</script>


<template>
  <el-tabs type="border-card" v-model="activeTab">
    <el-tab-pane label="待办清单 (Todo)" name="Todo">  <router-view /> 
</el-tab-pane>
    <el-tab-pane label="表单校验 (Form)" name="Form">  <router-view /> 
</el-tab-pane>
 
  </el-tabs>
</template>


<style scoped>
</style>