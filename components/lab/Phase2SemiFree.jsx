"use client";
import { useState } from "react";
import { COLORS, font, fontDisplay } from "@/lib/theme";
import { Card, Button, InfoBox, StepIndicator } from "@/components/shared/UIComponents";
import { trainKNN, predictKNN, crossValidate, trainLinearRegression, predictLinearRegression, trainKMeans, predictKMeansCluster, DATASETS } from "@/lib/ml-engine";
import DataTableView from "./DataTableView";

const availableCases = ["frutas", "clientes", "casas", "mascotas"];

const LEARNING_TYPES = {
  classification: { label: "Supervisado (Clasificación)", color: COLORS.blue, icon: "🏷️", desc: "El modelo aprende de ejemplos etiquetados y predice una categoría." },
  regression: { label: "Supervisado (Regresión)", color: COLORS.accent, icon: "📈", desc: "El modelo aprende de ejemplos y predice un número." },
  clustering: { label: "No supervisado (Agrupamiento)", color: COLORS.purple, icon: "🔍", desc: "El modelo descubre grupos sin que le digamos las respuestas." },
};

export default function Phase2SemiFree({ onComplete, onNext, isCompleted }) {
  const [selectedCase, setSelectedCase] = useState(null);
  const [step, setStep] = useState(0); // 0=select, 1=identify, 2=train, 3=predict, 4=reflect
  const [identifyAnswers, setIdentifyAnswers] = useState({ inputs: [], output: "", learningType: "" });
  const [identifyValidated, setIdentifyValidated] = useState(false);
  const [identifyErrors, setIdentifyErrors] = useState([]);
  const [model, setModel] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [isTraining, setIsTraining] = useState(false);
  const [predictionInputs, setPredictionInputs] = useState([]);
  const [predictionResult, setPredictionResult] = useState(null);

  const dataset = selectedCase ? DATASETS[selectedCase] : null;

  function selectCase(caseKey) {
    setSelectedCase(caseKey);
    const ds = DATASETS[caseKey];
    setIdentifyAnswers({
      inputs: ds.inputNames.map(() => false),
      output: "",
      learningType: "",
    });
    setIdentifyValidated(false);
    setIdentifyErrors([]);
    setModel(null);
    setAccuracy(null);
    setPredictionResult(null);
    setPredictionInputs(ds.inputNames.map((_, i) => {
      const r = ds.inputRanges[i];
      return r.min + (r.max - r.min) / 2;
    }));
    setStep(1);
  }

  function validateIdentification() {
    const errors = [];
    const ds = DATASETS[selectedCase];

    // Check inputs
    const allSelected = identifyAnswers.inputs.every(v => v);
    if (!allSelected) errors.push("Debes marcar todas las variables de entrada. En este caso, todas las columnas numéricas son entradas.");

    // Check output
    if (!identifyAnswers.output) {
      errors.push("Debes seleccionar cuál es la variable de salida.");
    } else if (identifyAnswers.output !== ds.outputName) {
      errors.push(`La variable de salida correcta es "${ds.outputName}". Recuerda: la salida es lo que quieres predecir.`);
    }

    // Check learning type
    if (!identifyAnswers.learningType) {
      errors.push("Debes seleccionar el tipo de aprendizaje.");
    } else if (identifyAnswers.learningType !== ds.type) {
      const correctType = LEARNING_TYPES[ds.type];
      errors.push(`El tipo de aprendizaje correcto es "${correctType.label}". ${ds.type === "clustering" ? "No hay etiquetas, así que es no supervisado." : ds.type === "regression" ? "La salida es un número, así que es regresión." : "La salida es una categoría, así que es clasificación."}`);
    }

    setIdentifyErrors(errors);
    if (errors.length === 0) {
      setIdentifyValidated(true);
    }
    return errors.length === 0;
  }

  function handleTrain() {
    setIsTraining(true);
    setTimeout(() => {
      const ds = DATASETS[selectedCase];
      let trainedModel, acc;

      if (ds.type === "classification") {
        const inputs = ds.data.map(d => d.inputs);
        const labels = ds.data.map(d => d.output);
        trainedModel = trainKNN(inputs, labels, 3);
        const cv = crossValidate(inputs, labels, 3);
        acc = cv.accuracy;
      } else if (ds.type === "regression") {
        const inputs = ds.data.map(d => d.inputs);
        const outputs = ds.data.map(d => d.output);
        trainedModel = trainLinearRegression(inputs, outputs);
        acc = trainedModel.r2;
      } else if (ds.type === "clustering") {
        const inputs = ds.data.map(d => d.inputs);
        trainedModel = trainKMeans(inputs, ds.clusterCount || 3);
        acc = null;
      }

      setModel(trainedModel);
      setAccuracy(acc);
      setIsTraining(false);
      setStep(3);
    }, 1500);
  }

  function handlePredict() {
    if (!model || !dataset) return;
    let result;
    if (dataset.type === "classification") {
      result = predictKNN(model, predictionInputs);
    } else if (dataset.type === "regression") {
      result = predictLinearRegression(model, predictionInputs);
    } else if (dataset.type === "clustering") {
      result = predictKMeansCluster(model, predictionInputs);
    }
    setPredictionResult(result);
    setStep(4);
  }

  // ─── CASE SELECTION ───
  if (step === 0) {
    return (
      <div>
        <div style={{ marginBottom: 32 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.purple, fontFamily: font, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Fase 2 · Casos semilibres
          </span>
          <h2 style={{ fontFamily: fontDisplay, fontSize: "clamp(24px, 3.5vw, 36px)", color: COLORS.white, fontWeight: 400, margin: "8px 0" }}>
            Elige un caso para experimentar
          </h2>
          <p style={{ fontFamily: font, fontSize: 15, color: COLORS.textMuted, lineHeight: 1.7, maxWidth: 600 }}>
            Ahora tienes más autonomía. Elige un caso, identifica las variables, entrena el modelo y haz predicciones. Incluye diferentes tipos de aprendizaje automático.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          {availableCases.map(key => {
            const ds = DATASETS[key];
            const typeInfo = LEARNING_TYPES[ds.type];
            return (
              <Card key={key} style={{ cursor: "pointer" }} onClick={() => selectCase(key)}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: 32 }}>{ds.icon}</span>
                  <div>
                    <h3 style={{ fontFamily: font, fontSize: 18, fontWeight: 700, color: COLORS.white, margin: 0 }}>
                      {ds.name}
                    </h3>
                    <span style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: typeInfo.color,
                      fontFamily: font,
                    }}>
                      {typeInfo.icon} {typeInfo.label}
                    </span>
                  </div>
                </div>
                <p style={{ fontFamily: font, fontSize: 13, color: COLORS.textMuted, lineHeight: 1.6, margin: 0 }}>
                  {ds.description}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  const totalSteps = 4;
  const typeInfo = dataset ? LEARNING_TYPES[dataset.type] : null;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.purple, fontFamily: font, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Fase 2
          </span>
          <span style={{ fontSize: 24 }}>{dataset.icon}</span>
          <span style={{ fontFamily: font, fontSize: 18, fontWeight: 700, color: COLORS.white }}>{dataset.name}</span>
        </div>
        <p style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, lineHeight: 1.6 }}>
          {dataset.description}
        </p>
      </div>

      {/* Progress */}
      <div style={{ display: "flex", gap: 4, marginBottom: 32 }}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < step ? COLORS.purple : COLORS.surfaceLight, transition: "background 0.3s" }} />
        ))}
      </div>

      {/* Step 1: Identify */}
      {step >= 1 && (
        <div style={{ marginBottom: 32, animation: step === 1 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={1} totalSteps={totalSteps} title="Identifica las variables y el tipo de aprendizaje" />
          <Card hover={false}>
            <InfoBox color={COLORS.purple} icon="🧩">
              Observa los datos y responde: ¿cuáles son las entradas? ¿Cuál es la salida? ¿Qué tipo de aprendizaje aplica?
            </InfoBox>

            <div style={{ marginTop: 20 }}>
              <DataTableView
                inputNames={dataset.inputNames}
                outputName={dataset.type !== "clustering" ? dataset.outputName : undefined}
                data={dataset.data}
                type={dataset.type}
              />
            </div>

            <div style={{ marginTop: 24, background: COLORS.bg, borderRadius: 12, padding: "20px", border: `1px solid ${COLORS.border}` }}>
              {/* Identify inputs */}
              <div style={{ marginBottom: 20 }}>
                <h4 style={{ fontFamily: font, fontSize: 13, fontWeight: 700, color: COLORS.blue, margin: "0 0 10px" }}>
                  📥 ¿Cuáles son las variables de entrada? (marca todas)
                </h4>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {dataset.inputNames.map((name, i) => (
                    <label
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "6px 12px",
                        borderRadius: 8,
                        border: `1px solid ${identifyAnswers.inputs[i] ? COLORS.blue + "66" : COLORS.border}`,
                        background: identifyAnswers.inputs[i] ? COLORS.blue + "11" : "transparent",
                        cursor: "pointer",
                        fontFamily: font,
                        fontSize: 13,
                        color: identifyAnswers.inputs[i] ? COLORS.blue : COLORS.textMuted,
                        transition: "all 0.2s",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={identifyAnswers.inputs[i]}
                        onChange={(e) => {
                          const newInputs = [...identifyAnswers.inputs];
                          newInputs[i] = e.target.checked;
                          setIdentifyAnswers({ ...identifyAnswers, inputs: newInputs });
                          setIdentifyValidated(false);
                        }}
                        style={{ accentColor: COLORS.blue }}
                      />
                      {name}
                    </label>
                  ))}
                </div>
              </div>

              {/* Identify output */}
              <div style={{ marginBottom: 20 }}>
                <h4 style={{ fontFamily: font, fontSize: 13, fontWeight: 700, color: COLORS.accent, margin: "0 0 10px" }}>
                  🏷️ ¿Cuál es la variable de salida?
                </h4>
                {dataset.type === "clustering" ? (
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {[dataset.outputName || "Grupo (no hay etiqueta)", ...dataset.inputNames].map((opt, i) => (
                      <label
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "6px 12px",
                          borderRadius: 8,
                          border: `1px solid ${identifyAnswers.output === opt ? COLORS.accent + "66" : COLORS.border}`,
                          background: identifyAnswers.output === opt ? COLORS.accent + "11" : "transparent",
                          cursor: "pointer",
                          fontFamily: font,
                          fontSize: 13,
                          color: identifyAnswers.output === opt ? COLORS.accent : COLORS.textMuted,
                        }}
                      >
                        <input
                          type="radio"
                          name="output"
                          checked={identifyAnswers.output === opt}
                          onChange={() => {
                            setIdentifyAnswers({ ...identifyAnswers, output: opt });
                            setIdentifyValidated(false);
                          }}
                          style={{ accentColor: COLORS.accent }}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {[dataset.outputName, ...dataset.inputNames].map((opt, i) => (
                      <label
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "6px 12px",
                          borderRadius: 8,
                          border: `1px solid ${identifyAnswers.output === opt ? COLORS.accent + "66" : COLORS.border}`,
                          background: identifyAnswers.output === opt ? COLORS.accent + "11" : "transparent",
                          cursor: "pointer",
                          fontFamily: font,
                          fontSize: 13,
                          color: identifyAnswers.output === opt ? COLORS.accent : COLORS.textMuted,
                        }}
                      >
                        <input
                          type="radio"
                          name="output"
                          checked={identifyAnswers.output === opt}
                          onChange={() => {
                            setIdentifyAnswers({ ...identifyAnswers, output: opt });
                            setIdentifyValidated(false);
                          }}
                          style={{ accentColor: COLORS.accent }}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Identify learning type */}
              <div style={{ marginBottom: 20 }}>
                <h4 style={{ fontFamily: font, fontSize: 13, fontWeight: 700, color: COLORS.warm, margin: "0 0 10px" }}>
                  🧠 ¿Qué tipo de aprendizaje aplica?
                </h4>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {Object.entries(LEARNING_TYPES).map(([key, info]) => (
                    <label
                      key={key}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "8px 14px",
                        borderRadius: 8,
                        border: `1px solid ${identifyAnswers.learningType === key ? info.color + "66" : COLORS.border}`,
                        background: identifyAnswers.learningType === key ? info.color + "11" : "transparent",
                        cursor: "pointer",
                        fontFamily: font,
                        fontSize: 13,
                        color: identifyAnswers.learningType === key ? info.color : COLORS.textMuted,
                      }}
                    >
                      <input
                        type="radio"
                        name="learningType"
                        checked={identifyAnswers.learningType === key}
                        onChange={() => {
                          setIdentifyAnswers({ ...identifyAnswers, learningType: key });
                          setIdentifyValidated(false);
                        }}
                        style={{ accentColor: info.color }}
                      />
                      {info.icon} {info.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Errors */}
              {identifyErrors.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  {identifyErrors.map((err, i) => (
                    <InfoBox key={i} color={COLORS.coral} icon="⚠️" style={{ marginBottom: 8 }}>
                      {err}
                    </InfoBox>
                  ))}
                </div>
              )}

              {/* Validated */}
              {identifyValidated && (
                <InfoBox color={COLORS.accent} icon="✅" style={{ marginBottom: 16 }}>
                  <strong>¡Correcto!</strong> Has identificado bien las variables y el tipo de aprendizaje. {dataset.explanation}
                </InfoBox>
              )}

              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                {!identifyValidated && (
                  <Button onClick={validateIdentification} color={COLORS.purple}>
                    Comprobar respuestas
                  </Button>
                )}
                {identifyValidated && (
                  <Button onClick={() => setStep(2)} color={COLORS.accent}>
                    Continuar al entrenamiento →
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Step 2: Train */}
      {step >= 2 && (
        <div style={{ marginBottom: 32, animation: step === 2 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={2} totalSteps={totalSteps} title="Entrena el modelo" />
          <Card hover={false}>
            <InfoBox color={COLORS.warm} icon="⚙️">
              {dataset.type === "classification"
                ? "Usaremos KNN para clasificar. El modelo buscará los vecinos más parecidos para predecir la categoría."
                : dataset.type === "regression"
                ? "Usaremos regresión lineal. El modelo encontrará la relación matemática entre las entradas y el precio."
                : "Usaremos K-Means para agrupar. El modelo encontrará grupos naturales en los datos sin necesitar etiquetas."}
            </InfoBox>

            <div style={{ marginTop: 20, textAlign: "center" }}>
              {!model ? (
                <div>
                  <p style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, marginBottom: 16 }}>
                    {dataset.data.length} ejemplos listos para entrenar.
                  </p>
                  <Button onClick={handleTrain} disabled={isTraining} color={COLORS.warm}>
                    {isTraining ? "⏳ Entrenando..." : "🚀 Entrenar el modelo"}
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
                    <span style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: COLORS.accent }}>Modelo entrenado</span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, maxWidth: 500, margin: "0 auto" }}>
                    {accuracy !== null && (
                      <div style={{ background: COLORS.bg, borderRadius: 10, padding: "14px", border: `1px solid ${COLORS.border}` }}>
                        <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                          {dataset.type === "regression" ? "R² (ajuste)" : "Precisión"}
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 800, color: accuracy > 0.7 ? COLORS.accent : COLORS.coral, fontFamily: font, marginTop: 4 }}>
                          {Math.round(accuracy * 100)}%
                        </div>
                      </div>
                    )}
                    {dataset.type === "clustering" && (
                      <div style={{ background: COLORS.bg, borderRadius: 10, padding: "14px", border: `1px solid ${COLORS.border}` }}>
                        <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Grupos encontrados</div>
                        <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.purple, fontFamily: font, marginTop: 4 }}>{model.k}</div>
                      </div>
                    )}
                    <div style={{ background: COLORS.bg, borderRadius: 10, padding: "14px", border: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Algoritmo</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.purple, fontFamily: font, marginTop: 6 }}>
                        {dataset.type === "classification" ? "KNN" : dataset.type === "regression" ? "Reg. Lineal" : "K-Means"}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Step 3: Predict */}
      {step >= 3 && (
        <div style={{ marginBottom: 32, animation: step === 3 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={3} totalSteps={totalSteps} title="Prueba con un caso nuevo" />
          <Card hover={false}>
            <InfoBox color={COLORS.accent} icon="🔮">
              Inventa un caso nuevo ajustando los valores. ¿Qué crees que predecirá el modelo?
            </InfoBox>

            <div style={{ marginTop: 20, display: "grid", gap: 16 }}>
              {dataset.inputNames.map((name, i) => {
                const range = dataset.inputRanges[i];
                return (
                  <div key={i}>
                    <label style={{ fontFamily: font, fontSize: 13, fontWeight: 600, color: COLORS.blue, display: "block", marginBottom: 6 }}>
                      {name}
                    </label>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <input
                        type="range"
                        min={range.min}
                        max={range.max}
                        step={range.step}
                        value={predictionInputs[i]}
                        onChange={(e) => {
                          const newInputs = [...predictionInputs];
                          newInputs[i] = parseFloat(e.target.value);
                          setPredictionInputs(newInputs);
                          setPredictionResult(null);
                        }}
                        style={{ flex: 1, accentColor: COLORS.blue }}
                      />
                      <span style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: COLORS.white, minWidth: 70, textAlign: "right" }}>
                        {predictionInputs[i]} {range.unit}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 20, textAlign: "center" }}>
              <Button onClick={handlePredict} color={COLORS.accent}>
                🔮 Predecir
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Step 4: Result */}
      {step >= 4 && predictionResult && (
        <div style={{ marginBottom: 32, animation: "fadeInUp 0.5s ease" }}>
          <StepIndicator step={4} totalSteps={totalSteps} title="Resultado y reflexión" />
          <Card hover={false}>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              {dataset.type === "classification" && (
                <>
                  <div style={{ fontSize: 48, marginBottom: 8 }}>
                    {dataset.outputLabels && dataset.outputLabels.indexOf(predictionResult.prediction) === 0 ? "✅" : "🔮"}
                  </div>
                  <div style={{ fontFamily: font, fontSize: 22, fontWeight: 800, color: COLORS.accent }}>
                    Predicción: {predictionResult.prediction}
                  </div>
                  <div style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, marginTop: 4 }}>
                    Confianza: {Math.round(predictionResult.confidence * 100)}%
                  </div>
                </>
              )}
              {dataset.type === "regression" && (
                <>
                  <div style={{ fontSize: 48, marginBottom: 8 }}>📊</div>
                  <div style={{ fontFamily: font, fontSize: 22, fontWeight: 800, color: COLORS.accent }}>
                    {dataset.outputName}: {predictionResult.prediction}
                  </div>
                </>
              )}
              {dataset.type === "clustering" && (
                <>
                  <div style={{ fontSize: 48, marginBottom: 8 }}>🔍</div>
                  <div style={{ fontFamily: font, fontSize: 22, fontWeight: 800, color: COLORS.purple }}>
                    Grupo {predictionResult.cluster + 1}
                    {dataset.clusterNames && `: ${dataset.clusterNames[predictionResult.cluster] || ""}`}
                  </div>
                  <div style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, marginTop: 4 }}>
                    {predictionResult.clusterSize} miembros en este grupo
                  </div>
                </>
              )}
            </div>

            {/* Retroalimentación pedagógica */}
            <InfoBox color={typeInfo.color} icon="💡" style={{ marginBottom: 16 }}>
              {dataset.type === "classification"
                ? `El modelo encontró los ${model.k} casos más parecidos al tuyo y votó por la categoría más frecuente entre ellos. Esto es clasificación supervisada.`
                : dataset.type === "regression"
                ? `El modelo usó regresión lineal para encontrar una fórmula que relaciona las entradas con el precio. R² = ${Math.round(model.r2 * 100)}% indica qué tan bien se ajusta la fórmula a los datos.`
                : `Sin etiquetas previas, el modelo agrupó los datos por similitud. Esto es aprendizaje no supervisado: el modelo descubre estructura por sí mismo.`}
            </InfoBox>

            <InfoBox color={COLORS.warm} icon="🤔" style={{ marginBottom: 20 }}>
              <strong>Reflexiona:</strong> ¿El resultado tiene sentido? Prueba valores extremos (muy altos o muy bajos) y observa cómo cambia la predicción. Eso te ayudará a entender qué patrones encontró el modelo.
            </InfoBox>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Button variant="secondary" onClick={() => { setPredictionResult(null); setStep(3); }}>
                🔄 Probar otro caso
              </Button>
              <Button variant="secondary" onClick={() => { setSelectedCase(null); setStep(0); setModel(null); }}>
                📋 Cambiar de ejemplo
              </Button>
              <Button onClick={() => { onComplete(); }} color={COLORS.accent}>
                ✅ Completar Fase 2
              </Button>
            </div>
          </Card>

          {isCompleted && (
            <Card hover={false} style={{ marginTop: 24, borderColor: COLORS.purple + "33" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
                <h3 style={{ fontFamily: font, fontSize: 20, fontWeight: 700, color: COLORS.purple, margin: "0 0 8px" }}>
                  ¡Fase 2 completada!
                </h3>
                <p style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, lineHeight: 1.7, maxWidth: 500, margin: "0 auto 20px" }}>
                  Has experimentado con diferentes tipos de datos y aprendizaje. Ahora puedes crear tu propio caso en la Fase 3.
                </p>
                <Button onClick={onNext} color={COLORS.warm}>
                  Ir a Fase 3: Caso propio →
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
