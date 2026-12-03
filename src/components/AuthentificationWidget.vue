<template>
  <div>
    <q-btn
      v-if="loggedIn"
      size="sm"
      round
      :icon="mdiLogout"
      :loading="isFetchingData"
      class="q-ml-sm text-white"
      @click="showConfirmModal = true"
    >
      <q-tooltip class="" :offset="[10, 10]"> Logout </q-tooltip>
    </q-btn>
    <q-btn
      v-else
      size="sm"
      round
      :icon="mdiAccountPlus"
      :loading="isFetchingData"
      class="q-ml-sm text-white"
      @click="authentify"
    >
    </q-btn>
    <ConfirmModal
      v-model:showConfirmModal="showConfirmModal"
      @confirm="useFirebaseAuth.logout(router)"
      ><template v-slot:message> Are you sure to log out ? </template>
    </ConfirmModal>
  </div>
</template>

<script setup lang="ts">
import { mdiAccountPlus, mdiLogout } from '@quasar/extras/mdi-v7';
import { storeToRefs } from 'pinia';
import { useAuth } from 'src/stores/auth';
import { useFirebaseAuth } from 'src/utils/useFirebaseAuth';
import { useRouter } from 'vue-router';
import ConfirmModal from './ConfirmModal.vue';
import { ref } from 'vue';

const auth = useAuth();
const { loggedIn, isFetchingData } = storeToRefs(auth);

const router = useRouter();

const showConfirmModal = ref(false);

const authentify = async () => {
  isFetchingData.value = true;
  try {
    await useFirebaseAuth.signInWithGoogle();
  } catch (error: any) {
    isFetchingData.value = false;
    alert(`${error.code}\n${error.message}`);
  }
};
</script>

<style scoped></style>
