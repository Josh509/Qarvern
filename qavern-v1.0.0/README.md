# 🔧 Qavern - Herramientas QA & Testing

**Qavern** es una extensión profesional de Chrome/Edge que proporciona herramientas esenciales para testers, QA engineers y desarrolladores. Simplifica tareas repetitivas de testing como la generación de selectores, llenado de formularios y comparación de textos.

![Qavern Logo](icons/icon128.png)

## ✨ Características Principales

### 📍 Generador de Selectores
- **ID Selector**: Extrae el atributo `id` del elemento
- **Name Selector**: Obtiene el atributo `name` del elemento  
- **CSS Selector**: Genera selectores CSS únicos y robustos
- **XPath**: Crea expresiones XPath precisas
- Copia automática al portapapeles
- Resaltado visual del elemento seleccionado

### 📝 Llenador de Formularios
- Genera datos de prueba realistas automáticamente
- Detecta inteligentemente el tipo de cada campo
- Soporta múltiples tipos de campos:
  - Textos, emails, teléfonos
  - Contraseñas con confirmación
  - Fechas, URLs, números
  - Selectores y checkboxes
  - Áreas de texto
- Función de limpiado rápido de formularios
- Estadísticas de llenado en tiempo real

### 🔍 Comparador de Texto
- Comparación carácter por carácter
- Comparación palabra por palabra
- Visualización de diferencias en rojo/verde
- Opciones avanzadas:
  - Ignorar mayúsculas/minúsculas
  - Ignorar espacios extra
  - Ignorar puntuación
- Almacenamiento de hasta 10 textos
- Exportación de reportes de comparación
- Estadísticas detalladas de similitud

## 🚀 Instalación

### Instalación desde Chrome Web Store (Próximamente)
1. Visita [Chrome Web Store - Qavern](#)
2. Haz clic en "Agregar a Chrome"
3. Confirma los permisos
4. ¡Listo para usar!

### Instalación Manual (Desarrollo)
1. Descarga o clona este repositorio
2. Abre Chrome/Edge y ve a `chrome://extensions/`
3. Activa el "Modo de desarrollador" (esquina superior derecha)
4. Haz clic en "Cargar extensión sin empaquetar"
5. Selecciona la carpeta de la extensión
6. ¡La extensión está instalada!

## 📖 Cómo Usar

### Generador de Selectores
1. Haz clic derecho en cualquier elemento de la página web
2. Selecciona **Qavern** → Tipo de selector deseado
3. El selector se copiará automáticamente al portapapeles
4. Úsalo en tus pruebas automatizadas

### Llenador de Formularios
1. Haz clic derecho en un formulario o campo
2. Selecciona **Qavern** → **Llenar Formulario**
3. Los campos se llenarán con datos realistas
4. Para limpiar: **Qavern** → **Borrar Formulario**

### Comparador de Texto
1. Selecciona texto en la página
2. Click derecho → **Qavern** → **Comparador de Texto** → **Enviar al Comparador**
3. Repite para el segundo texto
4. Haz clic en el ícono de Qavern en la barra de herramientas
5. Ve a la pestaña "Comparador"
6. Haz clic en "Comparar Textos"

## 🛠️ Estructura del Proyecto

```
qavern-extension/
├── manifest.json                 # Configuración de la extensión
├── popup.html                    # Interfaz principal del popup
├── popup.js                      # Lógica del popup
├── README.md                     # Este archivo
├── icons/                        # Iconos de la extensión
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── scripts/                      # Scripts de contenido
│   ├── background.js            # Service Worker
│   ├── content.js               # Coordinador principal
│   ├── selector-generator.js   # Módulo de selectores
│   ├── form-filler.js          # Módulo de formularios
│   └── text-comparator.js      # Módulo de comparación
└── styles/                      # Estilos
    └── popup.css               # Estilos del popup
```

## 🔒 Permisos Requeridos

- **contextMenus**: Para mostrar opciones en el menú contextual
- **activeTab**: Para interactuar con la pestaña activa
- **storage**: Para guardar configuraciones y textos almacenados
- **scripting**: Para inyectar scripts en las páginas

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Para cambios importantes:

1. Fork el proyecto
2. Crea una rama para tu característica (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Notas de Versión

### v1.0.0 (Actual)
- ✅ Generación de selectores ID, Name, CSS y XPath
- ✅ Llenado automático de formularios con datos realistas
- ✅ Comparador de texto con múltiples opciones
- ✅ Interfaz moderna y responsiva
- ✅ Notificaciones toast elegantes
- 🔜 Color Picker (próximamente)

## 🐛 Reportar Problemas

Si encuentras algún bug o tienes sugerencias:
1. Ve a la sección [Issues](../../issues)
2. Crea un nuevo issue
3. Describe el problema o sugerencia detalladamente

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👨‍💻 Desarrollador

Josué Legeon

Desarrollado con ❤️ para la comunidad QA & Testing

---

**¿Te resulta útil Qavern?** ⭐ Dale una estrella al repositorio y compártelo con otros testers.
