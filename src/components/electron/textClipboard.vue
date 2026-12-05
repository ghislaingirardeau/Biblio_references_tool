<template>
  <q-btn v-if="isElectron" color="primary" label="Add from copy text" @click="createNewQuote" />
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useProjectsStore } from 'src/stores/projects';
import { useQuotesStore } from 'src/stores/quotes';
import type { References } from 'src/types/references';
import { useDesktop } from 'src/utils/useElectron';
import { useUser } from 'src/utils/useUser';
import { useRoute } from 'vue-router';

const QuotesStore = useQuotesStore();
const { newQuote, loadingQuotes } = storeToRefs(QuotesStore);
const { isElectron, readClipboard } = useDesktop();
const ProjectsStore = useProjectsStore();
const { projectId } = storeToRefs(ProjectsStore);

const route = useRoute();

const createNewQuote = async () => {
  const isQuotesLimitReach = useUser.isQuotesLimitReach();

  if (isQuotesLimitReach) return;

  loadingQuotes.value = true;

  QuotesStore.resetNewQuote();

  const text = await readClipboard();

  newQuote.value.content = text;

  await saveQuote();
};

async function saveQuote() {
  await QuotesStore.addQuote(
    projectId.value,
    route.params.type as keyof References,
    encodeURIComponent(route.params.id as string),
  );
  loadingQuotes.value = false;
}
</script>

<style scoped></style>
