"use client";
import { useState, useEffect, useRef } from "react";
import { COLORS, font, fontDisplay } from "@/lib/theme";

export function useInView(threshold = 0.15) {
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

export function FadeIn({ children, delay = 0, style = {}, className = "" }) {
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

export function Badge({ children, color = COLORS.accent }) {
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

export function SectionTitle({ badge, title, subtitle, align = "center" }) {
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

export function Card({ children, style = {}, hover = true, ...props }) {
  return (
    <div
      style={{
        background: COLORS.surface,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 16,
        padding: "24px",
        transition: hover ? "border-color 0.3s, transform 0.3s" : undefined,
        ...style,
      }}
      onMouseEnter={hover ? (e) => {
        e.currentTarget.style.borderColor = COLORS.accent + "33";
        e.currentTarget.style.transform = "translateY(-2px)";
      } : undefined}
      onMouseLeave={hover ? (e) => {
        e.currentTarget.style.borderColor = COLORS.border;
        e.currentTarget.style.transform = "translateY(0)";
      } : undefined}
      {...props}
    >
      {children}
    </div>
  );
}

export function Button({ children, variant = "primary", color = COLORS.accent, onClick, disabled, style = {}, ...props }) {
  const isPrimary = variant === "primary";
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        fontFamily: font,
        padding: isPrimary ? "14px 32px" : "12px 24px",
        borderRadius: 100,
        background: disabled ? COLORS.surfaceLight : isPrimary ? color : "transparent",
        color: disabled ? COLORS.textDark : isPrimary ? COLORS.bg : COLORS.text,
        fontWeight: 700,
        fontSize: isPrimary ? 15 : 14,
        border: isPrimary ? "none" : `1px solid ${COLORS.border}`,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.2s",
        opacity: disabled ? 0.5 : 1,
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        ...style,
      }}
      onMouseEnter={!disabled ? (e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        if (isPrimary) e.currentTarget.style.boxShadow = `0 4px 30px ${color}44`;
      } : undefined}
      onMouseLeave={!disabled ? (e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      } : undefined}
      {...props}
    >
      {children}
    </button>
  );
}

export function InfoBox({ children, color = COLORS.blue, icon = "💡", style = {} }) {
  return (
    <div
      style={{
        fontFamily: font,
        fontSize: 14,
        color: color,
        background: `${color}0D`,
        border: `1px solid ${color}22`,
        borderRadius: 12,
        padding: "12px 16px",
        lineHeight: 1.65,
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        ...style,
      }}
    >
      <span style={{ fontSize: 16, flexShrink: 0 }}>{icon}</span>
      <span>{children}</span>
    </div>
  );
}

export function ProgressBar({ current, total, labels = [] }) {
  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        {labels.map((label, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              flex: 1,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 700,
                fontFamily: font,
                background: i < current ? COLORS.accent : i === current ? COLORS.accent + "33" : COLORS.surfaceLight,
                color: i < current ? COLORS.bg : i === current ? COLORS.accent : COLORS.textDark,
                border: i === current ? `2px solid ${COLORS.accent}` : "2px solid transparent",
                transition: "all 0.3s",
              }}
            >
              {i < current ? "✓" : i + 1}
            </div>
            <span
              style={{
                fontSize: 11,
                fontWeight: i === current ? 700 : 500,
                color: i <= current ? COLORS.text : COLORS.textDark,
                textAlign: "center",
                fontFamily: font,
              }}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
      <div style={{ height: 4, background: COLORS.surfaceLight, borderRadius: 2, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${(current / (total - 1)) * 100}%`,
            background: `linear-gradient(90deg, ${COLORS.accent}, ${COLORS.blue})`,
            borderRadius: 2,
            transition: "width 0.5s ease",
          }}
        />
      </div>
    </div>
  );
}

export function Tooltip({ children, text }) {
  return (
    <span className="tooltip-trigger" style={{ cursor: "help", borderBottom: `1px dashed ${COLORS.textDark}` }}>
      {children}
      <span className="tooltip-content">{text}</span>
    </span>
  );
}

export function StepIndicator({ step, totalSteps, title }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "8px 0",
      marginBottom: 16,
    }}>
      <div style={{
        background: COLORS.accent + "22",
        color: COLORS.accent,
        borderRadius: 100,
        padding: "4px 12px",
        fontSize: 12,
        fontWeight: 700,
        fontFamily: font,
      }}>
        Paso {step} de {totalSteps}
      </div>
      <span style={{
        fontSize: 14,
        fontWeight: 600,
        color: COLORS.text,
        fontFamily: font,
      }}>
        {title}
      </span>
    </div>
  );
}
