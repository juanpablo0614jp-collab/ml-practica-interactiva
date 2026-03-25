/**
 * Motor de Machine Learning didáctico
 * Implementa algoritmos simples que corren 100% en el navegador.
 * Diseñado para ser transparente y educativo, no para producción.
 */

// ─── UTILIDADES ───

function euclideanDistance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }
  return Math.sqrt(sum);
}

function normalize(data) {
  if (data.length === 0) return { normalized: [], mins: [], maxs: [] };
  const cols = data[0].length;
  const mins = Array(cols).fill(Infinity);
  const maxs = Array(cols).fill(-Infinity);

  for (const row of data) {
    for (let j = 0; j < cols; j++) {
      if (row[j] < mins[j]) mins[j] = row[j];
      if (row[j] > maxs[j]) maxs[j] = row[j];
    }
  }

  const normalized = data.map(row =>
    row.map((val, j) => {
      const range = maxs[j] - mins[j];
      return range === 0 ? 0 : (val - mins[j]) / range;
    })
  );

  return { normalized, mins, maxs };
}

function normalizePoint(point, mins, maxs) {
  return point.map((val, j) => {
    const range = maxs[j] - mins[j];
    return range === 0 ? 0 : (val - mins[j]) / range;
  });
}

// ─── KNN CLASIFICADOR ───

export function trainKNN(inputs, labels, k = 3) {
  const { normalized, mins, maxs } = normalize(inputs);

  // Calcular la distribución de clases
  const classCounts = {};
  labels.forEach(l => { classCounts[l] = (classCounts[l] || 0) + 1; });

  return {
    type: 'knn',
    taskType: 'classification',
    inputs: normalized,
    rawInputs: inputs,
    labels,
    k: Math.min(k, inputs.length),
    mins,
    maxs,
    classCounts,
    accuracy: null, // se calcula con evaluación
  };
}

export function predictKNN(model, point) {
  const normPoint = normalizePoint(point, model.mins, model.maxs);

  const distances = model.inputs.map((row, i) => ({
    distance: euclideanDistance(normPoint, row),
    label: model.labels[i],
    index: i,
  }));

  distances.sort((a, b) => a.distance - b.distance);
  const neighbors = distances.slice(0, model.k);

  // Voto por mayoría
  const votes = {};
  neighbors.forEach(n => {
    votes[n.label] = (votes[n.label] || 0) + 1;
  });

  let bestLabel = null;
  let bestCount = 0;
  for (const [label, count] of Object.entries(votes)) {
    if (count > bestCount) {
      bestCount = count;
      bestLabel = label;
    }
  }

  // Calcular confianza
  const confidence = bestCount / model.k;

  return {
    prediction: bestLabel,
    confidence,
    neighbors: neighbors.map(n => ({
      index: n.index,
      label: n.label,
      distance: n.distance,
      data: model.rawInputs[n.index],
    })),
    votes,
  };
}

// ─── EVALUACIÓN DEL MODELO ───

export function evaluateModel(model, testInputs, testLabels) {
  let correct = 0;
  const predictions = [];

  for (let i = 0; i < testInputs.length; i++) {
    let result;
    if (model.taskType === 'classification') {
      result = predictKNN(model, testInputs[i]);
      if (result.prediction === testLabels[i]) correct++;
    } else if (model.taskType === 'regression') {
      result = predictLinearRegression(model, testInputs[i]);
      // Para regresión, consideramos "correcto" si el error es < 15%
      const error = Math.abs(result.prediction - testLabels[i]);
      const threshold = Math.abs(testLabels[i]) * 0.15 || 1;
      if (error <= threshold) correct++;
    }
    predictions.push({
      input: testInputs[i],
      actual: testLabels[i],
      predicted: result.prediction,
      correct: model.taskType === 'classification'
        ? result.prediction === testLabels[i]
        : Math.abs(result.prediction - testLabels[i]) <= (Math.abs(testLabels[i]) * 0.15 || 1),
    });
  }

  const accuracy = testInputs.length > 0 ? correct / testInputs.length : 0;
  return { accuracy, correct, total: testInputs.length, predictions };
}

// Evaluación leave-one-out (para datasets pequeños)
export function crossValidate(inputs, labels, k = 3) {
  let correct = 0;
  for (let i = 0; i < inputs.length; i++) {
    const trainInputs = inputs.filter((_, j) => j !== i);
    const trainLabels = labels.filter((_, j) => j !== i);
    const model = trainKNN(trainInputs, trainLabels, k);
    const result = predictKNN(model, inputs[i]);
    if (result.prediction === labels[i]) correct++;
  }
  return { accuracy: correct / inputs.length, correct, total: inputs.length };
}

// ─── REGRESIÓN LINEAL SIMPLE ───

export function trainLinearRegression(inputs, outputs) {
  // Regresión lineal multivariable usando ecuación normal: w = (XᵀX)⁻¹ Xᵀy
  const n = inputs.length;
  const { normalized, mins, maxs } = normalize(inputs);
  const cols = inputs[0].length;
  const meanY = outputs.reduce((a, b) => a + b, 0) / n;

  // Construir matriz X aumentada con columna de 1s para el bias
  // X tiene dimensión n x (cols+1), y tiene dimensión n
  // Resolver (XᵀX) w = Xᵀy mediante eliminación gaussiana

  const dim = cols + 1; // +1 para el bias

  // Calcular XᵀX (dim x dim)
  const XtX = Array.from({ length: dim }, () => new Array(dim).fill(0));
  const Xty = new Array(dim).fill(0);

  for (let i = 0; i < n; i++) {
    const row = [...normalized[i], 1]; // agregar 1 para el bias
    for (let a = 0; a < dim; a++) {
      for (let b = 0; b < dim; b++) {
        XtX[a][b] += row[a] * row[b];
      }
      Xty[a] += row[a] * outputs[i];
    }
  }

  // Resolver por eliminación gaussiana con pivoteo parcial
  const aug = XtX.map((row, i) => [...row, Xty[i]]);

  for (let k = 0; k < dim; k++) {
    // Pivoteo parcial
    let maxVal = Math.abs(aug[k][k]);
    let maxRow = k;
    for (let i = k + 1; i < dim; i++) {
      if (Math.abs(aug[i][k]) > maxVal) {
        maxVal = Math.abs(aug[i][k]);
        maxRow = i;
      }
    }
    [aug[k], aug[maxRow]] = [aug[maxRow], aug[k]];

    const pivot = aug[k][k];
    if (Math.abs(pivot) < 1e-12) continue; // columna singular, skip

    for (let j = k; j <= dim; j++) aug[k][j] /= pivot;
    for (let i = 0; i < dim; i++) {
      if (i === k) continue;
      const factor = aug[i][k];
      for (let j = k; j <= dim; j++) aug[i][j] -= factor * aug[k][j];
    }
  }

  const solution = aug.map(row => row[dim]);
  const weights = solution.slice(0, cols);
  const bias = solution[cols];

  // Calcular R²
  let ssRes = 0, ssTot = 0;
  for (let i = 0; i < n; i++) {
    let pred = bias;
    for (let j = 0; j < cols; j++) {
      pred += weights[j] * normalized[i][j];
    }
    ssRes += (outputs[i] - pred) ** 2;
    ssTot += (outputs[i] - meanY) ** 2;
  }
  const r2 = ssTot === 0 ? 0 : Math.max(0, 1 - ssRes / ssTot);

  return {
    type: 'linear-regression',
    taskType: 'regression',
    weights,
    bias,
    mins,
    maxs,
    r2,
    rawInputs: inputs,
    rawOutputs: outputs,
    meanY,
  };
}

export function predictLinearRegression(model, point) {
  const normPoint = normalizePoint(point, model.mins, model.maxs);
  let prediction = model.bias;
  for (let j = 0; j < model.weights.length; j++) {
    prediction += model.weights[j] * normPoint[j];
  }

  return {
    prediction: Math.round(prediction * 100) / 100,
    weights: model.weights,
    r2: model.r2,
  };
}

// ─── K-MEANS (NO SUPERVISADO) ───

export function trainKMeans(data, k = 3, maxIter = 50) {
  const { normalized, mins, maxs } = normalize(data);
  const n = normalized.length;
  const dims = normalized[0].length;

  // Inicializar centroides aleatorios (tomando puntos del dataset)
  const indices = [];
  while (indices.length < k && indices.length < n) {
    const idx = Math.floor(Math.random() * n);
    if (!indices.includes(idx)) indices.push(idx);
  }
  let centroids = indices.map(i => [...normalized[i]]);

  let assignments = new Array(n).fill(0);
  let iterations = 0;

  for (let iter = 0; iter < maxIter; iter++) {
    iterations++;
    let changed = false;

    // Asignar cada punto al centroide más cercano
    for (let i = 0; i < n; i++) {
      let bestCluster = 0;
      let bestDist = Infinity;
      for (let c = 0; c < k; c++) {
        const dist = euclideanDistance(normalized[i], centroids[c]);
        if (dist < bestDist) {
          bestDist = dist;
          bestCluster = c;
        }
      }
      if (assignments[i] !== bestCluster) {
        changed = true;
        assignments[i] = bestCluster;
      }
    }

    if (!changed) break;

    // Recalcular centroides
    centroids = Array.from({ length: k }, () => Array(dims).fill(0));
    const counts = Array(k).fill(0);
    for (let i = 0; i < n; i++) {
      const c = assignments[i];
      counts[c]++;
      for (let d = 0; d < dims; d++) {
        centroids[c][d] += normalized[i][d];
      }
    }
    for (let c = 0; c < k; c++) {
      if (counts[c] > 0) {
        for (let d = 0; d < dims; d++) {
          centroids[c][d] /= counts[c];
        }
      }
    }
  }

  // Calcular tamaño de cada cluster
  const clusterSizes = Array(k).fill(0);
  assignments.forEach(a => clusterSizes[a]++);

  return {
    type: 'kmeans',
    taskType: 'clustering',
    centroids,
    assignments,
    iterations,
    k,
    mins,
    maxs,
    rawData: data,
    normalized,
    clusterSizes,
  };
}

export function predictKMeansCluster(model, point) {
  const normPoint = normalizePoint(point, model.mins, model.maxs);
  let bestCluster = 0;
  let bestDist = Infinity;
  for (let c = 0; c < model.k; c++) {
    const dist = euclideanDistance(normPoint, model.centroids[c]);
    if (dist < bestDist) {
      bestDist = dist;
      bestCluster = c;
    }
  }
  return {
    cluster: bestCluster,
    distance: bestDist,
    clusterSize: model.clusterSizes[bestCluster],
  };
}

// ─── DATASETS PREDEFINIDOS ───

export const DATASETS = {
  estudiantes: {
    name: "Estudiantes",
    description: "Predecir si un estudiante aprobará o no basándose en sus hábitos de estudio",
    icon: "🎓",
    type: "classification",
    inputNames: ["Horas de estudio", "Asistencia (%)", "Nota previa"],
    outputName: "¿Aprobó?",
    outputLabels: ["Sí", "No"],
    data: [
      { inputs: [6, 85, 7.2], output: "Sí" },
      { inputs: [2, 40, 4.1], output: "No" },
      { inputs: [8, 95, 8.5], output: "Sí" },
      { inputs: [3, 55, 5.0], output: "No" },
      { inputs: [5, 70, 6.8], output: "Sí" },
      { inputs: [1, 30, 3.5], output: "No" },
      { inputs: [7, 88, 7.9], output: "Sí" },
      { inputs: [4, 60, 5.5], output: "No" },
      { inputs: [9, 98, 9.0], output: "Sí" },
      { inputs: [3, 45, 4.8], output: "No" },
      { inputs: [6, 75, 6.5], output: "Sí" },
      { inputs: [2, 35, 3.9], output: "No" },
      { inputs: [7, 82, 7.5], output: "Sí" },
      { inputs: [5, 65, 6.0], output: "Sí" },
      { inputs: [1, 25, 3.0], output: "No" },
    ],
    inputRanges: [
      { min: 0, max: 12, step: 0.5, unit: "horas" },
      { min: 0, max: 100, step: 5, unit: "%" },
      { min: 0, max: 10, step: 0.1, unit: "puntos" },
    ],
    explanation: "En este caso, las entradas son las características del estudiante (cuánto estudia, cuánto asiste, su nota previa) y la salida es si aprueba o no. Es un problema de clasificación supervisada porque le damos al modelo ejemplos con la respuesta correcta.",
  },

  frutas: {
    name: "Frutas",
    description: "Clasificar frutas según sus características físicas",
    icon: "🍎",
    type: "classification",
    inputNames: ["Peso (g)", "Diámetro (cm)", "Dulzura (1-10)"],
    outputName: "Tipo de fruta",
    outputLabels: ["Manzana", "Naranja", "Limón"],
    data: [
      { inputs: [180, 8, 7], output: "Manzana" },
      { inputs: [200, 9, 6], output: "Naranja" },
      { inputs: [80, 5, 2], output: "Limón" },
      { inputs: [170, 7.5, 8], output: "Manzana" },
      { inputs: [210, 9.5, 5], output: "Naranja" },
      { inputs: [75, 4.5, 1], output: "Limón" },
      { inputs: [190, 8.5, 7], output: "Manzana" },
      { inputs: [195, 9, 6], output: "Naranja" },
      { inputs: [85, 5.5, 3], output: "Limón" },
      { inputs: [175, 7, 6], output: "Manzana" },
      { inputs: [220, 10, 5], output: "Naranja" },
      { inputs: [70, 4, 2], output: "Limón" },
    ],
    inputRanges: [
      { min: 50, max: 300, step: 5, unit: "g" },
      { min: 3, max: 12, step: 0.5, unit: "cm" },
      { min: 1, max: 10, step: 1, unit: "/10" },
    ],
    explanation: "Aquí clasificamos frutas por sus propiedades físicas. El modelo aprende que las manzanas pesan cierto rango, las naranjas otro, etc. Es clasificación supervisada con más de 2 categorías.",
  },

  clientes: {
    name: "Clientes",
    description: "Agrupar clientes según su comportamiento de compra (sin etiquetas)",
    icon: "🛒",
    type: "clustering",
    inputNames: ["Gasto mensual ($)", "Visitas al mes", "Antigüedad (meses)"],
    outputName: "Grupo",
    data: [
      { inputs: [500, 12, 24] },
      { inputs: [50, 2, 3] },
      { inputs: [300, 8, 18] },
      { inputs: [45, 1, 1] },
      { inputs: [480, 15, 30] },
      { inputs: [200, 5, 12] },
      { inputs: [520, 10, 36] },
      { inputs: [60, 3, 2] },
      { inputs: [350, 9, 20] },
      { inputs: [30, 1, 1] },
      { inputs: [420, 11, 28] },
      { inputs: [150, 4, 8] },
    ],
    inputRanges: [
      { min: 0, max: 1000, step: 10, unit: "$" },
      { min: 0, max: 30, step: 1, unit: "visitas" },
      { min: 1, max: 60, step: 1, unit: "meses" },
    ],
    explanation: "Este caso es diferente: no tenemos etiquetas. No sabemos a qué grupo pertenece cada cliente. El modelo debe descubrir los grupos por sí mismo. Esto es aprendizaje no supervisado (clustering).",
    clusterCount: 3,
    clusterNames: ["Clientes frecuentes", "Clientes nuevos", "Clientes moderados"],
  },

  casas: {
    name: "Casas",
    description: "Predecir el precio de una casa basándose en sus características",
    icon: "🏠",
    type: "regression",
    inputNames: ["Metros² (m²)", "Habitaciones", "Antigüedad (años)"],
    outputName: "Precio (miles $)",
    data: [
      { inputs: [120, 3, 5], output: 250 },
      { inputs: [80, 2, 15], output: 150 },
      { inputs: [200, 4, 2], output: 400 },
      { inputs: [60, 1, 20], output: 100 },
      { inputs: [150, 3, 8], output: 300 },
      { inputs: [90, 2, 10], output: 180 },
      { inputs: [180, 4, 3], output: 370 },
      { inputs: [70, 1, 25], output: 90 },
      { inputs: [160, 3, 6], output: 320 },
      { inputs: [100, 2, 12], output: 200 },
      { inputs: [220, 5, 1], output: 450 },
      { inputs: [110, 2, 18], output: 170 },
    ],
    inputRanges: [
      { min: 30, max: 300, step: 5, unit: "m²" },
      { min: 1, max: 6, step: 1, unit: "hab." },
      { min: 0, max: 50, step: 1, unit: "años" },
    ],
    explanation: "Aquí el modelo predice un número (precio), no una categoría. Esto es regresión supervisada. El modelo aprende la relación entre las características de la casa y su precio.",
  },

  mascotas: {
    name: "Mascotas",
    description: "Clasificar el tipo de mascota ideal según preferencias del dueño",
    icon: "🐾",
    type: "classification",
    inputNames: ["Espacio (m²)", "Horas en casa", "Presupuesto (1-10)"],
    outputName: "Mascota ideal",
    outputLabels: ["Perro", "Gato", "Pez"],
    data: [
      { inputs: [80, 8, 7], output: "Perro" },
      { inputs: [40, 4, 5], output: "Gato" },
      { inputs: [20, 2, 3], output: "Pez" },
      { inputs: [100, 10, 8], output: "Perro" },
      { inputs: [35, 6, 4], output: "Gato" },
      { inputs: [15, 3, 2], output: "Pez" },
      { inputs: [90, 7, 9], output: "Perro" },
      { inputs: [50, 5, 6], output: "Gato" },
      { inputs: [25, 1, 1], output: "Pez" },
      { inputs: [70, 9, 7], output: "Perro" },
      { inputs: [45, 5, 5], output: "Gato" },
      { inputs: [10, 2, 2], output: "Pez" },
    ],
    inputRanges: [
      { min: 5, max: 200, step: 5, unit: "m²" },
      { min: 0, max: 16, step: 1, unit: "horas" },
      { min: 1, max: 10, step: 1, unit: "/10" },
    ],
    explanation: "Este caso clasifica qué mascota es ideal según las condiciones del dueño. El modelo aprende patrones: más espacio y tiempo suele sugerir un perro, menos recursos suele sugerir un pez.",
  },
};
