<template>
  <q-page-sticky position="bottom-right" :offset="[18, 18]">
    <q-btn fab icon="add" color="primary" @click="openModal" />
  </q-page-sticky>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { Notify } from 'quasar';
import { useModalReferenceStore } from 'src/stores/modalReferences';
import { useUser } from 'src/utils/useUser';

const ModalReference = useModalReferenceStore();
const { open } = storeToRefs(ModalReference);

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
