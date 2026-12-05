<template>
  <q-btn
    v-if="user"
    size="sm"
    class="q-ml-sm text-white"
    :icon="mdiContentSave"
    round
    :loading="isSaving || isFetchingData"
    @click="saveData"
  >
    <!-- <q-badge v-if="userHasToSave" color="red" floating>!</q-badge> -->
    <q-tooltip class="" :offset="[10, 10]"> Save </q-tooltip>
  </q-btn>
</template>

<script setup lang="ts">
import { mdiContentSave } from '@quasar/extras/mdi-v7';
import { storeToRefs } from 'pinia';
import { useAuth } from 'src/stores/auth';
import { useProjectsStore } from 'src/stores/projects';
import { ref } from 'vue';

const auth = useAuth();
const { user, isFetchingData } = storeToRefs(auth);

const isSaving = ref(false);

function saveData() {
  try {
    isSaving.value = true;
  } catch (error) {
    console.log(error);
  }
  isSaving.value = false;
}
</script>

<style scoped></style>
