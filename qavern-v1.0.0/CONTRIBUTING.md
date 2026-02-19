# 🤝 Guía de Contribución - Qavern

¡Gracias por tu interés en contribuir a Qavern! Esta guía te ayudará a empezar.

## 📋 Tabla de Contenidos
- [Código de Conducta](#código-de-conducta)
- [Cómo Contribuir](#cómo-contribuir)
- [Configuración del Entorno](#configuración-del-entorno)
- [Proceso de Desarrollo](#proceso-de-desarrollo)
- [Estándares de Código](#estándares-de-código)
- [Reportar Bugs](#reportar-bugs)
- [Sugerir Mejoras](#sugerir-mejoras)

## 📜 Código de Conducta

### Nuestro Compromiso
Nos comprometemos a hacer de la participación en nuestro proyecto una experiencia libre de acoso para todos, independientemente de edad, tamaño corporal, discapacidad, etnia, identidad de género, nivel de experiencia, nacionalidad, apariencia personal, raza, religión o identidad y orientación sexual.

### Nuestros Estándares
Ejemplos de comportamiento que contribuyen a crear un ambiente positivo:
- Uso de lenguaje acogedor e inclusivo
- Respeto a diferentes puntos de vista y experiencias
- Aceptación de críticas constructivas
- Enfoque en lo que es mejor para la comunidad
- Mostrar empatía hacia otros miembros

### Comportamiento Inaceptable
- Uso de lenguaje o imágenes sexualizadas
- Comentarios insultantes o despectivos (trolling)
- Acoso público o privado
- Publicación de información privada de otros sin permiso
- Otra conducta que podría considerarse inapropiada en un entorno profesional

## 🚀 Cómo Contribuir

### Tipos de Contribuciones

#### 🐛 Reportar Bugs
Si encuentras un bug:
1. Verifica que no haya sido reportado ya
2. Crea un issue detallado
3. Incluye pasos para reproducir el problema
4. Incluye capturas de pantalla si es relevante

#### 💡 Sugerir Mejoras
Para nuevas funcionalidades:
1. Verifica que no exista ya la sugerencia
2. Crea un issue con la etiqueta "enhancement"
3. Describe claramente la funcionalidad
4. Explica por qué sería útil

#### 🔧 Pull Requests
1. Fork el repositorio
2. Crea una rama desde `main`
3. Realiza tus cambios
4. Asegúrate de que el código sigue los estándares
5. Escribe mensajes de commit descriptivos
6. Crea un Pull Request

## 🛠️ Configuración del Entorno

### Requisitos Previos
- Google Chrome o Microsoft Edge (versión 88 o superior)
- Editor de código (VS Code recomendado)
- Git

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/qavern.git

# Navegar al directorio
cd qavern-extension

# Cargar en Chrome
# 1. Abre chrome://extensions/
# 2. Activa "Modo de desarrollador"
# 3. Click en "Cargar extensión sin empaquetar"
# 4. Selecciona la carpeta qavern-extension
```

### Estructura de Archivos

```
qavern-extension/
├── manifest.json           # Configuración de la extensión
├── popup.html             # UI del popup
├── popup.js               # Lógica del popup
├── icons/                 # Iconos
├── scripts/               # Content scripts
│   ├── background.js
│   ├── content.js
│   ├── selector-generator.js
│   ├── form-filler.js
│   └── text-comparator.js
└── styles/                # Estilos
    └── popup.css
```

## 💻 Proceso de Desarrollo

### 1. Crear una Rama

```bash
# Actualizar main
git checkout main
git pull origin main

# Crear rama feature
git checkout -b feature/nombre-descriptivo

# O rama para bug fix
git checkout -b fix/descripcion-del-bug
```

### 2. Hacer Cambios

- Edita los archivos necesarios
- Recarga la extensión en Chrome después de cada cambio:
  - Ve a `chrome://extensions/`
  - Click en el ícono de recarga de Qavern

### 3. Probar

- Prueba todos los cambios manualmente
- Verifica en diferentes tipos de sitios web
- Prueba casos extremos
- Verifica en modo incógnito

### 4. Commit

```bash
# Agregar archivos modificados
git add .

# Commit con mensaje descriptivo
git commit -m "tipo: descripción breve

Descripción detallada de los cambios realizados.
Explica el por qué, no solo el qué."
```

#### Tipos de Commit
- `feat:` Nueva funcionalidad
- `fix:` Corrección de bug
- `docs:` Cambios en documentación
- `style:` Cambios de formato (no afectan código)
- `refactor:` Refactorización de código
- `test:` Agregar o modificar tests
- `chore:` Tareas de mantenimiento

### 5. Push y Pull Request

```bash
# Push de la rama
git push origin feature/nombre-descriptivo
```

Luego:
1. Ve a GitHub
2. Crea un Pull Request
3. Llena la plantilla de PR
4. Espera revisión

## 📝 Estándares de Código

### JavaScript

#### Nomenclatura
```javascript
// Clases: PascalCase
class SelectorGenerator {}

// Funciones y variables: camelCase
function generateSelector() {}
let elementId = '';

// Constantes: UPPER_SNAKE_CASE
const MAX_STORED_TEXTS = 10;

// Variables privadas: prefijo _
this._internalState = {};
```

#### Comentarios
```javascript
/**
 * Descripción de la función
 * @param {string} param - Descripción del parámetro
 * @returns {boolean} Descripción del retorno
 */
function myFunction(param) {
  // Comentario de implementación
  return true;
}
```

#### Estructura
- Usar `const` y `let`, evitar `var`
- Usar arrow functions cuando sea apropiado
- Usar template literals en lugar de concatenación
- Preferir async/await sobre Promises cuando sea posible

### CSS

#### Nomenclatura
```css
/* Usar kebab-case */
.selector-name {}

/* Prefijo para evitar conflictos */
.qavern-toast {}
.qavern-modal {}
```

#### Organización
```css
/* 1. Posicionamiento */
/* 2. Box model */
/* 3. Tipografía */
/* 4. Visual */
/* 5. Otros */

.example {
  /* Posicionamiento */
  position: relative;
  top: 0;
  
  /* Box model */
  display: flex;
  width: 100%;
  
  /* Tipografía */
  font-size: 14px;
  
  /* Visual */
  background: white;
  
  /* Otros */
  transition: all 0.3s;
}
```

### HTML

- Usar indentación de 2 espacios
- Siempre cerrar tags
- Usar atributos semánticos
- Incluir comentarios para secciones grandes

## 🐛 Reportar Bugs

### Antes de Reportar
1. Verifica que uses la última versión
2. Busca si ya fue reportado
3. Intenta reproducir en modo incógnito
4. Prueba desactivando otras extensiones

### Template de Bug Report

```markdown
**Descripción del Bug**
Descripción clara y concisa del problema.

**Pasos para Reproducir**
1. Ve a '...'
2. Click en '...'
3. Scroll hasta '...'
4. Ver error

**Comportamiento Esperado**
Descripción de lo que debería pasar.

**Capturas de Pantalla**
Si aplica, agrega capturas de pantalla.

**Entorno**
- Navegador: [Chrome/Edge]
- Versión: [88/89/etc]
- OS: [Windows/Mac/Linux]
- Versión de Qavern: [1.0.0]

**Contexto Adicional**
Cualquier otra información relevante.
```

## 💡 Sugerir Mejoras

### Template de Feature Request

```markdown
**Resumen**
Descripción breve de la funcionalidad.

**Problema que Resuelve**
¿Qué problema o necesidad soluciona?

**Solución Propuesta**
Descripción detallada de cómo funcionaría.

**Alternativas Consideradas**
Otras formas de resolver el mismo problema.

**Información Adicional**
Mockups, ejemplos, referencias, etc.
```

## ✅ Checklist de Pull Request

Antes de enviar un PR, verifica:

- [ ] El código sigue los estándares establecidos
- [ ] Los comentarios están actualizados
- [ ] Se han realizado pruebas manuales
- [ ] Los cambios son compatibles con Chrome y Edge
- [ ] La documentación está actualizada (si aplica)
- [ ] Los commits tienen mensajes descriptivos
- [ ] No hay código comentado innecesario
- [ ] No hay console.logs olvidados (excepto los importantes)
- [ ] El manifest.json está actualizado (si aplica)

## 🎯 Áreas de Contribución

### Fácil (Good First Issue)
- Corregir typos en documentación
- Mejorar mensajes de error
- Agregar comentarios a código existente
- Mejorar estilos CSS

### Medio
- Agregar nuevos tipos de datos al form filler
- Mejorar algoritmos de generación de selectores
- Optimizar rendimiento
- Agregar nuevas opciones de comparación

### Difícil
- Implementar Color Picker
- Agregar grabador de flujos
- Integración con frameworks de testing
- Soporte para Shadow DOM

## 📞 Contacto

Si tienes preguntas:
- Abre un issue con la etiqueta "question"
- Revisa la documentación técnica
- Consulta issues cerrados

## 🙏 Agradecimientos

¡Gracias por contribuir a Qavern! Tu ayuda hace que esta herramienta sea mejor para toda la comunidad QA.

---

**Happy Testing! 🧪**
