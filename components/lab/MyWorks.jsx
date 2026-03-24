"use client";
import { useState, useEffect } from "react";
import { COLORS, font, fontDisplay } from "@/lib/theme";
import { Badge, Button, Card, InfoBox } from "@/components/shared/UIComponents";
import { useAuth } from "@/lib/auth-context";
import { getWorksByStudent, deleteWork, exportWork, exportAllWorks } from "@/lib/storage";

export default function MyWorks({ onBack, onOpen }) {
  const { user } = useAuth();
  const [works, setWorks] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    if (user) setWorks(getWorksByStudent(user.id));
  }, [user]);

  function handleDelete(id) {
    deleteWork(id);
    setWorks(prev => prev.filter(w => w.id !== id));
    setConfirmDelete(null);
  }

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", fontFamily: font }}>
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "48px 24px" }}>
        <div style={{ marginBottom: 16 }}>
          <button onClick={onBack} style={{ background: "none", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "6px 12px", color: COLORS.textMuted, cursor: "pointer", fontFamily: font, fontSize: 13 }}>
            ← Volver a las fases
          </button>
        </div>

        <div style={{ marginBottom: 40 }}>
          <Badge color={COLORS.warm}>Mis trabajos</Badge>
          <h1 style={{ fontFamily: fontDisplay, fontSize: "clamp(24px, 4vw, 36px)", color: COLORS.white, fontWeight: 400, margin: "16px 0 8px" }}>
            Trabajos guardados
          </h1>
          <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.7 }}>
            Aquí puedes ver, abrir y exportar tus trabajos de la Fase 3.
          </p>
        </div>

        {works.length === 0 ? (
          <Card hover={false}>
            <div style={{ textAlign: "center", padding: "40px 20px" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📂</div>
              <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.7 }}>
                No tienes trabajos guardados aún. Ve a la <strong style={{ color: COLORS.warm }}>Fase 3</strong> para crear tu primer caso de ML y guardarlo.
              </p>
            </div>
          </Card>
        ) : (
          <>
            {works.length > 1 && (
              <div style={{ marginBottom: 20, display: "flex", justifyContent: "flex-end" }}>
                <Button variant="secondary" onClick={() => exportAllWorks(works)}>
                  📥 Exportar todos ({works.length})
                </Button>
              </div>
            )}

            <div style={{ display: "grid", gap: 16 }}>
              {works.map(w => (
                <Card key={w.id} hover={false} style={{ borderColor: COLORS.border }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                        <h3 style={{ fontSize: 17, fontWeight: 700, color: COLORS.white, margin: 0 }}>
                          {w.caseName || "Sin nombre"}
                        </h3>
                        <Badge color={w.problemType === "classification" ? COLORS.blue : COLORS.accent}>
                          {w.problemType === "classification" ? "Clasificación" : "Regresión"}
                        </Badge>
                      </div>

                      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", fontSize: 13, color: COLORS.textMuted }}>
                        <span>{w.dataCount || w.trainingData?.length || 0} datos</span>
                        {w.metrics?.accuracy != null && (
                          <span>Precisión: <strong style={{ color: COLORS.accent }}>{Math.round(w.metrics.accuracy * 100)}%</strong></span>
                        )}
                        {w.metrics?.r2 != null && (
                          <span>R²: <strong style={{ color: COLORS.accent }}>{Math.round(w.metrics.r2 * 100)}%</strong></span>
                        )}
                        <span>{w.trainingStatus === "trained" ? "Entrenado" : "Sin entrenar"}</span>
                      </div>

                      {w.updatedAt && (
                        <div style={{ fontSize: 11, color: COLORS.textDark, marginTop: 6 }}>
                          Guardado: {new Date(w.updatedAt).toLocaleString("es")}
                        </div>
                      )}
                    </div>

                    <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                      <Button onClick={() => onOpen(w.id)} color={COLORS.accent} style={{ padding: "10px 20px", fontSize: 13 }}>
                        Abrir
                      </Button>
                      <Button variant="secondary" onClick={() => exportWork(w)} style={{ padding: "10px 16px", fontSize: 13 }}>
                        Exportar
                      </Button>
                      {confirmDelete === w.id ? (
                        <div style={{ display: "flex", gap: 4 }}>
                          <Button variant="secondary" onClick={() => handleDelete(w.id)} style={{ padding: "10px 14px", fontSize: 13, color: COLORS.coral, borderColor: COLORS.coral + "44" }}>
                            Sí, eliminar
                          </Button>
                          <Button variant="secondary" onClick={() => setConfirmDelete(null)} style={{ padding: "10px 14px", fontSize: 13 }}>
                            No
                          </Button>
                        </div>
                      ) : (
                        <Button variant="secondary" onClick={() => setConfirmDelete(w.id)} style={{ padding: "10px 14px", fontSize: 13, color: COLORS.coral }}>
                          Eliminar
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
