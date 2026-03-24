"use client";
import { useState, useEffect } from "react";
import { COLORS, font, fontDisplay } from "@/lib/theme";
import { Card, Button, InfoBox, StepIndicator } from "@/components/shared/UIComponents";
import { trainKNN, predictKNN, crossValidate, trainLinearRegression, predictLinearRegression } from "@/lib/ml-engine";
import { generateClassificationData, generateRegressionData } from "@/lib/synthetic-data";

const TOTAL_STEPS = 6;

const PROBLEM_TYPES = [
  { key: "classification", label: "Clasificación", icon: "🏷️", color: COLORS.blue, desc: "Predecir una categoría (ej: sí/no, tipo A/B/C)" },
  { key: "regression", label: "Regresión", icon: "📈", color: COLORS.accent, desc: "Predecir un número (ej: precio, nota, cantidad)" },
];

const DATA_COUNT_LEVELS = [
  { value: 8,   label: "Muy pocos",  tag: "8 ejemplos",   color: COLORS.coral,    desc: "El modelo tendrá muy poca información. Espera baja precisión." },
  { value: 20,  label: "Pocos",      tag: "20 ejemplos",  color: COLORS.warm,     desc: "Un comienzo razonable, pero todavía insuficiente para patrones claros." },
  { value: 50,  label: "Moderado",   tag: "50 ejemplos",  color: COLORS.blue,     desc: "Suficientes datos para que el modelo empiece a detectar patrones." },
  { value: 100, label: "Abundante",  tag: "100 ejemplos", color: COLORS.accent,   desc: "Buena cantidad. El modelo debería aprender patrones estables." },
  { value: 200, label: "Muchos",     tag: "200 ejemplos", color: COLORS.accentDim, desc: "Excelente cantidad. Espera la mejor precisión posible." },
];

export default function Phase3Custom({ onComplete, onNext, isCompleted, savedWork = null, onSave }) {
  const [step, setStep] = useState(1);

  // Problem definition
  const [problemName, setProblemName] = useState("");
  const [problemType, setProblemType] = useState("");
  const [inputVariables, setInputVariables] = useState([{ name: "", min: 0, max: 10 }]);
  const [outputVariable, setOutputVariable] = useState("");
  const [outputLabels, setOutputLabels] = useState(["", ""]);

  // Data
  const [trainingData, setTrainingData] = useState([]);
  const [syntheticCount, setSyntheticCount] = useState(2); // index into DATA_COUNT_LEVELS
  const [dataSource, setDataSource] = useState(null); // "manual" | "synthetic"

  // Training history (for comparing data quantity impact)
  const [trainingHistory, setTrainingHistory] = useState([]);

  // Model
  const [model, setModel] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [isTraining, setIsTraining] = useState(false);

  // Prediction
  const [predictionInputs, setPredictionInputs] = useState([]);
  const [predictionResult, setPredictionResult] = useState(null);

  // Validation
  const [errors, setErrors] = useState([]);

  // Save feedback
  const [saveConfirmed, setSaveConfirmed] = useState(false);

  // Restore saved work on mount
  useEffect(() => {
    if (!savedWork) return;
    setProblemName(savedWork.caseName || "");
    setProblemType(savedWork.problemType || "");
    setInputVariables(savedWork.inputVariables || [{ name: "", min: 0, max: 10 }]);
    setOutputVariable(savedWork.outputVariable || "");
    setOutputLabels(savedWork.outputLabels || ["", ""]);
    setTrainingData(savedWork.trainingData || []);
    setDataSource("synthetic");
    setStep(3); // Go to data step — user needs to re-train
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handleSaveWork() {
    if (!onSave) return;
    onSave({
      caseName: problemName,
      problemType,
      inputVariables,
      outputVariable,
      outputLabels: problemType === "classification" ? outputLabels.filter(l => l.trim()) : [],
      trainingData,
      dataCount: trainingData.length,
      metrics: {
        accuracy: problemType === "classification" ? accuracy : null,
        r2: problemType === "regression" ? accuracy : null,
      },
      trainingStatus: model ? "trained" : "untrained",
    });
    setSaveConfirmed(true);
    setTimeout(() => setSaveConfirmed(false), 2500);
  }

  // ─── Step 1: Define problem ───
  function validateStep1() {
    const errs = [];
    if (!problemName.trim()) errs.push("Dale un nombre a tu caso. Ejemplo: 'Predecir nota final'.");
    if (!problemType) errs.push("Selecciona el tipo de problema: clasificación o regresión.");
    setErrors(errs);
    if (errs.length === 0) setStep(2);
  }

  // ─── Step 2: Define variables ───
  function addInputVariable() {
    if (inputVariables.length >= 5) return;
    setInputVariables([...inputVariables, { name: "", min: 0, max: 10 }]);
  }

  function removeInputVariable(index) {
    if (inputVariables.length <= 1) return;
    setInputVariables(inputVariables.filter((_, i) => i !== index));
  }

  function updateInputVar(index, field, value) {
    const updated = [...inputVariables];
    updated[index] = { ...updated[index], [field]: value };
    setInputVariables(updated);
  }

  function validateStep2() {
    const errs = [];
    const emptyInputs = inputVariables.filter(v => !v.name.trim());
    if (emptyInputs.length > 0) errs.push("Todas las variables de entrada necesitan un nombre.");
    if (!outputVariable.trim()) errs.push("Define el nombre de la variable de salida.");
    if (problemType === "classification") {
      const emptyLabels = outputLabels.filter(l => !l.trim());
      if (emptyLabels.length > 0) errs.push("Define todas las categorías de salida.");
      if (outputLabels.length < 2) errs.push("Necesitas al menos 2 categorías para clasificación.");
    }
    // Check for min < max
    for (const v of inputVariables) {
      if (v.name.trim() && v.min >= v.max) {
        errs.push(`La variable "${v.name}" necesita que el mínimo sea menor que el máximo.`);
      }
    }
    const allNames = [...inputVariables.map(v => v.name.trim().toLowerCase()), outputVariable.trim().toLowerCase()];
    const unique = new Set(allNames.filter(n => n));
    if (unique.size < allNames.filter(n => n).length) errs.push("Los nombres de las variables deben ser únicos.");

    setErrors(errs);
    if (errs.length === 0) {
      if (trainingData.length === 0) {
        setTrainingData([createEmptyRow()]);
      }
      setStep(3);
    }
  }

  function createEmptyRow() {
    return {
      inputs: inputVariables.map(v => round1(((v.max || 10) + (v.min || 0)) / 2)),
      output: problemType === "classification" ? outputLabels[0] : 0,
    };
  }

  function round1(v) {
    return Math.round(v * 10) / 10;
  }

  // ─── Step 3: Data ───
  function addDataRow() {
    setTrainingData([...trainingData, createEmptyRow()]);
  }

  function removeDataRow(index) {
    if (trainingData.length <= 1) return;
    setTrainingData(trainingData.filter((_, i) => i !== index));
  }

  function updateDataInput(rowIndex, inputIndex, value) {
    const updated = [...trainingData];
    updated[rowIndex] = { ...updated[rowIndex], inputs: [...updated[rowIndex].inputs] };
    updated[rowIndex].inputs[inputIndex] = parseFloat(value) || 0;
    setTrainingData(updated);
  }

  function updateDataOutput(rowIndex, value) {
    const updated = [...trainingData];
    updated[rowIndex] = { ...updated[rowIndex], output: problemType === "regression" ? (parseFloat(value) || 0) : value };
    setTrainingData(updated);
  }

  function handleGenerateSynthetic() {
    const level = DATA_COUNT_LEVELS[syntheticCount];
    const count = level.value;

    let generated;
    if (problemType === "classification") {
      const validLabels = outputLabels.filter(l => l.trim());
      generated = generateClassificationData({
        inputVariables,
        outputLabels: validLabels,
        count,
      });
    } else {
      const result = generateRegressionData({
        inputVariables,
        count,
      });
      generated = result.data;
    }

    setTrainingData(generated);
    setDataSource("synthetic");
    setModel(null);
    setAccuracy(null);
    setErrors([]);
  }

  function validateStep3() {
    const errs = [];
    if (trainingData.length < 4) errs.push(`Necesitas al menos 4 ejemplos de entrenamiento. Tienes ${trainingData.length}. Genera datos sintéticos o agrega ejemplos manualmente.`);
    if (problemType === "classification") {
      const labels = new Set(trainingData.map(d => d.output));
      if (labels.size < 2) errs.push("Tus datos deben incluir al menos 2 categorías diferentes en la salida.");
    }
    setErrors(errs);
    if (errs.length === 0) setStep(4);
  }

  // ─── Step 4: Train ───
  function handleTrain() {
    setIsTraining(true);
    setTimeout(() => {
      const inputs = trainingData.map(d => d.inputs);
      let acc;

      if (problemType === "classification") {
        const labels = trainingData.map(d => d.output);
        const k = Math.min(3, trainingData.length - 1);
        const trainedModel = trainKNN(inputs, labels, k);
        const cv = crossValidate(inputs, labels, k);
        setModel(trainedModel);
        acc = cv.accuracy;
        setAccuracy(acc);
      } else {
        const outputs = trainingData.map(d => d.output);
        const trainedModel = trainLinearRegression(inputs, outputs);
        setModel(trainedModel);
        acc = trainedModel.r2;
        setAccuracy(acc);
      }

      // Record in history
      setTrainingHistory(prev => [
        ...prev,
        { count: trainingData.length, accuracy: acc, timestamp: Date.now() },
      ]);

      setPredictionInputs(inputVariables.map(v => round1((v.max + v.min) / 2)));
      setIsTraining(false);
      setStep(5);
    }, 1500);
  }

  // ─── Step 5: Predict ───
  function handlePredict() {
    if (!model) return;
    let result;
    if (problemType === "classification") {
      result = predictKNN(model, predictionInputs);
    } else {
      result = predictLinearRegression(model, predictionInputs);
    }
    setPredictionResult(result);
    setStep(6);
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.warm, fontFamily: font, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Fase 3 · Caso propio
        </span>
        <h2 style={{ fontFamily: fontDisplay, fontSize: "clamp(24px, 3.5vw, 36px)", color: COLORS.white, fontWeight: 400, margin: "8px 0" }}>
          Crea tu propio ejercicio de ML
        </h2>
        <p style={{ fontFamily: font, fontSize: 15, color: COLORS.textMuted, lineHeight: 1.7, maxWidth: 600 }}>
          Define un problema, genera datos, entrena un modelo y prueba predicciones. Todo diseñado por ti.
        </p>
      </div>

      {/* Progress */}
      <div style={{ display: "flex", gap: 4, marginBottom: 32 }}>
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < step ? COLORS.warm : COLORS.surfaceLight, transition: "background 0.3s" }} />
        ))}
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          {errors.map((err, i) => (
            <InfoBox key={i} color={COLORS.coral} icon="⚠️" style={{ marginBottom: 8 }}>{err}</InfoBox>
          ))}
        </div>
      )}

      {/* ─── STEP 1: DEFINE PROBLEM ─── */}
      {step >= 1 && (
        <div style={{ marginBottom: 32, animation: step === 1 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={1} totalSteps={TOTAL_STEPS} title="Define tu problema" />
          <Card hover={false}>
            <InfoBox color={COLORS.warm} icon="💡">
              Piensa en algo que quieras predecir. Puede ser sencillo: si un equipo ganará, qué nota sacará un estudiante, si un email es spam... ¡Tú decides!
            </InfoBox>

            <div style={{ marginTop: 20, display: "grid", gap: 20 }}>
              <div>
                <label style={{ fontFamily: font, fontSize: 13, fontWeight: 600, color: COLORS.text, display: "block", marginBottom: 6 }}>
                  Nombre de tu caso
                </label>
                <input
                  type="text"
                  value={problemName}
                  onChange={(e) => setProblemName(e.target.value)}
                  placeholder="Ej: Predecir si un equipo gana, Predecir precio de pizza..."
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    borderRadius: 10,
                    border: `1px solid ${COLORS.border}`,
                    background: COLORS.bg,
                    color: COLORS.white,
                    fontFamily: font,
                    fontSize: 14,
                    outline: "none",
                  }}
                />
              </div>

              <div>
                <label style={{ fontFamily: font, fontSize: 13, fontWeight: 600, color: COLORS.text, display: "block", marginBottom: 10 }}>
                  Tipo de problema
                </label>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  {PROBLEM_TYPES.map(pt => (
                    <div
                      key={pt.key}
                      onClick={() => { setProblemType(pt.key); setErrors([]); }}
                      style={{
                        flex: 1,
                        minWidth: 200,
                        padding: "16px",
                        borderRadius: 12,
                        border: `2px solid ${problemType === pt.key ? pt.color : COLORS.border}`,
                        background: problemType === pt.key ? pt.color + "0D" : "transparent",
                        cursor: "pointer",
                        transition: "all 0.2s",
                      }}
                    >
                      <div style={{ fontSize: 24, marginBottom: 6 }}>{pt.icon}</div>
                      <div style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: problemType === pt.key ? pt.color : COLORS.white, marginBottom: 4 }}>
                        {pt.label}
                      </div>
                      <div style={{ fontFamily: font, fontSize: 12, color: COLORS.textMuted, lineHeight: 1.5 }}>
                        {pt.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {step === 1 && (
              <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
                <Button onClick={validateStep1} color={COLORS.warm}>Siguiente →</Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ─── STEP 2: DEFINE VARIABLES ─── */}
      {step >= 2 && (
        <div style={{ marginBottom: 32, animation: step === 2 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={2} totalSteps={TOTAL_STEPS} title="Define las variables" />
          <Card hover={false}>
            <InfoBox color={COLORS.blue} icon="📥">
              Las variables de entrada son la información que el modelo usará para predecir. Define entre 1 y 5 variables numéricas con sus rangos.
            </InfoBox>

            <div style={{ marginTop: 20 }}>
              <h4 style={{ fontFamily: font, fontSize: 13, fontWeight: 700, color: COLORS.blue, margin: "0 0 12px" }}>
                Variables de entrada (numéricas)
              </h4>
              <div style={{ display: "grid", gap: 10 }}>
                {inputVariables.map((v, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <input
                      type="text"
                      value={v.name}
                      onChange={(e) => updateInputVar(i, "name", e.target.value)}
                      placeholder={`Variable ${i + 1} (ej: Edad, Peso...)`}
                      style={{ flex: 1, padding: "10px 14px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.bg, color: COLORS.white, fontFamily: font, fontSize: 13, outline: "none" }}
                    />
                    <input
                      type="number"
                      value={v.min}
                      onChange={(e) => updateInputVar(i, "min", parseFloat(e.target.value) || 0)}
                      placeholder="Mín"
                      style={{ width: 70, padding: "10px 8px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.bg, color: COLORS.white, fontFamily: font, fontSize: 13, outline: "none", textAlign: "center" }}
                    />
                    <span style={{ color: COLORS.textDark, fontSize: 12 }}>a</span>
                    <input
                      type="number"
                      value={v.max}
                      onChange={(e) => updateInputVar(i, "max", parseFloat(e.target.value) || 0)}
                      placeholder="Máx"
                      style={{ width: 70, padding: "10px 8px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.bg, color: COLORS.white, fontFamily: font, fontSize: 13, outline: "none", textAlign: "center" }}
                    />
                    {inputVariables.length > 1 && (
                      <button onClick={() => removeInputVariable(i)} style={{ background: "none", border: "none", color: COLORS.coral, cursor: "pointer", fontSize: 18, padding: 4 }}>×</button>
                    )}
                  </div>
                ))}
              </div>
              {inputVariables.length < 5 && (
                <button
                  onClick={addInputVariable}
                  style={{ marginTop: 8, background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 8, padding: "8px 14px", color: COLORS.textMuted, cursor: "pointer", fontFamily: font, fontSize: 13, width: "100%" }}
                >
                  + Agregar variable de entrada
                </button>
              )}
            </div>

            <div style={{ marginTop: 24 }}>
              <h4 style={{ fontFamily: font, fontSize: 13, fontWeight: 700, color: COLORS.accent, margin: "0 0 12px" }}>
                🏷️ Variable de salida
              </h4>
              <input
                type="text"
                value={outputVariable}
                onChange={(e) => setOutputVariable(e.target.value)}
                placeholder={problemType === "classification" ? "Ej: Resultado, Categoría..." : "Ej: Precio, Nota, Puntaje..."}
                style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${COLORS.accent}33`, background: COLORS.bg, color: COLORS.white, fontFamily: font, fontSize: 13, outline: "none", marginBottom: 12 }}
              />

              {problemType === "classification" && (
                <div>
                  <p style={{ fontFamily: font, fontSize: 12, color: COLORS.textMuted, marginBottom: 8 }}>
                    Define las categorías posibles (mínimo 2):
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {outputLabels.map((label, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <input
                          type="text"
                          value={label}
                          onChange={(e) => {
                            const updated = [...outputLabels];
                            updated[i] = e.target.value;
                            setOutputLabels(updated);
                          }}
                          placeholder={`Categoría ${i + 1}`}
                          style={{ width: 130, padding: "8px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.bg, color: COLORS.white, fontFamily: font, fontSize: 13, outline: "none" }}
                        />
                        {outputLabels.length > 2 && (
                          <button onClick={() => setOutputLabels(outputLabels.filter((_, j) => j !== i))} style={{ background: "none", border: "none", color: COLORS.coral, cursor: "pointer", fontSize: 16, padding: 2 }}>×</button>
                        )}
                      </div>
                    ))}
                    {outputLabels.length < 4 && (
                      <button onClick={() => setOutputLabels([...outputLabels, ""])} style={{ background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 8, padding: "8px 12px", color: COLORS.textMuted, cursor: "pointer", fontFamily: font, fontSize: 13 }}>+</button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {step === 2 && (
              <div style={{ marginTop: 20, display: "flex", gap: 12, justifyContent: "flex-end" }}>
                <Button variant="secondary" onClick={() => setStep(1)}>← Atrás</Button>
                <Button onClick={validateStep2} color={COLORS.warm}>Siguiente →</Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ─── STEP 3: DATA ─── */}
      {step >= 3 && (
        <div style={{ marginBottom: 32, animation: step === 3 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={3} totalSteps={TOTAL_STEPS} title="Carga tus datos de entrenamiento" />
          <Card hover={false}>
            <InfoBox color={COLORS.warm} icon="📊">
              Los datos son el ingrediente esencial. Puedes generarlos automáticamente o escribirlos a mano. Experimenta con distintas cantidades para ver cómo afecta al modelo.
            </InfoBox>

            {/* ─── SYNTHETIC DATA GENERATOR ─── */}
            <div style={{
              marginTop: 20,
              background: `linear-gradient(135deg, ${COLORS.purple}08, ${COLORS.blue}08)`,
              border: `1px solid ${COLORS.purple}22`,
              borderRadius: 16,
              padding: "24px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <span style={{ fontSize: 20 }}>🧪</span>
                <h4 style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: COLORS.purple, margin: 0 }}>
                  Generador de datos sintéticos
                </h4>
              </div>

              <p style={{ fontFamily: font, fontSize: 13, color: COLORS.textMuted, lineHeight: 1.65, marginBottom: 16 }}>
                La plataforma creará ejemplos coherentes basados en tus variables y rangos. Los datos tendrán patrones reales con algo de ruido, como en la vida real. Elige cuántos quieres generar:
              </p>

              {/* Quantity selector */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                  {DATA_COUNT_LEVELS.map((level, i) => (
                    <button
                      key={i}
                      onClick={() => setSyntheticCount(i)}
                      style={{
                        padding: "8px 16px",
                        borderRadius: 10,
                        border: syntheticCount === i ? `2px solid ${level.color}` : `1px solid ${COLORS.border}`,
                        background: syntheticCount === i ? level.color + "15" : "transparent",
                        color: syntheticCount === i ? level.color : COLORS.textMuted,
                        fontFamily: font,
                        fontSize: 13,
                        fontWeight: syntheticCount === i ? 700 : 500,
                        cursor: "pointer",
                        transition: "all 0.2s",
                      }}
                    >
                      {level.tag}
                    </button>
                  ))}
                </div>

                {/* Selected level description */}
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 14px",
                  borderRadius: 8,
                  background: COLORS.bg,
                  border: `1px solid ${DATA_COUNT_LEVELS[syntheticCount].color}22`,
                }}>
                  <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: DATA_COUNT_LEVELS[syntheticCount].color,
                    flexShrink: 0,
                  }} />
                  <span style={{ fontFamily: font, fontSize: 12, color: DATA_COUNT_LEVELS[syntheticCount].color, fontWeight: 600 }}>
                    {DATA_COUNT_LEVELS[syntheticCount].desc}
                  </span>
                </div>
              </div>

              <Button onClick={handleGenerateSynthetic} color={COLORS.purple}>
                🧪 Generar {DATA_COUNT_LEVELS[syntheticCount].value} ejemplos
              </Button>

              {dataSource === "synthetic" && (
                <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 14 }}>✅</span>
                  <span style={{ fontFamily: font, fontSize: 13, color: COLORS.accent, fontWeight: 600 }}>
                    {trainingData.length} ejemplos generados y cargados
                  </span>
                </div>
              )}
            </div>

            {/* ─── DIVIDER ─── */}
            <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "24px 0" }}>
              <div style={{ flex: 1, height: 1, background: COLORS.border }} />
              <span style={{ fontFamily: font, fontSize: 12, color: COLORS.textDark, fontWeight: 600 }}>o ingresa datos manualmente</span>
              <div style={{ flex: 1, height: 1, background: COLORS.border }} />
            </div>

            {/* ─── MANUAL DATA TABLE ─── */}
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 4px", fontFamily: font }}>
                <thead>
                  <tr>
                    <th style={{ padding: "8px 10px", fontSize: 10, fontWeight: 700, color: COLORS.textDark, textAlign: "left", textTransform: "uppercase", letterSpacing: "0.06em" }}>#</th>
                    {inputVariables.map((v, i) => (
                      <th key={i} style={{ padding: "8px 10px", fontSize: 10, fontWeight: 700, color: COLORS.blue, textAlign: "left", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        {v.name || `Var ${i + 1}`}
                      </th>
                    ))}
                    <th style={{ padding: "8px 10px", fontSize: 10, fontWeight: 700, color: COLORS.accent, textAlign: "center", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                      {outputVariable || "Salida"}
                    </th>
                    <th style={{ width: 36 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {trainingData.slice(0, 50).map((row, ri) => (
                    <tr key={ri}>
                      <td style={{ padding: "6px 10px", fontSize: 12, color: COLORS.textDark, background: COLORS.surfaceLight, borderRadius: "6px 0 0 6px" }}>
                        {ri + 1}
                      </td>
                      {inputVariables.map((v, ci) => (
                        <td key={ci} style={{ padding: "4px 6px", background: COLORS.surfaceLight }}>
                          <input
                            type="number"
                            value={row.inputs[ci] ?? 0}
                            onChange={(e) => { updateDataInput(ri, ci, e.target.value); setDataSource("manual"); }}
                            min={v.min}
                            max={v.max}
                            style={{ width: "100%", minWidth: 60, padding: "8px 10px", borderRadius: 6, border: `1px solid ${COLORS.border}`, background: COLORS.bg, color: COLORS.white, fontFamily: font, fontSize: 13, outline: "none", textAlign: "center" }}
                          />
                        </td>
                      ))}
                      <td style={{ padding: "4px 6px", background: COLORS.surfaceLight }}>
                        {problemType === "classification" ? (
                          <select
                            value={row.output}
                            onChange={(e) => { updateDataOutput(ri, e.target.value); setDataSource("manual"); }}
                            style={{ width: "100%", minWidth: 80, padding: "8px 10px", borderRadius: 6, border: `1px solid ${COLORS.accent}33`, background: COLORS.bg, color: COLORS.accent, fontFamily: font, fontSize: 13, fontWeight: 600, outline: "none", textAlign: "center" }}
                          >
                            {outputLabels.filter(l => l.trim()).map((label, i) => (
                              <option key={i} value={label}>{label}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="number"
                            value={row.output}
                            onChange={(e) => { updateDataOutput(ri, e.target.value); setDataSource("manual"); }}
                            style={{ width: "100%", minWidth: 70, padding: "8px 10px", borderRadius: 6, border: `1px solid ${COLORS.accent}33`, background: COLORS.bg, color: COLORS.accent, fontFamily: font, fontSize: 13, fontWeight: 600, outline: "none", textAlign: "center" }}
                          />
                        )}
                      </td>
                      <td style={{ padding: "4px 6px", background: COLORS.surfaceLight, borderRadius: "0 6px 6px 0" }}>
                        {trainingData.length > 1 && (
                          <button onClick={() => removeDataRow(ri)} style={{ background: "none", border: "none", color: COLORS.coral, cursor: "pointer", fontSize: 16, padding: "4px 8px" }}>×</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {trainingData.length > 50 && (
                <div style={{ fontFamily: font, fontSize: 12, color: COLORS.textDark, textAlign: "center", padding: "8px 0" }}>
                  Mostrando 50 de {trainingData.length} filas. Los demás ejemplos también se usarán para entrenar.
                </div>
              )}
            </div>

            <button
              onClick={() => { addDataRow(); setDataSource("manual"); }}
              style={{ marginTop: 8, width: "100%", background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 8, padding: "10px", color: COLORS.textMuted, cursor: "pointer", fontFamily: font, fontSize: 13 }}
            >
              + Agregar ejemplo manualmente
            </button>

            {/* Data count indicator */}
            <div style={{ marginTop: 12, fontFamily: font, fontSize: 12, color: COLORS.textDark }}>
              {trainingData.length} ejemplo{trainingData.length !== 1 ? "s" : ""} cargado{trainingData.length !== 1 ? "s" : ""}
              {trainingData.length < 4 && <span style={{ color: COLORS.coral }}> · Necesitas al menos 4</span>}
              {trainingData.length >= 4 && trainingData.length < 15 && <span style={{ color: COLORS.coral }}> · Muy pocos datos, el modelo puede fallar mucho</span>}
              {trainingData.length >= 15 && trainingData.length < 40 && <span style={{ color: COLORS.warm }}> · Pocos datos, la precisión será limitada</span>}
              {trainingData.length >= 40 && trainingData.length < 80 && <span style={{ color: COLORS.blue }}> · Cantidad moderada, resultados razonables</span>}
              {trainingData.length >= 80 && <span style={{ color: COLORS.accent }}> · Buena cantidad, el modelo tendrá material suficiente</span>}
            </div>

            {step === 3 && (
              <div style={{ marginTop: 20, display: "flex", gap: 12, justifyContent: "flex-end" }}>
                <Button variant="secondary" onClick={() => setStep(2)}>← Atrás</Button>
                <Button onClick={validateStep3} color={COLORS.warm}>Siguiente →</Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ─── STEP 4: TRAIN ─── */}
      {step >= 4 && (
        <div style={{ marginBottom: 32, animation: step === 4 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={4} totalSteps={TOTAL_STEPS} title="Entrena tu modelo" />
          <Card hover={false}>
            <InfoBox color={COLORS.warm} icon="⚙️">
              El modelo analizará tus {trainingData.length} ejemplos para encontrar patrones entre las entradas y la salida.
              {problemType === "classification" ? " Usará KNN para clasificar." : " Usará regresión lineal para predecir números."}
            </InfoBox>

            <div style={{ marginTop: 20, textAlign: "center" }}>
              {!model ? (
                <div>
                  {/* Problem summary */}
                  <div style={{ background: COLORS.bg, borderRadius: 12, padding: "16px 20px", border: `1px solid ${COLORS.border}`, marginBottom: 20, textAlign: "left" }}>
                    <div style={{ fontSize: 13, color: COLORS.textMuted, fontFamily: font, lineHeight: 1.8 }}>
                      <strong style={{ color: COLORS.white }}>Problema:</strong> {problemName}<br />
                      <strong style={{ color: COLORS.blue }}>Entradas:</strong> {inputVariables.map(v => v.name).join(", ")}<br />
                      <strong style={{ color: COLORS.accent }}>Salida:</strong> {outputVariable}
                      {problemType === "classification" && ` (${outputLabels.filter(l => l).join(" / ")})`}<br />
                      <strong style={{ color: COLORS.warm }}>Datos:</strong> {trainingData.length} ejemplos
                      {dataSource === "synthetic" && <span style={{ color: COLORS.purple }}> (generados)</span>}
                    </div>
                  </div>
                  <Button onClick={handleTrain} disabled={isTraining} color={COLORS.warm}>
                    {isTraining ? "⏳ Entrenando..." : "🚀 Entrenar mi modelo"}
                  </Button>
                  {isTraining && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ height: 4, background: COLORS.surfaceLight, borderRadius: 2, overflow: "hidden", maxWidth: 300, margin: "0 auto" }}>
                        <div style={{ height: "100%", background: `linear-gradient(90deg, ${COLORS.warm}, ${COLORS.accent})`, borderRadius: 2, animation: "slideIn 1.5s ease forwards", width: "100%" }} />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: COLORS.accent + "15", border: `1px solid ${COLORS.accent}33`, borderRadius: 12, padding: "12px 20px", marginBottom: 16 }}>
                    <span style={{ fontSize: 20 }}>✅</span>
                    <span style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: COLORS.accent }}>¡Tu modelo está listo!</span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, maxWidth: 500, margin: "0 auto" }}>
                    <div style={{ background: COLORS.bg, borderRadius: 10, padding: "14px", border: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        {problemType === "regression" ? "R² (ajuste)" : "Precisión"}
                      </div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: accuracy > 0.6 ? COLORS.accent : accuracy > 0.4 ? COLORS.warm : COLORS.coral, fontFamily: font, marginTop: 4 }}>
                        {Math.round(accuracy * 100)}%
                      </div>
                    </div>
                    <div style={{ background: COLORS.bg, borderRadius: 10, padding: "14px", border: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Ejemplos</div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.blue, fontFamily: font, marginTop: 4 }}>{trainingData.length}</div>
                    </div>
                    <div style={{ background: COLORS.bg, borderRadius: 10, padding: "14px", border: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Algoritmo</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.purple, fontFamily: font, marginTop: 6 }}>
                        {problemType === "classification" ? "KNN (k=3)" : "Reg. Lineal"}
                      </div>
                    </div>
                  </div>

                  {/* Accuracy feedback */}
                  {accuracy < 0.4 && (
                    <InfoBox color={COLORS.coral} icon="⚠️" style={{ marginTop: 16, textAlign: "left", maxWidth: 560, marginLeft: "auto", marginRight: "auto" }}>
                      La precisión es muy baja. Esto puede pasar con pocos datos o datos inconsistentes. Prueba volver atrás y generar más ejemplos para ver cómo mejora.
                    </InfoBox>
                  )}
                  {accuracy >= 0.4 && accuracy < 0.7 && (
                    <InfoBox color={COLORS.warm} icon="💡" style={{ marginTop: 16, textAlign: "left", maxWidth: 560, marginLeft: "auto", marginRight: "auto" }}>
                      Precisión moderada. El modelo encuentra algunos patrones, pero no todos. Con más datos probablemente mejoraría.
                    </InfoBox>
                  )}
                  {accuracy >= 0.7 && (
                    <InfoBox color={COLORS.accent} icon="✅" style={{ marginTop: 16, textAlign: "left", maxWidth: 560, marginLeft: "auto", marginRight: "auto" }}>
                      Buena precisión. El modelo encontró patrones sólidos en tus datos.
                    </InfoBox>
                  )}

                  {/* Training history comparison */}
                  {trainingHistory.length > 1 && (
                    <div style={{ marginTop: 20, background: COLORS.bg, borderRadius: 12, padding: "16px 20px", border: `1px solid ${COLORS.purple}22`, maxWidth: 560, marginLeft: "auto", marginRight: "auto" }}>
                      <h4 style={{ fontFamily: font, fontSize: 13, fontWeight: 700, color: COLORS.purple, margin: "0 0 12px", display: "flex", alignItems: "center", gap: 6 }}>
                        <span>📈</span> Historial: ¿cómo afecta la cantidad de datos?
                      </h4>
                      <div style={{ display: "grid", gap: 6 }}>
                        {trainingHistory.map((entry, i) => {
                          const pct = Math.round(entry.accuracy * 100);
                          const barColor = pct >= 70 ? COLORS.accent : pct >= 40 ? COLORS.warm : COLORS.coral;
                          return (
                            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <span style={{ fontFamily: font, fontSize: 11, color: COLORS.textDark, minWidth: 70, textAlign: "right" }}>
                                {entry.count} datos
                              </span>
                              <div style={{ flex: 1, height: 8, background: COLORS.surfaceLight, borderRadius: 4, overflow: "hidden" }}>
                                <div style={{ width: `${pct}%`, height: "100%", background: barColor, borderRadius: 4, transition: "width 0.5s" }} />
                              </div>
                              <span style={{ fontFamily: font, fontSize: 12, fontWeight: 700, color: barColor, minWidth: 36, textAlign: "right" }}>
                                {pct}%
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      <p style={{ fontFamily: font, fontSize: 11, color: COLORS.textDark, marginTop: 8, lineHeight: 1.5 }}>
                        Cada barra muestra la precisión obtenida con esa cantidad de datos. Observa la tendencia: más datos suelen dar mejor resultado.
                      </p>
                    </div>
                  )}

                  {/* Re-train with different data button */}
                  <div style={{ marginTop: 16, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                    <Button variant="secondary" onClick={() => { setModel(null); setAccuracy(null); setStep(3); }}>
                      🔄 Cambiar cantidad de datos y re-entrenar
                    </Button>
                    {onSave && (
                      <Button variant="secondary" onClick={handleSaveWork} color={COLORS.accent}>
                        {saveConfirmed ? "✓ Guardado" : "💾 Guardar trabajo"}
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* ─── STEP 5: PREDICT ─── */}
      {step >= 5 && (
        <div style={{ marginBottom: 32, animation: step === 5 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={5} totalSteps={TOTAL_STEPS} title="Prueba tu modelo con un caso nuevo" />
          <Card hover={false}>
            <InfoBox color={COLORS.accent} icon="🔮">
              Inventa un caso nuevo y mira qué predice tu modelo. Ajusta los valores y experimenta.
            </InfoBox>

            <div style={{ marginTop: 20, display: "grid", gap: 16 }}>
              {inputVariables.map((v, i) => (
                <div key={i}>
                  <label style={{ fontFamily: font, fontSize: 13, fontWeight: 600, color: COLORS.blue, display: "block", marginBottom: 6 }}>
                    {v.name}
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <input
                      type="range"
                      min={v.min}
                      max={v.max}
                      step={(v.max - v.min) / 20 || 0.5}
                      value={predictionInputs[i] ?? 0}
                      onChange={(e) => {
                        const updated = [...predictionInputs];
                        updated[i] = parseFloat(e.target.value);
                        setPredictionInputs(updated);
                        setPredictionResult(null);
                      }}
                      style={{ flex: 1, accentColor: COLORS.blue }}
                    />
                    <span style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: COLORS.white, minWidth: 60, textAlign: "right" }}>
                      {Math.round((predictionInputs[i] ?? 0) * 10) / 10}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 20, textAlign: "center" }}>
              <Button onClick={handlePredict} color={COLORS.accent}>
                🔮 Predecir
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* ─── STEP 6: RESULT & REFLECTION ─── */}
      {step >= 6 && predictionResult && (
        <div style={{ marginBottom: 32, animation: "fadeInUp 0.5s ease" }}>
          <StepIndicator step={6} totalSteps={TOTAL_STEPS} title="Resultado y reflexión" />
          <Card hover={false}>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>
                {problemType === "classification" ? "🏷️" : "📊"}
              </div>
              <div style={{ fontFamily: font, fontSize: 22, fontWeight: 800, color: COLORS.accent }}>
                {outputVariable}: {predictionResult.prediction}
              </div>
              {problemType === "classification" && (
                <div style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, marginTop: 4 }}>
                  Confianza: {Math.round(predictionResult.confidence * 100)}%
                </div>
              )}
            </div>

            {/* Reflection questions */}
            <div style={{ background: COLORS.bg, borderRadius: 12, padding: "20px", border: `1px solid ${COLORS.border}`, marginBottom: 20 }}>
              <h4 style={{ fontFamily: font, fontSize: 14, fontWeight: 700, color: COLORS.warm, margin: "0 0 12px" }}>
                🤔 Reflexiona sobre tu modelo
              </h4>
              <div style={{ display: "grid", gap: 10, fontFamily: font, fontSize: 13, color: COLORS.textMuted, lineHeight: 1.7 }}>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ color: COLORS.warm }}>1.</span>
                  <span>¿El resultado tiene sentido según lo que sabes del tema?</span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ color: COLORS.warm }}>2.</span>
                  <span>¿Qué pasaría si cambias un valor de entrada drásticamente?</span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ color: COLORS.warm }}>3.</span>
                  <span>¿Tus datos de entrenamiento son suficientes y consistentes?</span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ color: COLORS.warm }}>4.</span>
                  <span>Si entrenas con más datos, ¿mejora la predicción? Pruébalo.</span>
                </div>
              </div>
            </div>

            <InfoBox color={COLORS.accent} icon="🎓" style={{ marginBottom: 20 }}>
              <strong>Lo que aprendiste:</strong> Diseñaste un problema de ML desde cero, generaste datos, entrenaste un modelo y lo probaste. Si experimentaste con distintas cantidades de datos, también descubriste una lección clave: <strong>la calidad y cantidad de datos importa tanto como el algoritmo.</strong>
            </InfoBox>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Button variant="secondary" onClick={() => { setPredictionResult(null); setStep(5); }}>
                🔄 Probar otro caso
              </Button>
              <Button variant="secondary" onClick={() => { setModel(null); setAccuracy(null); setStep(3); }}>
                📊 Cambiar datos y re-entrenar
              </Button>
              {onSave && (
                <Button variant="secondary" onClick={handleSaveWork} color={COLORS.accent}>
                  {saveConfirmed ? "✓ Guardado" : "💾 Guardar trabajo"}
                </Button>
              )}
              <Button onClick={() => onComplete()} color={COLORS.accent}>
                ✅ Completar Fase 3
              </Button>
            </div>
          </Card>

          {isCompleted && (
            <Card hover={false} style={{ marginTop: 24, borderColor: COLORS.warm + "33" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 56, marginBottom: 12 }}>🏆</div>
                <h3 style={{ fontFamily: fontDisplay, fontSize: "clamp(22px, 3vw, 32px)", color: COLORS.warm, fontWeight: 400, margin: "0 0 12px" }}>
                  ¡Felicidades! Has completado toda la práctica
                </h3>
                <p style={{ fontFamily: font, fontSize: 15, color: COLORS.textMuted, lineHeight: 1.7, maxWidth: 560, margin: "0 auto 24px" }}>
                  Has recorrido las 3 fases del aprendizaje automático: desde un ejercicio guiado hasta crear tu propio modelo. Ahora entiendes los fundamentos de cómo aprende una máquina.
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, maxWidth: 700, margin: "0 auto 32px" }}>
                  {[
                    { icon: "📊", label: "Entiendes qué son los datos", color: COLORS.blue },
                    { icon: "📥", label: "Sabes diferenciar entradas y salida", color: COLORS.blue },
                    { icon: "⚙️", label: "Comprendes qué es entrenar", color: COLORS.warm },
                    { icon: "🔮", label: "Puedes hacer predicciones", color: COLORS.accent },
                    { icon: "🏷️", label: "Distingues supervisado y no supervisado", color: COLORS.purple },
                    { icon: "🧪", label: "Creaste tu propio ejercicio de ML", color: COLORS.warm },
                  ].map((item, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: item.color, fontFamily: font, fontWeight: 600 }}>
                      <span>{item.icon}</span> {item.label}
                    </div>
                  ))}
                </div>

                <InfoBox color={COLORS.accent} icon="🚀" style={{ maxWidth: 500, marginLeft: "auto", marginRight: "auto" }}>
                  <strong>¿Qué sigue?</strong> Puedes explorar herramientas como Python + scikit-learn para trabajar con datasets reales y modelos más sofisticados. ¡Ya tienes la base conceptual!
                </InfoBox>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
