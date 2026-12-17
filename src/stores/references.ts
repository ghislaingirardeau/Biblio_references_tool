import { acceptHMRUpdate, defineStore, storeToRefs } from 'pinia';
import { computed, ref, type Ref } from 'vue';
import type { References } from 'src/types/references';
import type { BibliographicEntry } from 'src/types/references';
import { useProjectsStore } from './projects';
import {
  getReferencesByProject,
  removeReferenceFirestore,
  saveReferenceFirestore,
} from 'src/utils/useFirestore';
import { watch } from 'vue';
import { useQuotesStore } from './quotes';

const ProjectsStore = useProjectsStore();
const { project, projectId } = storeToRefs(ProjectsStore);
const QuotesStore = useQuotesStore();

export const useReferencesStore = defineStore('ReferencesStore', () => {
  const filterReferences = ref<BibliographicEntry[] | null>(null);
  const loadingReferences = ref(false);
  const references = ref<Record<string, BibliographicEntry[]>>({});
  const referencesTypes = computed(() => {
    if (!project.value) return;
    return Object.keys(project.value.references) as Array<keyof References>;
  });

  const referencesAsArray = computed(() => {
    const result = [];
    for (const property in references.value) {
      result.push(...(references.value[property] as BibliographicEntry[]));
    }
    return result;
  });

  const referencesLabels = computed(() => {
    if (!referencesTypes.value) return;

    return referencesTypes.value.map((ref) => {
      return project.value!.references[ref]?.label;
    });
  });

  async function loadReferences() {
    loadingReferences.value = true;

    try {
      const { biblioData } = (await getReferencesByProject(projectId.value)) ?? {
        biblioData: {},
      };
      references.value = biblioData;
      console.log('ref is loaded ', references.value);
    } finally {
      loadingReferences.value = false;
    }
  }

  async function add(type: keyof References, reference: BibliographicEntry) {
    const typeReferences = references.value[type];
    if (typeReferences) {
      typeReferences.unshift(reference);
    } else {
      references.value[type] = [reference];
    }
    await saveReferenceFirestore(reference);
  }

  async function update(reference: BibliographicEntry) {
    try {
      await saveReferenceFirestore(reference);
    } catch (error) {
      console.log(error);
    }
  }

  function find(type: string, id: string) {
    const find = references.value[type as keyof References]!.find((q) => q.id === id);
    console.log('find ref: ', find);
    if (find) {
      filterReferences.value = [find];
    }
  }

  function findWeb(hostname: string, url: string) {
    return references.value['web']!.find((q) => q.hostname === hostname && q.URL === url);
  }

  function filter(type: string, query: string) {
    filterReferences.value = null;

    if (!query.trim()) {
      return;
    }
    const lowerQuery = query.toLowerCase();
    const findReferences = references.value[type as keyof References]!.filter(
      (reference) =>
        reference.title.toLowerCase().includes(lowerQuery) ||
        ('authors' in reference &&
          reference.authors
            .map((a) => a.firstname + ' ' + a.lastname)
            .join(' ')
            .toLowerCase()
            .includes(lowerQuery)) ||
        reference.tags?.join(' ').toLowerCase().includes(lowerQuery),
    );
    if (findReferences.length === 0) {
      return 'No references found...';
    }
    filterReferences.value = findReferences;
    return null;
  }

  function resetFilter() {
    filterReferences.value = null;
  }

  function getTitle(type: string, id: string) {
    return references.value[type as keyof References]?.find((ref) => ref.id === id)?.title;
  }

  async function remove(type: string, referenceId: string) {
    try {
      loadingReferences.value = true;
      await removeReferenceFirestore(referenceId);
      const filterReferences = references.value[type as keyof References]?.filter(
        (ref) => ref.id !== referenceId,
      );
      references.value[type as keyof References] = filterReferences as BibliographicEntry[];
      QuotesStore.updateQuotes(referenceId);
      resetFilter();
    } catch (error) {
      console.log(error);
    } finally {
      loadingReferences.value = false;
    }
  }

  watch(
    () => projectId.value,
    async (newProjectId, previousState) => {
      if (!newProjectId) return;
      console.log('watcher on projectId activated');
      await loadReferences();
      await QuotesStore.loadQuotes(projectId.value);
    },
    // immediate => initialise le watcher dés le début de Pinia, ce qui evite que projectId change, mais que le watch ne soit pas pret
    { immediate: true },
  );

  return {
    references,
    referencesAsArray,
    referencesTypes,
    referencesLabels,
    getTitle,
    loadingReferences,
    loadReferences,
    add,
    update,
    remove,
    filterReferences,
    find,
    findWeb,
    filter,
    resetFilter,
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useReferencesStore, import.meta.hot));
}
