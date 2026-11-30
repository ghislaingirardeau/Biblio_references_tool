<template>
  <q-page class="p-2">
    <div v-if="referencesToShow && referencesToShow.length" class="row q-col-gutter-md q-pa-md">
      <div v-if="loadingReferences" class="col-12 flex justify-center">
        <q-spinner color="primary" size="3em" />
      </div>
      <div
        v-else
        class="col-12 col-md-4"
        v-for="reference in referencesToShow"
        :key="reference.id!"
      >
        <q-card class="full-height flex flex-col justify-between">
          <q-card-section @click="goToQuotes(reference.id!)" class="cursor-pointer">
            <div class="text-h6">{{ reference.title }}</div>
            <div class="text-h7" v-if="reference.description">{{ reference.description }}</div>

            <span
              v-for="(author, i) in reference.authors"
              :key="author.lastname + i"
              class="text-h7 underline"
            >
              {{ i === 0 ? 'by' : ',' }} {{ author.lastname + ' ' + author.firstname }}
            </span>
            <!-- <div class="italic my-2">
              Number of quotes: {{ reference.quotes?.length ? reference.quotes?.length : '0' }}
            </div> -->
            <div class="my-2">
              <q-chip
                v-for="tag in reference.tags"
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
              v-if="reference.URL"
              dense
              flat
              round
              color="primary"
              :icon="mdiWeb"
              @click.stop="goToLink(reference.URL)"
            >
              <q-tooltip class="" :offset="[10, 10]"> Website </q-tooltip>
            </q-btn>
            <q-btn dense flat round color="primary" icon="edit" @click.stop="modalEdit(reference)">
              <q-tooltip class="" :offset="[10, 10]"> Edit </q-tooltip>
            </q-btn>
            <q-btn
              dense
              flat
              round
              color="primary"
              icon="delete"
              @click.stop="modalConfirm(reference.id!)"
            >
              <q-tooltip class="" :offset="[10, 10]"> Remove </q-tooltip>
            </q-btn>
          </q-card-actions>
        </q-card>
      </div>
    </div>

    <div v-else>No reference saved !</div>

    <AddWidget />

    <ConfirmModal v-model:showConfirmModal="showConfirmModal" @confirm="confirmDelete"
      ><template v-slot:message>
        Are you sure to delete this reference ? It will delete the quotes associated with !
      </template>
    </ConfirmModal>
    <EditModal
      v-model:showEditModal="showEditModal"
      v-model:selectedReference="selectedReference"
    />
  </q-page>
</template>

<script setup lang="ts">
import { mdiWeb } from '@quasar/extras/mdi-v7';
import { storeToRefs } from 'pinia';
import AddWidget from 'src/components/AddWidget.vue';
import ConfirmModal from 'src/components/ConfirmModal.vue';
import EditModal from 'src/components/EditModal.vue';
import { useReferencesStore } from 'src/stores/references';
import { useSearchStore } from 'src/stores/search';
import type { BibliographicEntry } from 'src/types/references';
import type { References } from 'src/types/references';
import { computed, onMounted, ref } from 'vue';
import type { ComputedRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const ReferencesStore = useReferencesStore();
const { loadingReferences, references, filterReferences } = storeToRefs(ReferencesStore);
const SearchStore = useSearchStore();
const router = useRouter();
const route = useRoute();

const type = computed(() => route.params.type as string);

const showConfirmModal = ref(false);
const showEditModal = ref(false);

const selectedReference = ref<BibliographicEntry>({
  id: null,
  title: '',
  type: null,
  project_id: null,
});
const selectedId = ref<null | string>(null);

const referencesToShow: ComputedRef<BibliographicEntry[]> = computed(() => {
  if ('id' in route.query) {
    ReferencesStore.find(type.value, route.query.id as string);
  }
  if (filterReferences.value) {
    return filterReferences.value as BibliographicEntry[];
  }
  return references.value[type.value as keyof References] ?? [];
});

async function goToQuotes(id: string) {
  await router.push({ name: 'quotes-id', params: { type: type.value, id } });
}

function goToLink(link: string) {
  window.open(link, '_blank');
}

function modalConfirm(id: string) {
  showConfirmModal.value = true;
  selectedId.value = id;
}

function modalEdit(reference: BibliographicEntry) {
  showEditModal.value = true;
  selectedReference.value = reference;
}

async function confirmDelete() {
  await ReferencesStore.remove(type.value, selectedId.value!);
  if (selectedId.value === route.query.id) {
    await SearchStore.restore();
  }
  selectedId.value = null;
}

onMounted(() => {
  ReferencesStore.resetFilter();
});
</script>

<style scoped></style>
