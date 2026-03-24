"use client";
import { useState } from "react";
import { COLORS, font, fontDisplay } from "@/lib/theme";
import { Button, Card } from "@/components/shared/UIComponents";

const TEACHER_KEY = "docente2026";

const roles = [
  { key: "student", label: "Estudiante", icon: "🎓", desc: "Aprende ML con ejercicios interactivos y guarda tus trabajos." },
  { key: "teacher", label: "Docente", icon: "👨‍🏫", desc: "Accede al dashboard para ver los trabajos de tus estudiantes." },
];

export default function RoleSelector({ onLogin }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [teacherKey, setTeacherKey] = useState("");
  const [error, setError] = useState("");

  function handleContinue() {
    if (!name.trim()) { setError("Escribe tu nombre para continuar."); return; }
    if (!role) { setError("Selecciona tu rol."); return; }
    if (role === "teacher" && teacherKey !== TEACHER_KEY) {
      setError("La clave de docente es incorrecta."); return;
    }
    onLogin({ name: name.trim(), id: crypto.randomUUID(), role });
  }

  return (
    <div style={{
      background: COLORS.bg,
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: font,
      padding: 24,
    }}>
      <div style={{ maxWidth: 480, width: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🧠</div>
          <h1 style={{
            fontFamily: fontDisplay,
            fontSize: "clamp(28px, 5vw, 40px)",
            color: COLORS.white,
            fontWeight: 400,
            margin: "0 0 12px",
          }}>
            Antes de comenzar
          </h1>
          <p style={{ fontSize: 15, color: COLORS.textMuted, lineHeight: 1.7 }}>
            Dinos tu nombre y cómo usarás la plataforma.
          </p>
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, display: "block", marginBottom: 8 }}>
            Tu nombre
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(""); }}
            placeholder="Ej: María, Juan, Profe García..."
            onKeyDown={(e) => e.key === "Enter" && handleContinue()}
            style={{
              width: "100%",
              padding: "14px 18px",
              borderRadius: 12,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.surface,
              color: COLORS.white,
              fontFamily: font,
              fontSize: 15,
              outline: "none",
            }}
          />
        </div>

        <div style={{ marginBottom: 28 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, display: "block", marginBottom: 12 }}>
            Tu rol
          </label>
          <div style={{ display: "grid", gap: 12 }}>
            {roles.map(r => (
              <div
                key={r.key}
                onClick={() => { setRole(r.key); setError(""); }}
                style={{
                  background: role === r.key ? COLORS.accent + "0D" : COLORS.surface,
                  border: `2px solid ${role === r.key ? COLORS.accent : COLORS.border}`,
                  borderRadius: 14,
                  padding: "18px 20px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                <span style={{ fontSize: 32 }}>{r.icon}</span>
                <div>
                  <div style={{
                    fontSize: 16, fontWeight: 700,
                    color: role === r.key ? COLORS.accent : COLORS.white,
                  }}>
                    {r.label}
                  </div>
                  <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.5, marginTop: 2 }}>
                    {r.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {role === "teacher" && (
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: COLORS.purple, display: "block", marginBottom: 8 }}>
              Clave de docente
            </label>
            <input
              type="password"
              value={teacherKey}
              onChange={(e) => { setTeacherKey(e.target.value); setError(""); }}
              placeholder="Ingresa la clave proporcionada"
              onKeyDown={(e) => e.key === "Enter" && handleContinue()}
              style={{
                width: "100%",
                padding: "14px 18px",
                borderRadius: 12,
                border: `1px solid ${COLORS.purple}33`,
                background: COLORS.surface,
                color: COLORS.white,
                fontFamily: font,
                fontSize: 15,
                outline: "none",
              }}
            />
          </div>
        )}

        {error && (
          <div style={{
            fontSize: 13, color: COLORS.coral,
            background: COLORS.coral + "11",
            border: `1px solid ${COLORS.coral}22`,
            borderRadius: 10, padding: "10px 14px",
            marginBottom: 16,
          }}>
            {error}
          </div>
        )}

        <Button
          onClick={handleContinue}
          color={COLORS.accent}
          style={{ width: "100%", justifyContent: "center", fontSize: 16, padding: "16px 32px" }}
        >
          Continuar
        </Button>
      </div>
    </div>
  );
}
