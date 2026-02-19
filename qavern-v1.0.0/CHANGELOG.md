# 📝 Changelog - Qavern

Todos los cambios notables en este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [1.0.0] - 2026-02-16

### 🎉 Lanzamiento Inicial

#### ✨ Agregado
- **Generador de Selectores**
  - Generación de selectores ID
  - Generación de selectores Name
  - Generación de selectores CSS robustos y únicos
  - Generación de XPath absoluto
  - Resaltado visual de elementos seleccionados
  - Copia automática al portapapeles
  - Notificaciones toast elegantes

- **Llenador de Formularios**
  - Detección inteligente de tipos de campos
  - Generación de datos realistas:
    - Nombres y apellidos
    - Emails con dominios válidos
    - Teléfonos con formato internacional
    - Direcciones completas
    - URLs válidas
    - Fechas aleatorias
    - Contraseñas seguras
  - Manejo especial de confirmación de contraseñas
  - Soporte para campos:
    - Input (text, email, tel, url, number, date, password)
    - Textarea
    - Select
    - Checkbox
    - Radio buttons
  - Función de limpiado rápido
  - Estadísticas de llenado en tiempo real

- **Comparador de Texto**
  - Comparación carácter por carácter
  - Comparación palabra por palabra
  - Visualización de diferencias con colores (rojo/verde)
  - Opciones de comparación:
    - Ignorar mayúsculas/minúsculas
    - Ignorar espacios extra
    - Ignorar puntuación
    - Modo palabra por palabra
  - Almacenamiento de hasta 10 textos
  - Estadísticas detalladas:
    - Porcentaje de similitud
    - Caracteres correctos/erróneos
    - Longitud de textos
    - Cantidad de palabras
  - Exportación de reportes de comparación
  - Modal integrado en la página

- **Interfaz de Usuario**
  - Popup moderno con navegación por pestañas
  - Diseño responsivo y limpio
  - Sistema de colores consistente (naranja primario)
  - Iconografía SVG optimizada
  - Animaciones suaves y profesionales
  - Modo oscuro en componentes (toasts, modales)

- **Infraestructura**
  - Arquitectura modular y escalable
  - Sistema de coordinación entre módulos
  - Inyección dinámica de content scripts
  - Manifest V3 (última versión)
  - Compatibilidad con Chrome y Edge

#### 🔒 Seguridad
- Permisos mínimos necesarios
- Sin conexiones externas
- Datos almacenados localmente
- No se recopila información del usuario

#### 📚 Documentación
- README completo con guía de uso
- Documentación técnica detallada
- Comentarios en código
- Ejemplos de uso
- Estructura de proyecto clara

#### 🎨 Diseño
- Logo personalizado (cruz naranja con cuadrado central)
- Iconos en 3 tamaños (16px, 48px, 128px)
- Paleta de colores profesional
- UI/UX optimizada para productividad

---

## [Unreleased]

### 🔜 Próximamente

#### Planificado para v1.1.0
- [ ] **Color Picker**
  - Extracción de colores de elementos
  - Conversión RGB/HEX/HSL
  - Copia rápida de valores
  - Paleta de colores recientes

- [ ] **Mejoras en Formularios**
  - Configuración de datos personalizados
  - Perfiles de datos (desarrollo, staging, producción)
  - Exportación de datos generados en JSON/CSV

- [ ] **Mejoras en Comparador**
  - Comparación de múltiples textos simultáneos
  - Exportación en más formatos (HTML, PDF)
  - Historial de comparaciones

- [ ] **Configuración Global**
  - Tema oscuro/claro
  - Personalización de atajos de teclado
  - Idiomas (español, inglés)

#### En Consideración para v1.2.0
- [ ] **Grabador de Flujos**
  - Grabación de interacciones del usuario
  - Exportación a diferentes frameworks de testing
  - Reproducción de flujos grabados

- [ ] **Integración con Testing Frameworks**
  - Exportación directa a Selenium
  - Generación de código Playwright
  - Soporte para Cypress

- [ ] **API Pública**
  - API JavaScript para otras extensiones
  - Eventos personalizados
  - Hooks para extensibilidad

---

## Tipos de Cambios

- `✨ Agregado` - para nuevas características
- `🔄 Cambiado` - para cambios en funcionalidad existente
- `🗑️ Deprecado` - para características que serán eliminadas
- `🐛 Corregido` - para corrección de bugs
- `🔒 Seguridad` - para correcciones de seguridad
- `📚 Documentación` - para cambios en documentación
- `🎨 Diseño` - para cambios en UI/UX

---

**Leyenda de Versiones**
- MAJOR (X.0.0): Cambios incompatibles con versiones anteriores
- MINOR (0.X.0): Nueva funcionalidad compatible
- PATCH (0.0.X): Correcciones de bugs compatibles
