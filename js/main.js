/**
 * ═══════════════════════════════════════════════════════════════
 * SmartCook — Main Application Controller
 *
 * Punto de entrada principal (Orquestador) que coordina:
 * - Inicialización global y carga de datos estáticos (categorías, áreas, ingredientes).
 * - Validación avanzada de formularios (en tiempo real y al enviar).
 * - Flujo asíncrono de búsqueda, filtrado paralelo y límite de peticiones.
 * - Gestión de un objeto de estado centralizado (state).
 * - Interactividad estética (scroll suave, header flotante, menú móvil, ordenación).
 * - Generación interactiva de partículas flotantes (comida emoji) en el fondo.
 * ═══════════════════════════════════════════════════════════════
 */

// Importamos los métodos de comunicación con TheMealDB API
import {
    searchByIngredient,
    getMealDetailsBatch,
    getCategories,
    getAreas,
    getIngredients,
    filterByCategory,
    filterByArea
} from './api.js';

// Importamos el clasificador de recetas
import { processAndRankRecipes } from './scoring.js';

// Importamos los renderizadores de interfaz de usuario
import { renderRecipeCard, renderRecommendation } from './ui.js';

// ═══════════════════════════════════════════
// ESTADO DE LA APLICACIÓN (State)
// ═══════════════════════════════════════════
/**
 * Objeto reactivo simulado que centraliza toda la información de la sesión actual.
 * Facilita que las funciones de renderizado lean siempre un estado único y predecible.
 */
const state = {
    recipes: [],          // Almacena las recetas procesadas y puntuadas obtenidas en la búsqueda actual
    allIngredients: [],   // Lista de nombres de todos los ingredientes (en inglés) para el autocompletado
    currentCriteria: {},  // Filtros y criterios configurados en el último envío del formulario
    isLoading: false      // Flag para controlar si hay peticiones activas y prevenir dobles envíos
};

// ═══════════════════════════════════════════
// REFERENCIAS AL DOM
// ═══════════════════════════════════════════
/**
 * Diccionario centralizado de referencias a elementos del DOM.
 * Evita realizar llamadas repetitivas a `document.getElementById` por toda la aplicación.
 */
const DOM = {
    // Componentes del Header y Navegación
    header: document.getElementById('header'),
    menuToggle: document.getElementById('menu-toggle'),

    // Elementos y campos del Formulario
    form: document.getElementById('search-form'),
    inputIngredient: document.getElementById('ingredient'),
    selectArea: document.getElementById('area'),
    selectCategory: document.getElementById('category'),
    inputMaxIngredients: document.getElementById('max-ingredients'),
    btnSearch: document.getElementById('btn-search'),
    btnReset: document.getElementById('btn-reset'),

    // Elementos de aviso de error
    errorIngredient: document.getElementById('error-ingredient'),
    errorMaxIngredients: document.getElementById('error-max-ingredients'),

    // Lista desplegable para sugerencias de autocompletado
    suggestionsIngredient: document.getElementById('suggestions-ingredient'),

    // Contenedores y listados de resultados
    resultsSection: document.getElementById('results-section'),
    resultsGrid: document.getElementById('results-grid'),
    resultsSummary: document.getElementById('results-summary'),
    resultsEmpty: document.getElementById('results-empty'),
    sortSelect: document.getElementById('sort-select'),

    // Sección para la Recomendación TOP 1 destacada
    recommendationSection: document.getElementById('recommendation-section'),
    recommendationCard: document.getElementById('recommendation-card'),

    // Pantalla de carga (Loader Overlay)
    loaderOverlay: document.getElementById('loader-overlay'),
    loaderStatus: document.getElementById('loader-status'),

    // Contenedor decorativo de partículas flotantes
    particles: document.getElementById('particles')
};

// ═══════════════════════════════════════════
// INICIALIZACIÓN (Entry Point)
// ═══════════════════════════════════════════

// Esperamos a que el DOM esté completamente construido para iniciar los componentes
document.addEventListener('DOMContentLoaded', init);

/**
 * Función que arranca la aplicación, configura eventos y carga los datos de la API.
 */
async function init() {
    setupScrollEffects();  // Control de scroll y cabecera pegajosa
    setupMobileMenu();     // Apertura y cierre del menú hamburguesa en móviles
    setupFormValidation(); // Inicialización de validación interactiva del formulario
    setupSorting();        // Selector de ordenación de resultados en tiempo real
    createParticles();     // Generador de frutas y verduras flotantes en la sección hero
    await loadStaticData(); // Carga de listas desde la API (categorías, áreas, ingredientes)
}

/**
 * Carga de forma asíncrona y paralela la información estática requerida por el buscador.
 * Rellena los selectores desplegables correspondientes en la interfaz de usuario.
 */
async function loadStaticData() {
    try {
        // Obtenemos los tres conjuntos de datos a la vez para optimizar tiempos
        const [categories, areas, ingredients] = await Promise.all([
            getCategories(),
            getAreas(),
            getIngredients()
        ]);

        // Poblamos el selector desplegable de categorías culinarias
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.strCategory;
            option.textContent = cat.strCategory;
            DOM.selectCategory.appendChild(option);
        });

        // Poblamos el selector desplegable de áreas culinarias (países)
        areas.forEach(area => {
            const option = document.createElement('option');
            option.value = area.strArea;
            option.textContent = area.strArea;
            DOM.selectArea.appendChild(option);
        });

        // Almacenamos y filtramos la lista completa de ingredientes para el autocompletado
        state.allIngredients = ingredients.map(i => i.strIngredient).filter(Boolean);
        setupAutocomplete(); // Configuramos el motor de autocompletado en el input

    } catch (error) {
        console.error('Error cargando datos iniciales:', error);
    }
}

// ═══════════════════════════════════════════
// EFECTOS DE DESPLAZAMIENTO (SCROLL)
// ═══════════════════════════════════════════

/**
 * Gestiona el sombreado de la cabecera al hacer scroll y los enlaces con scroll suave.
 */
function setupScrollEffects() {
    let ticking = false;

    // Escuchamos el scroll de la ventana de forma eficiente con requestAnimationFrame
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                // Si nos hemos desplazado más de 50px añadimos una clase que compacta y sombrea el header
                DOM.header.classList.toggle('header--scrolled', window.scrollY > 50);
                ticking = false;
            });
            ticking = true;
        }
    });

    // Añade scroll suave (smooth scroll) a los enlaces internos del header
    document.querySelectorAll('.header__nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault(); // Evitamos el salto instantáneo nativo del navegador
                const target = document.querySelector(href);
                if (target) {
                    // Desplazamos la vista de forma suave al componente destino
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    
                    // Cerramos el menú hamburguesa móvil por si estuviera abierto
                    DOM.header.querySelector('.header__nav').classList.remove('is-open');
                    DOM.menuToggle.classList.remove('is-active');
                }
            }
        });
    });
}

// ═══════════════════════════════════════════
// MENÚ MÓVIL (Hamburguesa)
// ═══════════════════════════════════════════

/**
 * Controla el despliegue del menú lateral/desplegable en pantallas pequeñas.
 */
function setupMobileMenu() {
    DOM.menuToggle.addEventListener('click', () => {
        const nav = DOM.header.querySelector('.header__nav');
        nav.classList.toggle('is-open'); // Abre o cierra el nav
        DOM.menuToggle.classList.toggle('is-active'); // Transforma el icono hamburguesa en aspa (X)
    });
}

// ═══════════════════════════════════════════
// MOTOR DE AUTOCOMPLETADO (Autocomplete)
// ═══════════════════════════════════════════

/**
 * Implementa el motor de autocompletado en el input de ingrediente principal.
 * Utiliza una técnica de Debounce de 200ms para no saturar al procesador con cada pulsación.
 */
function setupAutocomplete() {
    let debounceTimer;

    DOM.inputIngredient.addEventListener('input', () => {
        // Cancelamos el temporizador anterior si el usuario sigue escribiendo rápidamente
        clearTimeout(debounceTimer);
        
        // Configuramos la ejecución diferida 200ms después de que el usuario pare de pulsar teclas
        debounceTimer = setTimeout(() => {
            const query = DOM.inputIngredient.value.trim().toLowerCase();
            
            // Si el texto introducido tiene menos de 2 caracteres, ocultamos las sugerencias
            if (query.length < 2) {
                DOM.suggestionsIngredient.classList.remove('is-visible');
                return;
            }

            // Filtramos la lista global de ingredientes para encontrar las coincidencias (Max 8)
            const matches = state.allIngredients
                .filter(i => i.toLowerCase().includes(query))
                .slice(0, 8);

            // Si no hay ninguna coincidencia, ocultamos el panel
            if (matches.length === 0) {
                DOM.suggestionsIngredient.classList.remove('is-visible');
                return;
            }

            // Inyectamos las sugerencias en el menú desplegable de autocompletado
            DOM.suggestionsIngredient.innerHTML = matches
                .map(m => `<div class="form-group__suggestion-item" data-value="${m}">${highlightMatch(m, query)}</div>`)
                .join('');

            // Mostramos el panel desplegable aplicando la clase CSS correspondente
            DOM.suggestionsIngredient.classList.add('is-visible');

            // Configuramos el evento click sobre cada ítem sugerido
            DOM.suggestionsIngredient.querySelectorAll('.form-group__suggestion-item').forEach(item => {
                item.addEventListener('click', () => {
                    DOM.inputIngredient.value = item.dataset.value; // Volcamos el ingrediente seleccionado al input
                    DOM.suggestionsIngredient.classList.remove('is-visible'); // Cerramos las sugerencias
                    clearError('ingredient'); // Quitamos marcas de error si las hubiera
                });
            });
        }, 200);
    });

    // Cerramos el panel de sugerencias si el usuario hace click fuera del grupo de ingrediente
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#group-ingredient')) {
            DOM.suggestionsIngredient.classList.remove('is-visible');
        }
    });
}

/**
 * Resalta en negrita el trozo de texto coincidente con la consulta de búsqueda.
 * 
 * @param {string} text - El nombre completo del ingrediente.
 * @param {string} query - El texto introducido por el usuario.
 * @returns {string} - Cadena con etiquetas <strong> en las coincidencias.
 */
function highlightMatch(text, query) {
    const idx = text.toLowerCase().indexOf(query);
    if (idx === -1) return text;
    // Dividimos el texto en tres partes: antes del match, el match (con strong) y después del match
    return text.slice(0, idx) + `<strong>${text.slice(idx, idx + query.length)}</strong>` + text.slice(idx + query.length);
}

// ═══════════════════════════════════════════
// VALIDACIÓN DE FORMULARIOS
// ═══════════════════════════════════════════

/**
 * Vincula validadores interactivos de entrada al formulario de búsqueda.
 */
function setupFormValidation() {
    DOM.form.addEventListener('submit', handleSearch);
    DOM.form.addEventListener('reset', handleReset);

    // Validación interactiva en tiempo real al escribir en el campo ingrediente
    DOM.inputIngredient.addEventListener('input', () => {
        if (DOM.inputIngredient.value.trim()) clearError('ingredient');
    });

    // Validación interactiva en tiempo real al escribir en el campo de máximo de ingredientes
    DOM.inputMaxIngredients.addEventListener('input', () => {
        const val = parseInt(DOM.inputMaxIngredients.value);
        // Si está vacío o es un número en el rango válido [2, 30], limpiamos el error
        if (!DOM.inputMaxIngredients.value || (val >= 2 && val <= 30)) {
            clearError('max-ingredients');
        }
    });
}

/**
 * Ejecuta validaciones de negocio sobre los campos antes de proceder con peticiones de red.
 * 
 * @returns {boolean} - Retorna true si todo es válido, de lo contrario false.
 */
function validateForm() {
    let isValid = true;

    // Validación del ingrediente principal (Requerido)
    const ingredient = DOM.inputIngredient.value.trim();
    if (!ingredient) {
        showError('ingredient', 'Debes introducir un ingrediente principal.');
        isValid = false;
    } else if (ingredient.length < 2) {
        showError('ingredient', 'El ingrediente debe tener al menos 2 caracteres.');
        isValid = false;
    }

    // Validación del máximo de ingredientes (Opcional, pero si se rellena debe ser válido)
    const maxIng = DOM.inputMaxIngredients.value;
    if (maxIng) {
        const val = parseInt(maxIng);
        if (isNaN(val) || val < 2 || val > 30) {
            showError('max-ingredients', 'Introduce un número entre 2 y 30.');
            isValid = false;
        }
    }

    return isValid;
}

/**
 * Muestra visualmente un texto explicativo de error bajo el campo implicado.
 * 
 * @param {string} field - Identificador del campo ("ingredient" o "max-ingredients").
 * @param {string} message - Mensaje detallado del error.
 */
function showError(field, message) {
    const errorEl = document.getElementById(`error-${field}`);
    const inputEl = document.getElementById(field) || document.getElementById(`max-ingredients`);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.add('form-group__input--error'); // Añade borde rojo al campo
}

/**
 * Retira marcas y mensajes de error asociados a un campo.
 * 
 * @param {string} field - Identificador del campo ("ingredient" o "max-ingredients").
 */
function clearError(field) {
    const errorEl = document.getElementById(`error-${field}`);
    const inputEl = document.getElementById(field) || document.getElementById(`max-ingredients`);
    if (errorEl) errorEl.textContent = '';
    if (inputEl) inputEl.classList.remove('form-group__input--error');
}

// ═══════════════════════════════════════════
// FLUJO PRINCIPAL DE BÚSQUEDA Y PROCESO
// ═══════════════════════════════════════════

/**
 * Manejador principal del evento de envío (submit) del buscador.
 * Controla el flujo completo: consulta a API, filtrado e intersección local, 
 * petición detallada por lotes, ordenación por scoring y renderizado en pantalla.
 * 
 * @param {Event} e - Evento submit nativo del formulario.
 */
async function handleSearch(e) {
    e.preventDefault();
    
    // Evitamos búsquedas si el formulario no es válido o ya se está ejecutando una consulta
    if (!validateForm() || state.isLoading) return;

    // Recopilamos todos los valores definidos en los inputs por el usuario
    const criteria = {
        ingredient: DOM.inputIngredient.value.trim(),
        category: DOM.selectCategory.value,
        area: DOM.selectArea.value,
        maxIngredients: DOM.inputMaxIngredients.value ? parseInt(DOM.inputMaxIngredients.value) : null,
        simplicity: document.querySelector('input[name="simplicity"]:checked').value
    };

    // Guardamos los criterios en el estado global para uso de los componentes
    state.currentCriteria = criteria;

    // Activamos la animación y el overlay de pantalla de carga
    showLoader('Buscando recetas con "' + criteria.ingredient + '"...');

    try {
        // PASO 1: Obtener recetas iniciales que contengan el ingrediente principal
        updateLoaderStatus('Consultando TheMealDB...');
        let mealSummaries = await searchByIngredient(criteria.ingredient);

        // Si no se encuentran recetas con ese ingrediente principal en la API
        if (mealSummaries.length === 0) {
            hideLoader();
            showEmptyResults();
            return;
        }

        // PASO 2: Intersección lógica local para potenciar la precisión de los filtros.
        // Dado que la API gratuita de TheMealDB no permite filtros múltiples avanzados cruzados en un solo endpoint,
        // ordenamos previamente los resúmenes priorizando los que pertenezcan a la categoría o cocina deseada.
        
        if (criteria.category) {
            updateLoaderStatus(`Filtrando por categoría "${criteria.category}"...`);
            const categoryMeals = await filterByCategory(criteria.category);
            const categoryIds = new Set(categoryMeals.map(m => m.idMeal));
            
            // Reordenamos: las que coinciden con la categoría deseada suben a las primeras posiciones
            mealSummaries.sort((a, b) => {
                const aIn = categoryIds.has(a.idMeal) ? 0 : 1;
                const bIn = categoryIds.has(b.idMeal) ? 0 : 1;
                return aIn - bIn;
            });
        }

        if (criteria.area) {
            updateLoaderStatus(`Filtrando por cocina "${criteria.area}"...`);
            const areaMeals = await filterByArea(criteria.area);
            const areaIds = new Set(areaMeals.map(m => m.idMeal));
            
            // Reordenamos: las que coinciden además con la cocina geográfica suben más arriba
            mealSummaries.sort((a, b) => {
                const aIn = areaIds.has(a.idMeal) ? 0 : 1;
                const bIn = areaIds.has(b.idMeal) ? 0 : 1;
                return aIn - bIn;
            });
        }

        // PASO 3: Límite inteligente de recetas.
        // Nos quedamos con las 15 recetas más prometedoras para evitar sobrecargar de llamadas la red
        const limitedMeals = mealSummaries.slice(0, 15);

        // PASO 4: Petición paralela por lotes (Batch)
        // Solicitamos los ingredientes detallados de cada una de las 15 recetas preseleccionadas
        updateLoaderStatus(`Obteniendo detalles de ${limitedMeals.length} recetas...`);
        const mealDetails = await getMealDetailsBatch(limitedMeals.map(m => m.idMeal));

        // PASO 5: Ejecución del Scoring Engine
        // Evaluamos y clasificamos cada receta según el algoritmo de 6 criterios definido en scoring.js
        updateLoaderStatus('Analizando y puntuando recetas...');
        state.recipes = processAndRankRecipes(mealDetails, criteria);

        // PASO 6: Ocultar loader y renderizar la información en el DOM
        hideLoader();

        if (state.recipes.length === 0) {
            showEmptyResults();
        } else {
            renderResults(); // Dibuja la cuadrícula de tarjetas
            renderRecommendationSection(); // Dibuja la sección destacada final

            // Desplazamiento visual suave de la página al bloque de resultados
            setTimeout(() => {
                DOM.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 300);
        }

    } catch (error) {
        hideLoader();
        console.error('Error en la búsqueda:', error);
        alert('Ha ocurrido un error al buscar recetas. Por favor, inténtalo de nuevo.\n\n' + error.message);
    }
}

// ═══════════════════════════════════════════
// RENDERIZADO DE RESULTADOS & UI
// ═══════════════════════════════════════════

/**
 * Pinta la cuadrícula con las tarjetas de recetas y actualiza el texto resumen.
 */
function renderResults() {
    const { recipes, currentCriteria } = state;

    // Hacemos visible la sección de resultados ocultando el panel vacío de error
    DOM.resultsSection.classList.add('is-visible');
    DOM.resultsEmpty.hidden = true;

    // Contamos las recetas por cada categoría de recomendación para el texto del resumen informativo
    const highCount = recipes.filter(r => r.classification === 'high').length;
    const midCount = recipes.filter(r => r.classification === 'mid').length;
    const lowCount = recipes.filter(r => r.classification === 'low').length;

    DOM.resultsSummary.textContent =
        `Se han analizado ${recipes.length} recetas: ${highCount} muy recomendables, ${midCount} aceptables y ${lowCount} no recomendables.`;

    // Generamos las tarjetas llamando a ui.js. La primera (índice 0) se marca como isTop = true
    DOM.resultsGrid.innerHTML = recipes
        .map((recipe, idx) => renderRecipeCard(recipe, currentCriteria.ingredient, idx === 0))
        .join('');

    // Animamos de forma fluida el crecimiento de las barras de puntuación utilizando requestAnimationFrame
    requestAnimationFrame(() => {
        DOM.resultsGrid.querySelectorAll('.recipe-card__score-bar-fill').forEach(bar => {
            const width = bar.style.width;
            bar.style.width = '0%'; // Reseteamos el ancho temporalmente
            requestAnimationFrame(() => {
                bar.style.width = width; // Desencadena la transición de CSS en paralelo
            });
        });
    });
}

/**
 * Carga e inyecta la receta TOP (posición 0) en la sección destacada de Recomendación Final.
 */
function renderRecommendationSection() {
    if (state.recipes.length === 0) return;

    const topMeal = state.recipes[0];
    DOM.recommendationSection.classList.add('is-visible');
    // Genera el HTML enriquecido detallado para la receta destacada
    DOM.recommendationCard.innerHTML = renderRecommendation(topMeal, state.currentCriteria.ingredient);
}

/**
 * Muestra un bloque informativo comunicando al usuario que ningún plato se adaptó a sus filtros.
 */
function showEmptyResults() {
    DOM.resultsSection.classList.add('is-visible');
    DOM.resultsGrid.innerHTML = '';
    DOM.resultsEmpty.hidden = false; // Muestra el cartel con el emoji 🍽️
    DOM.resultsSummary.textContent = '';
    DOM.recommendationSection.classList.remove('is-visible');
}

// ═══════════════════════════════════════════
// CLASIFICACIÓN Y ORDENACIÓN (Sorting)
// ═══════════════════════════════════════════

/**
 * Configura los eventos del selector "Ordenar por" para reorganizar resultados en tiempo real.
 */
function setupSorting() {
    DOM.sortSelect.addEventListener('change', () => {
        if (state.recipes.length === 0) return;

        const sortBy = DOM.sortSelect.value;

        // Clasificamos localmente el array del estado con base en el criterio escogido
        switch (sortBy) {
            case 'score-desc': // De mayor a menor puntuación
                state.recipes.sort((a, b) => b.score - a.score);
                break;
            case 'score-asc':  // De menor a mayor puntuación
                state.recipes.sort((a, b) => a.score - b.score);
                break;
            case 'ingredients-asc': // Menor cantidad de ingredientes
                state.recipes.sort((a, b) => a.ingredientCount - b.ingredientCount);
                break;
            case 'ingredients-desc': // Mayor cantidad de ingredientes
                state.recipes.sort((a, b) => b.ingredientCount - a.ingredientCount);
                break;
            case 'name-asc': // Orden alfabético A-Z
                state.recipes.sort((a, b) => a.meal.strMeal.localeCompare(b.meal.strMeal));
                break;
        }

        // Re-renderizamos la cuadrícula con el nuevo orden
        // Indicamos isTop = true a la primera receta si el criterio seleccionado es el de puntuación descendente
        DOM.resultsGrid.innerHTML = state.recipes
            .map((recipe, idx) => renderRecipeCard(recipe, state.currentCriteria.ingredient, idx === 0 && sortBy === 'score-desc'))
            .join('');
    });
}

// ═══════════════════════════════════════════
// RESETEO DEL ESTADO Y LA INTERFAZ
// ═══════════════════════════════════════════

/**
 * Borra filtros, oculta paneles de resultados y limpia el estado global al resetear.
 */
function handleReset() {
    state.recipes = [];
    state.currentCriteria = {};

    // Ocultamos las secciones de resultados y recomendaciones agregando transiciones visuales
    DOM.resultsSection.classList.remove('is-visible');
    DOM.recommendationSection.classList.remove('is-visible');
    
    // Vaciamos el HTML de los contenedores
    DOM.resultsGrid.innerHTML = '';
    DOM.recommendationCard.innerHTML = '';

    // Limpiamos mensajes e inputs con bordes de error si estuvieran presentes
    clearError('ingredient');
    clearError('max-ingredients');
}

// ═══════════════════════════════════════════
// PANTALLA DE CARGA (LOADER)
// ═══════════════════════════════════════════

/**
 * Abre el overlay animado de espera y bloquea botones para prevenir concurrencias.
 * 
 * @param {string} status - Mensaje explicativo de la operación en curso.
 */
function showLoader(status) {
    state.isLoading = true;
    DOM.loaderOverlay.classList.add('is-visible');
    DOM.btnSearch.classList.add('btn--loading'); // Activa el círculo rotatorio dentro del botón
    updateLoaderStatus(status);
}

/**
 * Cierra el overlay de espera y reactiva el botón de búsqueda.
 */
function hideLoader() {
    state.isLoading = false;
    DOM.loaderOverlay.classList.remove('is-visible');
    DOM.btnSearch.classList.remove('btn--loading');
}

/**
 * Modifica el texto informativo secundario en el modal de pantalla de carga.
 * 
 * @param {string} text - Texto del paso del flujo (ej. "Filtrando por categoría...").
 */
function updateLoaderStatus(text) {
    DOM.loaderStatus.textContent = text;
}

// ═══════════════════════════════════════════
// PARTÍCULAS FLOTANTES DECORATIVAS (HERO)
// ═══════════════════════════════════════════

/**
 * Genera emojis de vegetales e ingredientes flotantes de forma aleatoria en el background del Hero.
 * Mejora de forma premium el impacto visual de bienvenida al usuario.
 */
function createParticles() {
    const emojis = ['🥕', '🍅', '🧅', '🌿', '🍋', '🫑', '🧄', '🌶️', '🥑', '🍊'];
    const container = DOM.particles;
    if (!container) return;

    // Generamos 12 partículas independientes
    for (let i = 0; i < 12; i++) {
        const particle = document.createElement('span');
        particle.className = 'particle';
        particle.textContent = emojis[i % emojis.length];
        
        // Asignamos estilos de posicionamiento, escala, transparencia y retardo de animación aleatorios
        particle.style.cssText = `
            position: absolute;
            font-size: ${14 + Math.random() * 20}px;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            opacity: ${0.1 + Math.random() * 0.2};
            animation: float ${4 + Math.random() * 4}s ease-in-out ${Math.random() * 3}s infinite;
            pointer-events: none;
        `;
        container.appendChild(particle);
    }
}
