<template>
  <q-page class="p-2">
    <div class="flex">
      <ElementFromExtension />
      <TextClipboard v-if="!loadingQuotes" />
      <TextCapture v-if="!loadingQuotes" class="mx-6" />
      <q-toggle
        v-if="quotes && quotes.length && !loadingQuotes"
        v-model="isQuoteExpanded"
        color="primary"
        label="Expand quote"
        left-label
      />
    </div>

    <div v-if="loadingQuotes" class="col-12 flex justify-center">
      <q-spinner color="primary" size="3em" />
    </div>

    <div v-else-if="quotes && quotes.length" class="row q-col-gutter-md q-pa-md">
      <div class="col-12 col-md-4" v-for="(quote, index) in quotes" :key="quote.id!">
        <q-card class="full-height flex flex-col justify-between">
          <q-card-section @click="modalEdit(quote, true)">
            <div
              :class="{ 'truncate-2-lines': !isQuoteExpanded }"
              ref="quote-content"
              v-html="quote.content"
              class="mb-2"
            ></div>

            <div class="my-2">
              <span class="text-h7 italic mr-2">P. {{ quote.page }}</span>
              <span class="text-h7 italic mr-2">P. {{ quote.processBy }}</span>

              <q-chip
                v-for="tag in quote.tag"
                :key="tag"
                size="sm"
                outline
                square
                color="secondary"
                text-color="white"
                icon="bookmark"
              >
                {{ tag }}
              </q-chip>
            </div>
          </q-card-section>

          <q-card-actions class="border-t-2 border-indigo-500">
            <q-btn
              :loading="removingQuote && selectedQuoteId === quote.id"
              :disable="removingQuote && selectedQuoteId === quote.id"
              v-if="quote.imageUrl"
              dense
              flat
              round
              color="primary"
              icon="image"
              @click.stop="openImageLink(quote.imageUrl)"
            >
              <q-tooltip class="" :offset="[10, 10]"> Image </q-tooltip>
            </q-btn>
            <q-btn
              dense
              flat
              round
              color="primary"
              :icon="mdiContentCopy"
              @click.stop="copyQuote(index)"
            >
              <q-tooltip :class="{ 'bg-green': copied }" :offset="[10, 10]">
                {{ copied ? 'Copied in clipboard' : 'Copy' }}
              </q-tooltip>
            </q-btn>

            <q-btn dense flat round color="primary" icon="edit" @click="modalEdit(quote, false)">
              <q-tooltip class="" :offset="[10, 10]"> Edit </q-tooltip>
            </q-btn>
            <q-btn
              :loading="removingQuote && selectedQuoteId === quote.id"
              :disable="removingQuote && selectedQuoteId === quote.id"
              dense
              flat
              round
              color="primary"
              icon="delete"
              @click.stop="askConfirmation(quote)"
            >
              <q-tooltip class="" :offset="[10, 10]"> Remove </q-tooltip>
            </q-btn>
          </q-card-actions>
        </q-card>
      </div>
    </div>

    <div v-else>No quote saved !</div>

    <AddWidget />

    <EditModal
      v-model:showEditModal="showEditModal"
      v-model:selectedQuote="selectedQuote!"
      @confirm-edit="confirmEdit"
      :isReadonly="isReadonly"
    />

    <ConfirmModal
      v-model:showConfirmModal="showConfirmModal"
      @confirm="deleteQuote"
      @cancel="removingQuote = false"
    >
      <template v-slot:message> Are you sure to delete this quote ? </template>
    </ConfirmModal>

    <q-dialog v-model="showImage">
      <q-card style="max-width: 90vw; max-height: 90vh">
        <q-img :src="imageUrl" fit="contain" style="max-height: 75vh; width: 70vw" />
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { mdiContentCopy } from '@quasar/extras/mdi-v7';
import ConfirmModal from 'src/components/ConfirmModal.vue';
import EditModal from 'src/components/EditModal.vue';
import { useModalReferenceStore } from 'src/stores/modalReferences';
import { useQuotesStore } from 'src/stores/quotes';
import type { Quote } from 'src/types/references';
import { computed, onMounted, ref, useTemplateRef } from 'vue';
import { useRoute } from 'vue-router';
import { useClipboard } from '@vueuse/core';
import { storeToRefs } from 'pinia';
import AddWidget from 'src/components/AddWidget.vue';
import ElementFromExtension from 'src/components/ExtractFromExtension/ElementFromExtension.vue';
import { useSearchStore } from 'src/stores/search';
import TextClipboard from 'src/components/electron/textClipboard.vue';
import TextCapture from 'src/components/electron/textCapture.vue';

const QuotesStore = useQuotesStore();
const { loadingQuotes, removingQuote, quotesByReference, filteredQuotes } =
  storeToRefs(QuotesStore);
const ModalReference = useModalReferenceStore();
const { isReadonly } = storeToRefs(ModalReference);
const SearchStore = useSearchStore();

const { copy, copied } = useClipboard();

const route = useRoute();
const showEditModal = ref(false);
const selectedQuote = ref<Quote | null>(null);
const showConfirmModal = ref(false);
const selectedQuoteId = ref<null | string>(null);
const selectedQuotePublicId = ref<null | string>(null);
const isQuoteExpanded = ref(true);
const quoteContent = useTemplateRef<HTMLDivElement[]>('quote-content');
const showImage = ref(false);
const imageUrl = ref('');

const quotes = computed(() => {
  if ('id' in route.query) {
    QuotesStore.findQuote(route.query.id as string);
  }
  if (filteredQuotes.value) {
    return filteredQuotes.value as Quote[];
  }
  return quotesByReference.value ?? [];
});

async function copyQuote(index: number) {
  const quote = quoteContent.value![index]!.outerText;
  if (quote) await copy(quote);
}

function askConfirmation(quote: Quote) {
  removingQuote.value = true;
  showConfirmModal.value = true;
  selectedQuoteId.value = quote.id;
  if (quote.publicId) {
    selectedQuotePublicId.value = quote.publicId;
  }
}

/* TODO
If image process by terresact, give possibility to use vision API in quality is bad !
*/

async function deleteQuote() {
  selectedQuoteId.value
    ? await QuotesStore.removeQuote(selectedQuoteId.value, selectedQuotePublicId.value)
    : null;
  if (selectedQuoteId.value === route.query.id) {
    await SearchStore.restore();
  }
  selectedQuoteId.value = null;
  selectedQuotePublicId.value = null;
}

function modalEdit(quote: Quote, modeReadonly: boolean) {
  isReadonly.value = modeReadonly;
  showEditModal.value = true;
  selectedQuote.value = quote;
}

function confirmEdit() {
  selectedQuote.value = null;
}

function openImageLink(url: string) {
  showImage.value = true;
  imageUrl.value = url;
}

onMounted(() => {
  QuotesStore.loadQuotesByReferences(encodeURIComponent(route.params.id as string));
  QuotesStore.resetQuoteFilter();
});
</script>

<style scoped lang="scss">
:deep() {
  .truncate-2-lines {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    max-height: 3em; /* Adjust based on line-height */
    & p {
      margin-bottom: 8px;
    }
  }
}
</style>
