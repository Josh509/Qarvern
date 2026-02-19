# 📚 Documentación Técnica - Qavern

## Arquitectura de la Extensión

Qavern está construida siguiendo una arquitectura modular con los siguientes componentes:

### Componentes Principales

#### 1. Background Script (Service Worker)
**Archivo**: `scripts/background.js`

- Gestiona el menú contextual
- Coordina la comunicación entre módulos
- Inyecta content scripts cuando es necesario
- Maneja eventos del ciclo de vida de la extensión

#### 2. Content Scripts
Los content scripts se ejecutan en el contexto de las páginas web:

**content.js** - Coordinador Principal
- Inicializa y coordina todos los módulos
- Gestiona la comunicación entre módulos
- Comparte eventos y elementos entre componentes

**selector-generator.js** - Generador de Selectores
- Genera selectores CSS únicos y robustos
- Crea XPaths absolutos y relativos
- Extrae atributos ID y Name
- Resalta elementos visualmente

**form-filler.js** - Llenador de Formularios
- Detecta tipos de campos automáticamente
- Genera datos de prueba realistas
- Gestiona contraseñas y confirmaciones
- Soporte para múltiples tipos de campos

**text-comparator.js** - Comparador de Texto
- Compara textos carácter por carácter
- Compara textos palabra por palabra
- Visualiza diferencias con colores
- Almacena textos para comparaciones futuras

#### 3. Popup Interface
**Archivos**: `popup.html`, `popup.js`, `styles/popup.css`

- Interfaz de usuario principal
- Navegación por pestañas
- Visualización de estadísticas
- Configuración de opciones

## Flujo de Datos

```
Usuario hace clic derecho
    ↓
Background Script recibe el evento
    ↓
Verifica si content scripts están inyectados
    ↓
Envía mensaje al content script correspondiente
    ↓
Módulo procesa la solicitud
    ↓
Muestra resultado al usuario (toast/popup)
```

## API de Mensajes

### Background → Content Scripts

```javascript
// Ping para verificar disponibilidad
{
  action: 'ping'
}

// Generar selectores
{
  action: 'copyId' | 'copyName' | 'copyCss' | 'copyXpath'
}

// Llenar/limpiar formularios
{
  action: 'fillFormData' | 'clearFormData'
}

// Comparador de texto
{
  action: 'captureSelectedText' | 'openTextComparator'
}
```

### Content Scripts → Popup

```javascript
// Notificar formulario llenado
{
  type: 'formDataFilled',
  data: { /* datos del formulario */ }
}

// Notificar texto capturado
{
  type: 'textCaptured',
  data: {
    id: timestamp,
    text: string,
    timestamp: string,
    url: string,
    title: string
  }
}
```

## Almacenamiento de Datos

### LocalStorage

La extensión utiliza localStorage para:

1. **Textos almacenados** (`qavern-stored-texts`)
   - Array de hasta 10 textos capturados
   - Cada texto incluye: id, text, timestamp, url, title

2. **Estadísticas** (opcional, futuro)
   - Contador de formularios llenados
   - Contador de selectores generados
   - Métricas de uso

## Estilos y UI

### Sistema de Colores

```css
/* Color principal (naranja) */
--primary: #ea580c;
--primary-dark: #c2410c;
--primary-light: #fb923c;

/* Colores de estado */
--success: #059669;
--success-light: #d1fae5;
--warning: #d97706;
--warning-light: #fef3c7;
--error: #dc2626;

/* Grises */
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-800: #1f2937;
--gray-900: #111827;
```

### Componentes Reutilizables

#### Toast de Notificaciones
```javascript
showToast(message, isWarning = false)
```
- Posición: fija, superior derecha
- Animación: slide-in desde la derecha
- Duración: 3s (éxito), 5s (advertencia)
- Z-index: 2147483647 (máximo)

## Mejores Prácticas para Desarrollo

### 1. Selectores CSS
- Preferir IDs únicos cuando estén disponibles
- Usar atributos data-* para testing
- Evitar selectores frágiles basados solo en clases
- Incluir nth-child solo cuando sea necesario

### 2. Generación de Datos
- Usar datos realistas pero ficticios
- Normalizar caracteres especiales para emails
- Mantener consistencia en contraseñas duplicadas
- Validar formatos de datos (email, teléfono, etc.)

### 3. Rendimiento
- Lazy loading de módulos
- Debounce en eventos frecuentes
- Cleanup de event listeners
- Minimizar manipulación del DOM

### 4. Compatibilidad
- Manifest V3 (requerido por Chrome)
- Compatible con Chrome 88+
- Compatible con Edge 88+
- Evitar APIs obsoletas

## Testing

### Testing Manual
1. Probar en diferentes tipos de sitios web
2. Verificar en formularios complejos
3. Probar con diferentes idiomas
4. Verificar en modo incógnito

### Testing de Selectores
```javascript
// Verificar que el selector sea único
const elements = document.querySelectorAll(selector);
console.assert(elements.length === 1, 'Selector no es único');
```

### Testing de Formularios
- Verificar todos los tipos de campos
- Probar con formularios anidados
- Verificar validaciones del lado del cliente
- Probar con campos dinámicos

## Troubleshooting

### El menú contextual no aparece
1. Verificar que la extensión esté habilitada
2. Recargar la página
3. Verificar permisos de la extensión

### Los selectores no se copian
1. Verificar permisos de portapapeles
2. Comprobar que el elemento sea válido
3. Revisar consola para errores

### Los formularios no se llenan
1. Verificar que los campos no sean readonly/disabled
2. Comprobar que sea un formulario válido
3. Revisar tipos de campos no soportados

## Roadmap

### v1.1.0 (Próximo)
- [ ] Color Picker completo
- [ ] Exportación de datos en JSON/CSV
- [ ] Configuración de datos personalizados
- [ ] Temas oscuro/claro

### v1.2.0 (Futuro)
- [ ] Grabación de flujos de testing
- [ ] Integración con frameworks de testing
- [ ] API para extensiones de terceros
- [ ] Soporte para Shadow DOM

## Contribuir

Para contribuir al proyecto:

1. **Setup del entorno**
   ```bash
   git clone [repo-url]
   cd qavern-extension
   ```

2. **Cargar en Chrome**
   - Abrir `chrome://extensions/`
   - Activar "Modo de desarrollador"
   - "Cargar extensión sin empaquetar"

3. **Desarrollo**
   - Hacer cambios en los archivos
   - Recargar la extensión en Chrome
   - Probar los cambios

4. **Pull Request**
   - Crear rama feature
   - Commit con mensaje descriptivo
   - Crear PR con descripción detallada

## Recursos Adicionales

- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Migration](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Best Practices](https://developer.chrome.com/docs/extensions/mv3/devguide/)

---

**Última actualización**: Febrero 2026  
**Versión**: 1.0.0
