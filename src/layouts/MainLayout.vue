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
import type { BibliographicEntry } from 'src/types/references';
import { useReferencesStore } from 'src/stores/references';

const ProjectsStore = useProjectsStore();
const { refreshKey, projectId } = storeToRefs(ProjectsStore);

const ReferenceStore = useReferencesStore();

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
      callback: (payload: { reference: BibliographicEntry }) => void,
    ) => void;

    subscribeToWebReferenceImport((payload) => {
      /* TODO 
      Si c'est une reference => saveReferenceFromExtension
      Si c'est une quote => trouve le site et enregistre (grace à hostname)
      */

      if ('reference' in payload) {
        console.log('Référence reçue depuis Chrome :', payload);

        void saveReferenceFromExtension(payload.reference);
      }

      if ('quote' in payload) {
        console.log('Référence reçue depuis Chrome :', payload);
      }
    });
  }
});

async function saveReferenceFromExtension(newReference: BibliographicEntry) {
  isLoading.value = true;
  newReference.id = 'reference_' + Date.now().toString();
  newReference.project_id = projectId.value;
  await ReferenceStore.add(newReference.type, newReference);
  isLoading.value = false;
}
</script>

<style lang="scss" scoped></style>
