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
 * ≥ 70  → "Muy recomendable" (high)
 * 40-69 → "Aceptable" (mid)
 * < 40  → "No recomendable" (low)
 * ═══════════════════════════════════════════════════════════════
 */

/**
 * Extrae y limpia la lista de ingredientes de un objeto de receta devuelto por TheMealDB.
 * La API de TheMealDB devuelve propiedades individuales desde `strIngredient1` hasta `strIngredient20`,
 * muchas de las cuales suelen estar vacías o contener solo espacios.
 * 
 * @param {Object} meal - Objeto de receta original de TheMealDB.
 * @returns {Array<string>} - Array de cadenas de texto con los nombres de ingredientes en minúscula y limpios.
 */
export function extractIngredients(meal) {
    const ingredients = [];
    
    // Recorremos los 20 campos potenciales que utiliza la API
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        // Si el ingrediente existe y no es una cadena vacía
        if (ingredient && ingredient.trim() !== '') {
            // Lo añadimos limpio (sin espacios al principio/fin) y en minúsculas para facilitar comparaciones
            ingredients.push(ingredient.trim().toLowerCase());
        }
    }
    return ingredients;
}

/**
 * Extrae y mapea de forma conjunta los ingredientes de la receta con sus correspondientes cantidades o medidas.
 * Útil para la sección detallada de la receta seleccionada.
 * 
 * @param {Object} meal - Objeto de receta original de TheMealDB.
 * @returns {Array<{name: string, measure: string}>} - Array de objetos con {name, measure}.
 */
export function extractIngredientsWithMeasures(meal) {
    const items = [];
    
    // Recorremos los 20 campos de ingredientes y medidas asociados
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        
        // Si hay un ingrediente válido en esta posición
        if (ingredient && ingredient.trim() !== '') {
            items.push({
                name: ingredient.trim(),
                // Si la medida está vacía o es nula, guardamos una cadena vacía
                measure: measure ? measure.trim() : ''
            });
        }
    }
    return items;
}

/**
 * Aplica el algoritmo de SmartCook para evaluar y calificar una receta específica
 * con base en las preferencias e ingredientes ingresados por el usuario.
 * 
 * @param {Object} meal - Objeto detallado de la receta obtenido de la API.
 * @param {Object} criteria - Objeto de criterios del usuario.
 * @param {string} criteria.ingredient - Ingrediente principal de búsqueda (ej. "chicken").
 * @param {string} [criteria.category] - Categoría preferida seleccionada (opcional).
 * @param {string} [criteria.area] - Cocina o área preferida seleccionada (opcional).
 * @param {number} [criteria.maxIngredients] - Límite máximo de ingredientes deseado (opcional).
 * @param {string} [criteria.simplicity] - Nivel de complejidad: 'any'|'simple'|'moderate'|'complex' (opcional).
 * @returns {Object} - Objeto que resume la puntuación, desglose detallado, clasificación y metadatos.
 */
export function scoreRecipe(meal, criteria) {
    // 1. Extraemos los ingredientes de la receta para su conteo y análisis
    const ingredients = extractIngredients(meal);
    const ingredientCount = ingredients.length;
    const breakdown = {}; // Almacenará los puntos parciales ganados en cada criterio
    let totalScore = 0;   // Acumulador de la puntuación total de la receta

    // ── CRITERIO 1: Coincidencia de ingrediente principal (Máx 30 pts) ──
    // Limpiamos el ingrediente de búsqueda reemplazando los guiones bajos por espacios simples
    const searchIngredient = criteria.ingredient.toLowerCase().replace(/_/g, ' ');
    
    // Comprobamos si el ingrediente de búsqueda coincide de forma exacta o está contenido en la lista
    const hasMainIngredient = ingredients.some(ing =>
        ing.includes(searchIngredient) || searchIngredient.includes(ing)
    );

    if (hasMainIngredient) {
        // Coincidencia perfecta: suma el máximo (30 puntos)
        breakdown.ingredientMatch = 30;
        totalScore += 30;
    } else {
        // Si no hay coincidencia exacta, intentamos coincidencia parcial (palabra por palabra)
        const words = searchIngredient.split(/\s+/);
        // Validamos si al menos una de las palabras (de longitud > 2 para evitar preposiciones) coincide
        const partialMatch = ingredients.some(ing =>
            words.some(word => word.length > 2 && ing.includes(word))
        );
        // Si hay coincidencia parcial otorga 15 puntos, de lo contrario 0
        breakdown.ingredientMatch = partialMatch ? 15 : 0;
        totalScore += breakdown.ingredientMatch;
    }

    // ── CRITERIO 2: Simplicidad base de la receta (Máx 25 pts) ──
    // Se premia que la receta tenga pocos ingredientes en general
    if (ingredientCount <= 5) {
        breakdown.simplicity = 25; // Muy sencilla (25 puntos)
    } else if (ingredientCount <= 8) {
        breakdown.simplicity = 20; // Sencilla (20 puntos)
    } else if (ingredientCount <= 12) {
        breakdown.simplicity = 15; // Moderada (15 puntos)
    } else if (ingredientCount <= 15) {
        breakdown.simplicity = 10; // Elaborada (10 puntos)
    } else {
        breakdown.simplicity = 5;  // Compleja o con muchos ingredientes (5 puntos)
    }
    totalScore += breakdown.simplicity;

    // ── CRITERIO 3: Coincidencia de categoría (Máx 20 pts) ──
    if (criteria.category && criteria.category !== '') {
        // Comparamos si la categoría de la receta coincide con la seleccionada
        const matches = meal.strCategory &&
            meal.strCategory.toLowerCase() === criteria.category.toLowerCase();
        breakdown.categoryMatch = matches ? 20 : 0;
    } else {
        // Si el usuario no especificó preferencia de categoría, se otorga un valor neutro base (10 puntos)
        breakdown.categoryMatch = 10;
    }
    totalScore += breakdown.categoryMatch;

    // ── CRITERIO 4: Coincidencia de área culinaria / tipo de cocina (Máx 15 pts) ──
    if (criteria.area && criteria.area !== '') {
        // Comparamos si el país/tipo de cocina coincide
        const matches = meal.strArea &&
            meal.strArea.toLowerCase() === criteria.area.toLowerCase();
        breakdown.areaMatch = matches ? 15 : 0;
    } else {
        // Si no hay preferencia de origen culinario, se otorga un valor neutro base (7 puntos)
        breakdown.areaMatch = 7;
    }
    totalScore += breakdown.areaMatch;

    // ── CRITERIO 5: Penalización por exceso sobre el límite de ingredientes (Penalización máx -10 pts) ──
    if (criteria.maxIngredients && ingredientCount > criteria.maxIngredients) {
        const excess = ingredientCount - criteria.maxIngredients;
        // Restamos 2 puntos por cada ingrediente de exceso, con una penalización máxima de 10 puntos
        breakdown.excessPenalty = -Math.min(excess * 2, 10);
    } else {
        breakdown.excessPenalty = 0; // Sin penalización si no hay límite o no se supera
    }
    totalScore += breakdown.excessPenalty;

    // ── CRITERIO 6: Bonus de ajuste a la preferencia de complejidad (Máx 10 pts) ──
    breakdown.simplicityBonus = 0;
    if (criteria.simplicity && criteria.simplicity !== 'any') {
        // Si el usuario prefiere recetas simples y la receta tiene 8 o menos ingredientes
        if (criteria.simplicity === 'simple' && ingredientCount <= 8) {
            breakdown.simplicityBonus = 10;
        } 
        // Si el usuario prefiere recetas moderadas y tiene entre 9 y 14 ingredientes
        else if (criteria.simplicity === 'moderate' && ingredientCount >= 9 && ingredientCount <= 14) {
            breakdown.simplicityBonus = 10;
        } 
        // Si el usuario prefiere recetas complejas y tiene 15 o más ingredientes
        else if (criteria.simplicity === 'complex' && ingredientCount >= 15) {
            breakdown.simplicityBonus = 10;
        }
    }
    totalScore += breakdown.simplicityBonus;

    // ── CONTROL DE RANGO (Clamping) ──
    // Aseguramos que la puntuación final no sea menor a 0 ni mayor a 100
    totalScore = Math.max(0, Math.min(100, totalScore));

    // ── CLASIFICACIÓN DE RECOMENDACIÓN ──
    let classification;
    if (totalScore >= 70) {
        classification = 'high'; // Muy recomendable 🟢
    } else if (totalScore >= 40) {
        classification = 'mid';  // Aceptable 🟡
    } else {
        classification = 'low';  // No recomendable 🔴
    }

    // ── CONVERSIÓN A ESTRELLAS (1 a 5) ──
    // Mapea la puntuación (0-100) en un rango de 5 estrellas redondeando al entero más cercano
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
 * Genera una justificación textual explicativa detallando los motivos
 * detrás de la clasificación y puntuación otorgada a una receta.
 * 
 * @param {Object} scoredMeal - El objeto retornado por `scoreRecipe`.
 * @param {Object} criteria - Los criterios ingresados por el usuario.
 * @returns {Object} - Un objeto con { text: string (resumen), points: Array<string> (detalles), label: string }.
 */
export function generateJustification(scoredMeal, criteria) {
    const { meal, score, classification, ingredientCount, breakdown, hasMainIngredient } = scoredMeal;
    const points = [];
    let mainText = '';

    // Mapeo amigable para las etiquetas de clasificación
    const classLabels = {
        high: 'Muy recomendable',
        mid: 'Aceptable',
        low: 'No recomendable'
    };

    // 1. Redacción del texto principal introductorio
    if (classification === 'high') {
        mainText = `"${meal.strMeal}" es una excelente opción para ti. Con una puntuación de ${score}/100, esta receta encaja perfectamente con tus criterios.`;
    } else if (classification === 'mid') {
        mainText = `"${meal.strMeal}" es una opción aceptable. Con ${score}/100 puntos, cumple con parte de tus criterios aunque no es la opción ideal.`;
    } else {
        mainText = `"${meal.strMeal}" no se ajusta bien a tus preferencias actuales (${score}/100). Considera ajustar tus criterios de búsqueda.`;
    }

    // 2. Justificación: Detalle de coincidencia de ingredientes
    if (hasMainIngredient) {
        points.push(`Contiene tu ingrediente principal: "${criteria.ingredient}".`);
    } else if (breakdown.ingredientMatch > 0) {
        points.push(`Tiene una coincidencia parcial con "${criteria.ingredient}".`);
    } else {
        points.push(`No incluye directamente "${criteria.ingredient}" entre sus ingredientes.`);
    }

    // 3. Justificación: Detalle de simplicidad / longitud de ingredientes
    if (ingredientCount <= 5) {
        points.push(`Es una receta muy sencilla con solo ${ingredientCount} ingredientes.`);
    } else if (ingredientCount <= 8) {
        points.push(`Receta sencilla: ${ingredientCount} ingredientes.`);
    } else if (ingredientCount <= 12) {
        points.push(`Complejidad moderada: ${ingredientCount} ingredientes.`);
    } else {
        points.push(`Receta elaborada con ${ingredientCount} ingredientes.`);
    }

    // 4. Justificación: Ajuste de categoría
    if (criteria.category && breakdown.categoryMatch > 0) {
        points.push(`Pertenece a la categoría "${meal.strCategory}", que coincide con tu preferencia.`);
    } else if (criteria.category) {
        points.push(`Su categoría es "${meal.strCategory}", diferente a tu preferencia "${criteria.category}".`);
    }

    // 5. Justificación: Ajuste de área culinaria
    if (criteria.area && breakdown.areaMatch > 0) {
        points.push(`Es cocina ${meal.strArea}, tal como solicitaste.`);
    } else if (criteria.area) {
        points.push(`Es cocina ${meal.strArea}, diferente a tu preferencia "${criteria.area}".`);
    }

    // 6. Justificación: Límite de ingredientes
    if (breakdown.excessPenalty < 0) {
        points.push(`Supera tu límite de ingredientes (${ingredientCount} vs máx. ${criteria.maxIngredients}).`);
    } else if (criteria.maxIngredients) {
        points.push(`Está dentro de tu límite de ingredientes (${ingredientCount}/${criteria.maxIngredients}).`);
    }

    // 7. Justificación: Bonus de preferencia de simplicidad
    if (breakdown.simplicityBonus > 0) {
        points.push(`Coincide con tu preferencia de complejidad.`);
    }

    return { text: mainText, points, label: classLabels[classification] };
}

/**
 * Procesa en lote una colección de recetas. A cada una le calcula su puntuación,
 * genera su justificación textual y las ordena descendentemente de mayor a menor puntuación.
 * 
 * @param {Array<Object>} meals - Array de objetos detallados de recetas de TheMealDB.
 * @param {Object} criteria - Objeto con los criterios del formulario de búsqueda.
 * @returns {Array<Object>} - Array de recetas evaluadas y ordenadas por puntuación.
 */
export function processAndRankRecipes(meals, criteria) {
    return meals
        .map(meal => {
            // Evaluamos la receta
            const scored = scoreRecipe(meal, criteria);
            // Generamos la justificación explicativa basada en los resultados de la puntuación
            const justification = generateJustification(scored, criteria);
            // Retornamos un nuevo objeto combinando los datos
            return { ...scored, justification };
        })
        // Ordenamos descendentemente basándonos en la propiedad .score
        .sort((a, b) => b.score - a.score);
}
