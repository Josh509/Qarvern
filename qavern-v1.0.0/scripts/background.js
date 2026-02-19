// ==================== BACKGROUND.JS ====================
// Service Worker para la extensión Qavern
// Gestiona el menú contextual y la comunicación entre componentes
// ========================================================

/**
 * Inicialización de la extensión
 * Se ejecuta cuando la extensión es instalada o actualizada
 */
chrome.runtime.onInstalled.addListener(() => {
  // Crear menú contextual principal
  chrome.contextMenus.create({
    id: "qa-suite-main",
    title: "Qavern",
    contexts: ["all"]
  });

  // ========== OPCIONES DE SELECTOR ==========
  chrome.contextMenus.create({
    id: "copyId",
    title: "Obtener ID",
    parentId: "qa-suite-main",
    contexts: ["all"]
  });

  chrome.contextMenus.create({
    id: "copyName",
    title: "Obtener Name",
    parentId: "qa-suite-main",
    contexts: ["all"]
  });

  chrome.contextMenus.create({
    id: "copyCss",
    title: "Obtener CSS Selector",
    parentId: "qa-suite-main",
    contexts: ["all"]
  });

  chrome.contextMenus.create({
    id: "copyXpath",
    title: "Obtener XPath",
    parentId: "qa-suite-main",
    contexts: ["all"]
  });

  // Separador visual
  chrome.contextMenus.create({
    id: "separator1",
    type: "separator",
    parentId: "qa-suite-main",
    contexts: ["all"]
  });

  // ========== OPCIONES DE FORMULARIO ==========
  chrome.contextMenus.create({
    id: "fill-form",
    title: "Llenar Formulario",
    parentId: "qa-suite-main",
    contexts: ["all"]
  });

  chrome.contextMenus.create({
    id: "clear-form",
    title: "Borrar Formulario",
    parentId: "qa-suite-main",
    contexts: ["all"]
  });

  // Separador visual
  chrome.contextMenus.create({
    id: "separator2",
    type: "separator",
    parentId: "qa-suite-main",
    contexts: ["all"]
  });

  // ========== COMPARADOR DE TEXTO ==========
  chrome.contextMenus.create({
    id: "qa-text-comparator",
    title: "Comparador de Texto",
    parentId: "qa-suite-main",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: "capture-selected-text",
    title: "Enviar al Comparador",
    parentId: "qa-text-comparator",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: "open-text-comparator",
    title: "Abrir Comparador",
    parentId: "qa-text-comparator",
    contexts: ["all"]
  });

  // Separador visual
  chrome.contextMenus.create({
    id: "separator3",
    type: "separator",
    parentId: "qa-suite-main",
    contexts: ["all"]
  });

  // ========== FUNCIONALIDADES FUTURAS ==========
  chrome.contextMenus.create({
    id: "qa-color-picker",
    title: "Color Picker (Próximamente)",
    parentId: "qa-suite-main",
    contexts: ["all"],
    enabled: false
  });
});

/**
 * Verifica e inyecta el content script si es necesario
 * @param {number} tabId - ID de la pestaña donde se inyectará el script
 * @returns {Promise<boolean>} - True si el script está listo, false en caso de error
 */
async function ensureContentScript(tabId) {
  try {
    // Intentar hacer ping al content script
    await chrome.tabs.sendMessage(tabId, { action: 'ping' });
    return true; // Content script ya está inyectado
  } catch (error) {
    // Content script no está inyectado, proceder a inyectar
    console.log('Inyectando content scripts...');
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: [
          'scripts/selector-generator.js', 
          'scripts/form-filler.js', 
          'scripts/text-comparator.js', 
          'scripts/content.js'
        ]
      });
      
      // Esperar a que los scripts se inicialicen
      await new Promise(resolve => setTimeout(resolve, 200));
      return true;
    } catch (injectError) {
      console.error('Error inyectando content script:', injectError);
      return false;
    }
  }
}

/**
 * Maneja los clicks en el menú contextual
 * Delega las acciones a los módulos correspondientes
 */
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  // Asegurar que el content script esté inyectado
  const scriptReady = await ensureContentScript(tab.id);

  if (!scriptReady) {
    console.error('No se pudo inyectar el content script');
    return;
  }

  // Enviar mensaje según la acción seleccionada
  try {
    // Acciones de selector
    if (['copyId', 'copyName', 'copyCss', 'copyXpath'].includes(info.menuItemId)) {
      await chrome.tabs.sendMessage(tab.id, {
        action: info.menuItemId
      });
    } 
    // Acciones de formulario
    else if (info.menuItemId === 'fill-form') {
      await chrome.tabs.sendMessage(tab.id, {
        action: 'fillFormData'
      });
    } else if (info.menuItemId === 'clear-form') {
      await chrome.tabs.sendMessage(tab.id, {
        action: 'clearFormData'
      });
    } 
    // Acciones de comparador de texto
    else if (info.menuItemId === 'capture-selected-text') {
      await chrome.tabs.sendMessage(tab.id, {
        action: 'captureSelectedText'
      });
    } else if (info.menuItemId === 'open-text-comparator') {
      await chrome.tabs.sendMessage(tab.id, {
        action: 'openTextComparator'
      });
    }
  } catch (error) {
    console.error('Error enviando mensaje:', error);
  }
});
