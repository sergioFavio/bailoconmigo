import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import DanceSession from '../components/DanceSession'
import { choreographies } from '../utils/choreography'

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>) => ({
    style: typeof search.style === 'string' && search.style in choreographies ? search.style : null,
  }),
  component: Home,
})

const styles = Object.values(choreographies)

function getStyleFromUrl() {
  if (typeof window === 'undefined') return null

  const style = new URLSearchParams(window.location.search).get('style')
  return style && style in choreographies ? style : null
}

function ParticleField({ color }: { color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.5 + 0.1,
    }))

    let raf: number
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        const hex = Math.round(p.alpha * 255).toString(16).padStart(2, '0')
        ctx.fillStyle = `${color}${hex}`
        ctx.fill()
      })
      raf = requestAnimationFrame(animate)
    }
    animate()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [color])

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}
    />
  )
}

function DanceCard({
  choreo,
  onSelect,
  index,
}: {
  choreo: (typeof styles)[0]
  onSelect: (event: MouseEvent<HTMLAnchorElement>) => void
  index: number
}) {
  const [hovered, setHovered] = useState(false)
  const [mounted, setMounted] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), index * 120 + 200)
    return () => clearTimeout(t)
  }, [index])

  const icons: Record<string, string> = {
    salsa: '💃',
    merengue: '🎺',
    cumbia: '🪗',
    disco: '🪩',
  }

  const tags: Record<string, string[]> = {
    salsa: ['Cubano', '180 BPM', '8 pasos'],
    merengue: ['Dominicano', '160 BPM', '8 pasos'],
    cumbia: ['Colombiano', '130 BPM', '6 pasos'],
    disco: ['Años 70s', '120 BPM', '8 pasos'],
  }

  return (
    <a
      href={`/?style=${choreo.name}`}
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'block',
        position: 'relative',
        cursor: 'pointer',
        borderRadius: '16px',
        padding: '32px 28px',
        textDecoration: 'none',
        color: 'inherit',
        border: `1px solid ${hovered ? choreo.color : choreo.color + '28'}`,
        background: hovered ? `${choreo.color}08` : '#0a0f1e',
        transition: 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
        transform: mounted
          ? hovered
            ? 'translateY(-8px) scale(1.025)'
            : 'translateY(0) scale(1)'
          : 'translateY(28px) scale(0.96)',
        opacity: mounted ? 1 : 0,
        boxShadow: hovered
          ? `0 24px 64px ${choreo.color}20, 0 0 0 1px ${choreo.color}35`
          : 'none',
        overflow: 'hidden',
      }}
    >
      {/* Top-right glow */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '140px',
          height: '140px',
          background: `radial-gradient(circle at top right, ${choreo.color}18, transparent 70%)`,
          opacity: hovered ? 1 : 0,
          transition: 'opacity 0.3s',
          pointerEvents: 'none',
        }}
      />

      {/* Corner brackets */}
      {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const).map((c) => (
        <div
          key={c}
          style={{
            position: 'absolute',
            top: c.startsWith('top') ? '12px' : undefined,
            bottom: c.startsWith('bottom') ? '12px' : undefined,
            left: c.endsWith('left') ? '12px' : undefined,
            right: c.endsWith('right') ? '12px' : undefined,
            width: '14px',
            height: '14px',
            borderTop: c.startsWith('top') ? `1.5px solid ${choreo.color}` : 'none',
            borderBottom: c.startsWith('bottom') ? `1.5px solid ${choreo.color}` : 'none',
            borderLeft: c.endsWith('left') ? `1.5px solid ${choreo.color}` : 'none',
            borderRight: c.endsWith('right') ? `1.5px solid ${choreo.color}` : 'none',
            opacity: hovered ? 1 : 0.35,
            transition: 'opacity 0.3s',
          }}
        />
      ))}

      <div style={{ fontSize: '48px', marginBottom: '16px', lineHeight: 1 }}>
        {icons[choreo.name] ?? '🎵'}
      </div>

      <h2
        style={{
          margin: '0 0 8px',
          fontSize: '34px',
          fontWeight: '800',
          color: choreo.color,
          textShadow: hovered ? `0 0 30px ${choreo.color}70` : 'none',
          transition: 'text-shadow 0.3s',
          fontFamily: "'Syne', sans-serif",
          letterSpacing: '-0.02em',
        }}
      >
        {choreo.displayName}
      </h2>

      <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#64748b', lineHeight: 1.5 }}>
        {choreo.description}
      </p>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {(tags[choreo.name] ?? []).map((tag) => (
          <span
            key={tag}
            style={{
              fontSize: '11px',
              padding: '3px 10px',
              borderRadius: '3px',
              background: `${choreo.color}14`,
              border: `1px solid ${choreo.color}28`,
              color: choreo.color,
              fontFamily: "'DM Mono', monospace",
              letterSpacing: '0.04em',
            }}
          >
            {tag}
          </span>
        ))}
      </div>

      <div
        style={{
          marginTop: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '13px',
          color: hovered ? choreo.color : '#475569',
          transition: 'color 0.3s',
          fontWeight: '600',
        }}
      >
        <span>Comenzar práctica</span>
        <span
          style={{
            transform: hovered ? 'translateX(5px)' : 'translateX(0)',
            transition: 'transform 0.3s',
            display: 'inline-block',
          }}
        >
          →
        </span>
      </div>
    </a>
  )
}

export default function Home() {
  const [selectedStyle, setSelectedStyle] = useState<string | null>(getStyleFromUrl)
  const [titleVisible, setTitleVisible] = useState(true)
  const [accentIdx, setAccentIdx] = useState(0)

  const accentColor = styles[accentIdx % styles.length].color

  useEffect(() => {
    setSelectedStyle(getStyleFromUrl())

    if (getStyleFromUrl() === null && window.location.search.includes('style=')) {
      window.history.replaceState(null, '', '/')
    }
  }, [])

  useEffect(() => {
    const onPopState = () => setSelectedStyle(getStyleFromUrl())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setTitleVisible(true), 80)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => setAccentIdx(i => i + 1), 2200)
    return () => clearInterval(interval)
  }, [])

  if (selectedStyle) {
    return (
      <DanceSession
        style={selectedStyle}
        onBack={() => {
          window.history.replaceState(null, '', '/')
          setSelectedStyle(null)
        }}
      />
    )
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#030712',
        color: '#e2e8f0',
        fontFamily: "'Syne', sans-serif",
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <ParticleField color={accentColor} />

      {/* Radial gradient background */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: `radial-gradient(ellipse 80% 50% at 50% 0%, ${accentColor}07, transparent)`,
          transition: 'background 2.2s ease',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '60px 24px 80px',
        }}
      >
        {/* Header */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: '72px',
            transform: titleVisible ? 'translateY(0)' : 'translateY(-20px)',
            opacity: titleVisible ? 1 : 0,
            transition: 'all 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Logo */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '36px',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                border: `2px solid ${accentColor}`,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 0 20px ${accentColor}40`,
                transition: 'all 2.2s ease',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={accentColor} strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span
              style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: '13px',
                color: accentColor,
                letterSpacing: '0.28em',
                textTransform: 'uppercase',
                transition: 'color 2.2s ease',
              }}
            >
              DanzaHolo
            </span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(46px, 8vw, 88px)',
              fontWeight: '800',
              margin: '0 0 16px',
              lineHeight: 1.0,
              letterSpacing: '-0.04em',
              color: '#f1f5f9',
            }}
          >
            Aprende a bailar
            <br />
            <span
              style={{
                color: accentColor,
                textShadow: `0 0 50px ${accentColor}50`,
                transition: 'all 2.2s ease',
              }}
            >
              con IA
            </span>
          </h1>

          <p
            style={{
              fontSize: '18px',
              color: '#64748b',
              maxWidth: '520px',
              margin: '0 auto 28px',
              lineHeight: 1.65,
            }}
          >
            Un avatar holográfico te guía paso a paso. MediaPipe analiza
            tu cuerpo en tiempo real para que perfecciones cada movimiento.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {[
              'Detección de pose en vivo',
              'Avatar holográfico',
              'Ritmo con audio',
              'Puntuación en tiempo real',
            ].map((feat) => (
              <span
                key={feat}
                style={{
                  fontSize: '12px',
                  padding: '5px 14px',
                  borderRadius: '20px',
                  background: '#0f172a',
                  border: '1px solid #1e293b',
                  color: '#94a3b8',
                  fontFamily: "'DM Mono', monospace",
                }}
              >
                {feat}
              </span>
            ))}
          </div>
        </div>

        {/* Dance style cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '20px',
          }}
        >
          {styles.map((choreo, i) => (
            <DanceCard
              key={choreo.name}
              choreo={choreo}
              index={i}
              onSelect={(event) => {
                event.preventDefault()
                window.history.pushState(null, '', `/?style=${choreo.name}`)
                setSelectedStyle(choreo.name)
              }}
            />
          ))}
        </div>

        {/* How it works */}
        <div style={{ marginTop: '80px', textAlign: 'center' }}>
          <p
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: '11px',
              color: '#334155',
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              marginBottom: '32px',
            }}
          >
            Cómo funciona
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '24px',
              maxWidth: '700px',
              margin: '0 auto',
            }}
          >
            {[
              { num: '01', title: 'Elige tu ritmo', desc: 'Selecciona entre 4 géneros musicales: salsa, merengue, cumbia y disco' },
              { num: '02', title: 'Sigue el holograma', desc: 'Imita los movimientos del avatar guía que aparece en el panel derecho' },
              { num: '03', title: 'Mejora tu puntuación', desc: 'La IA detecta tu pose y te da retroalimentación instantánea en tiempo real' },
            ].map((step) => (
              <div key={step.num} style={{ textAlign: 'center' }}>
                <div
                  style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: '11px',
                    color: accentColor,
                    marginBottom: '8px',
                    letterSpacing: '0.18em',
                    transition: 'color 2.2s ease',
                  }}
                >
                  {step.num}
                </div>
                <h3 style={{ margin: '0 0 6px', fontSize: '15px', fontWeight: '700', color: '#cbd5e1' }}>
                  {step.title}
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer note */}
        <div
          style={{
            marginTop: '60px',
            textAlign: 'center',
            fontFamily: "'DM Mono', monospace",
            fontSize: '11px',
            color: '#1e293b',
          }}
        >
          Requiere permiso de cámara · Música generada sin derechos de autor · Funciona en navegadores modernos
        </div>
      </div>
    </div>
  )
}
