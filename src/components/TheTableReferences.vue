<template>
  <div>
    <q-table
      :pagination="initialPagination"
      :rows="referencesAsArray"
      :columns="columns"
      row-key="id"
      :filter="filter"
      class="reference-table"
    >
      <template #top-left>
        <q-select
          outlined
          dense
          v-model="type"
          :options="referencesTypes"
          label="Type of reference"
          style="width: 250px"
        />
        <AddButton />
      </template>
      <template #top-right>
        <q-input outlined dense debounce="300" v-model="filter" placeholder="Search">
          <template #append>
            <q-icon name="search" />
          </template>
          <template #prepend>
            <q-icon
              :name="mdiCloseThick"
              v-if="filter"
              @click="filter = ''"
              class="cursor-pointer"
            />
          </template>
        </q-input>
      </template>
      <template #body="props">
        <q-tr :props="props">
          <q-td
            key="type"
            :props="props"
            @click="filterByType(props.row.type)"
            class="cursor-pointer"
          >
            {{ props.row.type }}
          </q-td>
          <q-td key="title" :props="props" @click="goToReference(props.row)" class="cursor-pointer">
            {{ props.row.title }}
          </q-td>
          <q-td key="authors" :props="props">
            {{
              props.row.authors[0]
                ? props.row.authors[0]?.lastname + ' ' + props.row.authors[0]?.firstname
                : ''
            }}
          </q-td>
          <q-td key="action" :props="props">
            <q-btn dense flat round color="primary" icon="edit" @click.stop="modalEdit(props.row)">
              <q-tooltip class="" :offset="[10, 10]"> Edit </q-tooltip>
            </q-btn>
            <q-btn
              dense
              flat
              round
              color="primary"
              icon="delete"
              @click.stop="modalConfirm(props.row)"
            >
              <q-tooltip class="" :offset="[10, 10]"> Remove </q-tooltip>
            </q-btn>
            <q-btn
              v-if="props.row.URL"
              dense
              flat
              round
              color="primary"
              :icon="mdiWeb"
              @click.stop="goToLink(props.row.URL)"
            >
              <q-tooltip class="" :offset="[10, 10]"> Website </q-tooltip>
            </q-btn>
          </q-td>
        </q-tr>
      </template>
    </q-table>
    <ConfirmModal v-model:showConfirmModal="showConfirmModal" @confirm="confirmDelete"
      ><template v-slot:message>
        Are you sure to delete this reference ? It will delete the quotes associated with !
      </template>
    </ConfirmModal>
    <EditModal
      v-model:showEditModal="showEditModal"
      v-model:selectedReference="selectedReference!"
    />
  </div>
</template>

<script setup lang="ts">
import { mdiCloseThick, mdiWeb } from '@quasar/extras/mdi-v7';
import { storeToRefs } from 'pinia';
import type { QTableColumn } from 'quasar';
import { useReferencesStore } from 'src/stores/references';
import type { BibliographicEntry } from 'src/types/references';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import EditModal from 'src/components/EditModal.vue';
import ConfirmModal from 'src/components/ConfirmModal.vue';
import { useModalReferenceStore } from 'src/stores/modalReferences';
import AddButton from 'src/components/ReferenceModal/AddButton.vue';

const ReferencesStore = useReferencesStore();
const { referencesAsArray, referencesTypes } = storeToRefs(ReferencesStore);
const ModalReference = useModalReferenceStore();
const { type } = storeToRefs(ModalReference);
const filter = ref('');

const showConfirmModal = ref(false);
const showEditModal = ref(false);

const selectedReference = ref<BibliographicEntry | null>(null);

const initialPagination = {
  sortBy: 'desc',
  descending: false,
  page: 1,
  rowsPerPage: 10,
  // rowsNumber: xx if getting data from a server
};

const columns: QTableColumn[] = [
  {
    name: 'type',
    label: 'Type',
    field: 'type',
    align: 'left',
    sortable: true,
    headerStyle: 'width: 10%',
  },
  {
    name: 'title',
    label: 'Title',
    field: 'title',
    align: 'left',
    sortable: true,
    headerStyle: 'width: 55%',
  },
  {
    name: 'authors',
    label: 'Authors',
    field: 'authors',
    align: 'left',
    sortable: true,
    headerStyle: 'width: 25%',
  },
  {
    name: 'action',
    label: 'Action',
    field: 'action',
    align: 'left',
    headerStyle: 'width: 10%',
  },
];

const router = useRouter();

async function goToReference(row: any) {
  await router.push({ name: 'quotes-id', params: { type: row.type, id: row.id } });
}

function filterByType(type: string) {
  filter.value = type;
}

function modalEdit(reference: BibliographicEntry) {
  showEditModal.value = true;
  selectedReference.value = reference;
}

function goToLink(link: string) {
  window.open(link, '_blank');
}

function modalConfirm(reference: BibliographicEntry) {
  showConfirmModal.value = true;
  selectedReference.value = reference;
}

async function confirmDelete() {
  await ReferencesStore.remove(selectedReference.value!.type!, selectedReference.value!.id!);
  selectedReference.value = null;
}
</script>

<style scoped>
:deep() {
  .q-table__container {
    & .q-table__top {
      border-bottom: 2px solid gray;
    }
  }
}

.reference-table :deep(table) {
  width: 100%;
  table-layout: fixed;
}

.reference-table :deep(th),
.reference-table :deep(td) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
