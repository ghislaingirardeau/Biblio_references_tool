<template>
  <q-layout view="hHh lpR fFf" :key="refreshKey">
    <TheHeader v-model:leftDrawerOpen="leftDrawerOpen" />

    <TheDrawer v-model:leftDrawerOpen="leftDrawerOpen" />

    <q-page-container>
      <BreadCrumbWidget v-if="route.params.type" />
      <router-view />
    </q-page-container>

    <TheFooter />

    <ReferenceModal :modalMode="modalMode" />
  </q-layout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import TheFooter from 'src/components/TheFooter.vue';
import TheHeader from 'src/components/TheHeader.vue';
import ReferenceModal from 'src/components/ReferenceModal.vue';
import { useRoute } from 'vue-router';
import { useProjectsStore } from 'src/stores/projects';

import { storeToRefs } from 'pinia';
import BreadCrumbWidget from 'src/components/BreadCrumbWidget.vue';
import TheDrawer from 'src/components/TheDrawer.vue';
import { isElectron } from 'src/utils/useElectron';
import type { BibliographicEntry, Quote, webQuote } from 'src/types/references';
import { useReferencesStore } from 'src/stores/references';
import { useQuotesStore } from 'src/stores/quotes';
import { useSentToOcr } from 'src/utils/useSentToOcr';
import { useUser } from 'src/utils/useUser';

const ProjectsStore = useProjectsStore();
const { refreshKey, projectId } = storeToRefs(ProjectsStore);

const ReferenceStore = useReferencesStore();
const QuotesStore = useQuotesStore();
const { newQuote } = storeToRefs(QuotesStore);

const leftDrawerOpen = ref(false);
const isLoading = ref(false);

const route = useRoute();

const modalMode = computed(() => {
  return route.params?.id ? 'quote' : 'reference';
});

// ==========================================
// LISTEN TO CHROME EXTENSION TO ADD WEB REF TO ELECTRON
onMounted(() => {
  if (isElectron) {
    const subscribeToWebReferenceImport = window.electronAPI.onImportWebReference as unknown as (
      callback: (payload: { reference: BibliographicEntry } | { quote: webQuote }) => void,
    ) => void;

    subscribeToWebReferenceImport((payload) => {
      if ('reference' in payload) {
        console.log('Référence reçue depuis Chrome :', payload);

        const isreferencesLimitReach = useUser.isreferencesLimitReach();
        if (isreferencesLimitReach) return;

        void saveReferenceFromExtension(payload.reference);
      }

      if ('quote' in payload) {
        console.log('Référence reçue depuis Chrome :', payload);

        const isQuotesLimitReach = useUser.isQuotesLimitReach();
        if (isQuotesLimitReach) return;

        const { text, image, hostname, href } = payload.quote;

        const webReference = ReferenceStore.findWeb(hostname, href);
        console.log(webReference);
        if (!webReference) {
          console.warn('web reference not found');
          // TODO : alert user that the reference he want to save does not exist
          return;
        }

        QuotesStore.resetNewQuote();

        if (text) {
          void saveQuoteFromTextExtension(webReference, text);
          return;
        }

        if (image) {
          void (async () => {
            const { text, processBy } = await useSentToOcr(image, '/ocrCapture/tesseract');
            await saveQuoteFromTextExtension(webReference, text, processBy);
          })();

          return;
        }
      }
    });
  }
});

async function saveReferenceFromExtension(newReference: BibliographicEntry) {
  isLoading.value = true;
  newReference.id = 'reference_' + Date.now().toString();
  newReference.project_id = projectId.value;
  await ReferenceStore.add(newReference.type!, newReference);
  isLoading.value = false;
}

async function saveQuoteFromTextExtension(
  webReference: BibliographicEntry,
  text: string,
  processBy?: string,
) {
  newQuote.value.content = text;
  newQuote.value.processBy = processBy;
  await QuotesStore.addQuote(projectId.value, webReference.type!, webReference.id!);
}
</script>

<style lang="scss" scoped></style>
