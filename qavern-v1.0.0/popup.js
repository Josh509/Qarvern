// JavaScript para el popup de QA Suite Pro
document.addEventListener('DOMContentLoaded', function() {
  // Estado global del popup
  const state = {
    currentFormData: null,
    stats: {
      formsCount: 0,
      fieldsCount: 0,
      successRate: 0
    },
    settings: {
      locale: 'es-CL',
      complexity: 'standard'
    },
    textComparator: {
      storedTexts: [],
      comparisonsCount: 0,
      avgSimilarity: 0,
      totalSimilarity: 0
    }
  };

  // Inicialización
  initializePopup();

  function initializePopup() {
    setupNavigation();
    setupFormFillerControls();
    setupTextComparatorControls();
    loadSettings();
    loadStats();
    setupMessageListener();
  }

  // ========== NAVEGACIÓN ==========
  function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.feature-section');

    navItems.forEach(item => {
      item.addEventListener('click', function() {
        if (this.classList.contains('disabled')) {
          return;
        }

        const targetSection = this.dataset.section;

        // Remover clase active
        navItems.forEach(nav => nav.classList.remove('active'));
        sections.forEach(section => section.classList.remove('active'));

        // Activar sección
        this.classList.add('active');
        const targetSectionElement = document.getElementById(targetSection);
        if (targetSectionElement) {
          targetSectionElement.classList.add('active');

          // Si es el comparador, cargar datos
          if (targetSection === 'text-compare') {
            loadTextComparatorData();
          }
        }
      });
    });

    // Manejar clicks en tipos de selector
    const selectorTypes = document.querySelectorAll('.selector-type');
    selectorTypes.forEach(type => {
      type.addEventListener('click', function() {
        const selectorType = this.dataset.type;
        showInstructions(selectorType);
      });
    });
  }

  // ========== CONTROLES FORM FILLER ==========
  function setupFormFillerControls() {
    // Configuración
    const localeSelect = document.getElementById('dataLocale');
    const complexitySelect = document.getElementById('formComplexity');

    if (localeSelect) {
      localeSelect.addEventListener('change', (e) => {
        state.settings.locale = e.target.value;
        saveSettings();
        updatePreviewData();
      });
    }

    if (complexitySelect) {
      complexitySelect.addEventListener('change', (e) => {
        state.settings.complexity = e.target.value;
        saveSettings();
        updatePreviewData();
      });
    }

    // Botones de control
    const refreshBtn = document.getElementById('refreshPreview');
    const expandBtn = document.getElementById('expandPreview');
    const fillBtn = document.getElementById('fillCurrentForm');
    const copyBtn = document.getElementById('copyAllData');
    const clearBtn = document.getElementById('clearCurrentForm');

    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        generateSampleData();
        showToast('✨ Datos regenerados');
      });
    }

    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        expandFormDataView();
      });
    }

    if (fillBtn) {
      fillBtn.addEventListener('click', () => {
        fillCurrentForm();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        copyAllFormData();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        clearCurrentForm();
      });
    }

    // Generar datos de muestra iniciales
    generateSampleData();
  }

  // ========== CONTROLES COMPARADOR DE TEXTO ==========
  function setupTextComparatorControls() {
    const text1 = document.getElementById('popupText1');
    const text2 = document.getElementById('popupText2');
    const compareBtn = document.getElementById('popupCompareBtn');
    const openFullBtn = document.getElementById('openFullComparator');

    // Event listeners para los textareas
    if (text1) {
      text1.addEventListener('input', () => {
        updatePopupTextStats(text1, 'popupText1Stats');
      });
    }

    if (text2) {
      text2.addEventListener('input', () => {
        updatePopupTextStats(text2, 'popupText2Stats');
      });
    }

    // Botones de limpiar
    const clearText1Btn = document.getElementById('clearText1');
    const clearText2Btn = document.getElementById('clearText2');

    if (clearText1Btn) {
      clearText1Btn.addEventListener('click', () => {
        text1.value = '';
        updatePopupTextStats(text1, 'popupText1Stats');
      });
    }

    if (clearText2Btn) {
      clearText2Btn.addEventListener('click', () => {
        text2.value = '';
        updatePopupTextStats(text2, 'popupText2Stats');
      });
    }

    // Botones de cargar texto
    const loadText1Btn = document.getElementById('loadStoredText1');
    const loadText2Btn = document.getElementById('loadStoredText2');

    if (loadText1Btn) {
      loadText1Btn.addEventListener('click', () => {
        showTextSelectorPopup(text1);
      });
    }

    if (loadText2Btn) {
      loadText2Btn.addEventListener('click', () => {
        showTextSelectorPopup(text2);
      });
    }

    // Ejemplos rápidos
    const exampleBtns = document.querySelectorAll('.example-btn');
    exampleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        loadTextExample(btn.dataset.example, text1, text2);
      });
    });

    // Botón comparar
    if (compareBtn) {
      compareBtn.addEventListener('click', () => {
        performPopupComparison();
      });
    }

    // Botón abrir comparador completo
    if (openFullBtn) {
      openFullBtn.addEventListener('click', async () => {
        try {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          await chrome.tabs.sendMessage(tab.id, {
            action: 'openTextComparator'
          });
          showToast('🔍 Comparador completo abierto');
        } catch (error) {
          console.error('Error abriendo comparador:', error);
          showToast('❌ Error abriendo comparador', true);
        }
      });
    }

    // Cargar datos iniciales del comparador
    loadTextComparatorData();
  }

  // ========== FUNCIONES DEL COMPARADOR DE TEXTO ==========
  function loadTextComparatorData() {
    try {
      const saved = localStorage.getItem('qa-suite-stored-texts');
      if (saved) {
        state.textComparator.storedTexts = JSON.parse(saved);
      }

      const comparatorStats = localStorage.getItem('qa-suite-text-comparator-stats');
      if (comparatorStats) {
        const stats = JSON.parse(comparatorStats);
        state.textComparator.comparisonsCount = stats.comparisonsCount || 0;
        state.textComparator.totalSimilarity = stats.totalSimilarity || 0;
        state.textComparator.avgSimilarity = state.textComparator.comparisonsCount > 0
          ? Math.round(state.textComparator.totalSimilarity / state.textComparator.comparisonsCount)
          : 0;
      }

      updateTextComparatorStats();
      updateStoredTextsList();
    } catch (error) {
      console.error('Error cargando datos del comparador:', error);
    }
  }

  function updateTextComparatorStats() {
    const storedCount = document.getElementById('storedTextsCount');
    const comparisonsCount = document.getElementById('comparisonsCount');
    const avgSimilarity = document.getElementById('avgSimilarity');

    if (storedCount) storedCount.textContent = state.textComparator.storedTexts.length;
    if (comparisonsCount) comparisonsCount.textContent = state.textComparator.comparisonsCount;
    if (avgSimilarity) avgSimilarity.textContent = `${state.textComparator.avgSimilarity}%`;
  }

  function updateStoredTextsList() {
    const list = document.getElementById('storedTextsList');
    if (!list) return;

    if (state.textComparator.storedTexts.length === 0) {
      list.innerHTML = `
        <div class="no-stored-texts">
          <p>📝 No hay textos almacenados</p>
          <p>Selecciona texto en la página y usa el menú contextual para almacenarlo</p>
        </div>
      `;
    } else {
      list.innerHTML = state.textComparator.storedTexts.slice(0, 3).map((item, index) => `
        <div class="stored-text-preview-item" data-index="${index}">
          <div class="stored-text-content">
            ${escapeHtml(item.text.substring(0, 80))}${item.text.length > 80 ? '...' : ''}
          </div>
          <div class="stored-text-info">
            <span>${item.timestamp}</span>
            <span>${item.text.length} chars</span>
          </div>
        </div>
      `).join('') + (state.textComparator.storedTexts.length > 3 ?
        `<div class="more-texts-indicator">+${state.textComparator.storedTexts.length - 3} más</div>` : '');
    }
  }

  function updatePopupTextStats(textarea, statsId) {
    const text = textarea.value;
    const chars = text.length;
    const lines = text.split('\n').length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;

    const statsElement = document.getElementById(statsId);
    if (statsElement) {
      statsElement.textContent = `${chars} caracteres, ${words} palabras, ${lines} líneas`;
    }
  }

  function showTextSelectorPopup(targetTextarea) {
    if (state.textComparator.storedTexts.length === 0) {
      showToast('📝 No hay textos almacenados', true);
      return;
    }

    const modal = document.createElement('div');
    modal.className = 'text-selector-popup-modal';
    modal.innerHTML = `
      <div class="text-selector-popup-content">
        <div class="text-selector-popup-header">
          <h4>Seleccionar Texto Almacenado</h4>
          <button class="close-text-selector-popup">&times;</button>
        </div>
        <div class="text-selector-popup-list">
          ${state.textComparator.storedTexts.map((item, index) => `
            <div class="text-selector-item" data-index="${index}">
              <div class="text-preview">
                ${escapeHtml(item.text.substring(0, 120))}${item.text.length > 120 ? '...' : ''}
              </div>
              <div class="text-meta">
                <span>${item.timestamp}</span>
                <span>${item.text.length} caracteres</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Eventos del selector
    modal.querySelector('.close-text-selector-popup').addEventListener('click', () => {
      modal.remove();
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });

    modal.querySelectorAll('.text-selector-item').forEach(item => {
      item.addEventListener('click', () => {
        const index = parseInt(item.dataset.index);
        targetTextarea.value = state.textComparator.storedTexts[index].text;
        updatePopupTextStats(targetTextarea, targetTextarea.id + 'Stats');
        modal.remove();
        showToast('✅ Texto cargado');
      });
    });

    document.body.appendChild(modal);
  }

  function loadTextExample(exampleType, text1, text2) {
    const examples = {
      basic: {
        text1: "Hola mundo\nEste es un ejemplo básico\nDe comparación de texto",
        text2: "Hola mundo\nEste es un ejemplo basico\nDe comparacion de texto"
      },
      punctuation: {
        text1: "Hola, mundo! ¿Cómo estás?",
        text2: "Hola mundo Como estas"
      },
      case: {
        text1: "Texto En Mayúsculas Y minúsculas",
        text2: "TEXTO EN MAYÚSCULAS Y MINÚSCULAS"
      },
      spacing: {
        text1: "Texto    con   espacios   irregulares",
        text2: "Texto con espacios irregulares"
      }
    };

    const example = examples[exampleType];
    if (example) {
      text1.value = example.text1;
      text2.value = example.text2;
      updatePopupTextStats(text1, 'popupText1Stats');
      updatePopupTextStats(text2, 'popupText2Stats');
      showToast(`📝 Ejemplo "${exampleType}" cargado`);
    }
  }

  function performPopupComparison() {
    const text1 = document.getElementById('popupText1').value;
    const text2 = document.getElementById('popupText2').value;

    if (!text1.trim() || !text2.trim()) {
      showToast('⚠️ Ingresa ambos textos para comparar', true);
      return;
    }

    const options = {
      ignoreCase: document.getElementById('popupIgnoreCase')?.checked || false,
      ignoreSpaces: document.getElementById('popupIgnoreSpaces')?.checked || false,
      ignorePunctuation: document.getElementById('popupIgnorePunctuation')?.checked || false,
      ignoreLineBreaks: document.getElementById('popupIgnoreLineBreaks')?.checked || false
    };

    const result = compareTextsInPopup(text1, text2, options);
    displayPopupComparisonResult(result);

    // Actualizar estadísticas
    state.textComparator.comparisonsCount++;
    state.textComparator.totalSimilarity += result.similarity;
    state.textComparator.avgSimilarity = Math.round(state.textComparator.totalSimilarity / state.textComparator.comparisonsCount);

    saveTextComparatorStats();
    updateTextComparatorStats();
  }

  function compareTextsInPopup(text1, text2, options = {}) {
    let processedText1 = text1;
    let processedText2 = text2;

    // Aplicar opciones de procesamiento
    if (options.ignoreCase) {
      processedText1 = processedText1.toLowerCase();
      processedText2 = processedText2.toLowerCase();
    }

    if (options.ignoreSpaces) {
      processedText1 = processedText1.replace(/\s+/g, ' ').trim();
      processedText2 = processedText2.replace(/\s+/g, ' ').trim();
    }

    if (options.ignorePunctuation) {
      processedText1 = processedText1.replace(/[^\w\s]/g, '');
      processedText2 = processedText2.replace(/[^\w\s]/g, '');
    }

    if (options.ignoreLineBreaks) {
      processedText1 = processedText1.replace(/\n/g, ' ');
      processedText2 = processedText2.replace(/\n/g, ' ');
    }

    // Calcular similitud
    const similarity = calculateSimilarityPopup(processedText1, processedText2);

    // Generar diff simple
    const lines1 = text1.split('\n');
    const lines2 = text2.split('\n');
    const diff = generateSimpleDiff(lines1, lines2);

    return {
      similarity,
      original: text1,
      modified: text2,
      diff,
      stats: {
        originalChars: text1.length,
        modifiedChars: text2.length,
        originalLines: lines1.length,
        modifiedLines: lines2.length,
        errors: diff.errorCount
      },
      options
    };
  }

  function calculateSimilarityPopup(text1, text2) {
    if (text1 === text2) return 100;

    const longer = text1.length > text2.length ? text1 : text2;
    const shorter = text1.length > text2.length ? text2 : text1;

    if (longer.length === 0) return 100;

    const distance = levenshteinDistancePopup(longer, shorter);
    return Math.round((longer.length - distance) / longer.length * 100);
  }

  function levenshteinDistancePopup(str1, str2) {
    const matrix = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  function generateSimpleDiff(lines1, lines2) {
    const diff = [];
    let errorCount = 0;

    const maxLines = Math.max(lines1.length, lines2.length);

    for (let i = 0; i < maxLines; i++) {
      const line1 = i < lines1.length ? lines1[i] : '';
      const line2 = i < lines2.length ? lines2[i] : '';

      if (line1 !== line2) {
        diff.push({
          lineNumber: i + 1,
          original: line1,
          modified: line2,
          type: 'modified'
        });
        errorCount++;
      } else {
        diff.push({
          lineNumber: i + 1,
          original: line1,
          modified: line2,
          type: 'equal'
        });
      }
    }

    return { lines: diff, errorCount };
  }

  function displayPopupComparisonResult(result) {
    const resultContainer = document.getElementById('popupComparisonResult');
    if (!resultContainer) return;

    const similarityColor = result.similarity >= 90 ? '#10b981' :
                           result.similarity >= 70 ? '#f59e0b' : '#ef4444';

    resultContainer.innerHTML = `
      <div class="qa-comparison-stats">
        <div class="qa-stats-grid">
          <div class="qa-stat-card qa-similarity">
            <span class="qa-stat-number" style="color: ${similarityColor}">${result.similarity}%</span>
            <span class="qa-stat-label">Similitud</span>
          </div>
          <div class="qa-stat-card">
            <span class="qa-stat-number">${result.stats.errors}</span>
            <span class="qa-stat-label">Diferencias</span>
          </div>
          <div class="qa-stat-card">
            <span class="qa-stat-number">${result.stats.originalLines}</span>
            <span class="qa-stat-label">Líneas Orig</span>
          </div>
          <div class="qa-stat-card">
            <span class="qa-stat-number">${result.stats.modifiedLines}</span>
            <span class="qa-stat-label">Líneas Mod</span>
          </div>
        </div>
      </div>

      <div class="popup-diff-preview">
        <h5>🔍 Vista Previa de Diferencias</h5>
        <div class="popup-diff-content">
          ${renderPopupDiff(result.diff)}
        </div>
      </div>

      <div class="popup-result-actions">
        <button class="btn-outline" id="copyPopupResult">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
          </svg>
          Copiar Reporte
        </button>

      </div>
    `;

    // Configurar botones
    const copyBtn = resultContainer.querySelector('#copyPopupResult');
    const fullBtn = resultContainer.querySelector('#openFullFromPopup');

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        copyPopupComparisonResult(result);
      });
    }

    if (fullBtn) {
      fullBtn.addEventListener('click', async () => {
        try {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          await chrome.tabs.sendMessage(tab.id, {
            action: 'openTextComparator',
            preloadTexts: {
              text1: result.original,
              text2: result.modified
            }
          });
          showToast('🔍 Comparador completo abierto con textos');
        } catch (error) {
          console.error('Error abriendo comparador:', error);
          showToast('❌ Error abriendo comparador', true);
        }
      });
    }

    resultContainer.style.display = 'block';
    resultContainer.scrollIntoView({ behavior: 'smooth' });

    showToast(`✅ Comparación completada - ${result.similarity}% similitud`);
  }

  function renderPopupDiff(diff) {
    const errorLines = diff.lines.filter(line => line.type === 'modified').slice(0, 5);

    if (errorLines.length === 0) {
      return '<p class="no-differences">✅ Los textos son idénticos</p>';
    }

    return errorLines.map(line => `
      <div class="popup-diff-line">
        <span class="popup-line-number">${line.lineNumber}</span>
        <div class="popup-line-comparison">
          <div class="popup-line-original">- ${escapeHtml(line.original)}</div>
          <div class="popup-line-modified">+ ${escapeHtml(line.modified)}</div>
        </div>
      </div>
    `).join('') + (diff.lines.filter(l => l.type === 'modified').length > 5 ?
      `<div class="popup-more-diffs">...y ${diff.lines.filter(l => l.type === 'modified').length - 5} diferencias más</div>` : '');
  }

  async function copyPopupComparisonResult(result) {
    const reportText = `
=== REPORTE DE COMPARACIÓN RÁPIDA ===
Fecha: ${new Date().toLocaleString()}
Similitud: ${result.similarity}%

ESTADÍSTICAS:
- Caracteres originales: ${result.stats.originalChars}
- Caracteres modificados: ${result.stats.modifiedChars}
- Líneas originales: ${result.stats.originalLines}
- Líneas modificadas: ${result.stats.modifiedLines}
- Diferencias encontradas: ${result.stats.errors}

--- Generado por QA Suite Pro ---
`;

    try {
      await navigator.clipboard.writeText(reportText);
      showToast('📋 Reporte copiado al portapapeles');
    } catch (error) {
      console.error('Error copiando resultado:', error);
      showToast('❌ Error al copiar resultado', true);
    }
  }

  function saveTextComparatorStats() {
    try {
      localStorage.setItem('qa-suite-text-comparator-stats', JSON.stringify({
        comparisonsCount: state.textComparator.comparisonsCount,
        totalSimilarity: state.textComparator.totalSimilarity
      }));
    } catch (error) {
      console.error('Error guardando estadísticas del comparador:', error);
    }
  }

  // ========== GESTIÓN DE DATOS FORMULARIOS ==========
  function generateSampleData() {
    const sampleData = {
      firstName: 'Josué',
      lastName: 'L.',
      email: 'ljosue@gmail.com',
      phone: '+56 9 1234 5678',
      company: 'Inspectimus',
      address: 'Av. Providencia 1234',
      city: 'Santiago',
      country: 'Chile',
      date: '1990-05-15',
      website: 'https://ejemplo.com'
    };

    updateFormDataPreview(sampleData);
  }

  function updateFormDataPreview(formData) {
    const preview = document.getElementById('formDataPreview');
    const noDataMessage = document.getElementById('noDataMessage');
    const dataGrid = document.getElementById('formDataGrid');
    const copyBtn = document.getElementById('copyAllData');
    const clearBtn = document.getElementById('clearCurrentForm');
    const fillBtn = document.getElementById('fillCurrentForm');

    if (formData && Object.keys(formData).length > 0) {
      state.currentFormData = formData;

      // Ocultar mensaje de sin datos
      if (noDataMessage) noDataMessage.style.display = 'none';

      // Mostrar grid de datos
      if (dataGrid) {
        dataGrid.style.display = 'block';
        dataGrid.innerHTML = generateDataGridHTML(formData);
      }

      // Habilitar botones
      if (copyBtn) copyBtn.disabled = false;
      if (clearBtn) clearBtn.disabled = false;
      if (fillBtn) fillBtn.disabled = false;

      // Actualizar estadísticas
      updateStats();
    } else {
      // Mostrar mensaje de sin datos
      if (noDataMessage) noDataMessage.style.display = 'block';
      if (dataGrid) dataGrid.style.display = 'none';

      // Deshabilitar botones
      if (copyBtn) copyBtn.disabled = true;
      if (clearBtn) clearBtn.disabled = true;
      if (fillBtn) fillBtn.disabled = true;
    }
  }

  function generateDataGridHTML(formData) {
    return Object.entries(formData).map(([key, value]) => `
      <div class="form-data-item" data-key="${key}">
        <span class="data-key">${formatFieldName(key)}</span>
        <span class="data-value" title="${escapeHtml(value)}">${escapeHtml(value)}</span>
        <button class="copy-field-btn" onclick="copySingleField('${key}', '${escapeHtml(value)}')">
          📋
        </button>
      </div>
    `).join('');
  }

  function formatFieldName(key) {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ========== ACCIONES DE FORMULARIO ==========
  async function fillCurrentForm() {
    try {
      const fillBtn = document.getElementById('fillCurrentForm');
      if (fillBtn) {
        fillBtn.classList.add('loading');
        fillBtn.disabled = true;
      }

      // Enviar mensaje al content script
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // Escuchar la respuesta con estadísticas de llenado
      const response = await chrome.tabs.sendMessage(tab.id, {
        action: 'fillFormData',
        settings: state.settings
      });

      // Procesar respuesta con estadísticas reales
      if (response && response.fillStats) {
        const { totalFields, filledFields, skippedFields } = response.fillStats;
        const successRate = totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 100;

        // Actualizar estadísticas
        state.stats.formsCount++;
        state.stats.fieldsCount += filledFields;
        state.stats.successRate = successRate; // Usar el porcentaje real

        showToast(`✅ Formulario llenado: ${filledFields}/${totalFields} campos (${successRate}%)`);
      } else {
        showToast('✅ Formulario llenado exitosamente');
      }

      updateStats();

    } catch (error) {
      console.error('Error llenando formulario:', error);
      showToast('❌ Error al llenar formulario', true);
    } finally {
      const fillBtn = document.getElementById('fillCurrentForm');
      if (fillBtn) {
        fillBtn.classList.remove('loading');
        fillBtn.disabled = false;
      }
    }
  }

  async function copyAllFormData() {
    if (!state.currentFormData) {
      showToast('⚠️ No hay datos para copiar', true);
      return;
    }

    try {
      const jsonData = JSON.stringify(state.currentFormData, null, 2);
      await navigator.clipboard.writeText(jsonData);
      showToast('📋 Datos copiados como JSON');
    } catch (error) {
      console.error('Error copiando datos:', error);
      showToast('❌ Error al copiar datos', true);
    }
  }

  async function clearCurrentForm() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      await chrome.tabs.sendMessage(tab.id, {
        action: 'clearFormData'
      });

      showToast('🗑️ Formulario limpiado');

      // Limpiar vista previa
      state.currentFormData = null;
      updateFormDataPreview(null);

    } catch (error) {
      console.error('Error limpiando formulario:', error);
      showToast('❌ Error al limpiar formulario', true);
    }
  }

  // ========== FUNCIONES AUXILIARES ==========
  async function copySingleField(key, value) {
    try {
      await navigator.clipboard.writeText(value);
      showToast(`📋 "${formatFieldName(key)}" copiado`);
    } catch (error) {
      console.error('Error copiando campo:', error);
      showToast('❌ Error al copiar campo', true);
    }
  }

  function expandFormDataView() {
    if (!state.currentFormData) return;

    // Crear modal expandido
    const modal = createExpandedDataModal(state.currentFormData);
    document.body.appendChild(modal);

    setTimeout(() => modal.classList.add('show'), 10);
  }

  function createExpandedDataModal(formData) {
    const modal = document.createElement('div');
    modal.className = 'expanded-data-modal';
    modal.innerHTML = `
      <div class="expanded-data-content">
        <div class="expanded-header">
          <h3>📊 Datos del Formulario</h3>
          <button class="close-expanded">&times;</button>
        </div>
        <div class="expanded-body">
          <div class="data-format-tabs">
            <button class="tab-btn active" data-format="pretty">Vista Legible</button>
            <button class="tab-btn" data-format="json">JSON</button>
            <button class="tab-btn" data-format="csv">CSV</button>
          </div>
          <div class="data-content">
            <div class="format-view active" data-format="pretty">
              ${generatePrettyDataHTML(formData)}
            </div>
            <div class="format-view" data-format="json">
              <pre><code>${JSON.stringify(formData, null, 2)}</code></pre>
            </div>
            <div class="format-view" data-format="csv">
              <pre><code>${generateCSV(formData)}</code></pre>
            </div>
          </div>
        </div>
        <div class="expanded-footer">
          <button class="btn-copy-format">📋 Copiar</button>
          <button class="btn-download">💾 Descargar</button>
        </div>
      </div>
    `;

    setupExpandedModalEvents(modal, formData);
    return modal;
  }

  function generatePrettyDataHTML(formData) {
    return Object.entries(formData).map(([key, value]) => `
      <div class="pretty-data-row">
        <strong>${formatFieldName(key)}:</strong>
        <span>${escapeHtml(value)}</span>
      </div>
    `).join('');
  }

  function generateCSV(formData) {
    const headers = Object.keys(formData).join(',');
    const values = Object.values(formData).map(v => `"${v}"`).join(',');
    return `${headers}\n${values}`;
  }

  function setupExpandedModalEvents(modal, formData) {
    // Cerrar modal
    modal.querySelector('.close-expanded').addEventListener('click', () => {
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 300);
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
      }
    });

    // Tabs de formato
    const tabBtns = modal.querySelectorAll('.tab-btn');
    const formatViews = modal.querySelectorAll('.format-view');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const format = btn.dataset.format;

        tabBtns.forEach(b => b.classList.remove('active'));
        formatViews.forEach(v => v.classList.remove('active'));

        btn.classList.add('active');
        modal.querySelector(`[data-format="${format}"]`).classList.add('active');
      });
    });

    // Botones de acción
    modal.querySelector('.btn-copy-format').addEventListener('click', () => {
      const activeFormat = modal.querySelector('.tab-btn.active').dataset.format;
      copyFormattedData(formData, activeFormat);
    });

    modal.querySelector('.btn-download').addEventListener('click', () => {
      const activeFormat = modal.querySelector('.tab-btn.active').dataset.format;
      downloadFormattedData(formData, activeFormat);
    });
  }

  async function copyFormattedData(formData, format) {
    let textToCopy = '';

    switch (format) {
      case 'json':
        textToCopy = JSON.stringify(formData, null, 2);
        break;
      case 'csv':
        textToCopy = generateCSV(formData);
        break;
      case 'pretty':
        textToCopy = Object.entries(formData)
          .map(([key, value]) => `${formatFieldName(key)}: ${value}`)
          .join('\n');
        break;
    }

    try {
      await navigator.clipboard.writeText(textToCopy);
      showToast(`📋 Datos copiados en formato ${format.toUpperCase()}`);
    } catch (error) {
      showToast('❌ Error al copiar datos', true);
    }
  }

  function downloadFormattedData(formData, format) {
    let content = '';
    let filename = '';
    let mimeType = '';

    switch (format) {
      case 'json':
        content = JSON.stringify(formData, null, 2);
        filename = 'form-data.json';
        mimeType = 'application/json';
        break;
      case 'csv':
        content = generateCSV(formData);
        filename = 'form-data.csv';
        mimeType = 'text/csv';
        break;
      case 'pretty':
        content = Object.entries(formData)
          .map(([key, value]) => `${formatFieldName(key)}: ${value}`)
          .join('\n');
        filename = 'form-data.txt';
        mimeType = 'text/plain';
        break;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    showToast(`💾 Archivo ${filename} descargado`);
  }

  // ========== GESTIÓN DE CONFIGURACIÓN ==========
  function loadSettings() {
    try {
      const saved = localStorage.getItem('qa-suite-settings');
      if (saved) {
        state.settings = { ...state.settings, ...JSON.parse(saved) };
      }

      // Aplicar configuración a controles
      const localeSelect = document.getElementById('dataLocale');
      const complexitySelect = document.getElementById('formComplexity');

      if (localeSelect) localeSelect.value = state.settings.locale;
      if (complexitySelect) complexitySelect.value = state.settings.complexity;

    } catch (error) {
      console.error('Error cargando configuración:', error);
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem('qa-suite-settings', JSON.stringify(state.settings));
    } catch (error) {
      console.error('Error guardando configuración:', error);
    }
  }

  function loadStats() {
    try {
      const saved = localStorage.getItem('qa-suite-stats');
      if (saved) {
        state.stats = { ...state.stats, ...JSON.parse(saved) };
      }
      updateStats();
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  }

  function updateStats() {
    const formsCount = document.getElementById('formsFilledCount');
    const fieldsCount = document.getElementById('fieldsFilledCount');
    const successRate = document.getElementById('successRate');

    if (formsCount) formsCount.textContent = state.stats.formsCount;
    if (fieldsCount) fieldsCount.textContent = state.stats.fieldsCount;
    if (successRate) successRate.textContent = `${state.stats.successRate}%`;

    // Guardar estadísticas
    try {
      localStorage.setItem('qa-suite-stats', JSON.stringify(state.stats));
    } catch (error) {
      console.error('Error guardando estadísticas:', error);
    }
  }

  function updatePreviewData() {
    // Regenerar datos con nueva configuración
    generateSampleData();
  }

  // ========== COMUNICACIÓN CON CONTENT SCRIPT ==========
  function setupMessageListener() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.type === 'formDataFilled') {
        updateFormDataPreview(request.data);
        showToast('✅ Formulario llenado desde página');
      } else if (request.type === 'textCaptured') {
        // Actualizar lista de textos almacenados
        loadTextComparatorData();
        showToast('📋 Texto capturado');
      }
    });
  }

  // ========== FUNCIONES DE INSTRUCTOR (SELECTOR) ==========
  function showInstructions(type) {
    const instructions = {
      'id': {
        title: 'ID Selector',
        icon: '#️⃣',
        description: 'El selector por ID es la forma más directa de identificar un elemento único.',
        steps: [
          'Busca elementos que tengan un atributo "id" único',
          'Genera selectores tipo "#mi-elemento"',
          'Es el método más rápido y confiable cuando está disponible',
          'Ideal para elementos únicos en la página'
        ],
        example: '#login-button, #email-input, #submit-form'
      },
      'name': {
        title: 'Name Selector',
        icon: '🏷️',
        description: 'Utiliza el atributo "name" del elemento, común en formularios.',
        steps: [
          'Identifica elementos con atributo "name"',
          'Genera selectores tipo "input[name=\'username\']"',
          'Muy útil para campos de formulario',
          'Combina tag y atributo name para mayor precisión'
        ],
        example: 'input[name="email"], select[name="country"]'
      },
      'css': {
        title: 'CSS Selector',
        icon: '🎨',
        description: 'Genera selectores CSS robustos y únicos usando múltiples estrategias.',
        steps: [
          'Analiza ID, clases, atributos y estructura del elemento',
          'Crea selectores únicos verificando que solo encuentren 1 elemento',
          'Usa nth-child cuando es necesario para desambiguar',
          'Prioriza atributos de testing como data-testid'
        ],
        example: '.btn.primary, div.container > form:nth-child(2)'
      },
      'xpath': {
        title: 'XPath',
        icon: '🛤️',
        description: 'Genera XPath absoluto o relativo basado en la estructura del DOM.',
        steps: [
          'Crea rutas precisas desde la raíz del documento',
          'Usa atributos únicos cuando están disponibles',
          'Genera XPath absoluto como respaldo',
          'Verifica unicidad antes de devolver el resultado'
        ],
        example: '//div[@id="content"]//button[1], //*[@data-testid="submit"]'
      }
    };

    const info = instructions[type];
    if (!info) return;

    const modal = createInstructionModal(info);
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);
  }

  function createInstructionModal(info) {
    const modal = document.createElement('div');
    modal.className = 'instruction-modal';
    modal.innerHTML = `
      <div class="instruction-modal-content">
        <div class="instruction-header">
          <div class="instruction-icon">${info.icon}</div>
          <h3>${info.title}</h3>
          <button class="close-instruction">&times;</button>
        </div>
        <div class="instruction-body">
          <p class="instruction-description">${info.description}</p>
          <div class="instruction-steps">
            <h4>📋 Cómo funciona:</h4>
            <ul>
              ${info.steps.map(step => `<li>${step}</li>`).join('')}
            </ul>
          </div>
          <div class="instruction-example">
            <h4>💡 Ejemplos:</h4>
            <code>${info.example}</code>
          </div>
          <div class="instruction-usage">
            <h4>🚀 Para usar:</h4>
            <p>Haz clic derecho en cualquier elemento → QA Suite Pro → Selector → ${info.title}</p>
          </div>
        </div>
      </div>
    `;

    // Event listeners
    modal.querySelector('.close-instruction').addEventListener('click', () => {
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 300);
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
      }
    });

    return modal;
  }

  // ========== UTILIDADES ==========
  function showToast(message, isError = false) {
    const existingToast = document.querySelector('.popup-toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = `popup-toast ${isError ? 'error' : 'success'}`;
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // Exponer funciones globalmente para compatibilidad
  window.copySingleField = copySingleField;
  window.copyAllFormData = copyAllFormData;
  window.clearCurrentForm = clearCurrentForm;
});

// ========== ESTILOS ADICIONALES PARA EL COMPARADOR ==========
const additionalComparatorStyles = `
  /* Estilos específicos para el comparador en el popup */
  .stored-texts-preview {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    margin-bottom: 20px;
    overflow: hidden;
  }

  .stored-texts-preview h4 {
    margin: 0;
    padding: 12px 15px;
    background: white;
    border-bottom: 1px solid #e2e8f0;
    font-size: 13px;
    font-weight: 600;
    color: #374151;
  }

  .stored-texts-grid {
    padding: 10px;
    max-height: 150px;
    overflow-y: auto;
  }

  .stored-text-preview-item {
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 8px 10px;
    margin-bottom: 6px;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 11px;
  }

  .stored-text-preview-item:hover {
    border-color: rgb(88, 0, 252);
    background: #f0f4ff;
    transform: translateX(2px);
  }

  .stored-text-content {
    color: #374151;
    line-height: 1.3;
    margin-bottom: 4px;
  }

  .stored-text-info {
    display: flex;
    justify-content: space-between;
    color: #6b7280;
    font-size: 10px;
  }

  .more-texts-indicator {
    text-align: center;
    padding: 8px;
    color: #6b7280;
    font-size: 11px;
    font-style: italic;
  }

  .no-stored-texts {
    text-align: center;
    padding: 20px;
    color: #9ca3af;
  }

  .no-stored-texts p:first-child {
    font-size: 12px;
    font-weight: 600;
    margin-bottom: 5px;
  }

  .no-stored-texts p:last-child {
    font-size: 11px;
    line-height: 1.4;
    margin: 0;
  }

  /* Resultados de comparación en popup */
  .popup-diff-preview {
    margin-top: 15px;
  }

  .popup-diff-preview h5 {
    font-size: 12px;
    font-weight: 600;
    color: #374151;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .popup-diff-content {
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    max-height: 200px;
    overflow-y: auto;
    font-family: 'Monaco', 'Menlo', monospace;
    font-size: 11px;
  }

  .popup-diff-line {
    padding: 6px 10px;
    border-bottom: 1px solid #f3f4f6;
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }

  .popup-line-number {
    color: #6b7280;
    font-size: 10px;
    min-width: 25px;
    text-align: right;
    opacity: 0.7;
    flex-shrink: 0;
  }

  .popup-line-comparison {
    flex: 1;
  }

  .popup-line-original {
    color: #dc2626;
    background: #fef2f2;
    padding: 2px 4px;
    border-radius: 3px;
    margin-bottom: 2px;
    border-left: 2px solid #dc2626;
  }

  .popup-line-modified {
    color: #059669;
    background: #dcfce7;
    padding: 2px 4px;
    border-radius: 3px;
    border-left: 2px solid #059669;
  }

  .popup-more-diffs {
    text-align: center;
    padding: 8px;
    color: #6b7280;
    font-size: 10px;
    font-style: italic;
    background: #f9fafb;
  }

  .no-differences {
    text-align: center;
    padding: 20px;
    color: #059669;
    font-weight: 600;
    font-size: 12px;
  }

  .popup-result-actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    margin-top: 15px;
    padding-top: 15px;
    border-top: 1px solid #e5e7eb;
  }

  .popup-result-actions .btn-outline,
  .popup-result-actions .btn-secondary {
    padding: 8px 12px;
    font-size: 11px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  /* Modal selector de textos */
  .text-selector-popup-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    z-index: 10000;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .text-selector-popup-content {
    background: white;
    border-radius: 12px;
    max-width: 500px;
    width: 90%;
    max-height: 70vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  }

  .text-selector-popup-header {
    padding: 20px;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .text-selector-popup-header h4 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #374151;
  }

  .close-text-selector-popup {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #6b7280;
    transition: color 0.2s;
  }

  .close-text-selector-popup:hover {
    color: #374151;
  }

  .text-selector-popup-list {
    flex: 1;
    overflow-y: auto;
    padding: 15px;
  }

  .text-selector-item {
    padding: 12px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    margin-bottom: 10px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .text-selector-item:hover {
    border-color: rgb(88, 0, 252);
    background: #f0f4ff;
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(88, 0, 252, 0.1);
  }

  .text-preview {
    font-size: 13px;
    color: #374151;
    line-height: 1.4;
    margin-bottom: 8px;
    font-family: 'Monaco', 'Menlo', monospace;
  }

  .text-meta {
    display: flex;
    justify-content: space-between;
    color: #6b7280;
    font-size: 11px;
  }

  /* Estilos específicos para estadísticas del comparador */
  .qa-stat-card.qa-similarity .qa-stat-number {
    font-size: 20px;
    font-weight: 600;
  }

  .qa-stat-card:not(.qa-similarity) .qa-stat-number {
    font-size: 20px;
    font-weight: 600;
  }

  .qa-stat-label {
    font-size: 11px;
    opacity: 0.9;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  /* Scrollbars para el comparador */
  .popup-diff-content::-webkit-scrollbar,
  .stored-texts-grid::-webkit-scrollbar,
  .text-selector-popup-list::-webkit-scrollbar {
    width: 6px;
  }

  .popup-diff-content::-webkit-scrollbar-track,
  .stored-texts-grid::-webkit-scrollbar-track,
  .text-selector-popup-list::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }

  .popup-diff-content::-webkit-scrollbar-thumb,
  .stored-texts-grid::-webkit-scrollbar-thumb,
  .text-selector-popup-list::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
  }

  .popup-diff-content::-webkit-scrollbar-thumb:hover,
  .stored-texts-grid::-webkit-scrollbar-thumb:hover,
  .text-selector-popup-list::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }

  /* Animaciones para el comparador */
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .stored-text-preview-item,
  .popup-diff-line {
    animation: fadeInUp 0.3s ease-out;
  }

  /* Estados responsive para pantallas pequeñas */
  @media (max-width: 650px) {
    .text-input-section {
      grid-template-columns: 1fr;
    }

    .options-grid {
      grid-template-columns: 1fr;
    }

    .example-buttons {
      grid-template-columns: repeat(2, 1fr);
    }

    .qa-stats-grid {
      grid-template-columns: repeat(2, 1fr);
    }

    .compare-section {
      flex-direction: column;
    }

    .popup-result-actions {
      flex-direction: column;
    }
  }
`;



// Agregar estilos específicos del comparador al documento
const comparatorStyleSheet = document.createElement('style');
comparatorStyleSheet.textContent = additionalComparatorStyles;
document.head.appendChild(comparatorStyleSheet);

// SOLUCIÓN SIMPLE - Solo agregar al final de popup.js
window.addEventListener('beforeunload', function() {
  // Reset todas las estadísticas cuando se cierre el popup
  localStorage.removeItem('qa-suite-stats');
  localStorage.removeItem('qa-suite-text-comparator-stats');
});

// Para cuando se minimiza/oculta el popup
document.addEventListener('visibilitychange', function() {
  if (document.visibilityState === 'hidden') {
    localStorage.removeItem('qa-suite-stats');
    localStorage.removeItem('qa-suite-text-comparator-stats');
  }
});