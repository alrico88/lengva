export const useInstanceStore = defineStore(
  "instanceStore",
  () => {
    const instance = ref("/");
    const concurrency = ref(4);

    return {
      instance,
      concurrency,
    };
  },
  {
    persist: true,
  },
);
