// ==================== FORM-FILLER.JS ====================
// Módulo para llenado de formularios - Qavern

class FormFiller {
  constructor() {
    this.lastRightClickedElement = null;
    this.excludedInputTypes = ['submit', 'button', 'reset', 'file', 'image', 'hidden'];
    this.generatedPasswords = new Map();
    this.currentForm = null;

    this.setupEventListeners();
    this.initializeFakeData();
    console.log('Form Filler inicializado');
  }

  // ========== EVENT LISTENERS ==========
  setupEventListeners() {
    // Compartir el elemento del click derecho con selector generator
    document.addEventListener('contextmenu', (event) => {
      this.lastRightClickedElement = event.target;
    }, true);

    // Escuchar mensajes del background script para formularios
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'ping') {
        sendResponse({ status: 'form-filler-ready' });
        return;
      }

      if (request.action === 'fillFormData') {
        const result = this.fillFormWithTestData();
        sendResponse({
          status: 'processed',
          fillStats: result // Incluir estadísticas de llenado
        });
      } else if (request.action === 'clearFormData') {
        this.clearFormData();
        sendResponse({ status: 'processed' });
      }
    });
  }

  // ========== INICIALIZACIÓN DE DATOS FALSOS ==========
  initializeFakeData() {
    this.fakeData = {
      names: {
        first: ['Carlos', 'María', 'José', 'Ana', 'Luis', 'Carmen', 'Miguel', 'Isabel', 'Antonio', 'Pilar'],
        last: ['García', 'Rodríguez', 'González', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez', 'Martín']
      },
      emails: {
        domains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'test.com', 'ejemplo.cl']
      },
      addresses: {
        streets: ['Av. Libertador', 'Calle Principal', 'Pasaje Los Álamos', 'Av. Providencia', 'Calle Moneda'],
        numbers: () => Math.floor(Math.random() * 9999) + 1,
        cities: ['Santiago', 'Valparaíso', 'Concepción', 'La Serena', 'Antofagasta', 'Temuco'],
        countries: ['Chile', 'Argentina', 'Perú', 'Colombia', 'España', 'México']
      },
      phones: {
        prefixes: ['+56 9', '+56 2', '+54 9', '+57', '+51 9'],
        generate: () => {
          const prefixes = ['+56 9', '+56 2', '+54 9', '+57', '+51 9'];
          const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
          const number = Math.floor(Math.random() * 90000000) + 10000000;
          return `${prefix} ${number}`;
        }
      },
      companies: ['TechCorp', 'Innovación SA', 'Desarrollo Pro', 'WebSolutions', 'DataTech', 'CloudServices'],
      websites: ['https://ejemplo.com', 'https://test-site.cl', 'https://demo.net', 'https://prueba.org'],
      loremWords: [
        'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
        'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
        'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud'
      ]
    };
  }

  // ========== FUNCIONES DE LLENADO DE FORMULARIOS ==========
  fillFormWithTestData() {
    console.log('Iniciando llenado de formulario...');

    const element = this.lastRightClickedElement;

    if (!element) {
      this.showToast('❌ No hay elemento seleccionado', true);
      return { totalFields: 0, filledFields: 0, skippedFields: 0 };
    }

    try {
      const isForm = element.tagName.toLowerCase() === 'form';
      const isInput = ['input', 'textarea', 'select'].includes(element.tagName.toLowerCase());

      if (isForm) {
        console.log('Llenando formulario completo...');
        return this.fillCompleteForm(element);
      } else if (isInput) {
        console.log('Llenando campo individual...');
        const result = this.fillSingleField(element);
        return {
          totalFields: 1,
          filledFields: result === true ? 1 : 0,
          skippedFields: result === 'skipped' ? 1 : 0
        };
      } else {
        const form = element.closest('form') || element.querySelector('form');
        const inputs = element.querySelectorAll('input, textarea, select');

        if (form) {
          console.log('Encontrado formulario contenedor...');
          return this.fillCompleteForm(form);
        } else if (inputs.length > 0) {
          console.log('Llenando múltiples campos...');
          return this.fillMultipleFields(inputs);
        } else {
          this.showToast('⚠️ No se encontraron campos de formulario', true);
          return { totalFields: 0, filledFields: 0, skippedFields: 0 };
        }
      }
    } catch (error) {
      console.error('Error llenando formulario:', error);
      this.showToast('❌ Error al llenar formulario', true);
      return { totalFields: 0, filledFields: 0, skippedFields: 0 };
    }
  }

  fillCompleteForm(form) {
    const fields = form.querySelectorAll('input, textarea, select');
    let filledCount = 0;
    let skippedCount = 0;
    let totalFields = fields.length;

    console.log(`Procesando ${totalFields} campos...`);

    const formId = this.getFormIdentifier(form);
    this.generatedPasswords.delete(formId);

    const passwordFields = [];
    const confirmFields = [];
    const otherFields = [];

    fields.forEach(field => {
      const detectedType = this.detectFieldType(field);
      if (detectedType === 'password') {
        passwordFields.push(field);
      } else if (detectedType === 'passwordConfirm') {
        confirmFields.push(field);
      } else {
        otherFields.push(field);
      }
    });

    [...otherFields, ...passwordFields, ...confirmFields].forEach(field => {
      const result = this.fillSingleField(field, false);
      if (result === true) {
        filledCount++;
      } else if (result === 'skipped') {
        skippedCount++;
      }
    });

    const successRate = totalFields > 0 ? Math.round((filledCount / totalFields) * 100) : 100;

    let message = `✅ Formulario llenado: ${filledCount}/${totalFields} campos (${successRate}%)`;
    if (skippedCount > 0) {
      message += ` (${skippedCount} omitidos)`;
    }

    this.showToast(message);
    this.currentForm = form;

    // Enviar datos al popup si está abierto
    chrome.runtime.sendMessage({
      type: "formDataFilled",
      data: this.collectFormData(form)
    }).catch(() => {
      // Popup no está abierto, ignorar error
    });

    // Retornar estadísticas reales
    return {
      totalFields: totalFields,
      filledFields: filledCount,
      skippedFields: skippedCount
    };
  }

  fillSingleField(field, showToast = true) {
    const fieldType = field.type?.toLowerCase() || '';

    if (this.excludedInputTypes.includes(fieldType)) {
      if (showToast) {
        this.showToast(`⭐ Campo omitido: ${fieldType.toUpperCase()} (tipo excluido)`, true);
      }
      return 'skipped';
    }

    if (field.disabled || field.readOnly) {
      if (showToast) this.showToast('⚠️ Campo no editable', true);
      return false;
    }

    const detectedType = this.detectFieldType(field);
    const fakeValue = this.generateFakeValue(detectedType, field);

    if (fakeValue !== null) {
      this.setFieldValue(field, fakeValue);
      this.triggerFieldEvents(field);

      if (showToast) {
        this.showToast(`✅ Campo llenado: ${detectedType} = "${fakeValue}"`);
      }
      return true;
    } else {
      if (showToast) {
        this.showToast(`⚠️ Tipo de campo no soportado: ${fieldType || field.tagName}`, true);
      }
      return false;
    }
  }

  fillMultipleFields(fields) {
    let filledCount = 0;
    let skippedCount = 0;
    let totalFields = fields.length;

    fields.forEach(field => {
      const result = this.fillSingleField(field, false);
      if (result === true) {
        filledCount++;
      } else if (result === 'skipped') {
        skippedCount++;
      }
    });

    const successRate = totalFields > 0 ? Math.round((filledCount / totalFields) * 100) : 100;

    let message = `✅ Campos llenados: ${filledCount}/${totalFields} (${successRate}%)`;
    if (skippedCount > 0) {
      message += ` (${skippedCount} omitidos)`;
    }

    this.showToast(message);

    return {
      totalFields: totalFields,
      filledFields: filledCount,
      skippedFields: skippedCount
    };
  }

  detectFieldType(field) {
    const tagName = field.tagName.toLowerCase();
    const type = field.type?.toLowerCase() || '';
    const name = field.name?.toLowerCase() || '';
    const id = field.id?.toLowerCase() || '';
    const placeholder = field.placeholder?.toLowerCase() || '';
    const className = field.className?.toLowerCase() || '';

    if (this.excludedInputTypes.includes(type)) {
      return null;
    }

    const indicators = `${type} ${name} ${id} ${placeholder} ${className}`.toLowerCase();

    if (type === 'password' && this.isPasswordConfirmField(field)) {
      return 'passwordConfirm';
    }

    if (type === 'password' || indicators.includes('password') || indicators.includes('contraseña')) {
      return 'password';
    }

    if (type === 'email' || indicators.includes('email') || indicators.includes('correo')) {
      return 'email';
    }
    if (type === 'tel' || indicators.includes('phone') || indicators.includes('telefono') || indicators.includes('celular')) {
      return 'phone';
    }
    if (type === 'url' || indicators.includes('website') || indicators.includes('sitio')) {
      return 'url';
    }
    if (type === 'date' || indicators.includes('fecha') || indicators.includes('birth')) {
      return 'date';
    }
    if (type === 'number' || indicators.includes('edad') || indicators.includes('age') || indicators.includes('cantidad')) {
      return 'number';
    }
    if (indicators.includes('nombre') || indicators.includes('name') || indicators.includes('first')) {
      return 'firstName';
    }
    if (indicators.includes('apellido') || indicators.includes('last') || indicators.includes('surname')) {
      return 'lastName';
    }
    if (indicators.includes('company') || indicators.includes('empresa') || indicators.includes('organization')) {
      return 'company';
    }
    if (indicators.includes('address') || indicators.includes('direccion') || indicators.includes('street')) {
      return 'address';
    }
    if (indicators.includes('city') || indicators.includes('ciudad')) {
      return 'city';
    }
    if (indicators.includes('country') || indicators.includes('pais')) {
      return 'country';
    }
    if (tagName === 'textarea' || indicators.includes('message') || indicators.includes('comment') || indicators.includes('description')) {
      return 'longText';
    }
    if (tagName === 'select') {
      return 'select';
    }
    if (type === 'checkbox') {
      return 'checkbox';
    }
    if (type === 'radio') {
      return 'radio';
    }

    return 'text';
  }

  generateFakeValue(fieldType, field) {
    if (fieldType === null) return null;

    const random = (arr) => arr[Math.floor(Math.random() * arr.length)];

    switch (fieldType) {
      case 'email':
        const firstName = random(this.fakeData.names.first);
        const lastName = random(this.fakeData.names.last);
        const domain = random(this.fakeData.emails.domains);

        // Normalizar nombres para email (sin tildes, ñ, espacios)
        const cleanFirstName = this.normalizeForEmail(firstName);
        const cleanLastName = this.normalizeForEmail(lastName);

        return `${cleanFirstName}.${cleanLastName}@${domain}`;

      case 'password':
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
        let password = '';
        for (let i = 0; i < 12; i++) {
          password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        const form = field.closest('form');
        const formId = this.getFormIdentifier(form);
        this.generatedPasswords.set(formId, password);
        return password;

      case 'passwordConfirm':
        const confirmForm = field.closest('form');
        const confirmFormId = this.getFormIdentifier(confirmForm);
        return this.generatedPasswords.get(confirmFormId) || this.generateDefaultPassword();

      case 'phone':
        return this.fakeData.phones.generate();

      case 'url':
        return random(this.fakeData.websites);

      case 'date':
        const start = new Date(1994, 0, 1);
        const end = new Date();
        const randomDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
        return randomDate.toISOString().split('T')[0];

      case 'number':
        const min = parseInt(field.min) || 1;
        const max = parseInt(field.max) || 100;
        return Math.floor(Math.random() * (max - min + 1)) + min;

      case 'firstName':
        return random(this.fakeData.names.first);

      case 'lastName':
        return random(this.fakeData.names.last);

      case 'company':
        return random(this.fakeData.companies);

      case 'address':
        const street = random(this.fakeData.addresses.streets);
        const number = this.fakeData.addresses.numbers();
        return `${street} ${number}`;

      case 'city':
        return random(this.fakeData.addresses.cities);

      case 'country':
        return random(this.fakeData.addresses.countries);

      case 'longText':
        const wordCount = Math.floor(Math.random() * 20) + 10;
        const words = [];
        for (let i = 0; i < wordCount; i++) {
          words.push(random(this.fakeData.loremWords));
        }
        return words.join(' ') + '.';

      case 'text':
        const shortWords = this.fakeData.loremWords.slice(0, 10);
        const shortWordCount = Math.floor(Math.random() * 3) + 1;
        const shortText = [];
        for (let i = 0; i < shortWordCount; i++) {
          shortText.push(random(shortWords));
        }
        return shortText.join(' ');

      case 'select':
        return this.handleSelectField(field);

      case 'checkbox':
        return Math.random() > 0.5;

      case 'radio':
        return this.handleRadioField(field);

      default:
        return null;
    }
  }

  // ========== FUNCIONES AUXILIARES ==========
  isPasswordConfirmField(field) {
    const indicators = [
      field.name?.toLowerCase() || '',
      field.id?.toLowerCase() || '',
      field.placeholder?.toLowerCase() || '',
      field.className?.toLowerCase() || ''
    ].join(' ');

    const confirmPatterns = [
      'confirm', 'repeat', 'verification', 'verify',
      'confirmar', 'repetir', 'verificar', 'confirma'
    ];

    return confirmPatterns.some(pattern => indicators.includes(pattern));
  }

  generateDefaultPassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

normalizeForEmail(text) {
  // Usar la API nativa de JavaScript para normalizar
  return text
    .toLowerCase()
    .normalize('NFD') // Descomponer caracteres acentuados
    .replace(/[\u0300-\u036f]/g, '') // Remover marcas diacríticas
    .replace(/ñ/g, 'n') // Manejar ñ específicamente
    .replace(/[^a-z0-9]/g, '') // Remover todo lo que no sea letra o número
    .trim();
}
  getFormIdentifier(form) {
    if (!form) return 'no-form-' + Date.now();
    return form.id || form.name || form.action || `form-${Array.from(document.forms).indexOf(form)}`;
  }

  handleSelectField(selectField) {
    const options = Array.from(selectField.options);
    const validOptions = options.filter(option => option.value && option.value !== '');
    if (validOptions.length === 0) return null;
    const randomOption = validOptions[Math.floor(Math.random() * validOptions.length)];
    return randomOption.value;
  }

  handleRadioField(radioField) {
    const name = radioField.name;
    if (!name) return true;

    const radioGroup = document.querySelectorAll(`input[type="radio"][name="${name}"]`);
    if (radioGroup.length === 0) return true;

    radioGroup.forEach(radio => radio.checked = false);
    const randomIndex = Math.floor(Math.random() * radioGroup.length);
    radioGroup[randomIndex].checked = true;

    return radioField === radioGroup[randomIndex];
  }

  setFieldValue(field, value) {
    const tagName = field.tagName.toLowerCase();
    const type = field.type?.toLowerCase() || '';

    if (type === 'checkbox') {
      field.checked = value;
    } else if (type === 'radio') {
      // Ya manejado en handleRadioField
      return;
    } else if (tagName === 'select') {
      field.value = value;
    } else {
      // Input text, textarea, etc.
      field.value = value;
    }
  }

  triggerFieldEvents(field) {
    const events = ['input', 'change', 'blur'];
    events.forEach(eventType => {
      const event = new Event(eventType, { bubbles: true });
      field.dispatchEvent(event);
    });

    const customEvent = new CustomEvent('fake-data-filled', {
      bubbles: true,
      detail: { field: field, timestamp: Date.now() }
    });
    field.dispatchEvent(customEvent);
  }

  collectFormData(form) {
    const data = {};
    const fields = form.querySelectorAll('input, textarea, select');

    fields.forEach(field => {
      if (field.name && !this.excludedInputTypes.includes(field.type)) {
        if (field.type === 'checkbox') {
          data[field.name] = field.checked;
        } else {
          data[field.name] = field.value;
        }
      }
    });

    return data;
  }

  clearFormData() {
    const element = this.lastRightClickedElement;
    if (!element) {
      this.showToast('❌ No hay elemento seleccionado', true);
      return;
    }

    const form = element.closest('form') || element;
    this.clearFormFields(form);
    this.showToast('🗑️ Formulario limpiado');
  }

  clearFormFields(form) {
    const fields = form.querySelectorAll('input, textarea, select');
    const formId = this.getFormIdentifier(form);
    this.generatedPasswords.delete(formId);

    fields.forEach(field => {
      const type = field.type?.toLowerCase() || '';

      if (this.excludedInputTypes.includes(type)) {
        return;
      }

      if (type === 'checkbox' || type === 'radio') {
        field.checked = false;
      } else {
        field.value = '';
      }
      this.triggerFieldEvents(field);
    });
  }

  // ========== MÉTODO PARA RESETEAR ESTADÍSTICAS ==========
  resetStats() {
    try {
      localStorage.removeItem('qa-suite-stats');
      console.log('Form Filler: Estadísticas reseteadas');
    } catch (error) {
      console.error('Error reseteando estadísticas del form filler:', error);
    }
  }

  // ========== FUNCIÓN DE UI ==========
  showToast(message, isWarning = false) {
    // Remover toast anterior si existe
    const existingToast = document.querySelector('.qavern-toast');
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = 'qavern-toast';
    toast.textContent = message;

    const bgColorSuccess = '#d1fae5';
    const textColorSuccess = '#047857';
    const borderColorSuccess = '#059669';

    const bgColorWarning = '#fef3c7';
    const textColorWarning = '#b45309';
    const borderColorWarning = '#d97706';

    const bgColor = isWarning ? bgColorWarning : bgColorSuccess;
    const textColor = isWarning ? textColorWarning : textColorSuccess;
    const borderColor = isWarning ? borderColorWarning : borderColorSuccess;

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

// Inicializar Form Filler
window.formFiller = new FormFiller();