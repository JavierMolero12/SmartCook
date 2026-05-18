# 🍳 SmartCook — Recetas Inteligentes

> **SmartCook** es una innovadora aplicación web dinámica (Single Page Application) que ayuda a resolver la clásica pregunta diaria: *"¿Qué puedo cocinar con lo que tengo en la nevera?"*. 
>
> A través de la API pública de **TheMealDB**, el sistema recupera recetas en tiempo real y ejecuta un **algoritmo de puntuación propio** basado en 6 criterios de idoneidad culinaria, clasificando y recomendando los platos idóneos para el usuario de forma interactiva y visual.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![SCSS](https://img.shields.io/badge/SCSS-CC6699?style=flat&logo=sass&logoColor=white)
![JavaScript ES6+](https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=flat&logo=javascript&logoColor=black)
![TheMealDB](https://img.shields.io/badge/API-TheMealDB-orange?style=flat)

---

## 🗂️ Documentación del Proyecto

Para facilitar el estudio del alumno y la evaluación del profesor, la documentación del proyecto se encuentra dividida de manera profesional y organizada en tres grandes bloques:

1.  **[Manual Técnico (MANUAL_TECNICO.md)](file:///c:/Users/javi/Desktop/Recuperacion_Practicas/MANUAL_TECNICO.md):** 🛠️ Explicación profunda de la arquitectura de la aplicación, el flujo de datos concurrentes en lotes, debouncing, cancelación asíncrona mediante `AbortController`, y el desglose de la fórmula matemática del motor de puntuación culinaria.
2.  **[Manual de Usuario (MANUAL_USUARIO.md)](file:///c:/Users/javi/Desktop/Recuperacion_Practicas/MANUAL_USUARIO.md):** 📖 Guía paso a paso con instrucciones claras sobre cómo rellenar el formulario de criterios, el uso del autocompletado inteligente, la interpretación de las tarjetas coloreadas según recomendación y la visualización de la receta destacada TOP 1.
3.  **[Estructura y Puesta en Marcha (Abajo en esta página)](#-estructura-del-proyecto):** 🚀 Información rápida de instalación, ejecución del compilador Sass y árbol de archivos.

---

## 📁 Estructura del Proyecto

La arquitectura del código sigue principios limpios y modulares, separando la lógica de presentación, la comunicación de red, los cálculos matemáticos y los estilos modulares:

```
SmartCook/
├── index.html              # Punto de entrada HTML (SPA)
├── MANUAL_TECNICO.md       # Manual Técnico y de Decisiones de Diseño
├── MANUAL_USUARIO.md       # Manual de Usuario paso a paso
├── README.md               # Este archivo (Guía de Entrada)
├── package.json            # Configuración npm y scripts de compilación
├── .gitignore              # Exclusiones de Git
│
├── css/
│   └── main.css            # Archivo CSS de producción compilado desde SCSS
│
├── scss/
│   ├── main.scss           # Entrypoint de Sass que centraliza las importaciones
│   ├── _variables.scss     # Design Tokens globales: colores, fuentes, espaciados
│   ├── _mixins.scss        # Plantillas Sass: responsive, flex grids, scrollbars, glassmorphism
│   ├── _animations.scss    # Keyframes de transiciones y reveals en scroll
│   ├── _base.scss          # Reset CSS universal y tipografías base
│   ├── _header.scss        # Estilos: Menú de navegación flotante responsive
│   ├── _hero.scss          # Estilos: Portada con partículas de comida flotantes
│   ├── _search.scss        # Estilos: Inputs, autocompletado y botones selectores
│   ├── _results.scss       # Estilos: Grid de resultados y tarjetas clasificatorias
│   └── _recommendation.scss # Estilos: Tarjeta TOP 1 destacada y pie de página
│
└── js/
    ├── main.js             # Controlador Principal: orquestación de estado, eventos y animación
    ├── api.js              # Capa de Red: peticiones a TheMealDB, concurrencia y AbortController
    ├── scoring.js          # Motor Analítico: ponderación de los 6 criterios de idoneidad
    └── ui.js               # Capa de Presentación: renderizadores e inyección dinámica del DOM
```

---

## 🚀 Instalación y Puesta en Marcha

### Requisitos previos
*   Disponer de **Node.js** (versión 16 o superior) y **npm** instalados.
*   Navegador web moderno compatible con módulos ES6 (Chrome, Firefox, Edge, Safari).

### Pasos de ejecución local

1.  **Clona o accede** a la carpeta del proyecto en tu terminal:
    ```bash
    cd Recuperacion_Practicas
    ```

2.  **Instala los paquetes necesarios** (principalmente el compilador Dart Sass oficial):
    ```bash
    npm install
    ```

3.  **Compila las hojas de estilo** SASS para generar la hoja de estilos de producción:
    ```bash
    npm run build
    ```

4.  **Inicia el modo desarrollo (Watch):** Si deseas modificar los estilos y que se compilen automáticamente en tiempo real al guardar:
    ```bash
    npm run scss:watch
    ```

5.  **Abre la aplicación:** Abre directamente el archivo **`index.html`** en tu navegador o haz uso de extensiones de servidor local en tiempo real como *Live Server* de Visual Studio Code.

---

## 👤 Autor e Información Académica

*   **Alumno:** Javier Molero
*   **Asignatura:** Desarrollo de Aplicaciones Web (DAW) — Convocatoria de Recuperación Práctica 2026
*   **Proyecto:** SmartCook — Asistente de Cocina Inteligente con TheMealDB
