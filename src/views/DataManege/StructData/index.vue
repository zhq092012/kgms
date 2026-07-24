<template>
  <div class="container">
    <router-view></router-view>
  </div>
</template>
<script setup lang="ts"></script>
<style lang="scss">
.container {
  .nav-bar {
    display: flex;
    justify-content: start;
    align-items: center;
    padding-bottom: 10px;
    gap: 10px;

    .select {
      width: 200px;
    }
  }
  .pagination-box {
    padding: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
