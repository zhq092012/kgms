<template>
  <el-tag v-for="color in colors" :key="color.label" :color="color.value" @click="changeTheme(color)" />
</template>

<script lang="ts" setup>
type Color = {
  label: string
  value: string
}
const colors: Color[] = [
  {
    value: '#f2f3f5',
    label: 'light',
  },
  {
    value: '#303133',
    label: 'dark',
  },
]
const changeTheme = (color: Color) => {
  console.log(color)
  localStorage.setItem('theme', color.label)
  document.documentElement.setAttribute('class', color.label)
}
</script>

<style lang="scss" scoped>
.el-tag {
  border: none;
  aspect-ratio: 1;
}
</style>
