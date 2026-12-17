import { defineStore } from 'pinia';
import type { ReferencesType } from 'src/types/references';
import { ref } from 'vue';

export const useModalReferenceStore = defineStore('ModalReference', () => {
  const open = ref(false);
  const isReadonly = ref(false);
  const type = ref<ReferencesType | null>(null);

  function reset() {
    open.value = false;
    isReadonly.value = false;
    type.value = null;
  }

  return { open, reset, isReadonly, type };
});
