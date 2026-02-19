// ==================== TEXT-COMPARATOR.JS ====================
// Módulo para comparación de texto - Qavern
// Versión mejorada con visualización de diferencias en rojo/verde

class TextComparator {
  constructor() {
    this.lastRightClickedElement = null;
    this.selectedText = '';
    this.storedTexts = [];
    this.isComparatorOpen = false;

    this.setupEventListeners();
    this.loadStoredData();
    console.log('Text Comparator inicializado');
  }

  // ========== EVENT LISTENERS ==========
  setupEventListeners() {
    // Escuchar click derecho para guardar elemento
    document.addEventListener('contextmenu', (event) => {
      this.lastRightClickedElement = event.target;
    }, true);

    // Escuchar selección de texto
    document.addEventListener('mouseup', (event) => {
      this.handleTextSelection(event);
    });

    // Escuchar mensajes del background script
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'ping') {
        sendResponse({ status: 'text-comparator-ready' });
        return;
      }

      if (request.action === 'captureSelectedText') {
        this.captureSelectedText();
        sendResponse({ status: 'processed' });
      } else if (request.action === 'openTextComparator') {
        this.openComparator();
        sendResponse({ status: 'processed' });
      }
    });
  }

  handleTextSelection(event) {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();

    if (selectedText && selectedText.length > 0) {
      this.selectedText = selectedText;
    }
  }

  // ========== FUNCIONES PRINCIPALES ==========
  captureSelectedText() {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();

    if (!selectedText) {
      this.showToast('⚠️ No hay texto seleccionado', true);
      return;
    }

    // Agregar texto a la colección
    const textData = {
      id: Date.now(),
      text: selectedText,
      timestamp: new Date().toLocaleString(),
      url: window.location.href,
      title: document.title
    };

    this.storedTexts.unshift(textData);

    // Limitar a máximo 10 textos
    if (this.storedTexts.length > 10) {
      this.storedTexts = this.storedTexts.slice(0, 10);
    }

    this.saveStoredData();
    this.showToast(`📋 Texto capturado (${selectedText.length} caracteres)`);

    // Enviar actualización al popup si está abierto
    chrome.runtime.sendMessage({
      type: "textCaptured",
      data: textData
    }).catch(() => {
      // Popup no está abierto, ignorar error
    });
  }

  openComparator() {
    if (this.isComparatorOpen) {
      this.closeComparator();
      return;
    }

    const modal = this.createComparatorModal();
    document.body.appendChild(modal);

    setTimeout(() => modal.classList.add('show'), 10);
    this.isComparatorOpen = true;

    this.showToast('🔍 Comparador de texto abierto');
  }

  closeComparator() {
    const modal = document.querySelector('.qa-text-comparator-modal');
    if (modal) {
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 300);
    }
    this.isComparatorOpen = false;
  }

  // ========== CREACIÓN DEL MODAL ==========
  createComparatorModal() {
    const modal = document.createElement('div');
    modal.className = 'qa-text-comparator-modal';

    modal.innerHTML = `
      <div class="qa-comparator-content">
        <div class="qa-comparator-header">
          <div class="qa-header-title">
            <h3>🔍 Comparador de Texto - Qavern</h3>
            <button class="qa-close-comparator">&times;</button>
          </div>
          <div class="qa-stored-texts-info">
            <span>Textos almacenados: ${this.storedTexts.length}/10</span>
          </div>
        </div>

        <div class="qa-comparator-body">
          <!-- Sección de entrada de textos -->
          <div class="qa-text-input-section">
            <div class="qa-text-input-container">
              <div class="qa-text-input-header">
                <label>📄 Texto Original</label>
                <div class="qa-text-stats" id="qa-text1-stats">0 caracteres, 0 palabras</div>
                <div class="qa-text-actions">
                  <button class="qa-btn-mini" id="qa-clear-text1" title="Limpiar">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                  </button>
                  <button class="qa-btn-mini" id="qa-load-text1" title="Cargar desde almacenados">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"/>
                    </svg>
                  </button>
                </div>
              </div>
              <textarea id="qa-text1" placeholder="Pega aquí el texto original..."></textarea>
            </div>

            <div class="qa-text-input-container">
              <div class="qa-text-input-header">
                <label>📝 Texto a Comparar</label>
                <div class="qa-text-stats" id="qa-text2-stats">0 caracteres, 0 palabras</div>
                <div class="qa-text-actions">
                  <button class="qa-btn-mini" id="qa-clear-text2" title="Limpiar">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                  </button>
                  <button class="qa-btn-mini" id="qa-load-text2" title="Cargar desde almacenados">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"/>
                    </svg>
                  </button>
                </div>
              </div>
              <textarea id="qa-text2" placeholder="Pega aquí el texto a comparar..."></textarea>
            </div>
          </div>

          <!-- Opciones de comparación -->
          <div class="qa-comparison-options">
            <h4>⚙️ Opciones de Comparación</h4>
            <div class="qa-options-grid">
              <label class="qa-option-checkbox">
                <input type="checkbox" id="qa-ignore-case">
                <span>Ignorar mayúsculas/minúsculas</span>
              </label>
              <label class="qa-option-checkbox">
                <input type="checkbox" id="qa-ignore-spaces">
                <span>Ignorar espacios extra</span>
              </label>
              <label class="qa-option-checkbox">
                <input type="checkbox" id="qa-ignore-punctuation">
                <span>Ignorar puntuación</span>
              </label>
              <label class="qa-option-checkbox">
                <input type="checkbox" id="qa-word-by-word">
                <span>Comparar palabra por palabra</span>
              </label>
            </div>
          </div>

          <!-- Sección de comparación -->
          <div class="qa-compare-section">
            <button id="qa-compare-btn" class="qa-btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
              </svg>
              Comparar Textos
            </button>
          </div>

          <!-- Resultados -->
          <div id="qa-comparison-result" class="qa-comparison-result" style="display: none;">
            <!-- Los resultados se cargarán aquí dinámicamente -->
          </div>

          <!-- Textos almacenados -->
          <div class="qa-stored-texts-section">
            <h4>📚 Textos Almacenados</h4>
            <div id="qa-stored-texts-list" class="qa-stored-texts-list">
              ${this.renderStoredTexts()}
            </div>
          </div>
        </div>
      </div>
    `;

    this.setupModalEvents(modal);
    return modal;
  }

  // ========== EVENTOS DEL MODAL ==========
  setupModalEvents(modal) {
    const text1 = modal.querySelector('#qa-text1');
    const text2 = modal.querySelector('#qa-text2');
    const compareBtn = modal.querySelector('#qa-compare-btn');
    const closeBtn = modal.querySelector('.qa-close-comparator');

    // Cerrar modal
    closeBtn.addEventListener('click', () => {
      this.closeComparator();
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeComparator();
      }
    });

    // Tecla ESC para cerrar
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isComparatorOpen) {
        this.closeComparator();
      }
    });

    // Actualizar estadísticas de texto
    text1.addEventListener('input', () => {
      this.updateTextStats(text1, 'qa-text1-stats');
    });

    text2.addEventListener('input', () => {
      this.updateTextStats(text2, 'qa-text2-stats');
    });

    // Botones de limpiar
    modal.querySelector('#qa-clear-text1').addEventListener('click', () => {
      text1.value = '';
      this.updateTextStats(text1, 'qa-text1-stats');
    });

    modal.querySelector('#qa-clear-text2').addEventListener('click', () => {
      text2.value = '';
      this.updateTextStats(text2, 'qa-text2-stats');
    });

    // Botones de cargar texto
    modal.querySelector('#qa-load-text1').addEventListener('click', () => {
      this.showTextSelector(text1);
    });

    modal.querySelector('#qa-load-text2').addEventListener('click', () => {
      this.showTextSelector(text2);
    });

    // Botón comparar
    compareBtn.addEventListener('click', () => {
      this.performComparison(text1.value, text2.value, modal);
    });

    // Auto-llenar con texto seleccionado si existe
    if (this.selectedText) {
      text1.value = this.selectedText;
      this.updateTextStats(text1, 'qa-text1-stats');
    }
  }

  // ========== FUNCIONES AUXILIARES ==========
  updateTextStats(textarea, statsId) {
    const text = textarea.value;
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;

    const statsElement = document.getElementById(statsId);
    if (statsElement) {
      statsElement.textContent = `${chars} caracteres, ${words} palabras`;
    }
  }

  showTextSelector(targetTextarea) {
    if (this.storedTexts.length === 0) {
      this.showToast('📝 No hay textos almacenados', true);
      return;
    }

    const selector = document.createElement('div');
    selector.className = 'qa-text-selector-modal';
    selector.innerHTML = `
      <div class="qa-text-selector-content">
        <div class="qa-text-selector-header">
          <h4>Seleccionar Texto</h4>
          <button class="qa-close-text-selector">&times;</button>
        </div>
        <div class="qa-text-selector-list">
          ${this.storedTexts.map((item, index) => `
            <div class="qa-stored-text-item" data-index="${index}">
              <div class="qa-stored-text-preview">
                ${this.escapeHtml(item.text.substring(0, 100))}${item.text.length > 100 ? '...' : ''}
              </div>
              <div class="qa-stored-text-meta">
                <span>${item.timestamp}</span>
                <span>${item.text.length} chars</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Eventos del selector
    selector.querySelector('.qa-close-text-selector').addEventListener('click', () => {
      selector.remove();
    });

    selector.addEventListener('click', (e) => {
      if (e.target === selector) {
        selector.remove();
      }
    });

    selector.querySelectorAll('.qa-stored-text-item').forEach(item => {
      item.addEventListener('click', () => {
        const index = parseInt(item.dataset.index);
        targetTextarea.value = this.storedTexts[index].text;
        this.updateTextStats(targetTextarea, targetTextarea.id === 'qa-text1' ? 'qa-text1-stats' : 'qa-text2-stats');
        selector.remove();
        this.showToast('✅ Texto cargado');
      });
    });

    document.body.appendChild(selector);
  }

  // ========== FUNCIÓN PRINCIPAL DE COMPARACIÓN ==========
  performComparison(text1, text2, modal) {
    if (!text1.trim() || !text2.trim()) {
      this.showToast('⚠️ Ingresa ambos textos para comparar', true);
      return;
    }

    const options = {
      ignoreCase: modal.querySelector('#qa-ignore-case').checked,
      ignoreSpaces: modal.querySelector('#qa-ignore-spaces').checked,
      ignorePunctuation: modal.querySelector('#qa-ignore-punctuation').checked,
      wordByWord: modal.querySelector('#qa-word-by-word').checked
    };

    const result = this.compareTexts(text1, text2, options);
    this.displayComparisonResult(result, modal);
  }

  compareTexts(text1, text2, options = {}) {
    // Normalizar textos según opciones
    const normalizeText = (text) => {
      let normalized = text;

      if (options.ignoreCase) {
        normalized = normalized.toLowerCase();
      }

      if (options.ignoreSpaces) {
        normalized = normalized.replace(/\s+/g, ' ').trim();
      }

      if (options.ignorePunctuation) {
        normalized = normalized.replace(/[^\w\s]/g, '');
      }

      return normalized;
    };

    const normalized1 = normalizeText(text1);
    const normalized2 = normalizeText(text2);

    // Comparar según el modo seleccionado
    let diff;
    if (options.wordByWord) {
      diff = this.compareWordByWord(text1, text2, normalized1, normalized2);
    } else {
      diff = this.compareCharacterByCharacter(text1, text2, normalized1, normalized2);
    }

    // Calcular estadísticas
    const stats = this.calculateStats(diff, text1, text2);

    return {
      diff,
      stats,
      options,
      originalText: text1,
      comparedText: text2
    };
  }

  compareCharacterByCharacter(text1, text2, normalized1, normalized2) {
    const result = [];
    const maxLength = Math.max(text1.length, text2.length);
    
    let correctChars = 0;
    let errorChars = 0;

    for (let i = 0; i < maxLength; i++) {
      const char1 = i < text1.length ? text1[i] : '';
      const char2 = i < text2.length ? text2[i] : '';
      const normChar1 = i < normalized1.length ? normalized1[i] : '';
      const normChar2 = i < normalized2.length ? normalized2[i] : '';

      const isEqual = normChar1 === normChar2;
      
      if (isEqual && char1 && char2) {
        correctChars++;
      } else if (char1 || char2) {
        errorChars++;
      }

      result.push({
        type: isEqual ? 'correct' : 'error',
        originalChar: char1,
        comparedChar: char2,
        position: i + 1
      });
    }

    return {
      type: 'character',
      details: result,
      correctCount: correctChars,
      errorCount: errorChars,
      totalChars: maxLength
    };
  }

  compareWordByWord(text1, text2, normalized1, normalized2) {
    const words1 = text1.split(/(\s+)/).filter(word => word.trim().length > 0);
    const words2 = text2.split(/(\s+)/).filter(word => word.trim().length > 0);
    
    const normWords1 = normalized1.split(/\s+/);
    const normWords2 = normalized2.split(/\s+/);
    
    const result = [];
    const maxWords = Math.max(normWords1.length, normWords2.length);
    
    let correctWords = 0;
    let errorWords = 0;

    for (let i = 0; i < maxWords; i++) {
      const word1 = i < words1.length ? words1[i] : '';
      const word2 = i < words2.length ? words2[i] : '';
      const normWord1 = i < normWords1.length ? normWords1[i] : '';
      const normWord2 = i < normWords2.length ? normWords2[i] : '';

      const isEqual = normWord1 === normWord2;
      
      if (isEqual && word1 && word2) {
        correctWords++;
      } else if (word1 || word2) {
        errorWords++;
      }

      // Si la palabra es diferente, comparar caracteres internos
      let charComparison = null;
      if (!isEqual && word1 && word2) {
        charComparison = this.compareCharactersInWord(word1, word2);
      }

      result.push({
        type: isEqual ? 'correct' : 'error',
        originalWord: word1,
        comparedWord: word2,
        wordIndex: i + 1,
        charComparison: charComparison
      });
    }

    return {
      type: 'word',
      details: result,
      correctCount: correctWords,
      errorCount: errorWords,
      totalWords: maxWords
    };
  }

  compareCharactersInWord(word1, word2) {
    const result = [];
    const maxLength = Math.max(word1.length, word2.length);

    for (let i = 0; i < maxLength; i++) {
      const char1 = i < word1.length ? word1[i] : '';
      const char2 = i < word2.length ? word2[i] : '';

      result.push({
        type: char1.toLowerCase() === char2.toLowerCase() ? 'correct' : 'error',
        originalChar: char1,
        comparedChar: char2
      });
    }

    return result;
  }

  calculateStats(diff, text1, text2) {
    const words1 = text1.split(/\s+/).filter(w => w.length > 0);
    const words2 = text2.split(/\s+/).filter(w => w.length > 0);
    
    const similarity = Math.round((diff.correctCount / diff.totalChars) * 100) || 0;

    return {
      similarity: similarity,
      correctChars: diff.correctCount,
      errorChars: diff.errorCount,
      totalChars: diff.totalChars,
      originalWords: words1.length,
      comparedWords: words2.length,
      originalLength: text1.length,
      comparedLength: text2.length
    };
  }

  // ========== VISUALIZACIÓN DE RESULTADOS ==========
  displayComparisonResult(result, modal) {
    const resultContainer = modal.querySelector('#qa-comparison-result');

    const similarityColor = result.stats.similarity >= 90 ? '#10b981' :
                           result.stats.similarity >= 70 ? '#f59e0b' : '#ef4444';

    resultContainer.innerHTML = `
      <div class="qa-comparison-stats">
        <div class="qa-stats-grid">
          <div class="qa-stat-card qa-similarity">
            <span class="qa-stat-number" style="color: ${similarityColor}">${result.stats.similarity}%</span>
            <span class="qa-stat-label">Similitud</span>
          </div>
          <div class="qa-stat-card">
            <span class="qa-stat-number" style="color: #10b981">${result.stats.correctChars}</span>
            <span class="qa-stat-label">Aciertos</span>
          </div>
          <div class="qa-stat-card">
            <span class="qa-stat-number" style="color: #ef4444">${result.stats.errorChars}</span>
            <span class="qa-stat-label">Errores</span>
          </div>
        </div>
        <div class="qa-secondary-stats">
          <span>Original: ${result.stats.originalLength} chars, ${result.stats.originalWords} palabras</span>
          <span>Comparado: ${result.stats.comparedLength} chars, ${result.stats.comparedWords} palabras</span>
        </div>
      </div>

      <div class="qa-diff-view">
        <div class="qa-diff-header">
          <h4>${result.diff.type === 'word' ? '📊 Comparación Palabra por Palabra' : '📝 Comparación Carácter por Carácter'}</h4>
          <div class="qa-diff-legend">
            <span class="qa-legend-correct">✅ Correcto</span>
            <span class="qa-legend-error">❌ Error</span>
          </div>
        </div>
        <div class="qa-diff-content">
          ${this.renderComparisonResult(result.diff)}
        </div>
      </div>

      <div class="qa-result-actions">
        <button class="qa-btn-outline" id="qa-copy-result">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
          </svg>
          Copiar Reporte
        </button>
      </div>
    `;

    // Evento para copiar resultado
    const copyBtn = resultContainer.querySelector('#qa-copy-result');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        this.copyComparisonResult(result);
      });
    }

    resultContainer.style.display = 'block';
    resultContainer.scrollIntoView({ behavior: 'smooth' });

    this.showToast(`✅ Comparación completada - ${result.stats.similarity}% similitud`);
  }

  renderComparisonResult(diff) {
    if (diff.type === 'word') {
      return this.renderWordComparison(diff.details);
    } else {
      return this.renderCharacterComparison(diff.details);
    }
  }

  renderCharacterComparison(characters) {
    let html = '<div class="qa-character-comparison">';
    
    characters.forEach(char => {
      const charClass = char.type === 'correct' ? 'qa-char-correct' : 'qa-char-error';
      const title = `Posición ${char.position}: Original "${char.originalChar}", Comparado "${char.comparedChar}"`;
      
      html += `<span class="${charClass}" title="${title}">`;
      
      if (char.originalChar && char.comparedChar) {
        // Ambos caracteres existen
        if (char.type === 'correct') {
          html += this.escapeHtml(char.originalChar);
        } else {
          html += `<span class="qa-error-indicator">${this.escapeHtml(char.originalChar)}</span>`;
        }
      } else if (char.originalChar) {
        // Carácter solo en original
        html += `<span class="qa-deleted">[${this.escapeHtml(char.originalChar)}]</span>`;
      } else if (char.comparedChar) {
        // Carácter solo en comparado
        html += `<span class="qa-added">+${this.escapeHtml(char.comparedChar)}</span>`;
      }
      
      html += '</span>';
    });
    
    html += '</div>';
    return html;
  }

  renderWordComparison(words) {
    let html = '<div class="qa-word-comparison">';
    
    words.forEach(word => {
      if (word.type === 'correct') {
        html += `<span class="qa-word-correct" title="Palabra ${word.wordIndex}: Correcta">${this.escapeHtml(word.originalWord)} </span>`;
      } else {
        if (word.originalWord && word.comparedWord) {
          // Palabra diferente - mostrar comparación de caracteres
          html += `<span class="qa-word-error" title="Palabra ${word.wordIndex}: '${word.originalWord}' → '${word.comparedWord}'">`;
          html += `<span class="qa-word-original">${this.escapeHtml(word.originalWord)}</span>`;
          html += '<span class="qa-error-arrow">→</span>';
          html += `<span class="qa-word-compared">${this.escapeHtml(word.comparedWord)}</span>`;
          html += ' </span>';
          
          // Mostrar comparación de caracteres si existe
          if (word.charComparison) {
            html += '<div class="qa-char-comparison-detail">';
            word.charComparison.forEach(char => {
              const charClass = char.type === 'correct' ? 'qa-char-correct' : 'qa-char-error';
              html += `<span class="${charClass}">`;
              if (char.originalChar === char.comparedChar) {
                html += this.escapeHtml(char.originalChar);
              } else {
                html += `<span class="qa-char-diff">${this.escapeHtml(char.originalChar)}/${this.escapeHtml(char.comparedChar)}</span>`;
              }
              html += '</span>';
            });
            html += '</div>';
          }
        } else if (word.originalWord) {
          // Palabra solo en original
          html += `<span class="qa-word-deleted" title="Palabra ${word.wordIndex}: Solo en original">[${this.escapeHtml(word.originalWord)}] </span>`;
        } else if (word.comparedWord) {
          // Palabra solo en comparado
          html += `<span class="qa-word-added" title="Palabra ${word.wordIndex}: Solo en comparado">+${this.escapeHtml(word.comparedWord)} </span>`;
        }
      }
    });
    
    html += '</div>';
    return html;
  }

  async copyComparisonResult(result) {
    const reportText = `
========================================
📋 REPORTE DE COMPARACIÓN DE TEXTO
========================================
📅 Fecha: ${new Date().toLocaleString()}

📊 ESTADÍSTICAS GENERALES:
• Similitud: ${result.stats.similarity}%
• Aciertos: ${result.stats.correctChars}
• Errores: ${result.stats.errorChars}
• Total caracteres comparados: ${result.stats.totalChars}

📄 TEXTO ORIGINAL:
• Longitud: ${result.stats.originalLength} caracteres
• Palabras: ${result.stats.originalWords}

📝 TEXTO COMPARADO:
• Longitud: ${result.stats.comparedLength} caracteres
• Palabras: ${result.stats.comparedWords}

⚙️ OPCIONES APLICADAS:
${result.options.ignoreCase ? '✓' : '✗'} Ignorar mayúsculas/minúsculas
${result.options.ignoreSpaces ? '✓' : '✗'} Ignorar espacios extra
${result.options.ignorePunctuation ? '✓' : '✗'} Ignorar puntuación
${result.options.wordByWord ? '✓' : '✗'} Comparación palabra por palabra

========================================
🔍 DETALLE DE DIFERENCIAS:
========================================
${this.generateDetailedReport(result.diff)}

--- Generado por Qavern ---
`;

    try {
      await navigator.clipboard.writeText(reportText);
      this.showToast('📋 Reporte copiado al portapapeles');
    } catch (error) {
      console.error('Error copiando resultado:', error);
      this.showToast('❌ Error al copiar resultado', true);
    }
  }

  generateDetailedReport(diff) {
    if (diff.type === 'word') {
      return diff.details
        .filter(item => item.type === 'error')
        .map(item => {
          if (item.originalWord && item.comparedWord) {
            return `❌ Palabra ${item.wordIndex}: "${item.originalWord}" → "${item.comparedWord}"`;
          } else if (item.originalWord) {
            return `❌ Palabra ${item.wordIndex}: Solo en original "${item.originalWord}"`;
          } else if (item.comparedWord) {
            return `❌ Palabra ${item.wordIndex}: Solo en comparado "${item.comparedWord}"`;
          }
          return '';
        })
        .filter(line => line.length > 0)
        .join('\n');
    } else {
      return diff.details
        .filter(item => item.type === 'error')
        .map(item => {
          if (item.originalChar && item.comparedChar) {
            return `❌ Posición ${item.position}: "${item.originalChar}" → "${item.comparedChar}"`;
          } else if (item.originalChar) {
            return `❌ Posición ${item.position}: Carácter extra "${item.originalChar}" en original`;
          } else if (item.comparedChar) {
            return `❌ Posición ${item.position}: Carácter extra "${item.comparedChar}" en comparado`;
          }
          return '';
        })
        .filter(line => line.length > 0)
        .join('\n');
    }
  }

  renderStoredTexts() {
    if (this.storedTexts.length === 0) {
      return `
        <div class="qa-no-stored-texts">
          <p>📝 No hay textos almacenados</p>
          <p>Selecciona texto en cualquier página y usa "Enviar al Comparador" para almacenarlo</p>
        </div>
      `;
    }

    return this.storedTexts.map((item, index) => `
      <div class="qa-stored-text-item" data-id="${item.id}">
        <div class="qa-stored-text-preview">
          ${this.escapeHtml(item.text.substring(0, 150))}${item.text.length > 150 ? '...' : ''}
        </div>
        <div class="qa-stored-text-meta">
          <span class="qa-text-timestamp">${item.timestamp}</span>
          <span class="qa-text-stats">${item.text.length} chars</span>
          <button class="qa-delete-text" data-index="${index}" title="Eliminar">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </button>
        </div>
      </div>
    `).join('');
  }

  // ========== GESTIÓN DE ALMACENAMIENTO ==========
  saveStoredData() {
    try {
      localStorage.setItem('qavern-stored-texts', JSON.stringify(this.storedTexts));
    } catch (error) {
      console.error('Error guardando textos:', error);
    }
  }

  loadStoredData() {
    try {
      const saved = localStorage.getItem('qavern-stored-texts');
      if (saved) {
        this.storedTexts = JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error cargando textos:', error);
      this.storedTexts = [];
    }
  }

  // ========== UTILIDADES ==========
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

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

// Inicializar Text Comparator
window.textComparator = new TextComparator();