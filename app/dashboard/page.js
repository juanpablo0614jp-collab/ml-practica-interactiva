"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { COLORS, font, fontDisplay } from "@/lib/theme";
import { Badge, Button, InfoBox } from "@/components/shared/UIComponents";
import { useAuth, AuthGate } from "@/lib/auth-context";
import { getAllWorks, saveWork, parseImportedWorks } from "@/lib/storage";
import WorkDetail from "@/components/dashboard/WorkDetail";

export default function DashboardPage() {
  return (
    <AuthGate>
      <DashboardContent />
    </AuthGate>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const [works, setWorks] = useState([]);
  const [selectedWork, setSelectedWork] = useState(null);
  const [sortField, setSortField] = useState("updatedAt");
  const [sortDir, setSortDir] = useState("desc");
  const [filterName, setFilterName] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [importMsg, setImportMsg] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    setWorks(getAllWorks());
  }, []);

  // Access check
  if (user?.role !== "teacher") {
    return (
      <div style={{ background: COLORS.bg, minHeight: "100vh", fontFamily: font, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ textAlign: "center", maxWidth: 400 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
          <h2 style={{ fontFamily: fontDisplay, fontSize: 28, color: COLORS.white, fontWeight: 400, margin: "0 0 12px" }}>
            Acceso restringido
          </h2>
          <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.7, marginBottom: 24 }}>
            Solo los docentes pueden acceder al dashboard. Vuelve al laboratorio.
          </p>
          <Link href="/laboratorio" style={{ color: COLORS.accent, fontSize: 14, fontFamily: font, fontWeight: 600, textDecoration: "none" }}>
            ← Ir al laboratorio
          </Link>
        </div>
      </div>
    );
  }

  // Import handler
  function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const { works: imported, errors } = parseImportedWorks(ev.target.result);
      let added = 0;
      for (const w of imported) {
        saveWork(w);
        added++;
      }
      setWorks(getAllWorks());
      const msgs = [];
      if (added > 0) msgs.push(`${added} trabajo${added > 1 ? "s" : ""} importado${added > 1 ? "s" : ""}.`);
      if (errors.length > 0) msgs.push(`${errors.length} error${errors.length > 1 ? "es" : ""}: ${errors[0]}`);
      setImportMsg(msgs.join(" "));
      setTimeout(() => setImportMsg(null), 5000);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  // Sort & filter
  function handleSort(field) {
    if (sortField === field) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  const filtered = works.filter(w => {
    if (filterType !== "all" && w.problemType !== filterType) return false;
    if (filterName && !(w.studentName || "").toLowerCase().includes(filterName.toLowerCase())) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    let va, vb;
    switch (sortField) {
      case "studentName": va = (a.studentName || "").toLowerCase(); vb = (b.studentName || "").toLowerCase(); break;
      case "caseName": va = (a.caseName || "").toLowerCase(); vb = (b.caseName || "").toLowerCase(); break;
      case "dataCount": va = a.dataCount || a.trainingData?.length || 0; vb = b.dataCount || b.trainingData?.length || 0; break;
      case "accuracy":
        va = a.metrics?.accuracy ?? a.metrics?.r2 ?? -1;
        vb = b.metrics?.accuracy ?? b.metrics?.r2 ?? -1;
        break;
      case "updatedAt": default: va = a.updatedAt || ""; vb = b.updatedAt || ""; break;
    }
    if (va < vb) return sortDir === "asc" ? -1 : 1;
    if (va > vb) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  // Stats
  const totalWorks = works.length;
  const classCount = works.filter(w => w.problemType === "classification").length;
  const regCount = works.filter(w => w.problemType === "regression").length;
  const avgAccuracy = works.length > 0
    ? works.reduce((s, w) => s + (w.metrics?.accuracy ?? w.metrics?.r2 ?? 0), 0) / works.length
    : 0;

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", fontFamily: font }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40, flexWrap: "wrap", gap: 16 }}>
          <div>
            <Link href="/laboratorio" style={{ color: COLORS.textMuted, fontSize: 13, textDecoration: "none", fontFamily: font, display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
              ← Volver al laboratorio
            </Link>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <h1 style={{ fontFamily: fontDisplay, fontSize: "clamp(28px, 4vw, 40px)", color: COLORS.white, fontWeight: 400, margin: 0 }}>
                Dashboard del Docente
              </h1>
              <Badge color={COLORS.purple}>Docente</Badge>
            </div>
          </div>
        </div>

        {/* Import zone */}
        <div style={{
          background: COLORS.purple + "08",
          border: `1px dashed ${COLORS.purple}33`,
          borderRadius: 16,
          padding: "20px 24px",
          marginBottom: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.purple, marginBottom: 4 }}>
              Importar trabajos de estudiantes
            </div>
            <div style={{ fontSize: 13, color: COLORS.textMuted }}>
              Acepta archivos .json exportados por los estudiantes (un trabajo o varios).
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <input
              ref={fileRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              style={{ display: "none" }}
            />
            <Button onClick={() => fileRef.current?.click()} color={COLORS.purple} style={{ padding: "10px 20px", fontSize: 14 }}>
              📥 Importar archivo .json
            </Button>
          </div>
        </div>

        {importMsg && (
          <InfoBox color={COLORS.accent} icon="✅" style={{ marginBottom: 20 }}>
            {importMsg}
          </InfoBox>
        )}

        {/* Stats row */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 16,
          marginBottom: 32,
        }}>
          {[
            { label: "Total trabajos", value: totalWorks, color: COLORS.white },
            { label: "Clasificación", value: classCount, color: COLORS.blue },
            { label: "Regresión", value: regCount, color: COLORS.accent },
            { label: "Precisión promedio", value: totalWorks > 0 ? Math.round(avgAccuracy * 100) + "%" : "—", color: COLORS.warm },
          ].map((s, i) => (
            <div key={i} style={{
              background: COLORS.surface,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 14,
              padding: "20px",
            }}>
              <div style={{ fontSize: 11, color: COLORS.textDark, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {s.label}
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color, fontFamily: font, marginTop: 4 }}>
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Filtrar por nombre..."
            value={filterName}
            onChange={(e) => setFilterName(e.target.value)}
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.surface,
              color: COLORS.white,
              fontFamily: font,
              fontSize: 13,
              outline: "none",
              minWidth: 200,
            }}
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.surface,
              color: COLORS.white,
              fontFamily: font,
              fontSize: 13,
              outline: "none",
            }}
          >
            <option value="all">Todos los tipos</option>
            <option value="classification">Clasificación</option>
            <option value="regression">Regresión</option>
          </select>
          <span style={{ fontSize: 12, color: COLORS.textDark }}>
            {sorted.length} de {works.length} trabajos
          </span>
        </div>

        {/* Works table */}
        {sorted.length === 0 ? (
          <div style={{
            background: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 16,
            padding: "60px 24px",
            textAlign: "center",
          }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📂</div>
            <p style={{ fontSize: 15, color: COLORS.textMuted }}>
              {works.length === 0
                ? "No hay trabajos aún. Importa archivos .json de los estudiantes."
                : "No se encontraron trabajos con esos filtros."}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 4px", fontFamily: font }}>
              <thead>
                <tr>
                  {[
                    { key: "studentName", label: "Estudiante" },
                    { key: "caseName", label: "Caso" },
                    { key: null, label: "Tipo" },
                    { key: "dataCount", label: "Datos" },
                    { key: "accuracy", label: "Precisión" },
                    { key: "updatedAt", label: "Fecha" },
                    { key: null, label: "" },
                  ].map((col, i) => (
                    <th
                      key={i}
                      onClick={col.key ? () => handleSort(col.key) : undefined}
                      style={{
                        padding: "10px 12px",
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        color: sortField === col.key ? COLORS.accent : COLORS.textDark,
                        textAlign: "left",
                        cursor: col.key ? "pointer" : "default",
                        userSelect: "none",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {col.label}
                      {sortField === col.key && (
                        <span style={{ marginLeft: 4 }}>{sortDir === "asc" ? "↑" : "↓"}</span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map(w => {
                  const metric = w.metrics?.accuracy ?? w.metrics?.r2 ?? null;
                  const pct = metric != null ? Math.round(metric * 100) : null;
                  return (
                    <tr
                      key={w.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedWork(w)}
                    >
                      <td style={rowTd}>{w.studentName || "—"}</td>
                      <td style={{ ...rowTd, color: COLORS.white, fontWeight: 600 }}>{w.caseName || "—"}</td>
                      <td style={rowTd}>
                        <Badge color={w.problemType === "classification" ? COLORS.blue : COLORS.accent}>
                          {w.problemType === "classification" ? "Clasif." : "Regresión"}
                        </Badge>
                      </td>
                      <td style={rowTd}>{w.dataCount || w.trainingData?.length || 0}</td>
                      <td style={rowTd}>
                        {pct != null ? (
                          <span style={{ fontWeight: 700, color: pct >= 70 ? COLORS.accent : pct >= 40 ? COLORS.warm : COLORS.coral }}>
                            {pct}%
                          </span>
                        ) : "—"}
                      </td>
                      <td style={{ ...rowTd, fontSize: 12 }}>
                        {w.updatedAt ? new Date(w.updatedAt).toLocaleDateString("es") : "—"}
                      </td>
                      <td style={{ ...rowTd, borderRadius: "0 8px 8px 0" }}>
                        <span style={{ color: COLORS.accent, fontWeight: 600, fontSize: 13 }}>Ver →</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Work detail modal */}
      {selectedWork && (
        <WorkDetail work={selectedWork} onClose={() => setSelectedWork(null)} />
      )}
    </div>
  );
}

const rowTd = {
  padding: "12px",
  fontSize: 14,
  color: COLORS.text,
  background: COLORS.surface,
  borderTop: `1px solid ${COLORS.border}`,
  borderBottom: `1px solid ${COLORS.border}`,
};
