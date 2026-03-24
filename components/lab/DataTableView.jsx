"use client";
import { useState } from "react";
import { COLORS, font } from "@/lib/theme";

export default function DataTableView({ inputNames, outputName, data, type, highlightInputs = true }) {
  const [highlighted, setHighlighted] = useState(null);
  const hasOutput = type !== "clustering";
  const allColumns = hasOutput ? [...inputNames, outputName] : inputNames;

  return (
    <div style={{ overflowX: "auto" }}>
      {/* Legend */}
      <div style={{ display: "flex", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 10, height: 10, borderRadius: 3, background: COLORS.blue + "44", border: `1px solid ${COLORS.blue}` }} />
          <span style={{ fontFamily: font, fontSize: 12, color: COLORS.textMuted }}>Entradas</span>
        </div>
        {hasOutput && (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: COLORS.accent + "44", border: `1px solid ${COLORS.accent}` }} />
            <span style={{ fontFamily: font, fontSize: 12, color: COLORS.textMuted }}>Salida</span>
          </div>
        )}
      </div>

      <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 3px", fontFamily: font }}>
        <thead>
          <tr>
            <th style={{
              padding: "8px 12px",
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: COLORS.textDark,
              textAlign: "left",
            }}>
              #
            </th>
            {allColumns.map((col, ci) => {
              const isOutput = hasOutput && ci === inputNames.length;
              return (
                <th
                  key={ci}
                  style={{
                    padding: "8px 12px",
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: isOutput ? COLORS.accent : COLORS.blue,
                    textAlign: isOutput ? "center" : "left",
                    cursor: "pointer",
                    transition: "background 0.2s",
                    background: highlighted === ci ? (isOutput ? COLORS.accent + "0A" : COLORS.blue + "0A") : "transparent",
                    borderRadius: 4,
                  }}
                  onMouseEnter={() => setHighlighted(ci)}
                  onMouseLeave={() => setHighlighted(null)}
                >
                  {col}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {data.map((row, ri) => {
            const inputs = row.inputs;
            const output = row.output;
            const allValues = hasOutput ? [...inputs, output] : inputs;

            return (
              <tr key={ri}>
                <td style={{
                  padding: "10px 12px",
                  fontSize: 12,
                  color: COLORS.textDark,
                  borderRadius: "6px 0 0 6px",
                  background: COLORS.surfaceLight,
                }}>
                  {ri + 1}
                </td>
                {allValues.map((cell, ci) => {
                  const isOutput = hasOutput && ci === inputNames.length;
                  const isLastCol = ci === allValues.length - 1;
                  let cellColor = COLORS.text;
                  if (isOutput && type === "classification") {
                    // Color by label
                    const labels = [...new Set(data.map(d => d.output))];
                    const labelIndex = labels.indexOf(cell);
                    const labelColors = [COLORS.accent, COLORS.coral, COLORS.purple, COLORS.warm];
                    cellColor = labelColors[labelIndex % labelColors.length];
                  } else if (isOutput && type === "regression") {
                    cellColor = COLORS.accent;
                  }

                  return (
                    <td
                      key={ci}
                      style={{
                        padding: "10px 12px",
                        fontSize: 14,
                        fontWeight: isOutput ? 700 : 600,
                        color: cellColor,
                        textAlign: isOutput ? "center" : "left",
                        background: highlighted === ci
                          ? (isOutput ? COLORS.accent + "0D" : COLORS.blue + "0D")
                          : COLORS.surfaceLight,
                        transition: "background 0.2s",
                        borderRadius: isLastCol ? "0 6px 6px 0" : 0,
                      }}
                    >
                      {typeof cell === "number" ? cell : cell}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
