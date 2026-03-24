"use client";
import { useState } from "react";
import Link from "next/link";
import { COLORS, font, fontDisplay } from "@/lib/theme";
import { Badge, Button, InfoBox } from "@/components/shared/UIComponents";
import { useAuth, AuthGate } from "@/lib/auth-context";
import { saveWork as persistWork, getWorkById } from "@/lib/storage";
import Phase1Guided from "@/components/lab/Phase1Guided";
import Phase2SemiFree from "@/components/lab/Phase2SemiFree";
import Phase3Custom from "@/components/lab/Phase3Custom";
import MyWorks from "@/components/lab/MyWorks";

const phases = [
  {
    id: 1,
    title: "Caso guiado",
    subtitle: "Aprende paso a paso",
    icon: "🎯",
    color: COLORS.blue,
    description: "Trabaja con un ejemplo preparado para entender cómo funciona el machine learning desde cero.",
  },
  {
    id: 2,
    title: "Casos semilibres",
    subtitle: "Elige y experimenta",
    icon: "🧪",
    color: COLORS.purple,
    description: "Elige entre varios casos y aplica lo aprendido con mayor autonomía.",
  },
  {
    id: 3,
    title: "Caso propio",
    subtitle: "Crea tu ejercicio",
    icon: "🚀",
    color: COLORS.warm,
    description: "Define tu propio problema de machine learning desde cero.",
  },
];

export default function LaboratorioPage() {
  return (
    <AuthGate>
      <LaboratorioContent />
    </AuthGate>
  );
}

function LaboratorioContent() {
  const { user, logout } = useAuth();
  const [currentPhase, setCurrentPhase] = useState(0); // 0 = menu, 1-3 = phases
  const [completedPhases, setCompletedPhases] = useState(new Set());
  const [showMyWorks, setShowMyWorks] = useState(false);
  const [loadedWork, setLoadedWork] = useState(null);

  function completePhase(phaseId) {
    setCompletedPhases(prev => new Set([...prev, phaseId]));
  }

  function goToNextPhase() {
    if (currentPhase < 3) {
      setCurrentPhase(currentPhase + 1);
    } else {
      setCurrentPhase(0);
    }
  }

  function handleSaveWork(workData) {
    const now = new Date().toISOString();
    const work = {
      ...workData,
      id: loadedWork?.id || crypto.randomUUID(),
      studentName: user.name,
      studentId: user.id,
      createdAt: loadedWork?.createdAt || now,
      updatedAt: now,
    };
    persistWork(work);
    setLoadedWork(work);
  }

  function handleOpenWork(workId) {
    const work = getWorkById(workId);
    if (work) {
      setLoadedWork(work);
      setShowMyWorks(false);
      setCurrentPhase(3);
    }
  }

  // My Works view
  if (showMyWorks) {
    return (
      <MyWorks
        onBack={() => setShowMyWorks(false)}
        onOpen={handleOpenWork}
      />
    );
  }

  if (currentPhase === 0) {
    return (
      <PhaseSelector
        phases={phases}
        completedPhases={completedPhases}
        onSelect={(id) => { setLoadedWork(null); setCurrentPhase(id); }}
        user={user}
        onLogout={logout}
        onShowMyWorks={() => setShowMyWorks(true)}
      />
    );
  }

  const PhaseComponent = [null, Phase1Guided, Phase2SemiFree, Phase3Custom][currentPhase];

  const phase3Props = currentPhase === 3
    ? { savedWork: loadedWork, onSave: handleSaveWork }
    : {};

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", fontFamily: font }}>
      {/* Top bar */}
      <div style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: COLORS.bg + "ee",
        backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${COLORS.border}`,
        padding: "12px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button
            onClick={() => { setCurrentPhase(0); setLoadedWork(null); }}
            style={{
              background: "none",
              border: `1px solid ${COLORS.border}`,
              borderRadius: 8,
              padding: "6px 12px",
              color: COLORS.textMuted,
              cursor: "pointer",
              fontFamily: font,
              fontSize: 13,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            ← Fases
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 20 }}>{phases[currentPhase - 1].icon}</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.white }}>
                Fase {currentPhase}: {phases[currentPhase - 1].title}
              </div>
              <div style={{ fontSize: 11, color: COLORS.textMuted }}>
                {phases[currentPhase - 1].subtitle}
              </div>
            </div>
          </div>
        </div>

        {/* Phase dots */}
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {phases.map((p) => (
            <button
              key={p.id}
              onClick={() => { setLoadedWork(null); setCurrentPhase(p.id); }}
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                border: currentPhase === p.id ? `2px solid ${p.color}` : `1px solid ${COLORS.border}`,
                background: completedPhases.has(p.id) ? p.color + "33" : currentPhase === p.id ? p.color + "22" : "transparent",
                color: completedPhases.has(p.id) ? p.color : currentPhase === p.id ? p.color : COLORS.textDark,
                fontSize: 12,
                fontWeight: 700,
                fontFamily: font,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {completedPhases.has(p.id) ? "✓" : p.id}
            </button>
          ))}
        </div>
      </div>

      {/* Phase content */}
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 24px 80px" }}>
        <PhaseComponent
          onComplete={() => completePhase(currentPhase)}
          onNext={goToNextPhase}
          isCompleted={completedPhases.has(currentPhase)}
          {...phase3Props}
        />
      </div>
    </div>
  );
}

function PhaseSelector({ phases, completedPhases, onSelect, user, onLogout, onShowMyWorks }) {
  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", fontFamily: font }}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px" }}>
        {/* Header with user info */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
          <Link href="/" style={{ color: COLORS.textMuted, fontSize: 13, textDecoration: "none", fontFamily: font, display: "inline-flex", alignItems: "center", gap: 6 }}>
            ← Volver a la guía
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {user?.role === "student" && (
              <button
                onClick={onShowMyWorks}
                style={{
                  background: COLORS.warm + "11",
                  border: `1px solid ${COLORS.warm}33`,
                  borderRadius: 8,
                  padding: "6px 14px",
                  color: COLORS.warm,
                  cursor: "pointer",
                  fontFamily: font,
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                📁 Mis trabajos
              </button>
            )}
            {user?.role === "teacher" && (
              <Link
                href="/dashboard"
                style={{
                  background: COLORS.purple + "11",
                  border: `1px solid ${COLORS.purple}33`,
                  borderRadius: 8,
                  padding: "6px 14px",
                  color: COLORS.purple,
                  textDecoration: "none",
                  fontFamily: font,
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                📊 Dashboard docente
              </Link>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, color: COLORS.textMuted }}>
                {user?.role === "teacher" ? "👨‍🏫" : "🎓"} {user?.name}
              </span>
              <button
                onClick={onLogout}
                style={{
                  background: "none",
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 6,
                  padding: "4px 10px",
                  color: COLORS.textDark,
                  cursor: "pointer",
                  fontFamily: font,
                  fontSize: 11,
                }}
              >
                Cambiar
              </button>
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <Badge color={COLORS.warm}>Laboratorio de Machine Learning</Badge>
          <h1 style={{ fontFamily: fontDisplay, fontSize: "clamp(32px, 5vw, 52px)", color: COLORS.white, fontWeight: 400, lineHeight: 1.15, margin: "24px 0 0" }}>
            Tu práctica interactiva
          </h1>
          <p style={{ fontFamily: font, fontSize: 17, color: COLORS.textMuted, maxWidth: 540, margin: "20px auto 0", lineHeight: 1.7 }}>
            Avanza por 3 fases progresivas. En cada una ganarás más autonomía para trabajar con modelos de machine learning.
          </p>
        </div>

        {/* Learning types intro */}
        <InfoBox color={COLORS.accent} icon="🧠" style={{ marginBottom: 40, maxWidth: 700, marginLeft: "auto", marginRight: "auto" }}>
          En estas prácticas explorarás los 3 tipos principales de aprendizaje automático: <strong>supervisado</strong> (con etiquetas), <strong>no supervisado</strong> (sin etiquetas, descubriendo patrones) y <strong>por refuerzo</strong> (aprendiendo de recompensas). Cada fase te lo enseñará de forma progresiva.
        </InfoBox>

        {/* Phase cards */}
        <div style={{ display: "grid", gap: 24 }}>
          {phases.map((phase, i) => {
            const isCompleted = completedPhases.has(phase.id);
            const isAvailable = true;

            return (
              <div
                key={phase.id}
                onClick={() => isAvailable && onSelect(phase.id)}
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${isCompleted ? phase.color + "44" : COLORS.border}`,
                  borderRadius: 20,
                  padding: "36px 32px",
                  cursor: isAvailable ? "pointer" : "default",
                  transition: "all 0.3s",
                  display: "grid",
                  gridTemplateColumns: "auto 1fr auto",
                  alignItems: "center",
                  gap: 28,
                  opacity: isAvailable ? 1 : 0.5,
                }}
                onMouseEnter={isAvailable ? (e) => {
                  e.currentTarget.style.borderColor = phase.color + "66";
                  e.currentTarget.style.transform = "translateY(-2px)";
                } : undefined}
                onMouseLeave={isAvailable ? (e) => {
                  e.currentTarget.style.borderColor = isCompleted ? phase.color + "44" : COLORS.border;
                  e.currentTarget.style.transform = "translateY(0)";
                } : undefined}
              >
                <div style={{
                  width: 64,
                  height: 64,
                  borderRadius: 16,
                  background: phase.color + "11",
                  border: `1px solid ${phase.color}33`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28,
                }}>
                  {isCompleted ? "✅" : phase.icon}
                </div>

                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: phase.color, fontFamily: font, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                      Fase {phase.id}
                    </span>
                    {isCompleted && (
                      <span style={{ fontSize: 11, color: COLORS.accent, fontFamily: font, fontWeight: 600 }}>Completada</span>
                    )}
                  </div>
                  <h3 style={{ fontFamily: font, fontSize: 20, fontWeight: 700, color: COLORS.white, margin: "0 0 6px" }}>
                    {phase.title}
                  </h3>
                  <p style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, lineHeight: 1.6, margin: 0 }}>
                    {phase.description}
                  </p>
                </div>

                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={phase.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </div>
            );
          })}
        </div>

        {/* Types of learning summary */}
        <div style={{ marginTop: 48, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          {[
            { icon: "🏷️", title: "Aprendizaje supervisado", desc: "Le damos al modelo ejemplos con la respuesta correcta. Aprende a predecir etiquetas o números.", color: COLORS.blue, examples: "Clasificación, Regresión" },
            { icon: "🔍", title: "Aprendizaje no supervisado", desc: "El modelo encuentra patrones por sí mismo, sin que le digamos las respuestas.", color: COLORS.purple, examples: "Agrupamiento (clustering)" },
            { icon: "🎮", title: "Aprendizaje por refuerzo", desc: "El modelo aprende probando acciones y recibiendo recompensas o penalizaciones.", color: COLORS.warm, examples: "Agentes, juegos, robots" },
          ].map((type, i) => (
            <div key={i} style={{
              background: COLORS.surface,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 14,
              padding: "24px 20px",
              borderTop: `3px solid ${type.color}33`,
            }}>
              <div style={{ fontSize: 24, marginBottom: 10 }}>{type.icon}</div>
              <h4 style={{ fontFamily: font, fontSize: 14, fontWeight: 700, color: type.color, margin: "0 0 8px" }}>{type.title}</h4>
              <p style={{ fontFamily: font, fontSize: 13, color: COLORS.textMuted, lineHeight: 1.6, margin: "0 0 8px" }}>{type.desc}</p>
              <span style={{ fontFamily: font, fontSize: 11, color: COLORS.textDark }}>{type.examples}</span>
            </div>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: 48 }}>
          <p style={{ fontFamily: font, fontSize: 13, color: COLORS.textDark }}>
            Clase Virtual · Introducción a Machine Learning · 2026
          </p>
        </div>
      </div>
    </div>
  );
}
