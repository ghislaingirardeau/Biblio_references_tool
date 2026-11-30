interface PageMetadata {
  title: string;
  url: string;
  authors: string[];
  description?: string;
  publishedDate?: string;
  siteName?: string;
  doi?: string;
}

interface ExtensionResponse<T> {
  success: boolean;
  error?: string;
  reference?: unknown;
}

// Typage des éléments HTML
type ElementMap = {
  'reference-form': HTMLFormElement;
  'submit-btn': HTMLButtonElement;
  'cancel-btn': HTMLButtonElement;
  'error-message': HTMLDivElement;
  'success-message': HTMLDivElement;
  'page-title': HTMLDivElement;
  'page-domain': HTMLDivElement;
  'status-dot': HTMLSpanElement;
  'connection-status': HTMLSpanElement;
  'copy-text-btn': HTMLButtonElement;
  'capture-btn': HTMLButtonElement;
  'popup-error-message': HTMLDivElement;
  'page-info': HTMLDivElement;
  title: HTMLInputElement;
  authors: HTMLInputElement;
  url: HTMLInputElement;
  siteName: HTMLInputElement;
  description: HTMLTextAreaElement;
};

import { ELECTRON_BRIDGE_URL } from './variables.js';

// Helper DOM typé
function $<K extends keyof ElementMap>(id: K): ElementMap[K] {
  const element = document.getElementById(id);

  if (!element) {
    throw new Error(`Élément HTML introuvable : ${id}`);
  }

  return element as ElementMap[K];
}

// Éléments principaux
const form = $('reference-form');
const submitBtn = $('submit-btn');

const copyTextBtn = $('copy-text-btn');
const captureBtn = $('capture-btn');

const errorMessage = $('error-message');
const successMessage = $('success-message');

const pageInfo = $('page-info');

const popupErrorMessage = $('popup-error-message');

let currentMetadata: PageMetadata | null = null;

console.log('ts ready !');

/* ----------------------------------------
ADD QUOTE TO BIBLIO TOOL
*/

// Open capture tool to OCR text
captureBtn.addEventListener('click', () => {
  void openCaptureTool();
});

async function openCaptureTool() {
  try {
    console.log('capture tool');

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (!tab) {
      throw new Error('Aucun onglet actif');
    }

    await chrome.tabs.sendMessage(tab.id!, {
      type: 'START_CAPTURE',
    });

    window.close();
  } catch (error) {
    console.error('Error open capture tool:', error);
  }
}

// Envoie du text copié à biblio tool
copyTextBtn.addEventListener('click', () => {
  void sendTextToServiceWorker();
});

async function sendTextToServiceWorker() {
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (!tab) {
      throw new Error('Aucun onglet actif');
    }

    await chrome.tabs.sendMessage(tab.id!, {
      type: 'GET_SELECTED_TEXT',
    });
  } catch (error) {
    console.error('Erreur envoi texte:', error);
  }
}

/* ----------------------------------------
ADD WEB REF TO BIBLIO TOOL
*/

// Affichage des messages
function showMessage(element: HTMLDivElement, message: string): void {
  errorMessage.classList.add('hidden');
  successMessage.classList.add('hidden');

  element.textContent = message;
  element.classList.remove('hidden');
}

/* ----------------------------------------
GET METADATA 1 DISPLAY POPUP
*/

// Récupération des métadonnées de la page
async function getPageMetadata(): Promise<PageMetadata> {
  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  });

  if (tab && (!tab.id || !tab.url)) {
    throw new Error('Impossible de récupérer la page.');
  }

  if (tab && !/^https?:\/\//i.test(tab.url as string)) {
    hideForm('Impossible to use extension: it has to be a website !');
    pageInfo.classList.add('hidden');
  }

  const results = await chrome.scripting.executeScript({
    target: { tabId: tab?.id as number },

    func: (): PageMetadata => {
      const meta = (...selectors: string[]): string | undefined => {
        for (const selector of selectors) {
          const value = document.querySelector<HTMLMetaElement>(selector)?.content?.trim();

          if (value) return value;
        }

        return undefined;
      };

      const authors = Array.from(
        document.querySelectorAll<HTMLMetaElement>('meta[name="citation_author"]'),
      )
        .map((el) => el.content.trim())
        .filter(Boolean);

      const singleAuthor = meta('meta[name="author"]', 'meta[property="article:author"]');

      if (authors.length === 0 && singleAuthor) {
        authors.push(singleAuthor);
      }

      return {
        title: meta('meta[name="citation_title"]', 'meta[property="og:title"]') || document.title,

        url: location.href,

        authors,

        description: meta('meta[name="description"]', 'meta[property="og:description"]') as string,

        publishedDate: meta(
          'meta[name="citation_publication_date"]',
          'meta[property="article:published_time"]',
          'meta[name="date"]',
        ) as string,

        siteName: meta('meta[property="og:site_name"]') || location.hostname,

        doi: meta('meta[name="citation_doi"]', 'meta[name="dc.identifier"]') as string,
      };
    },
  });

  const metadata = results[0]?.result;

  if (!metadata) {
    throw new Error('Aucune information récupérée.');
  }

  return metadata;
}

// Préremplissage du formulaire
function populateForm(data: PageMetadata): void {
  currentMetadata = data;

  $('page-title').textContent = data.title;

  $('page-domain').textContent = new URL(data.url).hostname;

  $('title').value = data.title;

  $('authors').value = data.authors.join(', ');

  $('url').value = data.url;

  $('description').value = data.description ?? '';

  $('siteName').value = data.siteName ?? '';
}

// Initialisation du popup
async function init(): Promise<void> {
  try {
    const metadata = await getPageMetadata();

    populateForm(metadata);
  } catch (error) {
    $('page-title').textContent = 'Page inaccessible';

    showMessage(errorMessage, error instanceof Error ? error.message : 'Erreur de récupération.');
  }
}

function hideForm(message: string) {
  form.classList.add('hidden');
  popupErrorMessage.classList.remove('hidden');
  popupErrorMessage.textContent = message;
  copyTextBtn.disabled = true;
  captureBtn.disabled = true;
}

// Soumission du formulaire
form.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();

  void handleSubmit();
});

async function handleSubmit(): Promise<void> {
  if (!currentMetadata) {
    showMessage(errorMessage, 'Aucune page récupérée.');
    return;
  }

  if (!currentMetadata) {
    showMessage(errorMessage, 'Aucune page récupérée.');
    return;
  }

  const url = $('url').value.trim();

  try {
    if (!['http:', 'https:'].includes(new URL(url).protocol)) {
      throw new Error('URL invalide.');
    }
  } catch {
    showMessage(errorMessage, 'Veuillez saisir une URL valide.');
    return;
  }

  const payload = {
    reference: {
      type: 'web' as const,

      title: $('title').value.trim(),

      URL: $('url').value.trim(),

      authors: $('authors')
        .value.split(',')
        .map((author) => author.trim())
        .filter(Boolean),

      description: $('description').value.trim(),

      siteName: $('siteName').value.trim(),

      hostname: $('page-domain').innerText.trim(),

      accessDate: Date.now(),
    },
  };

  if (!payload.reference.title) {
    showMessage(errorMessage, 'Le titre est obligatoire.');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Importation...';

  console.log('Importation...');

  try {
    const response = await chrome.runtime.sendMessage<
      { type: string; payload: typeof payload },
      ExtensionResponse<never>
    >({
      type: 'IMPORT_WEB_REFERENCE',
      payload,
    });
    console.log(response);

    if (!response?.success) {
      throw new Error(response?.error || "Erreur lors de l'importation.");
    }

    showMessage(successMessage, 'Référence ajoutée avec succès !');

    submitBtn.textContent = 'Référence ajoutée ✓';
  } catch (error) {
    showMessage(
      errorMessage,
      error instanceof Error ? error.message : "Erreur lors de l'importation.",
    );

    submitBtn.disabled = false;
    submitBtn.textContent = 'Ajouter à mes références';
  }
}

async function isElectronRunning() {
  try {
    const response = await fetch(`${ELECTRON_BRIDGE_URL}/health`, {
      method: 'GET',
    });

    return response.ok;
  } catch (error) {
    console.warn('Biblio electron is not open');
    return false;
  }
}

async function isToolTabOpen() {
  const [biblioToolTab] = await chrome.tabs.query({
    url: [
      'http://localhost:9000/*',
      'http://localhost:9200/*',
      'https://biblio-references-tool.onrender.com/*',
    ],
  });

  return biblioToolTab;
}

function displayPopupStatus(biblioToolTab: chrome.tabs.Tab | undefined, isBiblioRunning: boolean) {
  if (biblioToolTab || isBiblioRunning) {
    $('connection-status').textContent = 'Connected';
  } else {
    $('connection-status').classList.toggle('status-disconnected');
    $('status-dot').classList.toggle('status-dot-disconnected');
    $('connection-status').textContent = 'Disconnected';
    hideForm('Open biblio tool to be connected and use !');
  }
}

// eslint-disable-next-line @typescript-eslint/no-misused-promises
document.addEventListener('DOMContentLoaded', async () => {
  const isBiblioRunning = await isElectronRunning();
  const biblioToolTab = await isToolTabOpen();

  displayPopupStatus(biblioToolTab, isBiblioRunning);
});

// Fermeture du popup
$('cancel-btn').addEventListener('click', () => {
  window.close();
});

// Démarrage
void init();
