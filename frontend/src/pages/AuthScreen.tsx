import { useState } from 'react'
import loginBg from '../assets/login.png'

type CharacterClass = 'Alchemist' | 'BattleMage' | 'Rogue' | 'Guardian'

const CHAR_CLASSES: { id: CharacterClass; name: string; icon: string; desc: string; locked: boolean }[] = [
  { id: 'Alchemist', name: 'Alchemist', icon: '⚗️', desc: 'Master of potions & brewing', locked: false },
  { id: 'BattleMage', name: 'Battle Mage', icon: '🔥', desc: 'Coming Soon™', locked: true },
  { id: 'Rogue', name: 'Shadowblade', icon: '🗡️', desc: 'Coming Soon™', locked: true },
  { id: 'Guardian', name: 'Guardian', icon: '🛡️', desc: 'Coming Soon™', locked: true },
]

type AuthScreenProps = {
  loginForm: { username: string; password: string }
  registerForm: { username: string; password: string }
  loading: boolean
  error: string
  authStatus: string
  onLoginChange: (field: 'username' | 'password', value: string) => void
  onRegisterChange: (field: 'username' | 'password', value: string) => void
  onLogin: () => void
  onRegister: () => void
  onSkip?: () => void
}

export function AuthScreen({
  loginForm,
  registerForm,
  loading,
  error,
  authStatus,
  onLoginChange,
  onRegisterChange,
  onLogin,
  onRegister,
  onSkip,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [rememberMe, setRememberMe] = useState(false)
  const [selectedClass, setSelectedClass] = useState<CharacterClass>('Alchemist')
  const [classError, setClassError] = useState('')

  const handleClassSelect = (cls: typeof CHAR_CLASSES[0]) => {
    if (cls.locked) {
      setClassError('🔒 This class is not available yet! Only Alchemists can play for now.')
      setTimeout(() => setClassError(''), 3000)
      return
    }
    setSelectedClass(cls.id)
    setClassError('')
  }

  return (
    <div className="auth-screen" style={{ backgroundImage: `url(${loginBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="cyber-frame-container">
        <div className="frame-border"></div>
        
        <div className="auth-content">
          {mode === 'login' ? (
            <>
              <div className="input-with-icon">
                <span className="input-icon">👤</span>
                <input
                  className="cyber-input"
                  value={loginForm.username}
                  onChange={(e) => onLoginChange('username', e.target.value)}
                  placeholder="Username"
                  disabled={loading}
                />
              </div>
              
              <div className="input-with-icon">
                <span className="input-icon">🔒</span>
                <input
                  className="cyber-input"
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => onLoginChange('password', e.target.value)}
                  placeholder="Password"
                  disabled={loading}
                  onKeyDown={(e) => e.key === 'Enter' && onLogin()}
                />
              </div>

              <div className="remember-row">
                <label className="remember-checkbox">
                  <input 
                    type="checkbox" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
              </div>

              <div className="button-row">
                <button 
                  className="cyber-btn primary" 
                  onClick={onLogin} 
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Log in'}
                </button>
                <button 
                  className="cyber-btn secondary" 
                  onClick={() => setMode('register')}
                  disabled={loading}
                >
                  Sign up
                </button>
              </div>

              <div className="forgot-link">
                Forgot password?
              </div>
            </>
          ) : (
            <>
              <div className="input-with-icon">
                <span className="input-icon">👤</span>
                <input
                  className="cyber-input"
                  value={registerForm.username}
                  onChange={(e) => onRegisterChange('username', e.target.value)}
                  placeholder="Choose Username"
                  disabled={loading}
                />
              </div>

              <div className="class-selection">
                <div className="class-scroller">
                  {CHAR_CLASSES.map((cls) => (
                    <div 
                      key={cls.id}
                      className={`class-card ${selectedClass === cls.id ? 'active' : ''} ${cls.locked ? 'locked' : ''}`}
                      onClick={() => handleClassSelect(cls)}
                      title={cls.desc}
                    >
                      {cls.locked && <div className="lock-badge">🔒</div>}
                      <div className="class-icon">{cls.icon}</div>
                      <div className="class-name">{cls.name}</div>
                    </div>
                  ))}
                </div>
                {classError && (
                  <div className="class-error">{classError}</div>
                )}
              </div>
              
              <div className="input-with-icon">
                <span className="input-icon">🔒</span>
                <input
                  className="cyber-input"
                  type="password"
                  value={registerForm.password}
                  onChange={(e) => onRegisterChange('password', e.target.value)}
                  placeholder="Create Password"
                  disabled={loading}
                />
              </div>

              <div className="button-row">
                <button 
                  className="cyber-btn primary" 
                  onClick={onRegister} 
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Create Hero'}
                </button>
                <button 
                  className="cyber-btn secondary" 
                  onClick={() => setMode('login')}
                  disabled={loading}
                >
                  Back
                </button>
              </div>
            </>
          )}

          {error && (
            <div className="auth-error">
              ⚠️ {error}
            </div>
          )}

          {authStatus && (
            <div className="auth-status">
              ✨ {authStatus}
            </div>
          )}
        </div>
      </div>

      {onSkip && (
        <button className="skip-demo" onClick={onSkip}>
          Skip to Demo →
        </button>
      )}
    </div>
  )
}
