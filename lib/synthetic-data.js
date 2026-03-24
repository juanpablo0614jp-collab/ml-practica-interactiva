/**
 * Generador de datos sintéticos coherentes para la Fase 3.
 *
 * Estrategia:
 *
 * CLASIFICACIÓN  (regla determinista de intensidad)
 * - Se genera cada punto con entradas aleatorias dentro de los rangos.
 * - Se calcula una "intensidad" agregada: promedio de cada entrada
 *   normalizada al rango [0, 1].  Intensidad 0 = todos los valores en
 *   su mínimo; intensidad 1 = todos en su máximo.
 * - Se divide el rango [0, 1] en N bandas iguales (N = número de categorías).
 *   La primera categoría (índice 0) corresponde a la banda de menor
 *   intensidad y la última (índice N-1) a la de mayor intensidad.
 * - Se añade ruido moderado (~10 % de los puntos reciben una categoría
 *   vecina) para que el modelo no sea trivialmente perfecto.
 * - No se interpreta el significado textual de las categorías.
 *
 * REGRESIÓN
 * - Se asignan pesos aleatorios (pero estables) a cada variable de entrada.
 * - La salida es una combinación lineal de las entradas + un sesgo + ruido.
 * - Con pocos datos el ruido distorsiona mucho la señal; con muchos datos
 *   la tendencia lineal domina, produciendo mejor R².
 */

// ─── Utilidades ───

/** Genera un número con distribución normal (Box-Muller). */
function gaussianRandom(mean = 0, stddev = 1) {
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1 || 1e-10)) * Math.cos(2 * Math.PI * u2);
  return z * stddev + mean;
}

/** Restringe un valor dentro de [min, max]. */
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/** Redondea a 1 decimal. */
function round1(v) {
  return Math.round(v * 10) / 10;
}

/**
 * Genera un "perfil de pesos" estable a partir de la definición del problema.
 * Los pesos se derivan del hash de los nombres de las variables para que
 * sean determinísticos dado el mismo esquema (pero no triviales).
 */
function deriveWeights(inputVariables, outputLabels, problemType) {
  // Hash simple basado en nombres
  function simpleHash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    }
    return h;
  }

  const seed = simpleHash(inputVariables.map(v => v.name).join("|") + (outputLabels || []).join("|"));

  // Pseudo-random basado en seed (LCG simple)
  let state = Math.abs(seed) || 1;
  function nextRand() {
    state = (state * 1664525 + 1013904223) & 0x7fffffff;
    return state / 0x7fffffff;
  }

  // Pesos por variable: algunos positivos, algunos negativos, magnitudes variadas
  const weights = inputVariables.map(() => {
    const sign = nextRand() > 0.35 ? 1 : -1; // más peso positivo
    const mag = 0.3 + nextRand() * 0.7; // [0.3, 1.0]
    return sign * mag;
  });

  const bias = (nextRand() - 0.5) * 2; // [-1, 1]

  return { weights, bias, nextRand };
}


// ─── Generador para CLASIFICACIÓN ───

/**
 * Calcula la intensidad agregada de un punto: promedio de cada entrada
 * normalizada en [0, 1] respecto a su rango.
 * Intensidad 0 → todas las entradas en su mínimo.
 * Intensidad 1 → todas las entradas en su máximo.
 */
function computeIntensity(inputs, inputVariables) {
  let sum = 0;
  for (let i = 0; i < inputs.length; i++) {
    const v = inputVariables[i];
    const range = v.max - v.min;
    sum += range === 0 ? 0.5 : (inputs[i] - v.min) / range;
  }
  return sum / inputs.length;
}

/**
 * Dado un valor de intensidad en [0, 1] y N categorías, devuelve el
 * índice de la categoría correspondiente.
 *
 *   categoría 0  →  intensidad [0, 1/N)
 *   categoría 1  →  intensidad [1/N, 2/N)
 *   …
 *   categoría N-1 →  intensidad [(N-1)/N, 1]
 */
function intensityToLabelIndex(intensity, numLabels) {
  const idx = Math.floor(intensity * numLabels);
  return clamp(idx, 0, numLabels - 1);
}

/**
 * @param {Object} params
 * @param {Array<{name:string, min:number, max:number}>} params.inputVariables
 * @param {string[]} params.outputLabels  - categorías ordenadas por el estudiante
 *        (índice 0 = menor intensidad, último = mayor intensidad)
 * @param {number}   params.count         - total de ejemplos a generar
 * @returns {Array<{inputs: number[], output: string}>}
 */
export function generateClassificationData({ inputVariables, outputLabels, count }) {
  const numLabels = outputLabels.length;

  /*
   * Para que la distribución por categoría sea aproximadamente uniforme
   * generamos los puntos dentro de la banda de intensidad que le
   * corresponde a cada categoría y luego los mezclamos.
   */
  const data = [];
  const perLabel = Math.max(1, Math.floor(count / numLabels));
  const remainder = count - perLabel * numLabels;

  for (let li = 0; li < numLabels; li++) {
    const n = perLabel + (li < remainder ? 1 : 0);

    // Límites de la banda de intensidad para esta categoría
    const bandLow = li / numLabels;
    const bandHigh = (li + 1) / numLabels;

    for (let s = 0; s < n; s++) {
      // ¿Punto ruidoso? (~10 %) – se le asigna una categoría vecina
      const isNoisy = Math.random() < 0.10;

      // Generar un punto cuya intensidad caiga dentro de la banda.
      // Estrategia: muestrear cada entrada con distribución gaussiana
      // centrada en el punto medio de la banda (en escala normalizada),
      // y luego verificar / ajustar.
      const bandCenter = (bandLow + bandHigh) / 2;
      const bandWidth = bandHigh - bandLow;
      // stddev amplio para variabilidad, pero centrado en la banda
      const stddev = bandWidth * 0.35;

      let inputs;
      let attempts = 0;
      // Intentar hasta que la intensidad caiga en la banda (o límite de intentos)
      do {
        inputs = inputVariables.map(v => {
          const range = v.max - v.min;
          // Valor normalizado alrededor del centro de la banda + ruido
          const normVal = gaussianRandom(bandCenter, stddev);
          const clamped01 = clamp(normVal, 0, 1);
          return round1(v.min + clamped01 * range);
        });
        attempts++;
      } while (
        attempts < 20 &&
        intensityToLabelIndex(computeIntensity(inputs, inputVariables), numLabels) !== li
      );

      // Determinar la categoría a asignar
      let assignedIndex = li;
      if (isNoisy && numLabels > 1) {
        // Mover a una categoría vecina
        if (li === 0) assignedIndex = 1;
        else if (li === numLabels - 1) assignedIndex = numLabels - 2;
        else assignedIndex = Math.random() < 0.5 ? li - 1 : li + 1;
      }

      data.push({ inputs, output: outputLabels[assignedIndex] });
    }
  }

  // Mezclar
  for (let i = data.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [data[i], data[j]] = [data[j], data[i]];
  }

  return data;
}


// ─── Generador para REGRESIÓN ───

/**
 * @param {Object} params
 * @param {Array<{name:string, min:number, max:number}>} params.inputVariables
 * @param {number} params.count
 * @returns {{data: Array<{inputs: number[], output: number}>, trueWeights: number[], trueBias: number}}
 */
export function generateRegressionData({ inputVariables, count }) {
  const { weights, bias } = deriveWeights(inputVariables, [], "regression");

  // Escalar pesos para que la salida tenga un rango razonable.
  // Asumimos que la salida debería estar entre ~0 y ~100 "unidades".
  // Calculamos la contribución máxima posible y escalamos.
  let maxContrib = 0;
  inputVariables.forEach((v, i) => {
    maxContrib += Math.abs(weights[i]) * (v.max - v.min);
  });

  // Rango objetivo de la salida: ~10 a ~200 (razonable y visible)
  const outputScale = maxContrib === 0 ? 1 : 120 / maxContrib;
  const scaledWeights = weights.map(w => w * outputScale);
  const scaledBias = 30 + bias * 20; // bias entre 10 y 50

  const data = [];

  for (let s = 0; s < count; s++) {
    // Generar inputs uniformemente en el rango
    const inputs = inputVariables.map(v => {
      const raw = v.min + Math.random() * (v.max - v.min);
      return round1(raw);
    });

    // Calcular salida lineal
    let y = scaledBias;
    inputs.forEach((val, i) => {
      y += scaledWeights[i] * val;
    });

    // Añadir ruido proporcional al rango de la salida
    // El ruido es ~8% del valor, suficiente para que pocos datos den mal R²
    // pero muchos datos permitan encontrar la tendencia
    const noiseStd = Math.abs(y) * 0.08 + 2;
    y += gaussianRandom(0, noiseStd);
    y = round1(Math.max(0, y));

    data.push({ inputs, output: y });
  }

  return {
    data,
    trueWeights: scaledWeights,
    trueBias: scaledBias,
  };
}
