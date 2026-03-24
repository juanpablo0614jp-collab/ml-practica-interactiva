"use client";
import { useState } from "react";
import { COLORS, font, fontDisplay } from "@/lib/theme";
import { Card, Button, InfoBox, StepIndicator } from "@/components/shared/UIComponents";
import { trainKNN, predictKNN, crossValidate, DATASETS } from "@/lib/ml-engine";
import DataTableView from "./DataTableView";

const dataset = DATASETS.estudiantes;
const TOTAL_STEPS = 5;

export default function Phase1Guided({ onComplete, onNext, isCompleted }) {
  const [step, setStep] = useState(1);
  const [model, setModel] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [predictionInputs, setPredictionInputs] = useState(
    dataset.inputNames.map((_, i) => dataset.inputRanges[i].min + (dataset.inputRanges[i].max - dataset.inputRanges[i].min) / 2)
  );
  const [predictionResult, setPredictionResult] = useState(null);
  const [isTraining, setIsTraining] = useState(false);

  function handleTrain() {
    setIsTraining(true);
    // Simular un pequeño delay para que el estudiante vea el proceso
    setTimeout(() => {
      const inputs = dataset.data.map(d => d.inputs);
      const labels = dataset.data.map(d => d.output);
      const trainedModel = trainKNN(inputs, labels, 3);
      const cv = crossValidate(inputs, labels, 3);
      setModel(trainedModel);
      setAccuracy(cv.accuracy);
      setIsTraining(false);
      setStep(4);
    }, 1500);
  }

  function handlePredict() {
    if (!model) return;
    const result = predictKNN(model, predictionInputs);
    setPredictionResult(result);
    setStep(5);
  }

  function handleFinish() {
    onComplete();
  }

  return (
    <div>
      {/* Phase header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blue, fontFamily: font, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Fase 1 · Caso guiado
          </span>
        </div>
        <h2 style={{ fontFamily: fontDisplay, fontSize: "clamp(24px, 3.5vw, 36px)", color: COLORS.white, fontWeight: 400, margin: "0 0 8px" }}>
          ¿Aprobará este estudiante?
        </h2>
        <p style={{ fontFamily: font, fontSize: 15, color: COLORS.textMuted, lineHeight: 1.7, maxWidth: 600 }}>
          Vamos a predecir si un estudiante aprobará basándonos en sus hábitos de estudio. Sigue cada paso y observa cómo el modelo aprende.
        </p>
      </div>

      {/* Progress bar */}
      <div style={{ display: "flex", gap: 4, marginBottom: 32 }}>
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              background: i < step ? COLORS.blue : COLORS.surfaceLight,
              transition: "background 0.3s",
            }}
          />
        ))}
      </div>

      {/* Step 1: Observar los datos */}
      {step >= 1 && (
        <div style={{ marginBottom: 32, animation: step === 1 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={1} totalSteps={TOTAL_STEPS} title="Observa los datos" />
          <Card hover={false}>
            <InfoBox color={COLORS.blue} icon="📋">
              Esta tabla muestra datos de 15 estudiantes. Cada fila es un caso real con información sobre sus hábitos de estudio y si aprobaron o no.
            </InfoBox>

            <div style={{ marginTop: 20 }}>
              <DataTableView
                inputNames={dataset.inputNames}
                outputName={dataset.outputName}
                data={dataset.data}
                type={dataset.type}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginTop: 20 }}>
              <div style={{ background: COLORS.bg, borderRadius: 10, padding: "14px 16px", border: `1px solid ${COLORS.blue}22` }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.blue, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
                  Variables de entrada
                </div>
                <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.5 }}>
                  {dataset.inputNames.join(", ")}
                </div>
              </div>
              <div style={{ background: COLORS.bg, borderRadius: 10, padding: "14px 16px", border: `1px solid ${COLORS.accent}22` }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.accent, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
                  Variable de salida
                </div>
                <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.5 }}>
                  {dataset.outputName}
                </div>
              </div>
              <div style={{ background: COLORS.bg, borderRadius: 10, padding: "14px 16px", border: `1px solid ${COLORS.warm}22` }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.warm, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
                  Tipo de aprendizaje
                </div>
                <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.5 }}>
                  Supervisado (clasificación)
                </div>
              </div>
            </div>

            {step === 1 && (
              <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
                <Button onClick={() => setStep(2)}>
                  Entendido, siguiente paso →
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Step 2: Entender entradas y salida */}
      {step >= 2 && (
        <div style={{ marginBottom: 32, animation: step === 2 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={2} totalSteps={TOTAL_STEPS} title="Entiende las entradas y la salida" />
          <Card hover={false}>
            <InfoBox color={COLORS.purple} icon="🧩">
              Las <strong>entradas</strong> son lo que el modelo recibe para tomar una decisión. La <strong>salida</strong> es lo que debe predecir. Piensa en las entradas como las preguntas y la salida como la respuesta.
            </InfoBox>

            <div style={{ marginTop: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", flex: 1 }}>
                  {dataset.inputNames.map((name, i) => (
                    <div
                      key={i}
                      style={{
                        background: COLORS.blue + "15",
                        border: `1px solid ${COLORS.blue}33`,
                        borderRadius: 8,
                        padding: "8px 14px",
                        fontSize: 13,
                        fontWeight: 600,
                        color: COLORS.blue,
                        fontFamily: font,
                      }}
                    >
                      📥 {name}
                    </div>
                  ))}
                </div>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={COLORS.textDark} strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
                <div style={{
                  background: `linear-gradient(135deg, ${COLORS.accent}15, ${COLORS.accent}22)`,
                  border: `2px solid ${COLORS.accent}44`,
                  borderRadius: 8,
                  padding: "8px 14px",
                  fontSize: 13,
                  fontWeight: 700,
                  color: COLORS.accent,
                  fontFamily: font,
                }}>
                  🏷️ {dataset.outputName}
                </div>
              </div>

              <div style={{ background: COLORS.bg, borderRadius: 12, padding: "20px", border: `1px solid ${COLORS.border}` }}>
                <p style={{ fontFamily: font, fontSize: 14, color: COLORS.text, lineHeight: 1.7, margin: 0 }}>
                  <strong style={{ color: COLORS.blue }}>Las entradas</strong> describen al estudiante: cuánto estudia, cuánto asiste y su nota previa.
                  El modelo usa esta información para buscar patrones.
                  <br /><br />
                  <strong style={{ color: COLORS.accent }}>La salida</strong> es lo que queremos predecir: si el estudiante aprobará ("Sí") o no ("No").
                  Esto se llama <strong>clasificación</strong> porque la respuesta es una categoría.
                </p>
              </div>
            </div>

            {step === 2 && (
              <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
                <Button onClick={() => setStep(3)}>
                  Listo, quiero entrenar →
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Step 3: Entrenar */}
      {step >= 3 && (
        <div style={{ marginBottom: 32, animation: step === 3 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={3} totalSteps={TOTAL_STEPS} title="Entrena el modelo" />
          <Card hover={false}>
            <InfoBox color={COLORS.warm} icon="⚙️">
              Entrenar significa mostrarle al modelo todos los ejemplos para que encuentre patrones. Usaremos el algoritmo <strong>KNN (K vecinos más cercanos)</strong>: para predecir, busca los 3 estudiantes más parecidos y se guía por lo que les pasó a ellos.
            </InfoBox>

            <div style={{ marginTop: 24, textAlign: "center" }}>
              {!model ? (
                <div>
                  <p style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, marginBottom: 20 }}>
                    El modelo analizará {dataset.data.length} ejemplos de entrenamiento para encontrar patrones.
                  </p>
                  <Button
                    onClick={handleTrain}
                    disabled={isTraining}
                    color={COLORS.warm}
                  >
                    {isTraining ? (
                      <>
                        <span style={{ animation: "pulse 1s infinite" }}>⏳</span> Entrenando modelo...
                      </>
                    ) : (
                      "🚀 Entrenar el modelo"
                    )}
                  </Button>
                  {isTraining && (
                    <div style={{ marginTop: 16 }}>
                      <div style={{ height: 4, background: COLORS.surfaceLight, borderRadius: 2, overflow: "hidden", maxWidth: 300, margin: "0 auto" }}>
                        <div style={{
                          height: "100%",
                          background: `linear-gradient(90deg, ${COLORS.warm}, ${COLORS.accent})`,
                          borderRadius: 2,
                          animation: "slideIn 1.5s ease forwards",
                          width: "100%",
                        }} />
                      </div>
                      <p style={{ fontFamily: font, fontSize: 12, color: COLORS.textMuted, marginTop: 8 }}>
                        Analizando patrones en los datos...
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <div style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    background: COLORS.accent + "15",
                    border: `1px solid ${COLORS.accent}33`,
                    borderRadius: 12,
                    padding: "12px 20px",
                    marginBottom: 16,
                  }}>
                    <span style={{ fontSize: 20 }}>✅</span>
                    <span style={{ fontFamily: font, fontSize: 15, fontWeight: 700, color: COLORS.accent }}>
                      Modelo entrenado exitosamente
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, maxWidth: 600, margin: "0 auto" }}>
                    <div style={{ background: COLORS.bg, borderRadius: 10, padding: "16px", border: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Precisión estimada</div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: accuracy > 0.7 ? COLORS.accent : COLORS.coral, fontFamily: font, marginTop: 4 }}>
                        {Math.round(accuracy * 100)}%
                      </div>
                    </div>
                    <div style={{ background: COLORS.bg, borderRadius: 10, padding: "16px", border: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Ejemplos usados</div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.blue, fontFamily: font, marginTop: 4 }}>
                        {dataset.data.length}
                      </div>
                    </div>
                    <div style={{ background: COLORS.bg, borderRadius: 10, padding: "16px", border: `1px solid ${COLORS.border}` }}>
                      <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Algoritmo</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.purple, fontFamily: font, marginTop: 8 }}>
                        KNN (k=3)
                      </div>
                    </div>
                  </div>
                  <InfoBox color={COLORS.accent} icon="💡" style={{ marginTop: 16, textAlign: "left", maxWidth: 600, marginLeft: "auto", marginRight: "auto" }}>
                    La precisión indica qué porcentaje de veces el modelo acierta. {accuracy > 0.7 ? "Un " + Math.round(accuracy * 100) + "% es bastante bueno para este ejercicio." : "El modelo tiene margen de mejora, pero es normal con pocos datos."}
                  </InfoBox>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Step 4: Predecir */}
      {step >= 4 && (
        <div style={{ marginBottom: 32, animation: step === 4 ? "fadeInUp 0.5s ease" : undefined }}>
          <StepIndicator step={4} totalSteps={TOTAL_STEPS} title="Prueba con un caso nuevo" />
          <Card hover={false}>
            <InfoBox color={COLORS.accent} icon="🔮">
              Ahora inventa un estudiante nuevo y observa qué predice el modelo. Ajusta los valores con los controles y luego presiona "Predecir".
            </InfoBox>

            <div style={{ marginTop: 24 }}>
              <div style={{ display: "grid", gap: 20 }}>
                {dataset.inputNames.map((name, i) => {
                  const range = dataset.inputRanges[i];
                  return (
                    <div key={i}>
                      <label style={{
                        fontFamily: font,
                        fontSize: 13,
                        fontWeight: 600,
                        color: COLORS.blue,
                        display: "block",
                        marginBottom: 8,
                      }}>
                        📥 {name}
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
                        <span style={{
                          fontFamily: font,
                          fontSize: 16,
                          fontWeight: 700,
                          color: COLORS.white,
                          minWidth: 80,
                          textAlign: "right",
                        }}>
                          {predictionInputs[i]} {range.unit}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ marginTop: 24, textAlign: "center" }}>
                <Button onClick={handlePredict} color={COLORS.accent}>
                  🔮 Predecir resultado
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Step 5: Resultado y reflexión */}
      {step >= 5 && predictionResult && (
        <div style={{ marginBottom: 32, animation: "fadeInUp 0.5s ease" }}>
          <StepIndicator step={5} totalSteps={TOTAL_STEPS} title="Analiza el resultado" />
          <Card hover={false}>
            {/* Main prediction */}
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>
                {predictionResult.prediction === "Sí" ? "✅" : "❌"}
              </div>
              <div style={{
                fontFamily: font,
                fontSize: 24,
                fontWeight: 800,
                color: predictionResult.prediction === "Sí" ? COLORS.accent : COLORS.coral,
              }}>
                {predictionResult.prediction === "Sí" ? "El modelo predice: APROBARÁ" : "El modelo predice: NO APROBARÁ"}
              </div>
              <div style={{
                fontFamily: font,
                fontSize: 14,
                color: COLORS.textMuted,
                marginTop: 8,
              }}>
                Confianza: {Math.round(predictionResult.confidence * 100)}%
              </div>
            </div>

            {/* Explanation */}
            <div style={{ background: COLORS.bg, borderRadius: 12, padding: "20px", border: `1px solid ${COLORS.border}`, marginBottom: 20 }}>
              <h4 style={{ fontFamily: font, fontSize: 14, fontWeight: 700, color: COLORS.purple, margin: "0 0 12px" }}>
                ¿Por qué el modelo decidió esto?
              </h4>
              <p style={{ fontFamily: font, fontSize: 13, color: COLORS.textMuted, lineHeight: 1.7, margin: "0 0 12px" }}>
                El algoritmo KNN buscó los <strong style={{ color: COLORS.white }}>3 estudiantes más parecidos</strong> al caso que inventaste. Luego vio qué les pasó a ellos:
              </p>
              <div style={{ display: "grid", gap: 8 }}>
                {predictionResult.neighbors.map((n, i) => (
                  <div key={i} style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    background: COLORS.surfaceLight,
                    borderRadius: 8,
                    padding: "10px 14px",
                  }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.textDark, fontFamily: font }}>#{i + 1}</span>
                    <span style={{ fontFamily: font, fontSize: 13, color: COLORS.textMuted, flex: 1 }}>
                      {dataset.inputNames.map((name, j) => `${name}: ${n.data[j]}`).join(" · ")}
                    </span>
                    <span style={{
                      fontFamily: font,
                      fontSize: 13,
                      fontWeight: 700,
                      color: n.label === "Sí" ? COLORS.accent : COLORS.coral,
                    }}>
                      {n.label === "Sí" ? "Aprobó" : "No aprobó"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reflection */}
            <InfoBox color={COLORS.warm} icon="🤔" style={{ marginBottom: 20 }}>
              <strong>Reflexiona:</strong> ¿Tiene sentido la predicción? Si el estudiante tiene buenas horas de estudio, buena asistencia y buena nota previa, es lógico que apruebe. Si no, probablemente no. El modelo encontró ese patrón en los datos.
            </InfoBox>

            <InfoBox color={COLORS.coral} icon="⚠️" style={{ marginBottom: 20 }}>
              <strong>Recuerda:</strong> El modelo no siempre acierta. Si los datos son pocos o contradictorios, el modelo puede equivocarse. En machine learning, la calidad de los datos es fundamental.
            </InfoBox>

            {/* Actions */}
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 20 }}>
              <Button variant="secondary" onClick={() => { setPredictionResult(null); setStep(4); }}>
                🔄 Probar otro caso
              </Button>
              <Button onClick={() => { handleFinish(); }} color={COLORS.accent}>
                ✅ Completar Fase 1
              </Button>
            </div>
          </Card>

          {/* Phase summary */}
          {isCompleted && (
            <Card hover={false} style={{ marginTop: 24, borderColor: COLORS.accent + "33" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
                <h3 style={{ fontFamily: font, fontSize: 20, fontWeight: 700, color: COLORS.accent, margin: "0 0 8px" }}>
                  ¡Fase 1 completada!
                </h3>
                <p style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, lineHeight: 1.7, maxWidth: 500, margin: "0 auto 20px" }}>
                  Has aprendido a observar datos, identificar entradas y salida, entrenar un modelo y hacer predicciones.
                  Ahora puedes pasar a la Fase 2 donde elegirás tu propio caso.
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, maxWidth: 500, margin: "0 auto 24px" }}>
                  {[
                    "Observar datos",
                    "Identificar entradas/salida",
                    "Entrenar un modelo",
                    "Hacer predicciones",
                    "Analizar resultados",
                  ].map((item, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: COLORS.accent, fontFamily: font }}>
                      <span>✓</span> {item}
                    </div>
                  ))}
                </div>
                <Button onClick={onNext} color={COLORS.purple}>
                  Ir a Fase 2: Casos semilibres →
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
