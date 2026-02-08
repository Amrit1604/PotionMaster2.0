import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import './App.css'
import wallpaper from './assets/isekai-wallpaper.svg'
import {
  apiHealth,
  apiLogin,
  apiProfile,
  apiQuests,
  apiRegister,
  apiInventory,
  apiStats,
  apiCombatSummary,
  apiCraft,
} from './api'

type Profile = {
  username: string
  level: number
  gameLevel: number
  rank: string
  tier: string
  experience: number
  credits: number
  health: number
}

type QuestData = {
  active: string[]
  completed: string[]
}

type StatsData = {
  level: number
  gameLevel: number
  experience: number
  credits: number
  health: number
  defeatedMonsters: number
  potionsCount: number
}

type CombatSummary = {
  defeatedMonsters: number
  gameLevel: number
  health: number
  credits: number
}

function App() {
  const [apiStatus, setApiStatus] = useState('Booting...')
  const [apiOnline, setApiOnline] = useState(false)
  const [authToken, setAuthToken] = useState<string | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [potions, setPotions] = useState<string[]>([])
  const [ingredients, setIngredients] = useState<string[]>([])
  const [quests, setQuests] = useState<QuestData>({ active: [], completed: [] })
  const [statsData, setStatsData] = useState<StatsData | null>(null)
  const [combatSummary, setCombatSummary] = useState<CombatSummary | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [actionStatus, setActionStatus] = useState('')

  const [loginForm, setLoginForm] = useState({ username: '', password: '' })
  const [registerForm, setRegisterForm] = useState({ username: '', password: '' })

  const wallpapers = [wallpaper]
  const [wallpaperIndex, setWallpaperIndex] = useState(0)

  useEffect(() => {
    apiHealth()
      .then((data) => {
        setApiStatus(`${data.service} online`)
        setApiOnline(true)
      })
      .catch(() => {
        setApiStatus('Offline - start the backend to connect')
        setApiOnline(false)
      })
  }, [])

  useEffect(() => {
    if (wallpapers.length <= 1) {
      return
    }
    const timer = window.setInterval(() => {
      setWallpaperIndex((prev) => (prev + 1) % wallpapers.length)
    }, 12000)
    return () => window.clearInterval(timer)
  }, [wallpapers.length])

  useEffect(() => {
    if (!authToken) {
      return
    }

    Promise.all([
      apiProfile(authToken),
      apiInventory(authToken),
      apiQuests(authToken),
      apiStats(authToken),
      apiCombatSummary(authToken),
    ])
      .then(([profileData, inventoryData, questData, statsResponse, combatResponse]) => {
        setProfile(profileData)
        setPotions(inventoryData.potions)
        setIngredients(inventoryData.ingredients)
        setQuests(questData)
        setStatsData(statsResponse)
        setCombatSummary(combatResponse)
      })
      .catch((err) => setError(err.message))
  }, [authToken])

  const displayName = profile?.username || 'Wandering Alchemist'
  const rankLabel = profile?.rank || 'Arcane Initiate'
  const tierLabel = profile?.tier || 'Ethereal'

  const stats = useMemo(
    () => [
      { label: 'Level', value: profile?.level ?? 1 },
      { label: 'Game Tier', value: profile?.gameLevel ?? 1 },
      { label: 'Experience', value: profile?.experience ?? 0 },
      { label: 'Credits', value: profile?.credits ?? 0 },
      { label: 'Health', value: profile?.health ?? 100 },
    ],
    [profile],
  )

  const handleLogin = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiLogin(loginForm.username, loginForm.password)
      setAuthToken(data.token)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async () => {
    setLoading(true)
    setError('')
    try {
      await apiRegister(registerForm.username, registerForm.password)
      setRegisterForm({ username: '', password: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const handleCraft = async () => {
    if (!authToken) {
      setActionStatus('Login required to start brewing.')
      return
    }
    setActionStatus('Starting ritual...')
    try {
      await apiCraft(authToken, { action: 'brew' })
      setActionStatus('Crafting command sent.')
    } catch (err) {
      setActionStatus(err instanceof Error ? err.message : 'Crafting failed')
    }
  }

  return (
    <div
      className="app"
      style={{ '--wallpaper': `url(${wallpapers[wallpaperIndex]})` } as CSSProperties}
    >
      <header className="hero">
        <nav className="hero-nav">
          <div className="brand">PotionMaster</div>
          <div className="status-pill">{apiStatus}</div>
          <div className="nav-actions">
            <button className="ghost">Lore</button>
            <button className="ghost">Guild</button>
            <button className="primary">Launch Realm</button>
          </div>
        </nav>

        <div className="hero-grid">
          <div className="hero-copy">
            <div className="tag">Isekai Alchemy Command</div>
            <h1>
              Forge legendary brews, guide your guild, and dominate the astral economy.
            </h1>
            <p>
              A vibrant, cinematic interface for the PotionMaster backend. Switch between
              rituals, combat simulations, and quest operations without leaving the arcane
              command center.
            </p>
            <div className="hero-actions">
              <button className="primary">Enter the Cauldron</button>
              <button className="secondary">View Storyline</button>
            </div>
            <div className="hero-metrics">
              <div>
                <span>Session</span>
                <strong>02:48</strong>
              </div>
              <div>
                <span>Guild Rank</span>
                <strong>{rankLabel}</strong>
              </div>
              <div>
                <span>Realm Tier</span>
                <strong>{tierLabel}</strong>
              </div>
            </div>
          </div>

          <div className="hero-panel">
            <div className="panel-header">
              <div>
                <h2>Arcane Operator</h2>
                <span>{displayName}</span>
              </div>
              <div className="panel-chip">Live Sync</div>
            </div>
            <div className="panel-stats">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </div>
              ))}
            </div>
            <div className="panel-actions">
              <button className="secondary">Deploy Escort</button>
              <button className="primary" onClick={handleCraft}>
                Boost Ritual
              </button>
            </div>
            <div className="panel-footnote">Encrypted sync with the Java core.</div>
          </div>
        </div>
      </header>

      <main className="main">
        {!apiOnline && (
          <section className="banner">
            Backend offline. Start the Java server to enable live data.
          </section>
        )}
        <section className="section reveal">
          <div className="section-title">
            <h3>Guild Command</h3>
            <p>Core systems connected to your account and quest ledger.</p>
          </div>
          <div className="grid three">
            <article className="card">
              <h4>Quest Board</h4>
              <p>Active contracts and completed seals from the backend.</p>
              <div className="stack">
                {(quests.active.length ? quests.active : ['No active quests yet']).map((quest) => (
                  <span key={quest}>{quest}</span>
                ))}
              </div>
              <div className="muted">Completed: {quests.completed.length}</div>
            </article>
            <article className="card">
              <h4>Potion Vault</h4>
              <p>Your distilled inventory synced from saved progress.</p>
              <div className="stack">
                {(potions.length ? potions : ['No brewed potions yet']).map((potion) => (
                  <span key={potion}>{potion}</span>
                ))}
              </div>
              <button className="ghost">Refine Stock</button>
            </article>
            <article className="card">
              <h4>Combat Simulator</h4>
              <p>Train squads with cinematic effects and live telemetry.</p>
              <div className="progress">
                <div style={{ width: '72%' }} />
              </div>
              <div className="muted">
                Defeated Monsters: {combatSummary?.defeatedMonsters ?? 0}
              </div>
            </article>
          </div>
        </section>

        <section className="section reveal">
          <div className="section-title">
            <h3>Inventory & Ingredients</h3>
            <p>Direct sync from the console inventory system.</p>
          </div>
          <div className="grid two">
            <article className="card">
              <h4>Ingredient Matrix</h4>
              <p>Unlocked catalysts ready for brewing.</p>
              <div className="stack">
                {(ingredients.length ? ingredients : ['No ingredients synced yet']).map(
                  (item, index) => (
                    <span key={`${item}-${index}`}>{item}</span>
                  ),
                )}
              </div>
            </article>
            <article className="card">
              <h4>Vital Stats</h4>
              <p>Combat and progression stats from the backend.</p>
              <div className="panel-stats">
                <div>
                  <span>Defeated</span>
                  <strong>{statsData?.defeatedMonsters ?? 0}</strong>
                </div>
                <div>
                  <span>Potions</span>
                  <strong>{statsData?.potionsCount ?? potions.length}</strong>
                </div>
                <div>
                  <span>Credits</span>
                  <strong>{statsData?.credits ?? 0}</strong>
                </div>
                <div>
                  <span>Health</span>
                  <strong>{statsData?.health ?? 0}</strong>
                </div>
              </div>
              <button className="secondary" onClick={handleCraft}>
                Start Crafting Ritual
              </button>
              {actionStatus && <div className="muted">{actionStatus}</div>}
            </article>
          </div>
        </section>

        <section className="section reveal">
          <div className="section-title">
            <h3>Arcane Access</h3>
            <p>Login or register to sync your console backend with this UI.</p>
          </div>
          <div className="grid two">
            <div className="card form-card">
              <h4>Login</h4>
              <label>
                Username
                <input
                  value={loginForm.username}
                  onChange={(event) =>
                    setLoginForm((prev) => ({ ...prev, username: event.target.value }))
                  }
                  placeholder="Amrit"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(event) =>
                    setLoginForm((prev) => ({ ...prev, password: event.target.value }))
                  }
                  placeholder="••••••••"
                />
              </label>
              <button className="primary" onClick={handleLogin} disabled={loading}>
                {loading ? 'Syncing...' : 'Enter Realm'}
              </button>
              {error && <div className="error">{error}</div>}
            </div>
            <div className="card form-card">
              <h4>Register</h4>
              <label>
                Username
                <input
                  value={registerForm.username}
                  onChange={(event) =>
                    setRegisterForm((prev) => ({ ...prev, username: event.target.value }))
                  }
                  placeholder="Choose a name"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={registerForm.password}
                  onChange={(event) =>
                    setRegisterForm((prev) => ({ ...prev, password: event.target.value }))
                  }
                  placeholder="Create a passphrase"
                />
              </label>
              <button className="secondary" onClick={handleRegister} disabled={loading}>
                {loading ? 'Forging...' : 'Create Account'}
              </button>
            </div>
          </div>
        </section>

        <section className="section reveal">
          <div className="section-title">
            <h3>Alchemy Systems</h3>
            <p>Modules designed for a professional, high-impact experience.</p>
          </div>
          <div className="grid four">
            {[
              { title: 'Ingredient Matrix', desc: 'Track infused catalysts and rarity tiers.' },
              { title: 'Ritual Flow', desc: 'Sequence arcane steps with timed boosts.' },
              { title: 'Guild Treasury', desc: 'Allocate credits and secure supply chains.' },
              { title: 'Isekai Feed', desc: 'Broadcast achievements to the guild front.' },
            ].map((item) => (
              <article key={item.title} className="card compact">
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
                <button className="ghost" onClick={handleCraft}>
                  Open
                </button>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <strong>PotionMaster UI</strong>
          <span>Vibrant Isekai Ops Console</span>
        </div>
        <div className="footer-actions">
          <button className="ghost">Patch Notes</button>
          <button className="ghost">Support</button>
          <button className="primary">Deploy Update</button>
        </div>
      </footer>
    </div>
  )
}

export default App
