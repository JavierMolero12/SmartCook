/**
 * ═══════════════════════════════════════════════════════════════
 * SmartCook — Motor de Puntuación (Scoring Engine)
 *
 * Algoritmo inteligente de clasificación y recomendación de recetas.
 *
 * CRITERIOS DE PUNTUACIÓN (sobre 100 puntos):
 * ─────────────────────────────────────────────
 * 1. Coincidencia de ingrediente principal .... 30 pts
 * 2. Simplicidad (nº de ingredientes) ......... 25 pts
 * 3. Coincidencia de categoría ................ 20 pts
 * 4. Coincidencia de área/cocina .............. 15 pts
 * 5. Penalización por exceso de ingredientes .. -10 pts
 * 6. Bonus por preferencia de simplicidad ..... 10 pts
 *
 * CLASIFICACIÓN:
 * ─────────────────────────────────────────────
 * ≥ 70  → "Muy recomendable"
 * 40-69 → "Aceptable"
 * < 40  → "No recomendable"
 * ═══════════════════════════════════════════════════════════════
 */

/**
 * Extrae los ingredientes no vacíos de un objeto de receta de TheMealDB.
 * La API devuelve strIngredient1..strIngredient20, y muchos están vacíos.
 * @param {Object} meal - Objeto de receta de TheMealDB.
 * @returns {Array<string>} - Lista de ingredientes.
 */
export function extractIngredients(meal) {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        if (ingredient && ingredient.trim() !== '') {
            ingredients.push(ingredient.trim().toLowerCase());
        }
    }
    return ingredients;
}

/**
 * Extrae ingredientes con sus medidas.
 * @param {Object} meal - Objeto de receta.
 * @returns {Array<{name: string, measure: string}>}
 */
export function extractIngredientsWithMeasures(meal) {
    const items = [];
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim() !== '') {
            items.push({
                name: ingredient.trim(),
                measure: measure ? measure.trim() : ''
            });
        }
    }
    return items;
}

/**
 * Calcula la puntuación de una receta basándose en los criterios del usuario.
 * @param {Object} meal - Objeto completo de receta (con detalles).
 * @param {Object} criteria - Criterios de búsqueda del usuario.
 * @param {string} criteria.ingredient - Ingrediente principal buscado.
 * @param {string} [criteria.category] - Categoría preferida.
 * @param {string} [criteria.area] - Tipo de cocina preferido.
 * @param {number} [criteria.maxIngredients] - Máximo de ingredientes deseado.
 * @param {string} [criteria.simplicity] - 'any'|'simple'|'moderate'|'complex'.
 * @returns {Object} - Resultado con score, clasificación, desglose y justificación.
 */
export function scoreRecipe(meal, criteria) {
    const ingredients = extractIngredients(meal);
    const ingredientCount = ingredients.length;
    const breakdown = {};
    let totalScore = 0;

    // ── 1. Coincidencia de ingrediente principal (30 pts) ──
    const searchIngredient = criteria.ingredient.toLowerCase().replace(/_/g, ' ');
    const hasMainIngredient = ingredients.some(ing =>
        ing.includes(searchIngredient) || searchIngredient.includes(ing)
    );

    if (hasMainIngredient) {
        breakdown.ingredientMatch = 30;
        totalScore += 30;
    } else {
        // Coincidencia parcial (alguna palabra del ingrediente)
        const words = searchIngredient.split(/\s+/);
        const partialMatch = ingredients.some(ing =>
            words.some(word => word.length > 2 && ing.includes(word))
        );
        breakdown.ingredientMatch = partialMatch ? 15 : 0;
        totalScore += breakdown.ingredientMatch;
    }

    // ── 2. Simplicidad: menos ingredientes = mejor puntuación (25 pts) ──
    if (ingredientCount <= 5) {
        breakdown.simplicity = 25;
    } else if (ingredientCount <= 8) {
        breakdown.simplicity = 20;
    } else if (ingredientCount <= 12) {
        breakdown.simplicity = 15;
    } else if (ingredientCount <= 15) {
        breakdown.simplicity = 10;
    } else {
        breakdown.simplicity = 5;
    }
    totalScore += breakdown.simplicity;

    // ── 3. Coincidencia de categoría (20 pts) ──
    if (criteria.category && criteria.category !== '') {
        const matches = meal.strCategory &&
            meal.strCategory.toLowerCase() === criteria.category.toLowerCase();
        breakdown.categoryMatch = matches ? 20 : 0;
    } else {
        // Sin preferencia de categoría → puntuación base
        breakdown.categoryMatch = 10;
    }
    totalScore += breakdown.categoryMatch;

    // ── 4. Coincidencia de área/cocina (15 pts) ──
    if (criteria.area && criteria.area !== '') {
        const matches = meal.strArea &&
            meal.strArea.toLowerCase() === criteria.area.toLowerCase();
        breakdown.areaMatch = matches ? 15 : 0;
    } else {
        breakdown.areaMatch = 7;
    }
    totalScore += breakdown.areaMatch;

    // ── 5. Penalización por exceso de ingredientes (-10 pts) ──
    if (criteria.maxIngredients && ingredientCount > criteria.maxIngredients) {
        const excess = ingredientCount - criteria.maxIngredients;
        breakdown.excessPenalty = -Math.min(excess * 2, 10);
    } else {
        breakdown.excessPenalty = 0;
    }
    totalScore += breakdown.excessPenalty;

    // ── 6. Bonus por preferencia de simplicidad (10 pts) ──
    breakdown.simplicityBonus = 0;
    if (criteria.simplicity && criteria.simplicity !== 'any') {
        if (criteria.simplicity === 'simple' && ingredientCount <= 8) {
            breakdown.simplicityBonus = 10;
        } else if (criteria.simplicity === 'moderate' && ingredientCount >= 9 && ingredientCount <= 14) {
            breakdown.simplicityBonus = 10;
        } else if (criteria.simplicity === 'complex' && ingredientCount >= 15) {
            breakdown.simplicityBonus = 10;
        }
    }
    totalScore += breakdown.simplicityBonus;

    // ── Clamping: limitar entre 0 y 100 ──
    totalScore = Math.max(0, Math.min(100, totalScore));

    // ── Clasificación ──
    let classification;
    if (totalScore >= 70) {
        classification = 'high'; // Muy recomendable
    } else if (totalScore >= 40) {
        classification = 'mid';  // Aceptable
    } else {
        classification = 'low';  // No recomendable
    }

    // ── Estrellas (1-5) ──
    const stars = Math.max(1, Math.min(5, Math.round(totalScore / 20)));

    return {
        meal,
        score: totalScore,
        classification,
        stars,
        ingredientCount,
        ingredients,
        breakdown,
        hasMainIngredient
    };
}

/**
 * Genera una justificación textual dinámica para la receta.
 * @param {Object} scoredMeal - Resultado de scoreRecipe().
 * @param {Object} criteria - Criterios del usuario.
 * @returns {Object} - { text: string, points: string[] }
 */
export function generateJustification(scoredMeal, criteria) {
    const { meal, score, classification, ingredientCount, breakdown, hasMainIngredient } = scoredMeal;
    const points = [];
    let mainText = '';

    // Texto principal según clasificación
    const classLabels = {
        high: 'Muy recomendable',
        mid: 'Aceptable',
        low: 'No recomendable'
    };

    if (classification === 'high') {
        mainText = `"${meal.strMeal}" es una excelente opción para ti. Con una puntuación de ${score}/100, esta receta encaja perfectamente con tus criterios.`;
    } else if (classification === 'mid') {
        mainText = `"${meal.strMeal}" es una opción aceptable. Con ${score}/100 puntos, cumple con parte de tus criterios aunque no es la opción ideal.`;
    } else {
        mainText = `"${meal.strMeal}" no se ajusta bien a tus preferencias actuales (${score}/100). Considera ajustar tus criterios de búsqueda.`;
    }

    // Puntos de justificación
    if (hasMainIngredient) {
        points.push(`Contiene tu ingrediente principal: "${criteria.ingredient}".`);
    } else if (breakdown.ingredientMatch > 0) {
        points.push(`Tiene una coincidencia parcial con "${criteria.ingredient}".`);
    } else {
        points.push(`No incluye directamente "${criteria.ingredient}" entre sus ingredientes.`);
    }

    // Simplicidad
    if (ingredientCount <= 5) {
        points.push(`Es una receta muy sencilla con solo ${ingredientCount} ingredientes.`);
    } else if (ingredientCount <= 8) {
        points.push(`Receta sencilla: ${ingredientCount} ingredientes.`);
    } else if (ingredientCount <= 12) {
        points.push(`Complejidad moderada: ${ingredientCount} ingredientes.`);
    } else {
        points.push(`Receta elaborada con ${ingredientCount} ingredientes.`);
    }

    // Categoría
    if (criteria.category && breakdown.categoryMatch > 0) {
        points.push(`Pertenece a la categoría "${meal.strCategory}", que coincide con tu preferencia.`);
    } else if (criteria.category) {
        points.push(`Su categoría es "${meal.strCategory}", diferente a tu preferencia "${criteria.category}".`);
    }

    // Área
    if (criteria.area && breakdown.areaMatch > 0) {
        points.push(`Es cocina ${meal.strArea}, tal como solicitaste.`);
    } else if (criteria.area) {
        points.push(`Es cocina ${meal.strArea}, diferente a tu preferencia "${criteria.area}".`);
    }

    // Exceso
    if (breakdown.excessPenalty < 0) {
        points.push(`Supera tu límite de ingredientes (${ingredientCount} vs máx. ${criteria.maxIngredients}).`);
    } else if (criteria.maxIngredients) {
        points.push(`Está dentro de tu límite de ingredientes (${ingredientCount}/${criteria.maxIngredients}).`);
    }

    // Bonus simplicidad
    if (breakdown.simplicityBonus > 0) {
        points.push(`Coincide con tu preferencia de complejidad.`);
    }

    return { text: mainText, points, label: classLabels[classification] };
}

/**
 * Procesa un lote de recetas: puntúa, clasifica y ordena.
 * @param {Array<Object>} meals - Recetas con detalles completos.
 * @param {Object} criteria - Criterios del usuario.
 * @returns {Array<Object>} - Recetas procesadas y ordenadas por puntuación desc.
 */
export function processAndRankRecipes(meals, criteria) {
    return meals
        .map(meal => {
            const scored = scoreRecipe(meal, criteria);
            const justification = generateJustification(scored, criteria);
            return { ...scored, justification };
        })
        .sort((a, b) => b.score - a.score);
}
