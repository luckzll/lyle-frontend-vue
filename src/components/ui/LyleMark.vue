<script setup lang="ts">
const { size = 36 } = defineProps<{ size?: number }>()
</script>

<template>
  <img class="lyle-mark" src="/lyle.svg" alt="" :width="size" :height="size" />
</template>

<style scoped>
.lyle-mark {
  display: block;
  flex: none;
}
</style>
