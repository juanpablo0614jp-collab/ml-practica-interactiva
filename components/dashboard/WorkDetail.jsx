"use client";
import { COLORS, font, fontDisplay } from "@/lib/theme";
import { Badge, Button } from "@/components/shared/UIComponents";

export default function WorkDetail({ work, onClose }) {
  if (!work) return null;

  const metricValue = work.problemType === "classification"
    ? work.metrics?.accuracy
    : work.metrics?.r2;
  const metricLabel = work.problemType === "classification" ? "Precisión" : "R² (ajuste)";
  const metricPct = metricValue != null ? Math.round(metricValue * 100) : null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 20,
          padding: "32px",
          maxWidth: 700,
          width: "100%",
          maxHeight: "85vh",
          overflowY: "auto",
          fontFamily: font,
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <h2 style={{ fontFamily: fontDisplay, fontSize: 28, color: COLORS.white, fontWeight: 400, margin: "0 0 8px" }}>
              {work.caseName || "Sin nombre"}
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <Badge color={work.problemType === "classification" ? COLORS.blue : COLORS.accent}>
                {work.problemType === "classification" ? "Clasificación" : "Regresión"}
              </Badge>
              <span style={{ fontSize: 13, color: COLORS.textMuted }}>
                por {work.studentName || "Anónimo"}
              </span>
              {work.updatedAt && (
                <span style={{ fontSize: 11, color: COLORS.textDark }}>
                  {new Date(work.updatedAt).toLocaleString("es")}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: `1px solid ${COLORS.border}`,
              borderRadius: 8,
              padding: "6px 12px",
              color: COLORS.textMuted,
              cursor: "pointer",
              fontFamily: font,
              fontSize: 18,
            }}
          >
            ×
          </button>
        </div>

        {/* Summary */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
          gap: 12,
          marginBottom: 24,
        }}>
          {metricPct != null && (
            <div style={{ background: COLORS.bg, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {metricLabel}
              </div>
              <div style={{
                fontSize: 28, fontWeight: 800, fontFamily: font, marginTop: 4,
                color: metricPct >= 70 ? COLORS.accent : metricPct >= 40 ? COLORS.warm : COLORS.coral,
              }}>
                {metricPct}%
              </div>
            </div>
          )}
          <div style={{ background: COLORS.bg, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Datos</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.blue, fontFamily: font, marginTop: 4 }}>
              {work.dataCount || work.trainingData?.length || 0}
            </div>
          </div>
          <div style={{ background: COLORS.bg, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Estado</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: work.trainingStatus === "trained" ? COLORS.accent : COLORS.warm, fontFamily: font, marginTop: 8 }}>
              {work.trainingStatus === "trained" ? "Entrenado" : "Sin entrenar"}
            </div>
          </div>
        </div>

        {/* Variables */}
        <div style={{ marginBottom: 24 }}>
          <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.blue, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Variables de entrada
          </h4>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {(work.inputVariables || []).map((v, i) => (
              <div key={i} style={{
                background: COLORS.bg,
                border: `1px solid ${COLORS.blue}22`,
                borderRadius: 8,
                padding: "8px 14px",
                fontSize: 13,
                color: COLORS.text,
              }}>
                <strong style={{ color: COLORS.blue }}>{v.name}</strong>
                <span style={{ color: COLORS.textDark, marginLeft: 6 }}>({v.min} – {v.max})</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.accent, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Variable de salida
          </h4>
          <div style={{ fontSize: 14, color: COLORS.white }}>
            {work.outputVariable || "—"}
            {work.outputLabels?.length > 0 && (
              <span style={{ color: COLORS.textMuted, marginLeft: 8 }}>
                ({work.outputLabels.join(", ")})
              </span>
            )}
          </div>
        </div>

        {/* Data preview */}
        {work.trainingData?.length > 0 && (
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.warm, margin: "0 0 12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Datos de entrenamiento (primeros 20)
            </h4>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 3px", fontFamily: font }}>
                <thead>
                  <tr>
                    <th style={thStyle}>#</th>
                    {(work.inputVariables || []).map((v, i) => (
                      <th key={i} style={{ ...thStyle, color: COLORS.blue }}>{v.name}</th>
                    ))}
                    <th style={{ ...thStyle, color: COLORS.accent, textAlign: "center" }}>
                      {work.outputVariable || "Salida"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {work.trainingData.slice(0, 20).map((row, ri) => (
                    <tr key={ri}>
                      <td style={tdStyle}>{ri + 1}</td>
                      {(row.inputs || []).map((val, ci) => (
                        <td key={ci} style={tdStyle}>{val}</td>
                      ))}
                      <td style={{ ...tdStyle, fontWeight: 700, color: COLORS.accent, textAlign: "center" }}>
                        {row.output}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {work.trainingData.length > 20 && (
                <div style={{ fontSize: 12, color: COLORS.textDark, textAlign: "center", padding: "8px 0" }}>
                  Mostrando 20 de {work.trainingData.length} filas.
                </div>
              )}
            </div>
          </div>
        )}

        <div style={{ marginTop: 24, textAlign: "center" }}>
          <Button variant="secondary" onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    </div>
  );
}

const thStyle = {
  padding: "8px 10px",
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: COLORS.textDark,
  textAlign: "left",
};

const tdStyle = {
  padding: "8px 10px",
  fontSize: 13,
  color: COLORS.text,
  background: COLORS.surfaceLight,
};
