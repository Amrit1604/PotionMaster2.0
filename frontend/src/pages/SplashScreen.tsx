import { useState } from 'react'
import menuBg from '../assets/menu.png'

type SplashScreenProps = {
  onEnter: () => void
}

export function SplashScreen({ onEnter }: SplashScreenProps) {
  const [particles] = useState(() => 
    Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 3}s`,
      duration: `${3 + Math.random() * 4}s`
    }))
  )

  return (
    <div className="splash-screen" style={{ backgroundImage: `url(${menuBg})` }}>
      <div className="splash-content">
        {/* Title is in the background image, so we hide the text overlay */}
        <div className="splash-logo" style={{ opacity: 0, pointerEvents: 'none' }}>
          <h1 className="game-title">
            ⚗️ POTIONMASTER
          </h1>
          <div className="game-subtitle">
            Chronicles of the Alchemist
          </div>
        </div>
        
        <div className="splash-tagline" style={{ opacity: 0 }}>
          🐉 Brew • Battle • Conquer 🗡️
        </div>

        <button className="splash-button" onClick={onEnter}>
          <span className="button-shine">▶ Press to Begin Your Journey</span>
        </button>

        <div className="splash-footer">
          <span className="version-tag">⚔️ Version 1.0 • Fantasy Edition</span>
        </div>
      </div>
      
      <div className="splash-particles">
        {particles.map((p) => (
          <div key={p.id} className="particle" style={{ 
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration
          }} />
        ))}
      </div>
    </div>
  )
}
