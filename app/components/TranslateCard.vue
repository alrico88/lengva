<template lang="pug">
.card.shadow-sm
  .card-body
    form(@submit.prevent="() => handleSubmit()")
      .vstack.gap-3
        .row.align-items-end.g-3
          .col-lg-8.col-md-6.col-12
            label.form-label(for="wordTranslate") Translate
            input#wordTranslate.form-control.form-control-lg(
              type="text",
              v-model="wordToTranslate",
              placeholder="Enter a word or sentence to translate"
            )
          .col-lg-2.col-md-6.col-12
            label.form-label(for="fromLang") From
            from-select#fromLang(v-model:from="fromLanguage")
          .col-lg-2.col-md-12
            .hstack.gap-2
              button.btn.btn-primary.btn-lg.w-100(
                :disabled="translateBtnDisabled",
                type="submit"
              ) {{ loading ? "Translating" : "Translate" }}
              button.btn.btn-secondary.btn-lg(
                @click.prevent="toggleConfig",
                :class="{ active: showConfig }",
                title="Settings"
              )
                icon(name="bi:sliders")
        transition(name="slide")
          .row(v-show="showConfig")
            .col
              label.form-label(for="instanceUrl") Lingva Translate Instance
              input#instanceUrl.form-control.form-control-lg(
                type="text",
                v-model="instance"
              )
              .form-text Enter #[kbd /] for this site's own instance
            .col-md-4
              label.form-label(for="concurrentAmount") Concurrent requests
              input#concurrentAmount.form-control.form-control-lg(
                type="number",
                min="1",
                required,
                v-model.number="concurrency",
                aria-describedby="concurrentHelpBlock"
              )
              #concurrentHelpBlock.form-text Set a low number not to overload the instance
</template>

<script lang="ts" setup>
import { useInstanceStore } from "~/stores/instance";

const props = defineProps<{
  loading: boolean;
  wordToTranslate: string;
  fromLanguage: string;
}>();

const { wordToTranslate, fromLanguage } = useVModels(props);

const emit = defineEmits<{
  "go-translate": [];
}>();

const instanceStore = useInstanceStore();
const { instance, concurrency } = storeToRefs(instanceStore);

const showConfig = ref(false);
function toggleConfig() {
  showConfig.value = !showConfig.value;
}

const translateBtnDisabled = computed(
  () => props.loading || !wordToTranslate.value.trim(),
);

function handleSubmit() {
  emit("go-translate");
}
</script>

<style lang="scss" scoped>
.slide-enter-active,
.slide-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}
.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
label {
  font-size: 1rem;
  font-weight: bold;
}
</style>
