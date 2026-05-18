# 📖 Manual de Usuario — SmartCook (Recetas Inteligentes)

¡Bienvenido a **SmartCook**! Tu asistente inteligente de cocina interactivo. Este manual te guiará paso a paso para aprender a utilizar la aplicación web, configurar tus criterios de búsqueda, y comprender los resultados recomendados por nuestro avanzado algoritmo.

---

## 🌟 1. Introducción a la Interfaz

La aplicación se compone de una única pantalla dividida en 4 zonas de interacción:

1.  **Cabecera de Navegación Pegajosa (Sticky Header):** Te permite desplazarte rápidamente por las secciones (Buscar, Resultados, Recomendación) y se adapta dinámicamente al scroll.
2.  **Portada Principal (Hero Section):** Con un mensaje de bienvenida dinámico, un fondo interactivo de partículas flotantes de comida y un botón de acceso directo.
3.  **Formulario de Criterios (Search Panel):** El panel de control donde defines qué ingredientes tienes en casa y tus preferencias culinarias.
4.  **Panel de Resultados (Results & Recommendation Grid):** Donde se muestran las fichas de recetas analizadas y el podio de honor de la receta TOP 1.

---

## 🛠️ 2. Guía de Uso Paso a Paso

### 🔸 Paso 1: Accede al Formulario
Abre la aplicación y haz clic en el botón principal **"Empezar a buscar"** o simplemente desplázate hacia abajo con la rueda del ratón. El fondo interactivo se difuminará suavemente para dar paso al panel de búsqueda.

---

### 🔸 Paso 2: Define tus Criterios de Cocina
Rellena los campos del formulario según tus ingredientes disponibles y gustos:

```markdown
  > [!IMPORTANT]
  > **El único campo obligatorio es el "Ingrediente Principal".** Todos los demás filtros son opcionales y sirven para ajustar la puntería del recomendador.
```

*   **1. Ingrediente Principal (Buscador Inteligente):** Escribe el ingrediente base que quieras cocinar en inglés (ejemplo: `chicken` para pollo, `beef` para ternera, `salmon` para salmón, `rice` para arroz).
    *   *Autocompletado:* Mientras escribes, el sistema te mostrará una lista desplegable con sugerencias de ingredientes válidos de nuestra base de datos. ¡Haz clic en cualquiera de ellas para autocompletar de forma segura!
*   **2. Tipo de Cocina (Cultura/País):** Si te apetece un estilo particular de comida, selecciona la procedencia (ej. Cocina Italiana, Mexicana, Francesa, Japonesa, etc.).
*   **3. Categoría del Plato:** Filtra por tipos de comidas (ej. Postres, Mariscos, Comida Vegetariana, etc.).
*   **4. Cantidad Máxima de Ingredientes:** Si quieres recetas sencillas que no requieran ir a comprar muchas cosas, escribe el número máximo de ingredientes permitidos (ejemplo: `8`).
*   **5. Preferencia de Complejidad:** Elige qué tipo de preparación prefieres hoy:
    *   **Recetas Simples:** Platos de pocos ingredientes, rápidos y directos.
    *   **Recetas Moderadas:** Dificultad intermedia equilibrada.
    *   **Recetas Complejas:** Platos elaborados con múltiples condimentos para lucirte en la cocina.

---

### 🔸 Paso 3: Realiza la Consulta y Visualiza el Cargador
Haz clic en el botón verde **"Buscar Recetas"**. 
*   Aparecerá un **cargador de pantalla completa** con un desenfoque elegante.
*   En el centro verás un spinner giratorio y mensajes dinámicos que te indican la fase en la que se encuentra la aplicación (ej: *"Consultando TheMealDB"*, *"Calculando puntuaciones con el algoritmo"*).

---

### 🔸 Paso 4: Analiza las Tarjetas de Recetas
Una vez finalizada la consulta, el sistema se desplazará automáticamente a la sección de **Resultados**. Cada tarjeta de receta incluye un código visual intuitivo:

```markdown
  > [!TIP]
  > **Fíjate en las etiquetas y colores:**
  > - **Verde (Muy Recomendable):** Recetas ideales que cumplen casi todos tus requisitos.
  > - **Amarillo/Naranja (Aceptable):** Recetas recomendadas pero con algunos ingredientes adicionales necesarios.
  > - **Gris/Rojo (No Recomendable):** Platos que se desvían de tus preferencias (con opacidad reducida).
```

*   **Estrellas (1 a 5):** Representación visual rápida de la nota.
*   **Barra de Puntuación:** Una barra de progreso animada que muestra la calificación exacta (de 0 a 100).
*   **Ingredientes Destacados:** Dentro de la lista de ingredientes de cada tarjeta, aquellos que coincidan exactamente con tu ingrediente de búsqueda aparecerán resaltados en **verde brillante**.
*   **Cuadro Explicativo (Justificación Dinámica):** Un pequeño bloque de texto con fondo gris y borde verde donde la inteligencia de SmartCook te explica detalladamente el porqué de la recomendación (ej: *"Excelente opción de complejidad moderada que contiene el ingrediente principal exacto buscado..."*).

---

### 🔸 Paso 5: Cambiar el Criterio de Ordenación
En la esquina superior derecha del panel de resultados, dispones del selector interactivo **"Ordenar por"**. Puedes reordenar todas las tarjetas en pantalla en tiempo real sin recargar la página:
*   **Puntuación (De mayor a menor):** Muestra primero las mejores recomendaciones.
*   **Menos Ingredientes (De más simple a más complejo):** Ideal para ver qué receta requiere menos esfuerzo.
*   **Nombre (Alfabético A-Z):** Para buscar un plato específico por su título de forma directa.

---

### 🔸 Paso 6: Revisa la Recomendación Final (La Receta Ganadora)
Al final de la página se desbloqueará la sección premium **"Nuestra Recomendación"**. Aquí se corona el **TOP 1** del análisis culinario:
*   Verás una tarjeta gigante con un borde dinámico con degradado de oro.
*   Presenta un **círculo de puntuación gigante flotante** con un rebote elástico.
*   Muestra a dos columnas el listado de ingredientes con sus cantidades exactas (ej: `1 lb Chicken`) marcando con un tick verde (`✅`) los que coinciden con tu búsqueda.
*   Incluye una caja con scroll vertical para leer detenidamente las **instrucciones de preparación**.
*   Dispone de botones de acción directa para abrir la receta original o ver el **videotutorial paso a paso en YouTube**.

---

## ❓ 3. Preguntas Frecuentes y Errores Comunes

### ❌ Error: "Por favor, introduce un ingrediente principal válido"
*   **Causa:** Has intentado buscar dejando el buscador en blanco o has escrito caracteres no válidos.
*   **Solución:** Escribe una palabra clave en inglés (ej: `chicken`, `pork`, `beef`, `egg`) y asegúrate de elegir preferiblemente una de las sugerencias del autocompletado interactivo.

### ❌ Error: "No se encontraron recetas con estos criterios"
*   **Causa:** No existen platos en la base de datos de TheMealDB que contengan ese ingrediente combinado con los filtros de categoría o cocina que has seleccionado.
*   **Solución:** Prueba a limpiar los filtros opcionales de categoría y país usando el botón **"Restablecer"** e introduce un ingrediente más común.
