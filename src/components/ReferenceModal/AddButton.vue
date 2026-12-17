<template>
  <q-btn
    round
    class="mx-2"
    size="sm"
    icon="add"
    color="primary"
    @click="openModal"
    :disabled="!type"
  />
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useModalReferenceStore } from 'src/stores/modalReferences';
import { useUser } from 'src/utils/useUser';

const ModalReference = useModalReferenceStore();
const { open, type } = storeToRefs(ModalReference);

function openModal() {
  const isreferencesLimitReach = useUser.isreferencesLimitReach();
  const isQuotesLimitReach = useUser.isQuotesLimitReach();

  if (isreferencesLimitReach || isQuotesLimitReach) {
    return;
  }
  open.value = true;
}
</script>

<style scoped></style>
