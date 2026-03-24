/**
 * Módulo de persistencia con localStorage.
 * Gestiona trabajos de estudiantes y perfil de usuario.
 */

const USER_KEY = "ml-lab-user";
const WORKS_KEY = "ml-lab-works";

// ─── Usuario ───

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearUser() {
  localStorage.removeItem(USER_KEY);
}

// ─── Trabajos ───

export function getAllWorks() {
  try {
    const raw = localStorage.getItem(WORKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function getWorksByStudent(studentId) {
  return getAllWorks().filter(w => w.studentId === studentId);
}

export function getWorkById(id) {
  return getAllWorks().find(w => w.id === id) || null;
}

export function saveWork(work) {
  const works = getAllWorks();
  const idx = works.findIndex(w => w.id === work.id);
  if (idx >= 0) {
    works[idx] = work;
  } else {
    works.push(work);
  }
  localStorage.setItem(WORKS_KEY, JSON.stringify(works));
}

export function deleteWork(id) {
  const works = getAllWorks().filter(w => w.id !== id);
  localStorage.setItem(WORKS_KEY, JSON.stringify(works));
}

// ─── Exportar / Importar ───

export function exportWork(work) {
  const json = JSON.stringify(work, null, 2);
  downloadJSON(json, `ml-trabajo-${slugify(work.caseName)}.json`);
}

export function exportAllWorks(works) {
  const json = JSON.stringify(works, null, 2);
  downloadJSON(json, `ml-trabajos-exportados.json`);
}

function downloadJSON(jsonString, filename) {
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function slugify(str) {
  return (str || "trabajo")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "trabajo";
}

/**
 * Valida y parsea trabajos importados desde JSON.
 * Acepta un objeto individual o un array.
 * @returns {{ works: Array, errors: string[] }}
 */
export function parseImportedWorks(jsonString) {
  const errors = [];
  let parsed;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    return { works: [], errors: ["El archivo no contiene JSON válido."] };
  }

  const items = Array.isArray(parsed) ? parsed : [parsed];
  const valid = [];

  for (let i = 0; i < items.length; i++) {
    const w = items[i];
    if (!w || typeof w !== "object") {
      errors.push(`Elemento ${i + 1}: no es un objeto válido.`);
      continue;
    }
    if (!w.id || !w.caseName || !w.problemType || !Array.isArray(w.inputVariables) || !Array.isArray(w.trainingData)) {
      errors.push(`Elemento ${i + 1}: faltan campos obligatorios (id, caseName, problemType, inputVariables, trainingData).`);
      continue;
    }
    if (w.problemType !== "classification" && w.problemType !== "regression") {
      errors.push(`Elemento ${i + 1}: problemType inválido "${w.problemType}".`);
      continue;
    }
    valid.push(w);
  }

  return { works: valid, errors };
}
