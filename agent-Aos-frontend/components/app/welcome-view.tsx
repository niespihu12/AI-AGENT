'use client';

import { useCallback, useMemo, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { Button } from '@/components/ui/button';

const EASE_PREMIUM = [0.16, 1, 0.3, 1] as const;

/* ── Background ambient blobs ── */
function AmbientBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Primary magenta blob — top left */}
      <motion.div
        className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(233,78,154,0.18) 0%, rgba(233,78,154,0.05) 50%, transparent 70%)',
        }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Cyan blob — bottom right */}
      <motion.div
        className="absolute -right-24 -bottom-24 h-[600px] w-[600px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(0,217,245,0.12) 0%, rgba(0,217,245,0.04) 50%, transparent 70%)',
        }}
        animate={{ scale: [1.08, 0.95, 1.08], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Mid cross-glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(233,78,154,0.04) 0%, transparent 100%)',
        }}
      />
      {/* Perspective grid */}
      <div
        className="absolute inset-x-0 bottom-0 h-[45vh]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(233,78,154,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,217,245,0.05) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
          transform: 'perspective(600px) rotateX(55deg)',
          transformOrigin: 'bottom center',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.25) 0%, transparent 65%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.25) 0%, transparent 65%)',
        }}
      />
    </div>
  );
}

/* ── Animated scanlines (dark only) ── */
function Scanlines() {
  return (
    <div
      className="pointer-events-none absolute inset-0 opacity-0 dark:opacity-100"
      style={{
        background:
          'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.007) 2px, rgba(255,255,255,0.007) 4px)',
      }}
    />
  );
}

/* ── HUD corner brackets ── */
function HudCorners() {
  return (
    <div className="pointer-events-none absolute inset-5 md:inset-8">
      <div className="absolute top-0 left-0 h-5 w-5 border-t-[1.5px] border-l-[1.5px] border-[#E94E9A]/30" />
      <div className="absolute top-0 right-0 h-5 w-5 border-t-[1.5px] border-r-[1.5px] border-[#00D9F5]/30" />
      <div className="absolute bottom-0 left-0 h-5 w-5 border-b-[1.5px] border-l-[1.5px] border-[#00D9F5]/30" />
      <div className="absolute right-0 bottom-0 h-5 w-5 border-r-[1.5px] border-b-[1.5px] border-[#E94E9A]/30" />
    </div>
  );
}

/* ── Floating orb on right panel ── */
function OrbVisualization() {
  return (
    <div className="relative flex items-center justify-center">
      {/* Outer ripples */}
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border"
          style={{
            width: 200 + i * 70,
            height: 200 + i * 70,
            borderColor: i % 2 === 0 ? 'rgba(233,78,154,0.1)' : 'rgba(0,217,245,0.08)',
          }}
          animate={{ scale: [0.85, 1.1], opacity: [0.5, 0] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: i * 0.9,
            ease: 'easeOut',
          }}
        />
      ))}

      {/* Orb core */}
      <motion.div
        className="relative z-10 flex h-44 w-44 items-center justify-center rounded-full"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, rgba(233,78,154,0.35) 0%, rgba(0,217,245,0.2) 50%, rgba(15,23,42,0.6) 100%)',
          boxShadow:
            '0 0 60px rgba(233,78,154,0.25), 0 0 120px rgba(0,217,245,0.15), inset 0 1px 0 rgba(255,255,255,0.1)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
        animate={{ scale: [0.97, 1.03, 0.97] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Inner ring */}
        <div
          className="flex h-24 w-24 items-center justify-center rounded-full"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.12)',
            backdropFilter: 'blur(8px)',
          }}
        >
          {/* Mic icon */}
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="url(#micGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <defs>
              <linearGradient id="micGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E94E9A" />
                <stop offset="100%" stopColor="#00D9F5" />
              </linearGradient>
            </defs>
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" x2="12" y1="19" y2="22" />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Waveform visualizer ── */
function VoiceWaveform({ compact = false }: { compact?: boolean }) {
  const bars = useMemo(
    () =>
      Array.from({ length: compact ? 24 : 40 }, (_, i) => ({
        id: i,
        delay: i * 0.07,
        baseHeight: 2 + Math.sin(i * 0.5) * 1.5,
        maxHeight: 6 + Math.sin(i * 0.3) * 10 + (i % 3) * 3,
      })),
    [compact]
  );

  return (
    <div className="flex items-center justify-center gap-[2px]">
      {bars.map((b) => (
        <motion.div
          key={b.id}
          className="rounded-full"
          style={{
            width: '2px',
            background: 'linear-gradient(180deg, #E94E9A, #00D9F5)',
          }}
          animate={{ height: [b.baseHeight, b.maxHeight, b.baseHeight] }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            delay: b.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

/* ── Stat chip ── */
function StatChip({ value, label }: { value: string; label: string }) {
  return (
    <div
      className="flex flex-col items-start rounded-xl px-4 py-3"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <span
        className="text-xl leading-none font-bold"
        style={{
          background: 'linear-gradient(135deg, #E94E9A, #00D9F5)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        {value}
      </span>
      <span className="text-foreground mt-1 text-[10px] font-medium tracking-wider uppercase opacity-50">
        {label}
      </span>
    </div>
  );
}

interface WelcomeViewProps {
  startButtonText: string;
  onStartCall: () => void;
  helperMessage?: string;
}

export const WelcomeView = ({
  startButtonText,
  onStartCall,
  helperMessage,
  ref,
}: React.ComponentProps<'div'> & WelcomeViewProps) => {
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spotlightX = useTransform(mouseX, (v) => `${v}px`);
  const spotlightY = useTransform(mouseY, (v) => `${v}px`);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const rect = e.currentTarget.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    },
    [mouseX, mouseY]
  );

  return (
    <div
      ref={ref}
      className="relative flex min-h-svh w-full overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      {/* ── Backgrounds ── */}
      <AmbientBackground />
      <Scanlines />
      <HudCorners />

      {/* Mouse spotlight */}
      <motion.div
        className="pointer-events-none absolute h-[400px] w-[400px] rounded-full blur-[80px]"
        style={{
          background: 'radial-gradient(circle, rgba(233,78,154,0.06), transparent 70%)',
          left: spotlightX,
          top: spotlightY,
          transform: 'translate(-50%, -50%)',
          opacity: 0.8,
        }}
      />

      {/* ═══════════════════════════════════
          LAYOUT: Left panel (60%) + Right panel (40%)
          ═══════════════════════════════════ */}
      <div className="relative z-10 flex w-full flex-col lg:flex-row">
        {/* ────────── LEFT PANEL ────────── */}
        <div className="flex flex-1 flex-col justify-between px-8 py-10 md:px-14 md:py-14 lg:px-16 lg:py-16">
          {/* Top: Status */}
          <div className="flex items-center justify-end">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: EASE_PREMIUM }}
            >
              <div
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(0,217,245,0.15)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00D9F5] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00D9F5]" />
                </span>
                <span className="text-[10px] font-semibold tracking-[0.14em] text-[#00D9F5] uppercase">
                  En línea
                </span>
              </div>
            </motion.div>
          </div>

          {/* Center: Hero content */}
          <div className="my-auto flex flex-col gap-6 py-12 lg:max-w-xl lg:py-0">
            {/* Eyebrow */}
            {/* <motion.p
              className="text-[11px] font-bold tracking-[0.25em] uppercase"
              style={{ color: '#E94E9A' }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25, ease: EASE_PREMIUM }}
            >
              Agente de Inteligencia Artificial
            </motion.p> */}

            {/* Main headline */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.35, ease: EASE_PREMIUM }}
            >
              <h1 className="text-foreground text-4xl leading-[1.05] font-black tracking-tight md:text-5xl">
                Agentes de <br />
                <span
                  style={{
                    background: 'linear-gradient(135deg, #E94E9A 0%, #00D9F5 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Inteligencia Artificial
                </span>
                <br />
                para tu empresa.
              </h1>
            </motion.div>

            {/* Description */}
            <motion.p
              className="max-w-md text-sm leading-relaxed md:text-base"
              style={{ color: 'var(--muted-foreground)' }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5, ease: EASE_PREMIUM }}
            >
              Conversaciones que transforman tu empresa. Descubre nuestras automatizaciones y
              soluciones de inteligencia artificial diseñadas para optimizar tus flujos de trabajo.
            </motion.p>

            {/* Waveform */}
            <motion.div
              className="h-7 w-44"
              initial={{ opacity: 0, scaleX: 0.4 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.6, ease: EASE_PREMIUM }}
              style={{ transformOrigin: 'left center' }}
            >
              <VoiceWaveform compact />
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.75, ease: EASE_PREMIUM }}
              className="flex flex-col items-start gap-4"
            >
              <div
                className="relative cursor-pointer"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                {/* Animated gradient border */}
                <motion.div
                  className="absolute -inset-[1px] rounded-full"
                  style={{
                    background: 'linear-gradient(135deg, #E94E9A, #00D9F5, #E94E9A)',
                    backgroundSize: '200% 200%',
                  }}
                  animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                />
                {/* Glow */}
                <motion.div
                  className="absolute -inset-3 rounded-full blur-xl"
                  style={{ background: 'linear-gradient(135deg, #E94E9A, #00D9F5)' }}
                  animate={{ opacity: isHovered ? 0.45 : 0.12, scale: isHovered ? 1.1 : 1 }}
                  transition={{ duration: 0.35 }}
                />
                <Button
                  size="lg"
                  onClick={onStartCall}
                  className="relative cursor-pointer rounded-full border-0 px-8 font-mono text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 hover:scale-[1.03] active:scale-[0.97]"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(233,78,154,0.92) 0%, rgba(194,24,91,0.97) 100%)',
                    color: '#FFFFFF',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15)',
                    minWidth: '220px',
                  }}
                >
                  <span className="flex items-center gap-2">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" x2="12" y1="19" y2="22" />
                    </svg>
                    {startButtonText}
                  </span>
                </Button>
              </div>

              {helperMessage && (
                <p className="max-w-md text-sm leading-relaxed text-[#00D9F5]">
                  {helperMessage}
                </p>
              )}
            </motion.div>
          </div>

          {/* Bottom: Brand line */}
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
          >
            <div
              className="h-px w-12"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(233,78,154,0.35))' }}
            />
            <span className="text-foreground font-mono text-[9px] tracking-[0.3em] uppercase opacity-30">
              AION × Grupo AOS — Inteligencia Artifial En Acción
            </span>
          </motion.div>
        </div>

        {/* ────────── RIGHT PANEL ────────── */}
        <motion.div
          className="relative hidden w-full flex-col items-center justify-center overflow-hidden lg:flex lg:w-[42%]"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: EASE_PREMIUM }}
        >
          {/* Right panel background */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(233,78,154,0.04) 0%, rgba(0,217,245,0.06) 100%)',
              borderLeft: '1px solid rgba(255,255,255,0.05)',
            }}
          />

          {/* Diagonal accent line */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, transparent 40%, rgba(0,217,245,0.03) 60%, transparent 80%)',
            }}
          />

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center gap-10 px-10">
            {/* Orb */}
            <OrbVisualization />

            {/* Card: Waveform + Status */}
            <div
              className="w-full max-w-xs rounded-2xl p-5"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                backdropFilter: 'blur(24px)',
                boxShadow: '0 24px 48px -12px rgba(0,0,0,0.2)',
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-foreground text-[10px] font-bold tracking-[0.2em] uppercase opacity-40">
                  Actividad de Voz
                </span>
                <span className="text-[10px] font-semibold" style={{ color: '#00D9F5' }}>
                  EN ESPERA
                </span>
              </div>
              <div className="h-10">
                <VoiceWaveform />
              </div>
            </div>

            {/* Stats row */}
            <div className="grid w-full max-w-xs grid-cols-3 gap-3">
              <StatChip value="+10" label="Proyectos" />
              <StatChip value="98%" label="Satisfacción" />
              <StatChip value="11+" label="Años" />
            </div>

            {/* "Powered by" */}
            <div className="flex items-center gap-2 opacity-25">
              <div className="h-px w-8" style={{ background: 'rgba(255,255,255,0.3)' }} />
              <span className="text-foreground font-mono text-[9px] tracking-[0.25em] uppercase">
                Powered by Grupo AOS
              </span>
              <div className="h-px w-8" style={{ background: 'rgba(255,255,255,0.3)' }} />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
