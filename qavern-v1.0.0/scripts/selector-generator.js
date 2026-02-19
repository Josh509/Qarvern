// ==================== SELECTOR-GENERATOR.JS ====================
// Módulo de generación de selectores para Qavern
// Genera selectores CSS, XPath, ID y Name para elementos HTML
// Optimizado para testing y automatización QA
// ===============================================================

/**
 * Clase principal para generar selectores de elementos HTML
 * Soporta: ID, Name, CSS Selector y XPath
 */
class SelectorGenerator {
  constructor() {
    /** @type {HTMLElement|null} Último elemento sobre el que se hizo click derecho */
    this.lastRightClickedElement = null;
    
    this.setupEventListeners();
    console.log('✅ Selector Generator inicializado');
  }

  // ========== CONFIGURACIÓN DE EVENT LISTENERS ==========

  /**
   * Configura los listeners de eventos para el módulo
   * Escucha: click derecho, mensajes del background script
   */
  setupEventListeners() {
    // Capturar elemento al hacer click derecho
    document.addEventListener('contextmenu', (event) => {
      this.lastRightClickedElement = event.target;
      this.highlightElement(event.target);
    }, true);

    // Escuchar solicitudes del background script
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      // Responder a ping de verificación
      if (request.action === 'ping') {
        sendResponse({ status: 'selector-ready' });
        return;
      }

      // Procesar solicitudes de selectores
      if (['copyId', 'copyName', 'copyXpath', 'copyCss'].includes(request.action)) {
        this.handleSelectorRequest(request.action);
        sendResponse({ status: 'processed' });
      }
    });
  }

  /**
   * Resalta visualmente el elemento seleccionado
   * @param {HTMLElement} element - Elemento a resaltar
   */
  highlightElement(element) {
    const originalOutline = element.style.outline;
    const originalOutlineOffset = element.style.outlineOffset;

    // Aplicar resaltado temporal
    element.style.outline = '1px solid #ea580c';
    element.style.outlineOffset = '1px';
    element.style.transition = 'outline 0.2s ease';

    // Remover resaltado después de 2 segundos
    setTimeout(() => {
      element.style.outline = originalOutline;
      element.style.outlineOffset = originalOutlineOffset;
    }, 2000);
  }

  // ========== FUNCIONES PRINCIPALES DE SELECTORES ==========

  /**
   * Obtiene un elemento HTML válido (evita SVG)
   * @param {HTMLElement} element - Elemento a validar
   * @returns {HTMLElement} Elemento HTML válido
   */
  getValidElement(element) {
    let current = element;
    while (current && current.nodeType === Node.ELEMENT_NODE) {
      if (!(current instanceof SVGElement)) {
        return current;
      }
      current = current.parentElement;
    }
    return element;
  }

  /**
   * Procesa la solicitud de selector y lo copia al portapapeles
   * @param {string} action - Tipo de acción: 'copyId', 'copyName', 'copyXpath', 'copyCss'
   */
  async handleSelectorRequest(action) {
    if (!this.lastRightClickedElement) {
      this.showToast('❌ No hay elemento seleccionado', true);
      return;
    }

    const element = this.getValidElement(this.lastRightClickedElement);
    let result = '';
    let isWarning = false;

    try {
      // Generar selector según el tipo solicitado
      switch(action) {
        case 'copyId':
          result = this.getElementId(element);
          isWarning = result.includes("no tiene atributo 'id'");
          break;
        case 'copyName':
          result = this.getElementName(element);
          isWarning = result.includes("no tiene atributo 'name'");
          break;
        case 'copyXpath':
          result = this.generateXPath(element);
          break;
        case 'copyCss':
          result = this.generateCSSSelector(element);
          break;
      }

      await this.copyToClipboard(result, action, isWarning);
    } catch (error) {
      console.error('❌ Error procesando selector:', error);
      this.showToast('❌ Error al procesar elemento', true);
    }
  }

  // ========== GENERADORES DE SELECTORES ==========

  /**
   * Obtiene el atributo ID del elemento
   * @param {HTMLElement} element - Elemento del cual extraer el ID
   * @returns {string} ID del elemento o mensaje descriptivo si no tiene
   */
  getElementId(element) {
    const id = element.id;
    if (id && id.trim() !== '') {
      return id;
    } else {
      // Construir mensaje descriptivo si no tiene ID
      const tagName = element.tagName.toLowerCase();
      const className = element.className ? ` con clase "${element.className.split(' ')[0]}"` : '';
      const type = element.type ? ` tipo="${element.type}"` : '';
      return `<${tagName}>${className}${type} no tiene atributo 'id'`;
    }
  }

  /**
   * Obtiene el atributo name del elemento
   * @param {HTMLElement} element - Elemento del cual extraer el name
   * @returns {string} Name del elemento o mensaje descriptivo si no tiene
   */
  getElementName(element) {
    const nameAttribute = element.name;
    if (nameAttribute && nameAttribute.trim() !== '') {
      return nameAttribute;
    } else {
      // Construir mensaje descriptivo si no tiene name
      const tagName = element.tagName.toLowerCase();
      const id = element.id ? ` id="${element.id}"` : '';
      const className = element.className ? ` clase="${element.className.split(' ')[0]}"` : '';
      const type = element.type ? ` tipo="${element.type}"` : '';
      const placeholder = element.placeholder ? ` placeholder="${element.placeholder}"` : '';
      return `<${tagName}>${id}${className}${type}${placeholder} no tiene atributo 'name'`;
    }
  }

  /**
   * Genera un selector CSS único y robusto para el elemento
   * @param {HTMLElement} element - Elemento para el cual generar el selector
   * @returns {string} Selector CSS único
   */
  generateCSSSelector(element) {
    // Si tiene ID único, usarlo directamente
    if (element.id && document.querySelectorAll(`#${CSS.escape(element.id)}`).length === 1) {
      return `#${CSS.escape(element.id)}`;
    }

    // Construir selector único paso a paso
    const path = [];
    let currentElement = element;

    while (currentElement && currentElement !== document.body) {
      let selector = currentElement.tagName.toLowerCase();

      // Agregar clases si existen
      if (currentElement.classList.length > 0) {
        const classes = Array.from(currentElement.classList)
          .filter(cls => cls && !cls.includes(' '))
          .map(cls => `.${CSS.escape(cls)}`)
          .join('');
        selector += classes;
      }

      // Agregar atributos únicos
      const uniqueAttributes = this.getUniqueAttributes(currentElement);
      if (uniqueAttributes) {
        selector += uniqueAttributes;
      }

      // Si el selector no es único, agregar nth-child
      if (currentElement.parentElement) {
        const siblings = Array.from(currentElement.parentElement.children);
        const sameTagSiblings = siblings.filter(s => s.tagName === currentElement.tagName);

        if (sameTagSiblings.length > 1) {
          const index = sameTagSiblings.indexOf(currentElement) + 1;
          selector += `:nth-child(${index})`;
        }
      }

      path.unshift(selector);
      currentElement = currentElement.parentElement;
    }

    return path.join(' > ');
  }

  /**
   * Obtiene atributos únicos del elemento para testing
   * Busca: data-testid, data-test, data-cy, role, type, placeholder, name
   * @param {HTMLElement} element - Elemento a analizar
   * @returns {string} Cadena con atributos en formato selector
   */
  getUniqueAttributes(element) {
    const uniqueAttrs = [];
    const attributes = ['data-testid', 'data-test', 'data-cy', 'role', 'type', 'placeholder', 'name'];

    for (const attr of attributes) {
      const value = element.getAttribute(attr);
      if (value) {
        uniqueAttrs.push(`[${attr}="${CSS.escape(value)}"]`);
      }
    }

    return uniqueAttrs.join('');
  }

  /**
   * Genera un XPath único para el elemento
   * @param {HTMLElement} element - Elemento para el cual generar el XPath
   * @returns {string} XPath del elemento
   */
  generateXPath(element) {
    // Si tiene ID único, usar XPath directo
    if (element.id && document.querySelectorAll(`#${CSS.escape(element.id)}`).length === 1) {
      return `//*[@id="${element.id}"]`;
    }

    const path = [];
    let currentElement = element;

    while (currentElement && currentElement !== document.documentElement) {
      const tagName = currentElement.tagName.toLowerCase();

      if (currentElement.parentElement) {
        const siblings = Array.from(currentElement.parentElement.children)
          .filter(e => e.tagName === currentElement.tagName);

        if (siblings.length === 1) {
          path.unshift(tagName);
        } else {
          const index = siblings.indexOf(currentElement) + 1;
          path.unshift(`${tagName}[${index}]`);
        }
      } else {
        path.unshift(tagName);
      }

      currentElement = currentElement.parentElement;
    }

    return '/' + path.join('/');
  }

  // ========== UTILIDADES ==========

  /**
   * Copia texto al portapapeles y muestra notificación
   * @param {string} text - Texto a copiar
   * @param {string} action - Acción que generó el texto
   * @param {boolean} isWarning - Si es una advertencia
   */
  async copyToClipboard(text, action, isWarning = false) {
    try {
      await navigator.clipboard.writeText(text);
      const actionName = this.getActionName(action);

      if (isWarning && (text.includes("no tiene atributo 'id'") || text.includes("no tiene atributo 'name'"))) {
        this.showToast(`⚠️ ${text}`, true);
      } else if (isWarning) {
        this.showToast(`⚠️ ${actionName}: Revisar información copiada`, true);
      } else {
        this.showToast(`✅ ${actionName} copiado exitosamente`);
      }
    } catch (err) {
      console.error('❌ Error copiando al portapapeles:', err);
      this.showToast('❌ Error accediendo al portapapeles', true);
    }
  }

  /**
   * Obtiene el nombre legible de una acción
   * @param {string} action - Acción a convertir
   * @returns {string} Nombre legible de la acción
   */
  getActionName(action) {
    const names = {
      'copyId': 'ID',
      'copyName': 'Name',
      'copyXpath': 'XPath',
      'copyCss': 'CSS Selector'
    };
    return names[action] || action;
  }

  // ========== INTERFAZ DE USUARIO ==========

  /**
   * Muestra un toast de notificación temporal
   * @param {string} message - Mensaje a mostrar
   * @param {boolean} isWarning - Si es una advertencia (cambia color)
   */
  showToast(message, isWarning = false) {
    // Remover toast anterior si existe
    const existingToast = document.querySelector('.qavern-toast');
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = 'qavern-toast';
    toast.textContent = message;

    // Colores según el tipo de mensaje
    const bgColorSuccess = '#d1fae5';
    const textColorSuccess = '#047857';
    const borderColorSuccess = '#059669';

    const bgColorWarning = '#fef3c7';
    const textColorWarning = '#b45309';
    const borderColorWarning = '#d97706';

    const bgColor = isWarning ? bgColorWarning : bgColorSuccess;
    const textColor = isWarning ? textColorWarning : textColorSuccess;
    const borderColor = isWarning ? borderColorWarning : borderColorSuccess;

    // Estilos del toast
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${bgColor};
      color: ${textColor};
      padding: 16px 24px;
      border-radius: 8px;
      border-left: 4px solid ${borderColor};
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      font-weight: 600;
      box-shadow: 0 10px 25px rgba(0,0,0,0.2);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      max-width: 350px;
      word-wrap: break-word;
      line-height: 1.4;
      opacity: 0;
      transform: translateX(100%);
    `;

    document.body.appendChild(toast);

    // Animación de entrada
    requestAnimationFrame(() => {
      toast.style.transform = 'translateX(0)';
      toast.style.opacity = '1';
    });

    // Remover después del tiempo apropiado
    const duration = isWarning ? 5000 : 3000;
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.remove();
        }
      }, 300);
    }, duration);
  }
}

// ========== INICIALIZACIÓN ==========
// Crear instancia global del generador de selectores
window.selectorGenerator = new SelectorGenerator();
