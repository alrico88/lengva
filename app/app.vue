<template lang="pug">
.d-flex.flex-column.h-100
  .flex-shrink-0
    .bg-header.py-5
      .container
        .row.mb-2
          .col
            h1.fw-bold #[icon(name="bi:translate")] Multi-translator
        .row
          .col
            translate-card(
              :loading="loading",
              v-model:word-to-translate="wordToTranslate",
              v-model:from-language="fromLanguage",
              @go-translate="handleTranslate"
            )
    .container.py-4
      .row.mb-4.align-items-center
        .col
          h3.fw-bold Translations
        .col.text-end
          button.btn.btn-light(
            @click="exportTranslations",
            :disabled="is.emptyArray(translations)"
          ) #[icon(name="bi:download")] Export
      .row
        .col.text-center
          translation-error(v-if="error", :partial="translations.length > 0")
          progress-bar(
            v-if="loading",
            :current="counters.loaded",
            :total="counters.total"
          )
      .row
        .col
          .row.justify-content-center(
            v-if="is.emptyArray(translations) && !loading && !error"
          )
            .col.text-center
              .card
                .card-body No translations
          .row.row-cols-lg-4.row-cols-md-3.row-cols-sm-2.row-cols-1.g-3
            .col(v-for="translation of translations", :key="translation.code")
              translation(
                :language="translation.name",
                :translation="translation.translation"
              )
  footer.mt-auto.py-3
    the-credits
</template>

<script lang="ts" setup>
import PQueue from "p-queue";
import { saveAs } from "file-saver";
import { useInstanceStore } from "./stores/instance";
import is from "@sindresorhus/is";

const instanceStore = useInstanceStore();
const { instance, concurrency } = storeToRefs(instanceStore);

const { query } = useRoute();

const wordToTranslate = ref("");
const fromLanguage = ref("en");

const counters = reactive({
  total: 0,
  loaded: 0,
});

const loading = ref(false);
const error = ref(false);

const translations = ref<
  {
    code: string;
    name: string;
    translation: string;
  }[]
>([]);

async function handleTranslate() {
  if (loading.value) return;
  try {
    const baseURL = instance.value;
    const queue = new PQueue({
      concurrency: Math.max(1, Math.floor(concurrency.value) || 4),
    });
    const from = fromLanguage.value;
    const word = wordToTranslate.value.trim();
    if (!word) return;

    umTrackEvent("translation", {
      from,
    });

    loading.value = true;
    error.value = false;
    counters.loaded = 0;
    counters.total = 0;

    translations.value = [];

    const data = await $fetch<{
      languages: {
        code: string;
        name: string;
      }[];
    }>(`/api/v1/languages`, {
      baseURL,
    });

    const realLanguages = data.languages.filter((d) => d.code !== "auto");

    counters.total = realLanguages.length;

    const promises = realLanguages.map(({ name, code: to }) =>
      queue
        .add(async () => {
          const options = { baseURL, retry: 0, timeout: 15000 };
          const { translation } =
            baseURL === "/"
              ? await $fetch("/api/translate", {
                  ...options,
                  method: "POST",
                  body: { source: from, target: to, query: word },
                })
              : await $fetch<{ translation: string }>(
                  `/api/v1/${encodeURIComponent(from)}/${encodeURIComponent(to)}/${encodeURIComponent(word)}`,
                  options,
                );

          if (!translation?.trim()) throw new Error("Empty translation");

          translations.value.push({ code: to, name, translation });
        })
        .finally(() => counters.loaded++),
    );

    await Promise.allSettled(promises);
    error.value =
      !translations.value.length || translations.value.length < counters.total;
  } catch (err) {
    console.error(err);

    error.value = true;
  } finally {
    loading.value = false;
  }
}

function exportTranslations() {
  saveAs(
    new Blob([JSON.stringify(translations.value, null, 2)]),
    `${wordToTranslate.value}_translations.json`,
  );
}

onMounted(() => {
  if (
    is.nonEmptyStringAndNotWhitespace(query.t) &&
    is.nonEmptyStringAndNotWhitespace(query.from)
  ) {
    wordToTranslate.value = query.t;
    fromLanguage.value = query.from;

    handleTranslate();
  }
});
</script>

<style scoped lang="scss">
.bg-header {
  background-color: #f1e8df;
}
</style>
