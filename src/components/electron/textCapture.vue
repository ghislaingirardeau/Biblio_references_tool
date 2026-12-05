<template>
  <q-btn
    v-if="isElectron"
    label="Add from screenshot"
    color="primary"
    @click="retrieveCapture"
    :loading="isProcessing"
    :disable="isProcessing"
  />
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useProjectsStore } from 'src/stores/projects';
import { useQuotesStore } from 'src/stores/quotes';
import type { References, ReferencesType } from 'src/types/references';
import { useDesktop } from 'src/utils/useElectron';
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { useSentToOcr } from 'src/utils/useSentToOcr';
import { Notify } from 'quasar';
import { useUser } from 'src/utils/useUser';

const QuotesStore = useQuotesStore();
const { newQuote, loadingQuotes } = storeToRefs(QuotesStore);
const { isElectron } = useDesktop();
const ProjectsStore = useProjectsStore();
const { projectId } = storeToRefs(ProjectsStore);

const route = useRoute();

/* ---------------------------------------------------------------- */

const screenshot = ref<null | string>(null);
const isProcessing = ref(false);

const retrieveCapture = async () => {
  const isQuotesLimitReach = useUser.isQuotesLimitReach();

  if (isQuotesLimitReach) return;

  isProcessing.value = true;

  try {
    QuotesStore.resetNewQuote();

    const image = await window.electronAPI.getSnippingResult();

    if (!image) {
      isProcessing.value = false;
      Notify.create({
        message: 'No screenshot available',
        color: 'warning',
        icon: 'system_update',
        timeout: 3000,
      });
      return;
    }

    screenshot.value = image;

    const { text, processBy } = await useSentToOcr(screenshot.value, '/ocrCapture/tesseract');

    newQuote.value.content = text;
    newQuote.value.processBy = processBy;

    console.log('quote from capture', newQuote.value.content);

    await saveQuote();
  } catch (error) {
    console.log(error);
  }

  isProcessing.value = false;
};

/* ---------------------------------------------------------------- */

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
