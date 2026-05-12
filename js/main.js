/**
 * ═══════════════════════════════════════════════════════════════
 * SmartCook — Main Application Controller
 *
 * Punto de entrada que orquesta:
 * - Inicialización de la app y carga de datos estáticos (categorías, áreas)
 * - Validación de formularios
 * - Flujo de búsqueda y procesamiento
 * - Gestión del estado y actualización del DOM
 * - Interactividad (scroll, menú, sorting, sugerencias)
 * ═══════════════════════════════════════════════════════════════
 */

import {
    searchByIngredient,
    getMealDetailsBatch,
    getCategories,
    getAreas,
    getIngredients,
    filterByCategory,
    filterByArea
} from './api.js';

import { processAndRankRecipes } from './scoring.js';
import { renderRecipeCard, renderRecommendation } from './ui.js';

// ═══════════════════════════════════════════
// ESTADO DE LA APLICACIÓN
// ═══════════════════════════════════════════

const state = {
    recipes: [],          // Recetas procesadas y rankeadas
    allIngredients: [],   // Lista de ingredientes disponibles para autocompletado
    currentCriteria: {},  // Criterios de búsqueda actuales
    isLoading: false
};

// ═══════════════════════════════════════════
// REFERENCIAS AL DOM
// ═══════════════════════════════════════════

const DOM = {
    // Header
    header: document.getElementById('header'),
    menuToggle: document.getElementById('menu-toggle'),

    // Formulario
    form: document.getElementById('search-form'),
    inputIngredient: document.getElementById('ingredient'),
    selectArea: document.getElementById('area'),
    selectCategory: document.getElementById('category'),
    inputMaxIngredients: document.getElementById('max-ingredients'),
    btnSearch: document.getElementById('btn-search'),
    btnReset: document.getElementById('btn-reset'),

    // Errores
    errorIngredient: document.getElementById('error-ingredient'),
    errorMaxIngredients: document.getElementById('error-max-ingredients'),

    // Sugerencias
    suggestionsIngredient: document.getElementById('suggestions-ingredient'),

    // Resultados
    resultsSection: document.getElementById('results-section'),
    resultsGrid: document.getElementById('results-grid'),
    resultsSummary: document.getElementById('results-summary'),
    resultsEmpty: document.getElementById('results-empty'),
    sortSelect: document.getElementById('sort-select'),

    // Recomendación
    recommendationSection: document.getElementById('recommendation-section'),
    recommendationCard: document.getElementById('recommendation-card'),

    // Loader
    loaderOverlay: document.getElementById('loader-overlay'),
    loaderStatus: document.getElementById('loader-status'),

    // Partículas
    particles: document.getElementById('particles')
};

// ═══════════════════════════════════════════
// INICIALIZACIÓN
// ═══════════════════════════════════════════

document.addEventListener('DOMContentLoaded', init);

async function init() {
    setupScrollEffects();
    setupMobileMenu();
    setupFormValidation();
    setupSorting();
    createParticles();
    await loadStaticData();
}

/**
 * Carga categorías, áreas e ingredientes al iniciar.
 */
async function loadStaticData() {
    try {
        const [categories, areas, ingredients] = await Promise.all([
            getCategories(),
            getAreas(),
            getIngredients()
        ]);

        // Popular select de categorías
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.strCategory;
            option.textContent = cat.strCategory;
            DOM.selectCategory.appendChild(option);
        });

        // Popular select de áreas
        areas.forEach(area => {
            const option = document.createElement('option');
            option.value = area.strArea;
            option.textContent = area.strArea;
            DOM.selectArea.appendChild(option);
        });

        // Guardar ingredientes para autocompletado
        state.allIngredients = ingredients.map(i => i.strIngredient).filter(Boolean);
        setupAutocomplete();

    } catch (error) {
        console.error('Error cargando datos iniciales:', error);
    }
}

// ═══════════════════════════════════════════
// SCROLL & HEADER
// ═══════════════════════════════════════════

function setupScrollEffects() {
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                DOM.header.classList.toggle('header--scrolled', window.scrollY > 50);
                ticking = false;
            });
            ticking = true;
        }
    });

    // Smooth scroll para links de navegación
    document.querySelectorAll('.header__nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    // Cerrar menú móvil si está abierto
                    DOM.header.querySelector('.header__nav').classList.remove('is-open');
                    DOM.menuToggle.classList.remove('is-active');
                }
            }
        });
    });

    setupRevealOnScroll();
}

/**
 * Configura la revelación de elementos al hacer scroll (AOS simple)
 */
function setupRevealOnScroll() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                // Una vez visible, dejamos de observar si no queremos que se repita
                // observer.unobserve(entry.target); 
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in-section').forEach(section => {
        observer.observe(section);
    });
}

// ═══════════════════════════════════════════
// MENÚ MÓVIL
// ═══════════════════════════════════════════

function setupMobileMenu() {
    DOM.menuToggle.addEventListener('click', () => {
        const nav = DOM.header.querySelector('.header__nav');
        nav.classList.toggle('is-open');
        DOM.menuToggle.classList.toggle('is-active');
    });
}

// ═══════════════════════════════════════════
// AUTOCOMPLETE DE INGREDIENTES
// ═══════════════════════════════════════════

function setupAutocomplete() {
    let debounceTimer;

    DOM.inputIngredient.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            const query = DOM.inputIngredient.value.trim().toLowerCase();
            if (query.length < 2) {
                DOM.suggestionsIngredient.classList.remove('is-visible');
                return;
            }

            const matches = state.allIngredients
                .filter(i => i.toLowerCase().includes(query))
                .slice(0, 8);

            if (matches.length === 0) {
                DOM.suggestionsIngredient.classList.remove('is-visible');
                return;
            }

            DOM.suggestionsIngredient.innerHTML = matches
                .map(m => `<div class="form-group__suggestion-item" data-value="${m}">${highlightMatch(m, query)}</div>`)
                .join('');

            DOM.suggestionsIngredient.classList.add('is-visible');

            // Click en sugerencia
            DOM.suggestionsIngredient.querySelectorAll('.form-group__suggestion-item').forEach(item => {
                item.addEventListener('click', () => {
                    DOM.inputIngredient.value = item.dataset.value;
                    DOM.suggestionsIngredient.classList.remove('is-visible');
                    clearError('ingredient');
                });
            });
        }, 200);
    });

    // Cerrar sugerencias al hacer click fuera
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#group-ingredient')) {
            DOM.suggestionsIngredient.classList.remove('is-visible');
        }
    });
}

function highlightMatch(text, query) {
    const idx = text.toLowerCase().indexOf(query);
    if (idx === -1) return text;
    return text.slice(0, idx) + `<strong>${text.slice(idx, idx + query.length)}</strong>` + text.slice(idx + query.length);
}

// ═══════════════════════════════════════════
// VALIDACIÓN DE FORMULARIO
// ═══════════════════════════════════════════

function setupFormValidation() {
    DOM.form.addEventListener('submit', handleSearch);
    DOM.form.addEventListener('reset', handleReset);

    // Validación en tiempo real
    DOM.inputIngredient.addEventListener('input', () => {
        if (DOM.inputIngredient.value.trim()) clearError('ingredient');
    });

    DOM.inputMaxIngredients.addEventListener('input', () => {
        const val = parseInt(DOM.inputMaxIngredients.value);
        if (!DOM.inputMaxIngredients.value || (val >= 2 && val <= 30)) {
            clearError('max-ingredients');
        }
    });
}

function validateForm() {
    let isValid = true;

    // Ingrediente requerido
    const ingredient = DOM.inputIngredient.value.trim();
    if (!ingredient) {
        showError('ingredient', 'Debes introducir un ingrediente principal.');
        isValid = false;
    } else if (ingredient.length < 2) {
        showError('ingredient', 'El ingrediente debe tener al menos 2 caracteres.');
        isValid = false;
    }

    // Max ingredientes (opcional, pero si hay valor debe ser válido)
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

function showError(field, message) {
    const errorEl = document.getElementById(`error-${field}`);
    const inputEl = document.getElementById(field) || document.getElementById(`max-ingredients`);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.add('form-group__input--error');
}

function clearError(field) {
    const errorEl = document.getElementById(`error-${field}`);
    const inputEl = document.getElementById(field) || document.getElementById(`max-ingredients`);
    if (errorEl) errorEl.textContent = '';
    if (inputEl) inputEl.classList.remove('form-group__input--error');
}

// ═══════════════════════════════════════════
// BÚSQUEDA Y PROCESAMIENTO
// ═══════════════════════════════════════════

async function handleSearch(e) {
    e.preventDefault();
    if (!validateForm() || state.isLoading) return;

    // Recoger criterios
    const criteria = {
        ingredient: DOM.inputIngredient.value.trim(),
        category: DOM.selectCategory.value,
        area: DOM.selectArea.value,
        maxIngredients: DOM.inputMaxIngredients.value ? parseInt(DOM.inputMaxIngredients.value) : null,
        simplicity: document.querySelector('input[name="simplicity"]:checked').value
    };

    state.currentCriteria = criteria;

    // UI: Loading
    showLoader('Buscando recetas con "' + criteria.ingredient + '"...');

    try {
        // 1. Buscar por ingrediente principal
        updateLoaderStatus('Consultando TheMealDB...');
        let mealSummaries = await searchByIngredient(criteria.ingredient);

        if (mealSummaries.length === 0) {
            hideLoader();
            showEmptyResults();
            return;
        }

        // 2. Si hay filtro de categoría o área, intersectar resultados
        if (criteria.category) {
            updateLoaderStatus(`Filtrando por categoría "${criteria.category}"...`);
            const categoryMeals = await filterByCategory(criteria.category);
            const categoryIds = new Set(categoryMeals.map(m => m.idMeal));
            // Priorizamos pero no excluimos del todo: las que coinciden van primero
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
            mealSummaries.sort((a, b) => {
                const aIn = areaIds.has(a.idMeal) ? 0 : 1;
                const bIn = areaIds.has(b.idMeal) ? 0 : 1;
                return aIn - bIn;
            });
        }

        // 3. Limitar a 15 para no hacer demasiadas peticiones
        const limitedMeals = mealSummaries.slice(0, 15);

        // 4. Obtener detalles completos
        updateLoaderStatus(`Obteniendo detalles de ${limitedMeals.length} recetas...`);
        const mealDetails = await getMealDetailsBatch(limitedMeals.map(m => m.idMeal));

        // 5. Procesar y rankear
        updateLoaderStatus('Analizando y puntuando recetas...');
        state.recipes = processAndRankRecipes(mealDetails, criteria);

        // 6. Renderizar
        hideLoader();

        if (state.recipes.length === 0) {
            showEmptyResults();
        } else {
            renderResults();
            renderRecommendationSection();

            // Scroll a resultados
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
// RENDERIZADO DE RESULTADOS
// ═══════════════════════════════════════════

function renderResults() {
    const { recipes, currentCriteria } = state;

    // Mostrar sección
    DOM.resultsSection.classList.add('is-visible');
    DOM.resultsEmpty.hidden = true;

    // Resumen
    const highCount = recipes.filter(r => r.classification === 'high').length;
    const midCount = recipes.filter(r => r.classification === 'mid').length;
    const lowCount = recipes.filter(r => r.classification === 'low').length;

    DOM.resultsSummary.textContent =
        `Se han analizado ${recipes.length} recetas: ${highCount} muy recomendables, ${midCount} aceptables y ${lowCount} no recomendables.`;

    // Renderizar tarjetas
    DOM.resultsGrid.innerHTML = recipes
        .map((recipe, idx) => renderRecipeCard(recipe, currentCriteria.ingredient, idx === 0))
        .join('');

    // Animar barras de puntuación
    requestAnimationFrame(() => {
        DOM.resultsGrid.querySelectorAll('.recipe-card__score-bar-fill').forEach(bar => {
            const width = bar.style.width;
            bar.style.width = '0%';
            requestAnimationFrame(() => {
                bar.style.width = width;
            });
        });
    });
}

function renderRecommendationSection() {
    if (state.recipes.length === 0) return;

    const topMeal = state.recipes[0];
    DOM.recommendationSection.classList.add('is-visible');
    DOM.recommendationCard.innerHTML = renderRecommendation(topMeal, state.currentCriteria.ingredient);
}

function showEmptyResults() {
    DOM.resultsSection.classList.add('is-visible');
    DOM.resultsGrid.innerHTML = '';
    DOM.resultsEmpty.hidden = false;
    DOM.resultsSummary.textContent = '';
    DOM.recommendationSection.classList.remove('is-visible');
}

// ═══════════════════════════════════════════
// SORTING
// ═══════════════════════════════════════════

function setupSorting() {
    DOM.sortSelect.addEventListener('change', () => {
        if (state.recipes.length === 0) return;

        const sortBy = DOM.sortSelect.value;

        switch (sortBy) {
            case 'score-desc':
                state.recipes.sort((a, b) => b.score - a.score);
                break;
            case 'score-asc':
                state.recipes.sort((a, b) => a.score - b.score);
                break;
            case 'ingredients-asc':
                state.recipes.sort((a, b) => a.ingredientCount - b.ingredientCount);
                break;
            case 'ingredients-desc':
                state.recipes.sort((a, b) => b.ingredientCount - a.ingredientCount);
                break;
            case 'name-asc':
                state.recipes.sort((a, b) => a.meal.strMeal.localeCompare(b.meal.strMeal));
                break;
        }

        // Re-renderizar grid
        DOM.resultsGrid.innerHTML = state.recipes
            .map((recipe, idx) => renderRecipeCard(recipe, state.currentCriteria.ingredient, idx === 0 && sortBy === 'score-desc'))
            .join('');
    });
}

// ═══════════════════════════════════════════
// RESET
// ═══════════════════════════════════════════

function handleReset() {
    state.recipes = [];
    state.currentCriteria = {};

    DOM.resultsSection.classList.remove('is-visible');
    DOM.recommendationSection.classList.remove('is-visible');
    DOM.resultsGrid.innerHTML = '';
    DOM.recommendationCard.innerHTML = '';

    clearError('ingredient');
    clearError('max-ingredients');
}

// ═══════════════════════════════════════════
// LOADER
// ═══════════════════════════════════════════

function showLoader(status) {
    state.isLoading = true;
    DOM.loaderOverlay.classList.add('is-visible');
    DOM.btnSearch.classList.add('btn--loading');
    updateLoaderStatus(status);
}

function hideLoader() {
    state.isLoading = false;
    DOM.loaderOverlay.classList.remove('is-visible');
    DOM.btnSearch.classList.remove('btn--loading');
}

function updateLoaderStatus(text) {
    DOM.loaderStatus.textContent = text;
}

// ═══════════════════════════════════════════
// PARTÍCULAS DECORATIVAS (Hero)
// ═══════════════════════════════════════════

function createParticles() {
    const emojis = ['🥕', '🍅', '🧅', '🌿', '🍋', '🫑', '🧄', '🌶️', '🥑', '🍊'];
    const container = DOM.particles;
    if (!container) return;

    for (let i = 0; i < 12; i++) {
        const particle = document.createElement('span');
        particle.className = 'particle';
        particle.textContent = emojis[i % emojis.length];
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
