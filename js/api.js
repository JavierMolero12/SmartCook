/**
 * ═══════════════════════════════════════════════════════════════
 * SmartCook — API Service
 * Capa de abstracción para la comunicación con TheMealDB API.
 * Centraliza todas las peticiones y gestiona errores de red.
 * ═══════════════════════════════════════════════════════════════
 */

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

/**
 * Wrapper genérico para peticiones fetch con timeout y manejo de errores.
 * @param {string} endpoint - URL completa del endpoint.
 * @param {number} timeout - Timeout en ms (por defecto 10s).
 * @returns {Promise<Object>} - JSON parseado.
 */
async function fetchWithTimeout(endpoint, timeout = 10000) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(endpoint, { signal: controller.signal });
        clearTimeout(id);

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        clearTimeout(id);
        if (error.name === 'AbortError') {
            throw new Error('La petición ha excedido el tiempo de espera. Inténtalo de nuevo.');
        }
        throw error;
    }
}

// ── API Pública ──

/**
 * Busca recetas por ingrediente principal.
 * @param {string} ingredient - Nombre del ingrediente (en inglés).
 * @returns {Promise<Array>} - Lista de recetas resumidas.
 */
export async function searchByIngredient(ingredient) {
    const sanitized = ingredient.trim().toLowerCase().replace(/\s+/g, '_');
    const data = await fetchWithTimeout(`${BASE_URL}/filter.php?i=${encodeURIComponent(sanitized)}`);
    return data.meals || [];
}

/**
 * Filtra recetas por categoría.
 * @param {string} category - Nombre de la categoría.
 * @returns {Promise<Array>} - Lista de recetas de esa categoría.
 */
export async function filterByCategory(category) {
    const data = await fetchWithTimeout(`${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`);
    return data.meals || [];
}

/**
 * Filtra recetas por área/tipo de cocina.
 * @param {string} area - Nombre del área (ej: "Italian").
 * @returns {Promise<Array>} - Lista de recetas de esa zona.
 */
export async function filterByArea(area) {
    const data = await fetchWithTimeout(`${BASE_URL}/filter.php?a=${encodeURIComponent(area)}`);
    return data.meals || [];
}

/**
 * Obtiene los detalles completos de una receta por su ID.
 * @param {string} mealId - ID de la receta en TheMealDB.
 * @returns {Promise<Object|null>} - Detalle completo de la receta.
 */
export async function getMealDetails(mealId) {
    const data = await fetchWithTimeout(`${BASE_URL}/lookup.php?i=${mealId}`);
    return data.meals ? data.meals[0] : null;
}

/**
 * Obtiene los detalles de varias recetas en paralelo (con concurrencia limitada).
 * @param {Array<string>} mealIds - Lista de IDs.
 * @param {number} concurrency - Máximo de peticiones simultáneas.
 * @returns {Promise<Array>} - Lista de detalles de recetas.
 */
export async function getMealDetailsBatch(mealIds, concurrency = 5) {
    const results = [];
    for (let i = 0; i < mealIds.length; i += concurrency) {
        const batch = mealIds.slice(i, i + concurrency);
        const batchResults = await Promise.allSettled(
            batch.map(id => getMealDetails(id))
        );
        for (const result of batchResults) {
            if (result.status === 'fulfilled' && result.value) {
                results.push(result.value);
            }
        }
    }
    return results;
}

/**
 * Obtiene la lista de todas las categorías disponibles.
 * @returns {Promise<Array>} - Lista de categorías.
 */
export async function getCategories() {
    const data = await fetchWithTimeout(`${BASE_URL}/categories.php`);
    return data.categories || [];
}

/**
 * Obtiene la lista de todas las áreas/cocinas disponibles.
 * @returns {Promise<Array>} - Lista de áreas.
 */
export async function getAreas() {
    const data = await fetchWithTimeout(`${BASE_URL}/list.php?a=list`);
    return data.meals || [];
}

/**
 * Obtiene la lista de todos los ingredientes disponibles.
 * @returns {Promise<Array>} - Lista de ingredientes.
 */
export async function getIngredients() {
    const data = await fetchWithTimeout(`${BASE_URL}/list.php?i=list`);
    return data.meals || [];
}

/**
 * Busca recetas por nombre.
 * @param {string} name - Nombre o parte del nombre de la receta.
 * @returns {Promise<Array>} - Lista de recetas.
 */
export async function searchByName(name) {
    const data = await fetchWithTimeout(`${BASE_URL}/search.php?s=${encodeURIComponent(name)}`);
    return data.meals || [];
}
