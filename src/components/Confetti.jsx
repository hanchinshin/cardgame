import { useMemo } from 'react'

const COLORS = ['#FFE066', '#FF6B6B', '#4ADE80', '#60A5FA', '#F472B6', '#FBBF24', '#fff']

export default function Confetti() {
  const particles = useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      delay: Math.random() * 0.5,
      duration: 1.8 + Math.random() * 1.2,
      size: 4 + Math.random() * 6,
      drift: (Math.random() - 0.5) * 60,
    })), [])

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute top-0 rounded-sm"
          style={{
            left: `${p.x}%`,
            width: `${p.size}px`,
            height: `${p.size * 0.6}px`,
            backgroundColor: p.color,
            animation: `confettiFall ${p.duration}s ease-in forwards`,
            animationDelay: `${p.delay}s`,
            transform: `translateX(${p.drift}px)`,
          }}
        />
      ))}
    </div>
  )
}
