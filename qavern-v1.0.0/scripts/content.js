// ==================== CONTENT.JS ====================
// Coordinador principal de módulos para Qavern
// Gestiona la comunicación entre módulos y eventos globales
// =====================================================

/**
 * Clase principal que coordina todos los módulos de la extensión
 * Gestiona: Selector Generator, Form Filler y Text Comparator
 */
class QavernCoordinator {
  constructor() {
    this.modules = {};
    this.isInitialized = false;
    this.initialize();
  }

  /**
   * Inicializa el coordinador y carga todos los módulos
   */
  async initialize() {
    try {
      // Esperar a que todos los módulos estén disponibles
      await this.loadModules();
      
      // Configurar event listeners globales
      this.setupGlobalListeners();
      
      this.isInitialized = true;
      console.log('✅ Qavern inicializado correctamente');
    } catch (error) {
      console.error('❌ Error inicializando Qavern:', error);
    }
  }

  /**
   * Carga y referencia todos los módulos disponibles
   * @returns {Promise} Promesa que se resuelve cuando todos los módulos están cargados
   */
  async loadModules() {
    return new Promise((resolve) => {
      const checkModules = () => {
        // Verificar que todos los módulos estén disponibles en window
        if (window.selectorGenerator && window.formFiller && window.textComparator) {
          this.modules.selectorGenerator = window.selectorGenerator;
          this.modules.formFiller = window.formFiller;
          this.modules.textComparator = window.textComparator;
          resolve();
        } else {
          // Reintentar cada 50ms hasta que estén disponibles
          setTimeout(checkModules, 50);
        }
      };
      checkModules();
    });
  }

  /**
   * Configura los event listeners globales de la aplicación
   * Gestiona mensajes del background script y eventos del DOM
   */
  setupGlobalListeners() {
    // ========== LISTENER PRINCIPAL DE MENSAJES ==========
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      console.log('📨 Mensaje recibido en coordinador:', request);

      // Ping general para verificar estado
      if (request.action === 'ping') {
        sendResponse({
          status: 'ready',
          modules: {
            selectorGenerator: !!this.modules.selectorGenerator,
            formFiller: !!this.modules.formFiller,
            textComparator: !!this.modules.textComparator
          }
        });
        return true;
      }

      // Delegar acciones a módulos específicos
      // (Cada módulo tiene su propio listener, este es solo para coordinación)
      
      if (['copyId', 'copyName', 'copyXpath', 'copyCss'].includes(request.action)) {
        // Los selectores ya tienen su propio listener
        return false;
      }

      if (['fillFormData', 'clearFormData'].includes(request.action)) {
        // Los formularios ya tienen su propio listener
        return false;
      }

      if (['captureSelectedText', 'openTextComparator'].includes(request.action)) {
        // El comparador de texto ya tiene su propio listener
        return false;
      }

      sendResponse({ status: 'unknown-action' });
      return true;
    });

    // ========== COMPARTIR ELEMENTO SELECCIONADO ==========
    // Cuando se hace click derecho, compartir el elemento entre módulos
    document.addEventListener('contextmenu', (event) => {
      this.shareSelectedElement(event.target);
    }, true);

    // ========== COMPARTIR TEXTO SELECCIONADO ==========
    // Cuando se selecciona texto, notificar al comparador
    document.addEventListener('mouseup', (event) => {
      this.shareSelectedText(event);
    });
  }

  /**
   * Comparte el elemento seleccionado con todos los módulos
   * @param {HTMLElement} element - Elemento HTML sobre el que se hizo click derecho
   */
  shareSelectedElement(element) {
    if (this.modules.selectorGenerator) {
      this.modules.selectorGenerator.lastRightClickedElement = element;
    }
    if (this.modules.formFiller) {
      this.modules.formFiller.lastRightClickedElement = element;
    }
    if (this.modules.textComparator) {
      this.modules.textComparator.lastRightClickedElement = element;
    }
  }

  /**
   * Comparte el texto seleccionado con el comparador de texto
   * @param {Event} event - Evento de selección de texto
   */
  shareSelectedText(event) {
    if (this.modules.textComparator) {
      this.modules.textComparator.handleTextSelection(event);
    }
  }

  // ========== MÉTODOS DE UTILIDAD PARA ACCESO EXTERNO ==========

  /**
   * Obtiene el elemento actualmente seleccionado
   * @returns {HTMLElement|null} Elemento seleccionado o null
   */
  getSelectedElement() {
    return this.modules.selectorGenerator?.lastRightClickedElement ||
           this.modules.formFiller?.lastRightClickedElement ||
           this.modules.textComparator?.lastRightClickedElement ||
           null;
  }

  /**
   * Genera un selector para un elemento específico
   * @param {HTMLElement} element - Elemento para el cual generar selector
   * @param {string} type - Tipo de selector ('css', 'xpath', 'id', 'name')
   * @returns {string|null} Selector generado o null
   */
  getSelectorFor(element, type = 'css') {
    if (!this.modules.selectorGenerator) return null;

    const generator = this.modules.selectorGenerator;
    generator.lastRightClickedElement = element;

    switch (type) {
      case 'css':
        return generator.generateCSSSelector(element);
      case 'xpath':
        return generator.generateXPath(element);
      case 'id':
        return generator.getElementId(element);
      case 'name':
        return generator.getElementName(element);
      default:
        return generator.generateCSSSelector(element);
    }
  }

  /**
   * Llena un formulario con datos de prueba
   * @param {HTMLFormElement|null} formElement - Formulario a llenar (opcional)
   * @returns {boolean} True si se llenó correctamente
   */
  fillForm(formElement = null) {
    if (!this.modules.formFiller) return false;

    if (formElement) {
      this.modules.formFiller.lastRightClickedElement = formElement;
    }

    this.modules.formFiller.fillFormWithTestData();
    return true;
  }

  /**
   * Captura texto para comparación
   * @returns {boolean} True si se capturó correctamente
   */
  captureTextForComparison() {
    if (!this.modules.textComparator) return false;

    this.modules.textComparator.captureSelectedText();
    return true;
  }

  /**
   * Compara dos textos con opciones personalizadas
   * @param {string} text1 - Texto original
   * @param {string} text2 - Texto a comparar
   * @param {Object} options - Opciones de comparación
   * @returns {Object|null} Resultado de la comparación
   */
  compareTexts(text1, text2, options = {}) {
    if (!this.modules.textComparator) return null;

    return this.modules.textComparator.compareTexts(text1, text2, options);
  }
}

// ========== INICIALIZACIÓN ==========
// Inicializar Qavern cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.qavernCoordinator = new QavernCoordinator();
  });
} else {
  window.qavernCoordinator = new QavernCoordinator();
}

// Exponer API global para otros scripts
window.QavernCoordinator = QavernCoordinator;
