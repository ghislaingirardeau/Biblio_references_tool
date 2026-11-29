// ==========================================
// MESSAGES DU CONTENT SCRIPT
// ==========================================

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  // ==========================================
  // CAPTURE DE L'ÉCRAN
  // ==========================================

  if (message.type === 'CAPTURE_SCREEN') {
    if (!sender.tab?.id) {
      return;
    }

    try {
      const image = await chrome.tabs.captureVisibleTab(sender.tab.windowId, {
        format: 'png',
      });

      await chrome.tabs.sendMessage(sender.tab.id, {
        type: 'SCREEN_CAPTURED',
        image,
      });
    } catch (error) {
      console.error('Erreur capture écran :', error);
    }

    return;
  }

  // ==========================================
  // ENVOI DE L'IMAGE VERS QUASAR - SEND TO CHROME TAB
  // ==========================================

  if (message.type === 'SEND_TO_QUASAR') {
    const { image, hostname, href } = message;

    if (!image) {
      return;
    }

    const tabs = await chrome.tabs.query({
      url: [
        'http://localhost:9000/*',
        'http://localhost:9200/*',
        'https://biblio-references-tool.onrender.com/*',
      ],
    });

    // IF TAB BIBLIO FOUND => SEND TO IT AND STOP

    if (tabs.length) {
      const biblioTab = tabs[0];
      chrome.tabs.sendMessage(biblioTab.id, {
        type: 'SCREENSHOT_FOR_QUASAR',
        image,
        hostname,
        href,
      });
      return;
    }

    // ELSE TRY TO SEND TO BIBLIO ELECTRON

    try {
      const payload = {
        quote: {
          image,
          hostname,
          href,
        },
      };
      await importWebReference(payload);

      console.log('Capture envoyée à Quasar');
    } catch (error) {
      console.error('Impossible de contacter Quasar :', error);
    }

    return;
  }

  // ==========================================
  // TEXTE SÉLECTIONNÉ - SEND TO CHROME TAB OR ELECTRON
  // ==========================================

  if (message.type === 'SEND_SELECTED_TEXT') {
    console.log('SEND_SELECTED_TEXT from background.js');

    const { text, hostname, href } = message;

    if (!text) {
      console.warn('Aucun texte reçu');
      return;
    }

    // Cherche ton application Biblio Tool
    const tabs = await chrome.tabs.query({
      url: [
        'http://localhost:9200/*',
        'http://localhost:9000/*',
        'https://biblio-references-tool.onrender.com/*',
      ],
    });

    // IF TAB BIBLIO FOUND => SEND TO IT AND STOP

    if (tabs.length) {
      const biblioTab = tabs[0];
      chrome.tabs.sendMessage(biblioTab.id, {
        type: 'SELECTED_TEXT_FOR_QUASAR',
        text,
        hostname,
        href,
      });
      return;
    }

    // ELSE TRY TO SEND TO BIBLIO ELECTRON

    try {
      const payload = {
        quote: {
          text,
          hostname,
          href,
        },
      };
      await importWebReference(payload);
    } catch (error) {
      console.error('Impossible de contacter Biblio Tool :', error);
    }

    return;
  }

  // ==========================================
  // SEND WEB REFERENCE TO LOCAL ELECTRON SERVER
  // ==========================================
  if (message.type === 'IMPORT_WEB_REFERENCE') {
    const payload = message.payload;

    console.log('data web reçu dans background:', payload);

    try {
      const result = await importWebReference(payload);

      sendResponse({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('Erreur importation:', error);
      const errorMessage =
        error.message === 'Failed to fetch' ? 'Open Biblio Tool App' : error.message;
      sendResponse({
        success: false,
        error: error instanceof Error ? errorMessage : 'Erreur inconnue',
      });
    }

    return true;
  }
});

/* http://127.0.0.1:32145 est un serveur local créer par l'application ELectron */

import { ELECTRON_BRIDGE_URL } from './popup/variables.js';

async function importWebReference(payload) {
  console.log('payload to importWebReference', payload);

  const response = await fetch(`${ELECTRON_BRIDGE_URL}/import-reference`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || 'Erreur de transmission vers Electron.');
  }

  return result;
}

// ==========================================
// RACCOURCIS CLAVIER
// ==========================================

/* chrome.commands.onCommand.addListener(async (command) => {
  console.log('Commande reçue :', command);

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  // ==========================================
  // CAPTURE IMAGE
  // ==========================================

  if (command === 'start-capture') {
    if (!tab?.id) {
      return;
    }

    try {
      await chrome.tabs.sendMessage(tab.id, {
        type: 'START_CAPTURE',
      });
    } catch (error) {
      console.error('Impossible de démarrer la capture :', error);
    }

    return;
  }

  // ==========================================
  // TEXTE SÉLECTIONNÉ
  // ==========================================

  if (command === 'send-selected-text') {
    if (!tab?.id) {
      return;
    }

    try {
      await chrome.tabs.sendMessage(tab.id, {
        type: 'GET_SELECTED_TEXT',
      });
    } catch (error) {
      console.error('❌ Impossible de récupérer la sélection');
      console.error('Erreur complète :', error);
      console.error('Onglet concerné :', tab);
    }

    return;
  }
}); */
