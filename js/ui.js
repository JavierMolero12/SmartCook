/**
 * ═══════════════════════════════════════════════════════════════
 * SmartCook — UI Renderer
 * Renderizado dinámico de tarjetas de receta y recomendación final.
 * Usa template literals para inyección de contenido en el DOM.
 * ═══════════════════════════════════════════════════════════════
 */

import { extractIngredientsWithMeasures } from './scoring.js';

/**
 * Genera el HTML de una tarjeta de receta.
 * @param {Object} scoredMeal - Resultado de processAndRankRecipes.
 * @param {string} searchIngredient - Ingrediente buscado por el usuario.
 * @param {boolean} isTop - Si es la receta TOP recomendada.
 * @returns {string} - HTML string.
 */
export function renderRecipeCard(scoredMeal, searchIngredient, isTop = false) {
    const { meal, score, classification, stars, ingredientCount, ingredients, justification } = scoredMeal;

    const classMap = { high: 'Muy recomendable', mid: 'Aceptable', low: 'No recomendable' };
    const topClass = isTop ? ' recipe-card--top' : '';

    // Estrellas
    const starsHtml = Array.from({ length: 5 }, (_, i) =>
        `<span class="recipe-card__star recipe-card__star--${i < stars ? 'filled' : 'empty'}">${i < stars ? '★' : '☆'}</span>`
    ).join('');

    // Ingredientes (max 10 visibles)
    const visibleIngredients = ingredients.slice(0, 10);
    const remaining = ingredients.length - 10;
    const searchLower = searchIngredient.toLowerCase().replace(/_/g, ' ');

    const ingredientsHtml = visibleIngredients.map(ing => {
        const isMatch = ing.includes(searchLower) || searchLower.includes(ing);
        return `<span class="recipe-card__ingredient${isMatch ? ' recipe-card__ingredient--match' : ''}">${ing}</span>`;
    }).join('') + (remaining > 0 ? `<span class="recipe-card__ingredient">+${remaining} más</span>` : '');

    return `
        <article class="recipe-card recipe-card--${classification}${topClass}" data-score="${score}" data-id="${meal.idMeal}">
            <div class="recipe-card__image-wrapper">
                <img src="${meal.strMealThumb}/preview" alt="${meal.strMeal}" loading="lazy">
                <div class="recipe-card__badges">
                    ${meal.strCategory ? `<span class="recipe-card__category-badge">${meal.strCategory}</span>` : ''}
                    ${meal.strArea ? `<span class="recipe-card__area-badge">${meal.strArea}</span>` : ''}
                </div>
            </div>

            <div class="recipe-card__header">
                <h3 class="recipe-card__name">${meal.strMeal}</h3>
                <div class="recipe-card__classification">
                    <span class="recipe-card__classification-badge recipe-card__classification-badge--${classification}">
                        ${classMap[classification]}
                    </span>
                </div>
            </div>

            <div class="recipe-card__stars">${starsHtml}</div>

            <div class="recipe-card__score">
                <div class="recipe-card__score-row">
                    <span class="recipe-card__score-label">Puntuación</span>
                    <span class="recipe-card__score-value">${score}/100</span>
                </div>
                <div class="recipe-card__score-bar">
                    <div class="recipe-card__score-bar-fill" style="width: ${score}%"></div>
                </div>
            </div>

            <div class="recipe-card__info">
                <span class="recipe-card__info-tag">🧂 ${ingredientCount} ingredientes</span>
                ${meal.strArea ? `<span class="recipe-card__info-tag">🌍 ${meal.strArea}</span>` : ''}
            </div>

            <div class="recipe-card__ingredients">
                <p class="recipe-card__ingredients-title">Ingredientes</p>
                <div class="recipe-card__ingredients-list">${ingredientsHtml}</div>
            </div>

            <div class="recipe-card__justification">
                <p class="recipe-card__justification-title">💡 ¿Por qué esta receta?</p>
                <p class="recipe-card__justification-text">${justification.text}</p>
            </div>

            <a href="${meal.strSource || meal.strYoutube || '#'}" target="_blank" rel="noopener" class="recipe-card__link">
                Ver receta completa
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
            </a>
        </article>
    `;
}

/**
 * Renderiza la sección de recomendación final.
 * @param {Object} topMeal - La receta mejor puntuada.
 * @param {string} searchIngredient - Ingrediente buscado.
 * @returns {string} - HTML string.
 */
export function renderRecommendation(topMeal, searchIngredient) {
    const { meal, score, classification, justification, ingredients } = topMeal;
    const ingredientsWithMeasures = extractIngredientsWithMeasures(meal);
    const searchLower = searchIngredient.toLowerCase().replace(/_/g, ' ');

    const ingredientsHtml = ingredientsWithMeasures.map(({ name, measure }) => {
        const isMatch = name.toLowerCase().includes(searchLower) || searchLower.includes(name.toLowerCase());
        return `
            <div class="reco__ingredient-item${isMatch ? ' reco__ingredient-item--match' : ''}">
                <span>${isMatch ? '✅' : '•'}</span>
                <span>${measure} ${name}</span>
            </div>
        `;
    }).join('');

    const pointsHtml = justification.points.map(point =>
        `<div class="reco__justification-point">${point}</div>`
    ).join('');

    return `
        <div class="reco">
            <div class="reco__header">
                <div class="reco__meal-info">
                    <h3 class="reco__meal-name">${meal.strMeal}</h3>
                    <div class="reco__meal-meta">
                        ${meal.strCategory ? `<span class="reco__meal-tag">📂 ${meal.strCategory}</span>` : ''}
                        ${meal.strArea ? `<span class="reco__meal-tag">🌍 ${meal.strArea}</span>` : ''}
                        <span class="reco__meal-tag">🧂 ${ingredients.length} ingredientes</span>
                    </div>
                </div>
                <div class="reco__score-circle">
                    <span class="reco__score-number">${score}</span>
                    <span class="reco__score-total">/100</span>
                </div>
            </div>

            <div class="reco__image">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            </div>

            <div class="reco__body">
                <div class="reco__section">
                    <h4 class="reco__section-title">Ingredientes necesarios</h4>
                    <div class="reco__ingredients-grid">${ingredientsHtml}</div>
                </div>

                <div class="reco__section">
                    <h4 class="reco__section-title">Instrucciones</h4>
                    <p style="font-size:0.9rem;color:#5c5a54;line-height:1.7;max-height:300px;overflow-y:auto;">
                        ${meal.strInstructions ? meal.strInstructions.replace(/\n/g, '<br>') : 'No disponibles.'}
                    </p>
                </div>

                <div class="reco__justification">
                    <h4 class="reco__justification-title">
                        🎯 Justificación de la Recomendación
                    </h4>
                    <p class="reco__justification-text">${justification.text}</p>
                    <div class="reco__justification-points">${pointsHtml}</div>
                </div>

                <div class="reco__actions">
                    ${meal.strYoutube ? `
                        <a href="${meal.strYoutube}" target="_blank" rel="noopener" class="reco__btn-source">
                            ▶ Ver en YouTube
                        </a>
                    ` : ''}
                    ${meal.strSource ? `
                        <a href="${meal.strSource}" target="_blank" rel="noopener" class="reco__btn-source" style="background:#454340;">
                            📖 Receta original
                        </a>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}
