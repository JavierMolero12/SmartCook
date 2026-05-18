/**
 * ═══════════════════════════════════════════════════════════════
 * SmartCook — UI Renderer
 * Renderizado dinámico de tarjetas de receta y recomendación final.
 * Usa template literals para inyección de contenido en el DOM.
 * ═══════════════════════════════════════════════════════════════
 */

// Importamos la función auxiliar del scoring para extraer ingredientes junto a su cantidad
import { extractIngredientsWithMeasures } from './scoring.js';

/**
 * Genera el HTML correspondiente a la tarjeta de una receta.
 * Representa visualmente la receta con sus etiquetas, estrellas, barra de progreso
 * e ingrediente principal coincidente resaltado.
 * 
 * @param {Object} scoredMeal - Receta procesada y puntuada.
 * @param {string} searchIngredient - Ingrediente principal que buscó el usuario.
 * @param {boolean} isTop - Indica si esta receta es la número 1 (para añadir un borde dorado especial).
 * @returns {string} - Cadena de texto con estructura HTML lista para insertar en el DOM.
 */
export function renderRecipeCard(scoredMeal, searchIngredient, isTop = false) {
    const { meal, score, classification, stars, ingredientCount, ingredients, justification } = scoredMeal;

    // Mapa para traducir clasificaciones técnicas a textos legibles en la UI
    const classMap = { high: 'Muy recomendable', mid: 'Aceptable', low: 'No recomendable' };
    
    // Si es la receta TOP, añadimos la clase modifier '--top' para realzarla visualmente
    const topClass = isTop ? ' recipe-card--top' : '';

    // Generamos las 5 estrellas (llenas ★ o vacías ☆) según la puntuación de la receta
    const starsHtml = Array.from({ length: 5 }, (_, i) =>
        `<span class="recipe-card__star recipe-card__star--${i < stars ? 'filled' : 'empty'}">${i < stars ? '★' : '☆'}</span>`
    ).join('');

    // Limitamos la lista visible a los primeros 10 ingredientes para no sobrecargar la tarjeta
    const visibleIngredients = ingredients.slice(0, 10);
    const remaining = ingredients.length - 10;
    
    // Preparamos el ingrediente de búsqueda en minúsculas y limpio para la comprobación
    const searchLower = searchIngredient.toLowerCase().replace(/_/g, ' ');

    // Mapeamos los ingredientes a etiquetas HTML
    const ingredientsHtml = visibleIngredients.map(ing => {
        // Resaltamos con una clase especial si coincide con la búsqueda
        const isMatch = ing.includes(searchLower) || searchLower.includes(ing);
        return `<span class="recipe-card__ingredient${isMatch ? ' recipe-card__ingredient--match' : ''}">${ing}</span>`;
    }).join('') + (remaining > 0 ? `<span class="recipe-card__ingredient">+${remaining} más</span>` : '');

    // Retornamos el template literal con toda la estructura de la tarjeta
    return `
        <article class="recipe-card recipe-card--${classification}${topClass}" data-score="${score}" data-id="${meal.idMeal}">
            <!-- Envoltura de imagen y badges flotantes -->
            <div class="recipe-card__image-wrapper">
                <!-- Usamos la miniatura de preview ( /preview ) para optimizar la velocidad de carga de red -->
                <img src="${meal.strMealThumb}/preview" alt="${meal.strMeal}" loading="lazy">
                <div class="recipe-card__badges">
                    ${meal.strCategory ? `<span class="recipe-card__category-badge">${meal.strCategory}</span>` : ''}
                    ${meal.strArea ? `<span class="recipe-card__area-badge">${meal.strArea}</span>` : ''}
                </div>
            </div>

            <!-- Cabecera de la tarjeta con nombre y tipo de recomendación -->
            <div class="recipe-card__header">
                <h3 class="recipe-card__name">${meal.strMeal}</h3>
                <div class="recipe-card__classification">
                    <span class="recipe-card__classification-badge recipe-card__classification-badge--${classification}">
                        ${classMap[classification]}
                    </span>
                </div>
            </div>

            <!-- Sistema visual de estrellas -->
            <div class="recipe-card__stars">${starsHtml}</div>

            <!-- Sección de puntuación: valor numérico y barra de progreso -->
            <div class="recipe-card__score">
                <div class="recipe-card__score-row">
                    <span class="recipe-card__score-label">Puntuación</span>
                    <span class="recipe-card__score-value">${score}/100</span>
                </div>
                <div class="recipe-card__score-bar">
                    <!-- El ancho del fill se define dinámicamente con el score -->
                    <div class="recipe-card__score-bar-fill" style="width: ${score}%"></div>
                </div>
            </div>

            <!-- Datos rápidos informativos (nº de ingredientes y país de origen) -->
            <div class="recipe-card__info">
                <span class="recipe-card__info-tag">🧂 ${ingredientCount} ingredientes</span>
                ${meal.strArea ? `<span class="recipe-card__info-tag">🌍 ${meal.strArea}</span>` : ''}
            </div>

            <!-- Listado con vista previa de ingredientes -->
            <div class="recipe-card__ingredients">
                <p class="recipe-card__ingredients-title">Ingredientes</p>
                <div class="recipe-card__ingredients-list">${ingredientsHtml}</div>
            </div>

            <!-- Cuadro de justificación dinámico explicativo -->
            <div class="recipe-card__justification">
                <p class="recipe-card__justification-title">💡 ¿Por qué esta receta?</p>
                <p class="recipe-card__justification-text">${justification.text}</p>
            </div>

            <!-- Enlace externo a la fuente original o video tutorial -->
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
 * Genera el HTML para el desglose detallado de la Recomendación Final (la receta TOP 1).
 * Muestra ingredientes con cantidades, instrucciones paso a paso, justificación detallada y botones de acción.
 * 
 * @param {Object} topMeal - Receta procesada que ocupa la primera posición (TOP).
 * @param {string} searchIngredient - Ingrediente principal que buscó el usuario.
 * @returns {string} - Cadena de texto con estructura HTML lista para insertar en el DOM.
 */
export function renderRecommendation(topMeal, searchIngredient) {
    const { meal, score, classification, justification, ingredients } = topMeal;
    
    // Extraemos ingredientes junto a sus unidades de medida (ej: "200g Chicken")
    const ingredientsWithMeasures = extractIngredientsWithMeasures(meal);
    const searchLower = searchIngredient.toLowerCase().replace(/_/g, ' ');

    // Construimos la cuadrícula de ingredientes requeridos detallados
    const ingredientsHtml = ingredientsWithMeasures.map(({ name, measure }) => {
        const isMatch = name.toLowerCase().includes(searchLower) || searchLower.includes(name.toLowerCase());
        return `
            <div class="reco__ingredient-item${isMatch ? ' reco__ingredient-item--match' : ''}">
                <!-- Si coincide con la búsqueda ponemos un check ✅, de lo contrario un punto • -->
                <span>${isMatch ? '✅' : '•'}</span>
                <span>${measure} ${name}</span>
            </div>
        `;
    }).join('');

    // Construimos los puntos de justificación como lista visual
    const pointsHtml = justification.points.map(point =>
        `<div class="reco__justification-point">${point}</div>`
    ).join('');

    // Retornamos el HTML de la tarjeta de recomendación destacada
    return `
        <div class="reco">
            <!-- Cabecera de la recomendación con título, etiquetas y círculo de puntuación -->
            <div class="reco__header">
                <div class="reco__meal-info">
                    <h3 class="reco__meal-name">${meal.strMeal}</h3>
                    <div class="reco__meal-meta">
                        ${meal.strCategory ? `<span class="reco__meal-tag">📂 ${meal.strCategory}</span>` : ''}
                        ${meal.strArea ? `<span class="reco__meal-tag">🌍 ${meal.strArea}</span>` : ''}
                        <span class="reco__meal-tag">🧂 ${ingredients.length} ingredientes</span>
                    </div>
                </div>
                <!-- Círculo flotante con la nota sobre 100 -->
                <div class="reco__score-circle">
                    <span class="reco__score-number">${score}</span>
                    <span class="reco__score-total">/100</span>
                </div>
            </div>

            <!-- Imagen grande de la receta -->
            <div class="reco__image">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            </div>

            <div class="reco__body">
                <!-- Grid de ingredientes y medidas completas -->
                <div class="reco__section">
                    <h4 class="reco__section-title">Ingredientes necesarios</h4>
                    <div class="reco__ingredients-grid">${ingredientsHtml}</div>
                </div>

                <!-- Cuadro de texto con instrucciones de preparación con scroll interno -->
                <div class="reco__section">
                    <h4 class="reco__section-title">Instrucciones</h4>
                    <p style="font-size:0.9rem;color:#5c5a54;line-height:1.7;max-height:300px;overflow-y:auto;">
                        <!-- Reemplazamos los saltos de línea por etiquetas <br> para formatear correctamente -->
                        ${meal.strInstructions ? meal.strInstructions.replace(/\n/g, '<br>') : 'No disponibles.'}
                    </p>
                </div>

                <!-- Justificación pormenorizada de por qué el algoritmo la posiciona en el TOP -->
                <div class="reco__justification">
                    <h4 class="reco__justification-title">
                        🎯 Justificación de la Recomendación
                    </h4>
                    <p class="reco__justification-text">${justification.text}</p>
                    <div class="reco__justification-points">${pointsHtml}</div>
                </div>

                <!-- Botones finales de acción (Vídeo interactivo y enlace web) -->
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
