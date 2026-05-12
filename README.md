# 🍳 SmartCook — Recetas Inteligentes

> Aplicación web dinámica que ayuda a decidir qué cocinar en función de ingredientes,
> preferencias y restricciones del usuario. Utiliza la API de **TheMealDB** para obtener
> recetas reales y un **algoritmo de puntuación propio** para clasificarlas y recomendar
> la opción ideal.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![SCSS](https://img.shields.io/badge/SCSS-CC6699?style=flat&logo=sass&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![TheMealDB](https://img.shields.io/badge/API-TheMealDB-orange?style=flat)

---

## 📋 Índice

1. [Descripción del proyecto](#-descripción-del-proyecto)
2. [Funcionalidades](#-funcionalidades)
3. [Tecnologías utilizadas](#-tecnologías-utilizadas)
4. [Estructura del proyecto](#-estructura-del-proyecto)
5. [Instalación y uso](#-instalación-y-uso)
6. [Manual de Usuario](#-manual-de-usuario)
7. [Manual Técnico](#-manual-técnico)
8. [Algoritmo de Puntuación](#-algoritmo-de-puntuación)
9. [Autor](#-autor)

---

## 🎯 Descripción del proyecto

**SmartCook** es una Single Page Application (SPA) que resuelve un problema cotidiano:
*"Tengo estos ingredientes en casa, ¿qué puedo cocinar?"*

A diferencia de un simple buscador de recetas, SmartCook **analiza, filtra, puntúa y clasifica**
las recetas en tres niveles:

| Clasificación | Puntuación | Descripción |
|---|---|---|
| 🟢 **Muy recomendable** | ≥ 70/100 | Encaja perfectamente con tus criterios |
| 🟡 **Aceptable** | 40-69/100 | Cumple parcialmente tus preferencias |
| 🔴 **No recomendable** | < 40/100 | No se ajusta a lo que buscas |

Además, genera una **justificación textual dinámica** explicando por qué cada receta
ha recibido esa clasificación.

---

## ✨ Funcionalidades

- 🔍 **Búsqueda por ingrediente principal** con autocompletado inteligente
- 🌍 **Filtro por tipo de cocina** (Italiana, Mexicana, Japonesa, etc.)
- 📂 **Filtro por categoría** (Seafood, Chicken, Dessert, etc.)
- 📊 **Límite de ingredientes** máximo configurable
- ⚡ **Preferencia de complejidad** (simple, moderada, compleja)
- 🧠 **Motor de puntuación** con algoritmo de 6 criterios
- ⭐ **Sistema de estrellas** visual (1-5)
- 📝 **Justificación dinámica** de la recomendación
- 🥇 **Recomendación final destacada** con borde dorado
- 🔄 **Ordenación en tiempo real** (por puntuación, ingredientes, nombre)
- 📱 **Diseño 100% responsive** (móvil, tablet, escritorio)
- ✅ **Validación de formularios** antes de consultar la API

---

## 🛠️ Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| **HTML5** | Estructura semántica con accesibilidad (ARIA) |
| **SCSS** | Arquitectura modular: variables, mixins, BEM |
| **JavaScript ES6+** | Lógica de negocio, DOM reactivo, módulos ES |
| **TheMealDB API** | Fuente de datos de recetas reales |
| **Google Fonts** | Tipografías Outfit y DM Serif Display |
| **Git** | Control de versiones con commits semánticos |

---

## 📁 Estructura del proyecto

```
SmartCook/
├── index.html              # Punto de entrada HTML
├── package.json            # Configuración npm y scripts
├── .gitignore              # Exclusiones de Git
├── README.md               # Este archivo
│
├── css/
│   └── main.css            # CSS compilado desde SCSS
│
├── scss/
│   ├── main.scss           # Archivo SCSS principal (imports)
│   ├── _variables.scss     # Design tokens: colores, tipografía, spacing
│   ├── _mixins.scss        # Mixins reutilizables: responsive, card, badge
│   ├── _animations.scss    # Keyframes globales
│   ├── _base.scss          # Reset CSS y estilos base
│   ├── _header.scss        # Componente: Header/Navegación
│   ├── _hero.scss          # Componente: Hero Section
│   ├── _search.scss        # Componente: Formulario de búsqueda
│   ├── _results.scss       # Componente: Grid de resultados + Tarjetas
│   └── _recommendation.scss # Componente: Recomendación final + Footer
│
└── js/
    ├── main.js             # Controlador principal: estado, eventos, flujo
    ├── api.js              # Servicio API: wrapper de TheMealDB
    ├── scoring.js          # Motor de puntuación y clasificación
    └── ui.js               # Renderizado dinámico de componentes
```

---

## 🚀 Instalación y uso

### Requisitos previos
- **Node.js** (v16+) y **npm**
- Navegador web moderno

### Pasos

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd SmartCook

# 2. Instalar dependencias
npm install

# 3. Compilar SCSS a CSS
npm run build

# 4. (Opcional) Modo desarrollo con watch
npm run scss:watch

# 5. Abrir index.html en el navegador
# Puedes usar Live Server de VS Code o abrir directamente el archivo
```

---

## 📖 Manual de Usuario

### ¿Cómo usar SmartCook?

1. **Abre la aplicación** en tu navegador.

2. **Haz clic en "Empezar a buscar"** o desplázate hasta el formulario.

3. **Rellena los criterios:**
   - **Ingrediente principal** *(obligatorio)*: Escribe el ingrediente que tengas (ej: "chicken", "salmon", "rice"). El sistema te sugerirá opciones mientras escribes.
   - **Tipo de cocina** *(opcional)*: Selecciona si prefieres cocina italiana, mexicana, etc.
   - **Categoría** *(opcional)*: Filtra por tipo de plato (carnes, postres, etc.)
   - **Máximo de ingredientes** *(opcional)*: Si tienes pocos ingredientes, pon un límite.
   - **Simplicidad** *(opcional)*: Elige si prefieres recetas sencillas o elaboradas.

4. **Pulsa "Buscar recetas"**: La aplicación consultará la API, analizará las recetas y las mostrará ordenadas por puntuación.

5. **Explora los resultados**: Cada tarjeta muestra:
   - Imagen de la receta
   - Clasificación con color (verde/amarillo/rojo)
   - Puntuación sobre 100
   - Estrellas (1-5)
   - Lista de ingredientes (los que coinciden con tu búsqueda aparecen resaltados)
   - Justificación personalizada

6. **Consulta la Recomendación Final**: Al final encontrarás la receta mejor valorada con todos sus detalles, ingredientes completos, instrucciones y enlaces externos.

7. **Ordena los resultados** usando el selector "Ordenar por" para cambiar entre puntuación, ingredientes o nombre.

---

## 🔧 Manual Técnico

### Decisiones de diseño

#### Arquitectura SCSS modular
Se ha optado por una **arquitectura basada en parciales SCSS** (`_variables.scss`, `_mixins.scss`, etc.) que permite:
- **Escalabilidad**: Añadir nuevos componentes sin tocar los existentes.
- **Mantenibilidad**: Cada parcial tiene una responsabilidad única (SRP).
- **Reutilización**: Los mixins como `@include card()`, `@include badge()` o `@include respond-to('md')` se usan en múltiples componentes.

#### Metodología BEM
Todas las clases CSS siguen la convención **Block__Element--Modifier**:
```
.recipe-card           → Block
.recipe-card__name     → Element
.recipe-card--high     → Modifier
```
Esto evita conflictos de especificidad y hace el código predecible.

#### JavaScript modular (ES6 Modules)
El código se divide en 4 módulos con responsabilidades claras:

| Módulo | Responsabilidad |
|---|---|
| `main.js` | Controlador: estado, eventos, flujo de la app |
| `api.js` | Capa de datos: comunicación con TheMealDB |
| `scoring.js` | Lógica de negocio: puntuación y clasificación |
| `ui.js` | Capa de presentación: templates y renderizado |

#### Gestión del estado
Se utiliza un **objeto de estado centralizado** (`state`) que contiene las recetas procesadas, los criterios actuales y el estado de carga. Toda actualización del DOM se realiza a través de funciones puras que leen este estado.

#### Rendimiento
- **Concurrencia limitada**: Las peticiones de detalles de recetas se hacen en lotes de 5 (`Promise.allSettled`).
- **Debounce**: El autocompletado tiene un delay de 200ms para evitar peticiones excesivas.
- **Lazy loading**: Las imágenes de las tarjetas usan `loading="lazy"`.
- **requestAnimationFrame**: Las animaciones de barras de puntuación se sincronizan con el ciclo de renderizado.

---

## 🧮 Algoritmo de Puntuación

El motor de puntuación evalúa cada receta sobre **100 puntos** distribuidos en 6 criterios:

| Criterio | Puntos | Descripción |
|---|---|---|
| **Coincidencia de ingrediente** | 0-30 | 30 pts si contiene el ingrediente exacto, 15 pts por coincidencia parcial |
| **Simplicidad** | 5-25 | Más puntos cuantos menos ingredientes tenga la receta |
| **Coincidencia de categoría** | 0-20 | 20 pts si la categoría coincide con la preferencia del usuario |
| **Coincidencia de cocina** | 0-15 | 15 pts si el área coincide con la preferencia |
| **Penalización por exceso** | -10 a 0 | -2 pts por cada ingrediente extra sobre el máximo |
| **Bonus de complejidad** | 0-10 | 10 pts si la receta encaja con la preferencia de simplicidad |

### Clasificación resultante:
- **≥ 70 puntos** → 🟢 Muy recomendable
- **40 - 69 puntos** → 🟡 Aceptable
- **< 40 puntos** → 🔴 No recomendable

---

## 👤 Autor

**Javier Molero**
Desarrollo de Aplicaciones Web — Recuperación 2026
