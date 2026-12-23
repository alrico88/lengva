<template lang="pug">
.alert.alert-danger.mb-0
  .vstack.gap-2
    div
      icon(name="bi:exclamation-diamond-fill", size="50")
    div(v-if="partial") Some languages could not be translated. You can export the available results.
    div(v-else) There was an error getting the translations. Please try again
</template>

<script setup lang="ts">
defineProps<{ partial: boolean }>();
</script>
