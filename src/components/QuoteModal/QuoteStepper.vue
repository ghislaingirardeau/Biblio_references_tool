<template>
  <q-stepper v-model="step" ref="stepperRef" color="primary" header-nav animated>
    <q-step :name="1" title="Scan & Extract" icon="settings" :done="step > 1">
      <!-- Photo from camera -->
      <PhotoToText v-if="useIsMobile()" v-model:newQuote="newQuote" @next-step="step = 2" />
      <!-- Image upload on desktop -->
      <ImageToText v-else v-model:newQuote="newQuote" @next-step="step = 2" />
    </q-step>
    <q-step
      :name="2"
      title="Type & Edit"
      icon="create_new_folder"
      :done="step > 2"
      class="edit-quote"
    >
      <QuoteEdit v-model:editQuote="newQuote" />
    </q-step>

    <template v-slot:navigation>
      <q-stepper-navigation v-if="step === 2">
        <q-btn @click="saveQuote" :loading="isSavingQuote" color="primary" label="Save" />
        <q-btn flat color="primary" @click="stepperRef?.previous()" label="Back" class="q-ml-sm" />
        <q-btn
          flat
          color="primary"
          @click="modalReferenceStore.reset()"
          label="Close"
          class="q-ml-sm"
        />
      </q-stepper-navigation>
    </template>
  </q-stepper>
</template>

<script setup lang="ts">
import { useModalReferenceStore } from 'src/stores/modalReferences';
import type { References, ReferencesType } from 'src/types/references';
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useIsMobile } from 'src/utils/useDeviceInfo';
import ImageToText from 'src/components/ReferenceModal/imageToText.vue';
import QuoteEdit from './QuoteEdit.vue';
import { useQuotesStore } from 'src/stores/quotes';
import { storeToRefs } from 'pinia';
import { useProjectsStore } from 'src/stores/projects.js';
import PhotoToText from '../ReferenceModal/photoToText.vue';

const ProjectsStore = useProjectsStore();
const { projectId } = storeToRefs(ProjectsStore);

const QuotesStore = useQuotesStore();
const { newQuote } = storeToRefs(QuotesStore);
const modalReferenceStore = useModalReferenceStore();

const step = ref(1);
const stepperRef = ref();

const isSavingQuote = ref(false);

const route = useRoute();

async function saveQuote() {
  isSavingQuote.value = true;

  await QuotesStore.addQuote(
    projectId.value,
    route.params.type as keyof References,
    encodeURIComponent(route.params.id as string),
  );
  modalReferenceStore.reset();
  isSavingQuote.value = false;
}

onMounted(() => {
  QuotesStore.resetNewQuote();
});
</script>

<style scoped lang="scss">
:deep() {
  .q-stepper__step-inner {
    padding: 0px !important;
  }
  .edit-quote .q-stepper__step-inner {
    height: calc(100vh - 220px);
  }
}
</style>
