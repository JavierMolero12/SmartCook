/**
 * ═══════════════════════════════════════════════════════════════
 * SmartCook — API Service
 * Capa de abstracción para la comunicación con TheMealDB API.
 * Centraliza todas las peticiones y gestiona errores de red.
 * ═══════════════════════════════════════════════════════════════
 */

// URL base de la API gratuita de TheMealDB (versión de desarrollo 1)
const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

/**
 * Realiza una petición fetch con límite de tiempo (timeout) y control de errores.
 * Esto evita que la aplicación quede colgada indefinidamente si la API no responde.
 * 
 * @param {string} endpoint - URL completa del endpoint de la API.
 * @param {number} timeout - Tiempo máximo de espera en milisegundos (por defecto 10 segundos).
 * @returns {Promise<Object>} - Promesa que resuelve con el objeto JSON obtenido de la API.
 * @throws {Error} - Lanza un error si la petición falla o supera el tiempo límite.
 */
async function fetchWithTimeout(endpoint, timeout = 10000) {
    // AbortController nos permite cancelar (abortar) una petición fetch si tarda demasiado
    const controller = new AbortController();
    // Configuramos un temporizador para cancelar la petición cuando se cumpla el timeout
    const id = setTimeout(() => controller.abort(), timeout);

    try {
        // Realizamos la petición HTTP pasando la señal de aborto
        const response = await fetch(endpoint, { signal: controller.signal });
        // Si la petición finaliza a tiempo, limpiamos el temporizador para liberar memoria
        clearTimeout(id);

        // Si el estado HTTP no está en el rango 200-299, lanzamos un error explícito
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
        }

        // Parseamos y retornamos la respuesta como objeto JSON
        return await response.json();
    } catch (error) {
        // En caso de error, también es vital asegurar que se limpie el temporizador
        clearTimeout(id);
        
        // Si el error fue provocado por el aborto del controlador debido a la tardanza
        if (error.name === 'AbortError') {
            throw new Error('La petición ha excedido el tiempo de espera. Inténtalo de nuevo.');
        }
        // Re-lanzamos cualquier otro error de red o de parseo
        throw error;
    }
}

// ── API Pública ──

/**
 * Obtiene la lista de recetas filtradas por un ingrediente principal específico.
 * 
 * @param {string} ingredient - Nombre del ingrediente en inglés (ej. "chicken").
 * @returns {Promise<Array>} - Promesa con el array de recetas simplificadas (solo ID, nombre e imagen) o array vacío.
 */
export async function searchByIngredient(ingredient) {
    // Sanitizamos el ingrediente: eliminamos espacios extras, convertimos a minúsculas
    // y reemplazamos los espacios internos con barras bajas (_) que es el formato de TheMealDB
    const sanitized = ingredient.trim().toLowerCase().replace(/\s+/g, '_');
    // Consultamos el endpoint de filtrado por ingrediente principal (?i=...)
    const data = await fetchWithTimeout(`${BASE_URL}/filter.php?i=${encodeURIComponent(sanitized)}`);
    // Retornamos las recetas encontradas, o un array vacío si la API no devolvió resultados (null)
    return data.meals || [];
}

/**
 * Obtiene la lista de recetas asociadas a una categoría culinaria.
 * 
 * @param {string} category - Nombre de la categoría (ej. "Seafood", "Dessert").
 * @returns {Promise<Array>} - Promesa con el array de recetas resumidas pertenecientes a esa categoría.
 */
export async function filterByCategory(category) {
    // Codificamos la categoría para asegurar que los caracteres especiales se envíen bien por URL
    const data = await fetchWithTimeout(`${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`);
    return data.meals || [];
}

/**
 * Obtiene la lista de recetas asociadas a un área geográfica/tipo de cocina.
 * 
 * @param {string} area - Nombre del área geográfica (ej. "Italian", "Mexican").
 * @returns {Promise<Array>} - Promesa con el array de recetas pertenecientes a ese área.
 */
export async function filterByArea(area) {
    // Consultamos el endpoint de filtrado por área (?a=...)
    const data = await fetchWithTimeout(`${BASE_URL}/filter.php?a=${encodeURIComponent(area)}`);
    return data.meals || [];
}

/**
 * Consulta la información detallada e instrucciones completas de una receta concreta a partir de su identificador único.
 * 
 * @param {string} mealId - ID de la receta en TheMealDB (ej. "52772").
 * @returns {Promise<Object|null>} - Promesa con los detalles completos de la receta o null si no se encuentra.
 */
export async function getMealDetails(mealId) {
    // Consultamos el endpoint de detalle por ID de comida (?i=...)
    const data = await fetchWithTimeout(`${BASE_URL}/lookup.php?i=${mealId}`);
    // Retornamos la receta (que viene en la primera posición del array "meals") o null
    return data.meals ? data.meals[0] : null;
}

/**
 * Obtiene los detalles de múltiples recetas en paralelo de forma eficiente usando concurrencia controlada.
 * Esto evita saturar el navegador y la API con decenas de peticiones HTTP simultáneas.
 * 
 * @param {Array<string>} mealIds - Lista de IDs de recetas a consultar.
 * @param {number} concurrency - Número máximo de peticiones simultáneas (por defecto 5).
 * @returns {Promise<Array>} - Promesa con el array de objetos de detalle de cada receta exitosa.
 */
export async function getMealDetailsBatch(mealIds, concurrency = 5) {
    const results = [];
    
    // Iteramos por la lista de IDs saltando en bloques del tamaño de la concurrencia
    for (let i = 0; i < mealIds.length; i += concurrency) {
        // Extraemos un subconjunto (lote) de IDs para procesar en paralelo
        const batch = mealIds.slice(i, i + concurrency);
        
        // Ejecutamos las peticiones del lote en paralelo usando Promise.allSettled.
        // allSettled garantiza que si una petición falla, las demás continúen sin interrumpir el flujo.
        const batchResults = await Promise.allSettled(
            batch.map(id => getMealDetails(id))
        );
        
        // Filtramos las respuestas con éxito (fulfilled) y acumulamos sus valores en la lista final
        for (const result of batchResults) {
            if (result.status === 'fulfilled' && result.value) {
                results.push(result.value);
            }
        }
    }
    return results;
}

/**
 * Obtiene la lista completa de todas las categorías de recetas que ofrece la API.
 * Útil para rellenar desplegables de selección y filtros.
 * 
 * @returns {Promise<Array>} - Promesa con el array de categorías.
 */
export async function getCategories() {
    const data = await fetchWithTimeout(`${BASE_URL}/categories.php`);
    return data.categories || [];
}

/**
 * Obtiene la lista completa de todas las áreas geográficas o tipos de cocina que ofrece la API.
 * Útil para rellenar desplegables de selección y filtros.
 * 
 * @returns {Promise<Array>} - Promesa con el array de áreas/cocinas.
 */
export async function getAreas() {
    const data = await fetchWithTimeout(`${BASE_URL}/list.php?a=list`);
    return data.meals || [];
}

/**
 * Obtiene la lista completa de todos los ingredientes existentes en la base de datos de TheMealDB.
 * Se utiliza principalmente en el frontend para el motor de autocompletado en el formulario.
 * 
 * @returns {Promise<Array>} - Promesa con el array de ingredientes.
 */
export async function getIngredients() {
    const data = await fetchWithTimeout(`${BASE_URL}/list.php?i=list`);
    return data.meals || [];
}

/**
 * Busca recetas por texto en su nombre (ej. "Arrabiata").
 * 
 * @param {string} name - Nombre o término de búsqueda.
 * @returns {Promise<Array>} - Promesa con el array de recetas que coinciden por nombre.
 */
export async function searchByName(name) {
    const data = await fetchWithTimeout(`${BASE_URL}/search.php?s=${encodeURIComponent(name)}`);
    return data.meals || [];
}
