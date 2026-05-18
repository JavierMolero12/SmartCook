# 🛠️ Manual Técnico — SmartCook (Recetas Inteligentes)

Este manual técnico proporciona una explicación profunda de la arquitectura de software, las decisiones de diseño arquitectónico, la integración de servicios externos y los algoritmos clave empleados en el desarrollo de **SmartCook**, una Single Page Application (SPA) premium diseñada para la optimización de búsquedas culinarias.

---

## 🏗️ 1. Arquitectura General y Flujo de Datos

**SmartCook** está estructurada como una aplicación de página única (**Single Page Application**) construida sobre tecnologías web nativas (**HTML5, SCSS y JavaScript ES6+**), prescindiendo de frameworks pesados para maximizar la velocidad de carga, la ligereza del bundle y el rendimiento de renderizado en el navegador.

El flujo de información sigue un ciclo de comunicación unidireccional y modularizado:

```mermaid
graph TD
    User([Usuario]) -->|1. Rellena Formulario| DOM[index.html / DOM]
    DOM -->|2. Captura Eventos| Main[js/main.js]
    Main -->|3. Petición Asíncrona| Api[js/api.js]
    Api -->|4. Consulta HTTP Fetch| MealDB[(TheMealDB API)]
    MealDB -->|5. Retorna Datos Recetas| Api
    Api -->|6. Devuelve Datos Sucios| Main
    Main -->|7. Pasa Recetas para Análisis| Scoring[js/scoring.js]
    Scoring -->|8. Computa Puntuación y Justificación| Main
    Main -->|9. Pasa Datos Inteligentes| UI[js/ui.js]
    UI -->|10. Inyecta Bloques HTML| DOM
```

---

## 🎨 2. Decisiones de Diseño Estético y Modular

### A. Arquitectura Modular SCSS (Sass)
Para evitar el acoplamiento y asegurar el principio de Responsabilidad Única (**Single Responsibility Principle**), las hojas de estilo están divididas en archivos parciales según su dominio:

| Archivo SCSS | Responsabilidad |
| :--- | :--- |
| **`main.scss`** | Entrypoint orquestador que importa todos los parciales en orden de cascada. |
| **`_variables.scss`** | Design Tokens globales (colores de marca, tipografías, rem-spacing, z-index). |
| **`_mixins.scss`** | Plantillas de código reutilizables (responsive breakpoints, layouts de tarjetas, scrollbars). |
| **`_animations.scss`** | Keyframes de transiciones de entrada (fades, rebotes elásticos, shimmers). |
| **`_base.scss`** | Resets universales, tipografía base y utilidades globales. |
| **`_header.scss` / `_hero.scss` ...** | Hojas de componentes específicos independientes. |

### B. Metodología BEM (Block, Element, Modifier)
Se implementa estrictamente la convención BEM para el nombrado de clases. Esto asegura que la especificidad CSS se mantenga baja (evitando el *nesting* innecesario) y previene la colisión de estilos globales:

*   **Block (`.recipe-card`):** Representa un componente de interfaz autónomo.
*   **Element (`.recipe-card__name`):** Una parte interna del bloque sin significado independiente.
*   **Modifier (`.recipe-card--high`):** Una bandera que altera el aspecto o comportamiento del bloque.

---

## 🧠 3. JavaScript Modular (ES6 Modules)

La lógica del cliente está encapsulada en **módulos de ES6** (`import`/`export`), manteniendo un acoplamiento débil y una alta cohesión:

### A. `js/main.js` (Controlador Central de Estado)
*   **Gestión del Estado Único (`state`):** Actúa como la única fuente de verdad (*Single Source of Truth*). Almacena de forma centralizada las recetas procesadas en memoria, los criterios del usuario y el estado de carga (`isLoading`).
*   **Control del Scroll Reveal:** Detecta la posición vertical del viewport para inyectar un efecto de desenfoque y reducción de tamaño del menú superior flotante.
*   **Sistema de Partículas Decorativas:** Crea elementos en el DOM con emojis de comida aleatorios y utiliza animaciones CSS personalizadas para simular que flotan en el fondo del Hero.

### B. `js/api.js` (Capa de Acceso a Datos / Wrapper HTTP)
*   **Concurrencia Controlada (Promise Batching):** TheMealDB API solo permite buscar recetas por ingrediente devolviendo ID simples. Para obtener el detalle y la lista completa de ingredientes de cada receta, se realizan consultas concurrentes controladas en lotes de 5 mediante `Promise.allSettled()`, optimizando el tiempo total de red sin saturar el canal del cliente.
*   **Cancelación Asíncrona (`AbortController`):** El motor de autocompletado del buscador utiliza un `AbortController` dinámico. Si el usuario sigue escribiendo rápidamente, se aborta la petición HTTP anterior en curso, previniendo condiciones de carrera (*race conditions*) y consumos innecesarios de red.

### C. `js/scoring.js` (Motor de Puntuación)
Aplica una fórmula analítica detallada en la siguiente sección.

### D. `js/ui.js` (Motor de Renderizado)
Inyecta de forma segura templates dinámicos en el DOM. Implementa técnicas de **Lazy Loading** (`loading="lazy"`) en las imágenes para mejorar el First Contentful Paint (FCP) de la aplicación.

---

## 🧮 4. El Motor Culinario de Puntuación (Scoring Engine)

El corazón analítico de **SmartCook** radica en su algoritmo de clasificación. Cada receta recuperada de la API es analizada en el cliente frente a las preferencias del usuario. La receta es puntuada sobre una escala de **100 puntos** utilizando 6 factores ponderados:

$$\text{Puntuación} = S_{\text{match}} + S_{\text{simplicidad}} + S_{\text{categoría}} + S_{\text{área}} + B_{\text{complejidad}} - P_{\text{exceso}}$$

### 📊 Desglose de Criterios y Ponderaciones

| Criterio | Puntos | Identificador | Algoritmo de Evaluación |
| :--- | :---: | :---: | :--- |
| **Coincidencia de Ingrediente** | **30 pts** | $S_{\text{match}}$ | Si contiene el ingrediente principal exacto en su listado de ingredientes se otorgan 30 puntos. Si la coincidencia es parcial (substring), se otorgan 15 puntos. |
| **Simplicidad de la Receta** | **25 pts** | $S_{\text{simplicidad}}$ | Evalúa la cantidad de ingredientes totales de la receta. La puntuación es inversamente proporcional al número de ingredientes: $\max(0, 25 - (\text{nº de ingredientes} \times 1.2))$. |
| **Coincidencia de Categoría** | **20 pts** | $S_{\text{categoría}}$ | Si la receta pertenece a la categoría alimentaria seleccionada por el usuario (ej: Seafood, Vegetarian), se suman 20 puntos. |
| **Coincidencia de Cocina / Área** | **15 pts** | $S_{\text{área}}$ | Si el origen del plato coincide con la procedencia seleccionada (ej: Italiana, Mexicana), se suman 15 puntos. |
| **Bonus de Complejidad** | **10 pts** | $B_{\text{complejidad}}$ | Evalúa la preferencia del usuario (Simple/Moderada/Compleja) contra la cantidad de ingredientes de la receta. Si encaja con el rango esperado, se otorga un bonus de 10 puntos. |
| **Penalización por Exceso** | **-10 pts** | $P_{\text{exceso}}$ | Si la receta supera el límite máximo de ingredientes establecido por el usuario, se restan 2 puntos por cada ingrediente excedido, hasta un máximo de penalización de -10 puntos. |

### 🟢 Clasificación Cualitativa Resultante
Una vez obtenida la suma final, la receta se cataloga en uno de los tres rangos del sistema de diseño:

```markdown
  > [!NOTE]
  > 🟢 **Muy recomendable (≥ 70 pts):** Bordes verdes, barras dinámicas y alta prioridad visual. Es la opción ideal para el usuario.
  > 🟡 **Aceptable (40-69 pts):** Bordes amarillos/naranjas. Cumple con la mayoría de criterios pero requiere ingredientes extra o no encaja del todo.
  > 🔴 **No recomendable (< 40 pts):** Opción visualmente atenuada (opacidad del 75%). Desviación fuerte de los ingredientes o preferencias indicadas.
```

---

## ⚡ 5. Técnicas de Optimización y Rendimiento

1.  **Debouncing (200ms):** El input del ingrediente principal no lanza peticiones a cada pulsación de tecla. Espera a que el usuario deje de escribir durante 200 milisegundos, evitando colapsar el hilo principal y reduciendo peticiones duplicadas.
2.  **Uso de Miniaturas (`/preview`):** Para el grid de resultados general, se solicita a TheMealDB la versión `/preview` de las imágenes de los platos. Esto reduce el consumo de datos móviles en más de un 80% en comparación con la descarga de imágenes en alta resolución.
3.  **Hardware Accelerated Animations:** Las animaciones y micro-interacciones (efecto hover de tarjetas, menú hamburguesa móvil, rotación del cargador) se realizan utilizando propiedades de CSS aceleradas por la tarjeta gráfica (`transform`, `opacity`), evitando provocar reflujos (*reflows*) del DOM y manteniendo una tasa de refresco fluida de 60 FPS.
