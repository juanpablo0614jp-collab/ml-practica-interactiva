import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#0A0E1A",
  surface: "#111827",
  surfaceLight: "#1A2236",
  accent: "#6EE7B7",
  accentDim: "#34D399",
  accentGlow: "rgba(110, 231, 183, 0.15)",
  warm: "#FBBF24",
  warmDim: "#F59E0B",
  coral: "#FB7185",
  purple: "#A78BFA",
  blue: "#60A5FA",
  text: "#E5E7EB",
  textMuted: "#9CA3AF",
  textDark: "#6B7280",
  white: "#F9FAFB",
  border: "rgba(255,255,255,0.06)",
};

const font = `'DM Sans', sans-serif`;
const fontDisplay = `'Instrument Serif', serif`;

function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

function FadeIn({ children, delay = 0, style = {}, className = "" }) {
  const [ref, visible] = useInView(0.1);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(32px)",
        transition: `opacity 0.7s ease ${delay}s, transform 0.7s ease ${delay}s`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Badge({ children, color = COLORS.accent }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "4px 14px",
        borderRadius: 100,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: color,
        border: `1px solid ${color}33`,
        background: `${color}11`,
        fontFamily: font,
      }}
    >
      {children}
    </span>
  );
}

function SectionTitle({ badge, title, subtitle, align = "center" }) {
  return (
    <div style={{ textAlign: align, marginBottom: 48 }}>
      {badge && (
        <div style={{ marginBottom: 16 }}>
          <Badge>{badge}</Badge>
        </div>
      )}
      <h2
        style={{
          fontFamily: fontDisplay,
          fontSize: "clamp(28px, 4vw, 44px)",
          color: COLORS.white,
          fontWeight: 400,
          lineHeight: 1.2,
          margin: 0,
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          style={{
            fontFamily: font,
            fontSize: 17,
            color: COLORS.textMuted,
            maxWidth: 600,
            margin: align === "center" ? "16px auto 0" : "16px 0 0",
            lineHeight: 1.7,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* ─── HERO ─── */
function Hero() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setTimeout(() => setLoaded(true), 100); }, []);

  return (
    <section
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        padding: "80px 24px 60px",
      }}
    >
      {/* Mesh gradient bg */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(ellipse 60% 50% at 20% 30%, rgba(110,231,183,0.08) 0%, transparent 70%),
            radial-gradient(ellipse 50% 40% at 80% 60%, rgba(167,139,250,0.06) 0%, transparent 70%),
            radial-gradient(ellipse 40% 50% at 50% 80%, rgba(251,191,36,0.04) 0%, transparent 70%),
            ${COLORS.bg}
          `,
        }}
      />
      {/* Grid pattern */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      <div
        style={{
          position: "relative",
          maxWidth: 800,
          textAlign: "center",
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(40px)",
          transition: "all 1s ease",
        }}
      >
        <Badge color={COLORS.warm}>Clase Virtual · Machine Learning</Badge>

        <h1
          style={{
            fontFamily: fontDisplay,
            fontSize: "clamp(36px, 6vw, 68px)",
            color: COLORS.white,
            fontWeight: 400,
            lineHeight: 1.1,
            margin: "28px 0 0",
            letterSpacing: "-0.01em",
          }}
        >
          Descubre cómo una máquina{" "}
          <span
            style={{
              background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.blue})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            aprende de los datos
          </span>
        </h1>

        <p
          style={{
            fontFamily: font,
            fontSize: "clamp(16px, 2vw, 20px)",
            color: COLORS.textMuted,
            maxWidth: 560,
            margin: "24px auto 0",
            lineHeight: 1.7,
          }}
        >
          Antes de tocar código, entiende la lógica. En esta guía vas a
          comprender paso a paso cómo funciona el aprendizaje automático a
          través de un ejercicio práctico y sencillo.
        </p>

        <div
          style={{
            display: "flex",
            gap: 16,
            justifyContent: "center",
            marginTop: 40,
            flexWrap: "wrap",
          }}
        >
          <a
            href="#como-funciona"
            style={{
              fontFamily: font,
              padding: "14px 32px",
              borderRadius: 100,
              background: COLORS.accent,
              color: COLORS.bg,
              fontWeight: 700,
              fontSize: 15,
              textDecoration: "none",
              transition: "transform 0.2s, box-shadow 0.2s",
              boxShadow: `0 0 30px ${COLORS.accentGlow}`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = `0 4px 40px ${COLORS.accent}44`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = `0 0 30px ${COLORS.accentGlow}`;
            }}
          >
            Ver cómo funciona la práctica
          </a>
          <a
            href="#conceptos"
            style={{
              fontFamily: font,
              padding: "14px 32px",
              borderRadius: 100,
              background: "transparent",
              color: COLORS.text,
              fontWeight: 600,
              fontSize: 15,
              textDecoration: "none",
              border: `1px solid ${COLORS.border}`,
              transition: "border-color 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = COLORS.accent + "66")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = COLORS.border)
            }
          >
            Explorar conceptos clave
          </a>
        </div>

        {/* Scroll indicator */}
        <div
          style={{
            marginTop: 64,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            opacity: 0.4,
          }}
        >
          <span style={{ fontFamily: font, fontSize: 11, color: COLORS.textMuted, letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Desplázate para explorar
          </span>
          <svg width="20" height="28" viewBox="0 0 20 28" fill="none" style={{ animation: "bounce 2s infinite" }}>
            <rect x="1" y="1" width="18" height="26" rx="9" stroke={COLORS.textDark} strokeWidth="1.5" />
            <circle cx="10" cy="9" r="2.5" fill={COLORS.accent}>
              <animate attributeName="cy" values="9;18;9" dur="2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>
      </div>
    </section>
  );
}

/* ─── WHAT YOU'LL LEARN ─── */
function WhatYouLearn() {
  const items = [
    { icon: "🧠", title: "Qué es Machine Learning", desc: "Comprender la idea central: que una máquina puede aprender patrones a partir de datos, sin ser programada explícitamente para cada caso." },
    { icon: "📥", title: "Variables de entrada", desc: "Identificar qué información le damos al modelo para que tome decisiones. Son los datos que describen cada caso." },
    { icon: "🏷️", title: "Salida y etiqueta", desc: "Reconocer qué queremos que el modelo prediga: el resultado o categoría que esperamos obtener." },
    { icon: "⚙️", title: "Entrenar un modelo", desc: "Entender que entrenar significa mostrarle muchos ejemplos al modelo para que encuentre patrones por sí mismo." },
    { icon: "🔮", title: "Hacer predicciones", desc: "Ver cómo el modelo usa lo aprendido para dar una respuesta ante un caso que nunca ha visto antes." },
    { icon: "📊", title: "Evaluar resultados", desc: "Analizar si el modelo acierta o falla, y comprender por qué eso sucede." },
  ];

  return (
    <section style={{ padding: "100px 24px", position: "relative" }}>
      <div style={{ maxWidth: 1080, margin: "0 auto" }}>
        <FadeIn>
          <SectionTitle
            badge="Objetivos de aprendizaje"
            title="¿Qué vas a aprender?"
            subtitle="Al completar esta actividad, habrás comprendido los fundamentos del aprendizaje automático a través de la experiencia directa."
          />
        </FadeIn>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 20,
          }}
        >
          {items.map((item, i) => (
            <FadeIn key={i} delay={i * 0.08}>
              <div
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 16,
                  padding: "32px 28px",
                  height: "100%",
                  transition: "border-color 0.3s, transform 0.3s",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = COLORS.accent + "33";
                  e.currentTarget.style.transform = "translateY(-4px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = COLORS.border;
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div style={{ fontSize: 28, marginBottom: 16 }}>{item.icon}</div>
                <h3
                  style={{
                    fontFamily: font,
                    fontSize: 17,
                    fontWeight: 700,
                    color: COLORS.white,
                    margin: "0 0 10px",
                  }}
                >
                  {item.title}
                </h3>
                <p
                  style={{
                    fontFamily: font,
                    fontSize: 14,
                    color: COLORS.textMuted,
                    lineHeight: 1.7,
                    margin: 0,
                  }}
                >
                  {item.desc}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── HOW IT WORKS — FLOW ─── */
function HowItWorks() {
  const steps = [
    {
      num: "01",
      color: COLORS.blue,
      title: "Observar los datos",
      desc: "Empezarás viendo una tabla de datos sencilla. Cada fila es un estudiante y cada columna describe una característica: horas de estudio, asistencia a clase, nota previa, etc.",
      detail: "Piensa en esto como una hoja de cálculo donde cada fila es un ejemplo del mundo real.",
    },
    {
      num: "02",
      color: COLORS.purple,
      title: "Separar entradas y salida",
      desc: "Identificarás cuáles columnas son información de entrada (lo que describe al estudiante) y cuál columna es la salida (si aprobó o no). Esta separación es clave.",
      detail: "Entradas = lo que el modelo lee · Salida = lo que el modelo debe predecir.",
    },
    {
      num: "03",
      color: COLORS.warm,
      title: "Entrenar con ejemplos",
      desc: "Le mostrarás al modelo muchos casos donde ya se sabe el resultado. Con esos ejemplos, el algoritmo buscará patrones que conecten las entradas con la salida.",
      detail: "Es como aprender de exámenes anteriores: estudias los casos conocidos para prepararte.",
    },
    {
      num: "04",
      color: COLORS.accent,
      title: "Probar con datos nuevos",
      desc: "Ahora viene el momento de la verdad: le darás al modelo un caso que nunca ha visto y él intentará predecir si el estudiante aprueba o reprueba.",
      detail: "Aquí se ve si el modelo realmente aprendió algo útil.",
    },
    {
      num: "05",
      color: COLORS.coral,
      title: "Analizar resultados",
      desc: "Revisarás si la predicción fue correcta, entenderás por qué acertó o falló, y reflexionarás sobre qué factores influyeron en la decisión del modelo.",
      detail: "El error no es un fracaso, es información valiosa para mejorar.",
    },
  ];

  return (
    <section
      id="como-funciona"
      style={{
        padding: "100px 24px",
        position: "relative",
        background: `linear-gradient(180deg, transparent, ${COLORS.surface}44 50%, transparent)`,
      }}
    >
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <FadeIn>
          <SectionTitle
            badge="El flujo de la práctica"
            title="¿Cómo funcionará el ejercicio?"
            subtitle="Seguirás un flujo de 5 pasos claros. Cada uno te acerca más a comprender cómo un modelo de machine learning aprende y predice."
          />
        </FadeIn>

        <div style={{ position: "relative" }}>
          {/* Vertical line */}
          <div
            style={{
              position: "absolute",
              left: 28,
              top: 0,
              bottom: 0,
              width: 2,
              background: `linear-gradient(180deg, ${COLORS.border}, ${COLORS.accent}33, ${COLORS.border})`,
            }}
          />

          {steps.map((step, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div
                style={{
                  display: "flex",
                  gap: 28,
                  marginBottom: i < steps.length - 1 ? 48 : 0,
                  position: "relative",
                }}
              >
                {/* Number circle */}
                <div
                  style={{
                    width: 56,
                    height: 56,
                    minWidth: 56,
                    borderRadius: "50%",
                    background: COLORS.bg,
                    border: `2px solid ${step.color}44`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: font,
                    fontSize: 16,
                    fontWeight: 800,
                    color: step.color,
                    position: "relative",
                    zIndex: 1,
                    boxShadow: `0 0 20px ${step.color}15`,
                  }}
                >
                  {step.num}
                </div>

                <div style={{ flex: 1, paddingTop: 4 }}>
                  <h3
                    style={{
                      fontFamily: font,
                      fontSize: 20,
                      fontWeight: 700,
                      color: COLORS.white,
                      margin: "0 0 8px",
                    }}
                  >
                    {step.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: font,
                      fontSize: 15,
                      color: COLORS.textMuted,
                      lineHeight: 1.75,
                      margin: "0 0 12px",
                    }}
                  >
                    {step.desc}
                  </p>
                  <div
                    style={{
                      fontFamily: font,
                      fontSize: 13,
                      color: step.color,
                      background: `${step.color}0D`,
                      border: `1px solid ${step.color}22`,
                      borderRadius: 10,
                      padding: "10px 16px",
                      lineHeight: 1.6,
                    }}
                  >
                    💡 {step.detail}
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── INTERACTIVE DATA PREVIEW ─── */
function DataPreview() {
  const [highlighted, setHighlighted] = useState(null);

  const columns = ["Horas de estudio", "Asistencia (%)", "Nota previa", "¿Aprobó?"];
  const data = [
    [6, 85, 7.2, "Sí ✓"],
    [2, 40, 4.1, "No ✗"],
    [8, 95, 8.5, "Sí ✓"],
    [3, 55, 5.0, "No ✗"],
    [5, 70, 6.8, "Sí ✓"],
  ];

  const isInput = (col) => col < 3;
  const isOutput = (col) => col === 3;

  return (
    <section style={{ padding: "100px 24px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <FadeIn>
          <SectionTitle
            badge="El rol de los datos"
            title="¿Qué papel tienen los datos?"
            subtitle="El modelo aprende exclusivamente de los ejemplos que le damos. Sin datos, no hay aprendizaje. Veamos cómo luce una tabla de datos típica."
          />
        </FadeIn>

        <FadeIn delay={0.15}>
          <div
            style={{
              background: COLORS.surface,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 20,
              padding: "32px",
              overflow: "hidden",
            }}
          >
            {/* Legend */}
            <div style={{ display: "flex", gap: 24, marginBottom: 24, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: COLORS.blue + "44", border: `1px solid ${COLORS.blue}` }} />
                <span style={{ fontFamily: font, fontSize: 13, color: COLORS.textMuted }}>Variables de entrada</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: COLORS.accent + "44", border: `1px solid ${COLORS.accent}` }} />
                <span style={{ fontFamily: font, fontSize: 13, color: COLORS.textMuted }}>Variable de salida (etiqueta)</span>
              </div>
            </div>

            {/* Table */}
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "separate",
                  borderSpacing: "0 4px",
                  fontFamily: font,
                }}
              >
                <thead>
                  <tr>
                    <th style={{ padding: "10px 16px", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: COLORS.textDark, textAlign: "left" }}>
                      #
                    </th>
                    {columns.map((col, ci) => (
                      <th
                        key={ci}
                        style={{
                          padding: "10px 16px",
                          fontSize: 11,
                          fontWeight: 700,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: isOutput(ci) ? COLORS.accent : COLORS.blue,
                          textAlign: ci === 3 ? "center" : "left",
                          cursor: "pointer",
                        }}
                        onMouseEnter={() => setHighlighted(ci)}
                        onMouseLeave={() => setHighlighted(null)}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, ri) => (
                    <tr key={ri}>
                      <td
                        style={{
                          padding: "12px 16px",
                          fontSize: 13,
                          color: COLORS.textDark,
                          borderRadius: "8px 0 0 8px",
                          background: COLORS.surfaceLight,
                        }}
                      >
                        {ri + 1}
                      </td>
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          style={{
                            padding: "12px 16px",
                            fontSize: 15,
                            fontWeight: 600,
                            color: isOutput(ci) ? (String(cell).includes("Sí") ? COLORS.accent : COLORS.coral) : COLORS.text,
                            textAlign: ci === 3 ? "center" : "left",
                            background: highlighted === ci
                              ? isOutput(ci) ? COLORS.accent + "11" : COLORS.blue + "11"
                              : COLORS.surfaceLight,
                            transition: "background 0.3s",
                            borderRadius: ci === 3 ? "0 8px 8px 0" : 0,
                          }}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Explanation cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginTop: 28 }}>
              {[
                { icon: "📚", title: "Datos de entrenamiento", desc: "Son los ejemplos que el modelo usa para aprender. Cada fila es un caso con un resultado conocido." },
                { icon: "🏷️", title: "Las clases", desc: "En este caso hay dos clases: 'Aprobó' y 'No aprobó'. El modelo aprende a distinguir entre ambas." },
                { icon: "⚠️", title: "¿Por qué puede fallar?", desc: "Si los datos son pocos, sesgados o ruidosos, el modelo puede equivocarse. No es magia, es estadística." },
              ].map((card, i) => (
                <div
                  key={i}
                  style={{
                    background: COLORS.bg,
                    borderRadius: 12,
                    padding: "20px",
                    border: `1px solid ${COLORS.border}`,
                  }}
                >
                  <div style={{ fontSize: 22, marginBottom: 8 }}>{card.icon}</div>
                  <h4 style={{ fontFamily: font, fontSize: 14, fontWeight: 700, color: COLORS.white, margin: "0 0 6px" }}>{card.title}</h4>
                  <p style={{ fontFamily: font, fontSize: 13, color: COLORS.textMuted, lineHeight: 1.65, margin: 0 }}>{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─── KEY CONCEPTS ─── */
function KeyConcepts() {
  const concepts = [
    { term: "Dato", def: "Un fragmento de información que describe algo del mundo real. Ejemplo: las horas que estudió un alumno.", color: COLORS.blue },
    { term: "Entrada", def: "La información que le damos al modelo para que tome una decisión. También se llama feature o característica.", color: COLORS.blue },
    { term: "Salida", def: "Lo que queremos que el modelo prediga. Es el resultado esperado. También llamada target.", color: COLORS.accent },
    { term: "Etiqueta", def: "El nombre o categoría de la salida. En nuestro caso: 'Aprobó' o 'No aprobó'.", color: COLORS.accent },
    { term: "Entrenamiento", def: "El proceso en el que el modelo analiza muchos ejemplos para encontrar patrones que conecten las entradas con la salida.", color: COLORS.warm },
    { term: "Predicción", def: "Cuando el modelo recibe un caso nuevo y da una respuesta basada en lo que aprendió.", color: COLORS.purple },
    { term: "Error", def: "La diferencia entre lo que el modelo predijo y lo que realmente pasó. Mide cuánto se equivocó.", color: COLORS.coral },
    { term: "Precisión", def: "El porcentaje de predicciones correctas. Si acertó 8 de 10 casos, su precisión es del 80%.", color: COLORS.accentDim },
  ];

  return (
    <section id="conceptos" style={{ padding: "100px 24px", background: `linear-gradient(180deg, transparent, ${COLORS.surface}44 50%, transparent)` }}>
      <div style={{ maxWidth: 1080, margin: "0 auto" }}>
        <FadeIn>
          <SectionTitle
            badge="Glosario"
            title="Conceptos clave"
            subtitle="Antes de practicar, asegúrate de comprender estos términos esenciales. Todos aparecerán durante el ejercicio."
          />
        </FadeIn>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {concepts.map((c, i) => (
            <FadeIn key={i} delay={i * 0.05}>
              <div
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 14,
                  padding: "24px 22px",
                  height: "100%",
                  borderTop: `3px solid ${c.color}33`,
                  transition: "border-top-color 0.3s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderTopColor = c.color)}
                onMouseLeave={(e) => (e.currentTarget.style.borderTopColor = c.color + "33")}
              >
                <h4
                  style={{
                    fontFamily: font,
                    fontSize: 16,
                    fontWeight: 800,
                    color: c.color,
                    margin: "0 0 8px",
                  }}
                >
                  {c.term}
                </h4>
                <p
                  style={{
                    fontFamily: font,
                    fontSize: 13,
                    color: COLORS.textMuted,
                    lineHeight: 1.7,
                    margin: 0,
                  }}
                >
                  {c.def}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── WHAT THIS IS NOT ─── */
function WhatThisIsNot() {
  const nots = [
    { icon: "🚫", text: "No vamos a crear una inteligencia artificial compleja" },
    { icon: "🚫", text: "No necesitas saber programar para entender los conceptos" },
    { icon: "🚫", text: "No vamos a profundizar en matemáticas avanzadas" },
    { icon: "🚫", text: "No es necesario entender redes neuronales ni deep learning" },
  ];
  const yess = [
    { icon: "✅", text: "Comprenderás la lógica fundamental del aprendizaje automático" },
    { icon: "✅", text: "Verás cómo un modelo aprende de ejemplos reales" },
    { icon: "✅", text: "Entenderás por qué los datos son el ingrediente clave" },
    { icon: "✅", text: "Ganarás confianza para dar el siguiente paso en ML" },
  ];

  return (
    <section style={{ padding: "100px 24px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <FadeIn>
          <SectionTitle
            badge="Expectativas claras"
            title="¿Qué NO hará esta práctica?"
            subtitle="Es importante que sepas exactamente qué esperar. Esto no es un curso completo de ML, es tu primer paso para entenderlo."
          />
        </FadeIn>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}>
          <FadeIn delay={0.1}>
            <div
              style={{
                background: COLORS.surface,
                border: `1px solid ${COLORS.coral}22`,
                borderRadius: 20,
                padding: 32,
              }}
            >
              <h4 style={{ fontFamily: font, fontSize: 14, fontWeight: 700, color: COLORS.coral, margin: "0 0 20px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Esto NO es parte del ejercicio
              </h4>
              {nots.map((n, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: i < nots.length - 1 ? 16 : 0 }}>
                  <span style={{ fontSize: 18, lineHeight: 1.4 }}>{n.icon}</span>
                  <p style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, lineHeight: 1.6, margin: 0 }}>{n.text}</p>
                </div>
              ))}
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div
              style={{
                background: COLORS.surface,
                border: `1px solid ${COLORS.accent}22`,
                borderRadius: 20,
                padding: 32,
              }}
            >
              <h4 style={{ fontFamily: font, fontSize: 14, fontWeight: 700, color: COLORS.accent, margin: "0 0 20px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Esto SÍ vas a lograr
              </h4>
              {yess.map((y, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: i < yess.length - 1 ? 16 : 0 }}>
                  <span style={{ fontSize: 18, lineHeight: 1.4 }}>{y.icon}</span>
                  <p style={{ fontFamily: font, fontSize: 14, color: COLORS.textMuted, lineHeight: 1.6, margin: 0 }}>{y.text}</p>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ─── ANALOGY SECTION ─── */
function Analogy() {
  return (
    <section style={{ padding: "80px 24px" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <FadeIn>
          <div
            style={{
              background: `linear-gradient(135deg, ${COLORS.warm}0A, ${COLORS.accent}0A)`,
              border: `1px solid ${COLORS.warm}22`,
              borderRadius: 24,
              padding: "48px 40px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 40, marginBottom: 20 }}>🎓</div>
            <h3 style={{ fontFamily: fontDisplay, fontSize: "clamp(22px, 3vw, 30px)", color: COLORS.white, fontWeight: 400, margin: "0 0 16px", lineHeight: 1.3 }}>
              Piénsalo así...
            </h3>
            <p style={{ fontFamily: font, fontSize: 16, color: COLORS.textMuted, lineHeight: 1.8, margin: "0 0 20px", maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}>
              Imagina que un profesor te muestra 100 exámenes ya calificados.
              Después de estudiarlos, empiezas a notar patrones: los estudiantes
              que estudian más horas y asisten a clase tienden a aprobar.
            </p>
            <p style={{ fontFamily: font, fontSize: 16, color: COLORS.text, lineHeight: 1.8, margin: 0, maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}>
              Eso es exactamente lo que hace un modelo de machine learning.
              <br />
              <strong style={{ color: COLORS.accent }}>
                Aprende patrones de los datos, no memoriza respuestas.
              </strong>
            </p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─── CTA / TRANSITION ─── */
function FinalCTA() {
  return (
    <section style={{ padding: "80px 24px 120px", position: "relative" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 60% 50% at 50% 100%, ${COLORS.accent}08 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />
      <div style={{ maxWidth: 640, margin: "0 auto", textAlign: "center", position: "relative" }}>
        <FadeIn>
          <Badge color={COLORS.accent}>Siguiente paso</Badge>

          <h2
            style={{
              fontFamily: fontDisplay,
              fontSize: "clamp(28px, 4vw, 44px)",
              color: COLORS.white,
              fontWeight: 400,
              lineHeight: 1.2,
              margin: "24px 0 0",
            }}
          >
            Estás listo para la práctica
          </h2>
          <p
            style={{
              fontFamily: font,
              fontSize: 17,
              color: COLORS.textMuted,
              lineHeight: 1.75,
              margin: "20px auto 0",
              maxWidth: 500,
            }}
          >
            Ya comprendes el flujo, los conceptos y la lógica del ejercicio.
            Ahora es momento de ver el aprendizaje automático en acción. Vas a
            interactuar con datos reales y ver cómo un modelo aprende y predice.
          </p>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              marginTop: 40,
              padding: "16px 36px",
              borderRadius: 100,
              background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.accentDim})`,
              color: COLORS.bg,
              fontFamily: font,
              fontSize: 16,
              fontWeight: 700,
              boxShadow: `0 0 40px ${COLORS.accent}33`,
              cursor: "pointer",
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-3px)";
              e.currentTarget.style.boxShadow = `0 8px 50px ${COLORS.accent}44`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = `0 0 40px ${COLORS.accent}33`;
            }}
          >
            Comenzar la práctica
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>

          <p style={{ fontFamily: font, fontSize: 13, color: COLORS.textDark, marginTop: 20 }}>
            No necesitas instalar nada. La práctica es interactiva y corre en tu navegador.
          </p>
        </FadeIn>
      </div>
    </section>
  );
}

/* ─── FOOTER ─── */
function Footer() {
  return (
    <footer
      style={{
        padding: "32px 24px",
        borderTop: `1px solid ${COLORS.border}`,
        textAlign: "center",
      }}
    >
      <p style={{ fontFamily: font, fontSize: 13, color: COLORS.textDark, margin: 0 }}>
        Clase Virtual · Introducción a Machine Learning · 2026
      </p>
    </footer>
  );
}

/* ─── MAIN APP ─── */
export default function MLLanding() {
  return (
    <div
      style={{
        background: COLORS.bg,
        minHeight: "100vh",
        color: COLORS.text,
        fontFamily: font,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800;1,9..40,400&family=Instrument+Serif:ital@0;1&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { background: ${COLORS.bg}; }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: ${COLORS.bg}; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.surfaceLight}; border-radius: 4px; }
      `}</style>

      <Hero />
      <WhatYouLearn />
      <Analogy />
      <HowItWorks />
      <DataPreview />
      <KeyConcepts />
      <WhatThisIsNot />
      <FinalCTA />
      <Footer />
    </div>
  );
}
