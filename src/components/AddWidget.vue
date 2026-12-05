<template>
  <q-page-sticky position="bottom-right" :offset="[18, 18]">
    <q-btn fab icon="add" color="primary" @click="openModal" />
  </q-page-sticky>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { Notify } from 'quasar';
import { useModalReferenceStore } from 'src/stores/modalReferences';
import { useQuotesStore } from 'src/stores/quotes';
import { useReferencesStore } from 'src/stores/references';
import { useUser } from 'src/utils/useUser';

const ModalReference = useModalReferenceStore();
const { open } = storeToRefs(ModalReference);

const ReferencesStore = useReferencesStore();
const { referencesAsArray } = storeToRefs(ReferencesStore);

const QuotesStore = useQuotesStore();
const { quotes } = storeToRefs(QuotesStore);

function openModal() {
  const isLimitReach = useUser.isFirestoreLimitReach(
    referencesAsArray.value.length,
    quotes.value.length,
  );
  if (isLimitReach) {
    Notify.create({
      message: isLimitReach.message,
      color: 'warning',
      icon: 'warning',
      timeout: 10000,
    });
  } else {
    open.value = true;
  }
}
</script>

<style scoped></style>
