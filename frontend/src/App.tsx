import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Route, Routes } from 'react-router-dom'
import './App.css'
import wallpaper from './assets/isekai-wallpaper.svg'
import {
  apiHealth,
  apiLogin,
  apiLogout,
  apiProfile,
  apiQuests,
  apiRefresh,
  apiRegister,
  apiInventory,
  apiStats,
  apiCombatSummary,
  apiCombatAttack,
  apiQuestsAvailable,
  apiQuestsAccept,
  apiQuestsComplete,
  apiCraft,
} from './api'
import type { CombatSummary, Profile, QuestData, QuestInfo, StatItem, StatsData } from './types'
import { SplashScreen } from './pages/SplashScreen'
import { AuthScreen } from './pages/AuthScreen'
import { TownHub } from './pages/TownHub'
import { AlchemyPage } from './pages/AlchemyPage'
import { CombatPage } from './pages/CombatPage'
import { InventoryPage } from './pages/InventoryPage'
import { QuestsPage } from './pages/QuestsPage'
import { ProfilePage } from './pages/ProfilePage'
import { SystemNotification, type Notification } from './components/SystemNotification'
import { StatusWindow } from './components/StatusWindow'
import { DailyQuests } from './components/DailyQuests'
import { getPlayerRank } from './utils/raritySystem'

function App() {
  const [gameState, setGameState] = useState<'splash' | 'auth' | 'town' | 'playing'>('splash')
  const [apiOnline, setApiOnline] = useState(false)
  const [authToken, setAuthToken] = useState<string | null>(null)
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [potions, setPotions] = useState<string[]>([])
  const [ingredients, setIngredients] = useState<string[]>([])
  const [quests, setQuests] = useState<QuestData>({ active: [], completed: [] })
  const [availableQuests, setAvailableQuests] = useState<QuestInfo[]>([])
  const [statsData, setStatsData] = useState<StatsData | null>(null)
  const [combatSummary, setCombatSummary] = useState<CombatSummary | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [authStatus, setAuthStatus] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [actionStatus, setActionStatus] = useState('')
  const [combatStatus, setCombatStatus] = useState('')
  const [questStatus, setQuestStatus] = useState('')

  const [loginForm, setLoginForm] = useState({ username: '', password: '' })
  const [registerForm, setRegisterForm] = useState({ username: '', password: '' })

  // RPG System States
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [statusWindowOpen, setStatusWindowOpen] = useState(false)
  const [dailyQuestsOpen, setDailyQuestsOpen] = useState(false)
  const [previousLevel, setPreviousLevel] = useState(1)

  const wallpapers = [wallpaper]
  const [wallpaperIndex, setWallpaperIndex] = useState(0)

  useEffect(() => {
    const storedToken = window.localStorage.getItem('pm_token')
    const storedExpires = window.localStorage.getItem('pm_expires')
    if (!storedToken) {
      return
    }
    const expiresAt = storedExpires ? Number(storedExpires) : null
    if (expiresAt && expiresAt > Date.now()) {
      setAuthToken(storedToken)
      setSessionExpiresAt(expiresAt)
      setGameState('town')
      return
    }
    attemptRefresh(storedToken)
  }, [])

  useEffect(() => {
    apiHealth()
      .then(() => {
        setApiOnline(true)
      })
      .catch(() => {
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

  const refreshData = () => {
    if (!authToken) {
      return
    }

    Promise.all([
      apiProfile(authToken),
      apiInventory(authToken),
      apiQuests(authToken),
      apiStats(authToken),
      apiCombatSummary(authToken),
      apiQuestsAvailable(authToken),
    ])
      .then(
        ([profileData, inventoryData, questData, statsResponse, combatResponse, available]) => {
        setProfile(profileData)
        setPotions(inventoryData.potions)
        setIngredients(inventoryData.ingredients)
        setQuests(questData)
        setStatsData(statsResponse)
        setCombatSummary(combatResponse)
        setAvailableQuests(available.available)
      })
      .catch((err) => {
        setError(err.message)
        if (err.message.toLowerCase().includes('unauthorized')) {
          attemptRefresh(authToken)
        }
      })
  }

  useEffect(() => {
    refreshData()
  }, [authToken])

  // Check for level up and trigger notification
  useEffect(() => {
    if (profile && profile.level > previousLevel) {
      addNotification({
        id: `levelup-${Date.now()}`,
        type: 'level-up',
        title: 'LEVEL UP!',
        message: `Congratulations! You've reached Level ${profile.level}!`,
        icon: '⬆️',
      })
      setPreviousLevel(profile.level)
    } else if (profile && previousLevel === 1) {
      setPreviousLevel(profile.level)
    }
  }, [profile?.level])

  const stats: StatItem[] = useMemo(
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
      setSessionExpiresAt(data.expiresAt)
      window.localStorage.setItem('pm_token', data.token)
      window.localStorage.setItem('pm_expires', String(data.expiresAt))
      setAuthStatus('✅ Welcome back, hero!')
      setGameState('town')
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
      setAuthStatus('✨ Hero created! Now login to begin.')
      setRegisterForm({ username: '', password: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    if (!authToken) {
      return
    }
    try {
      await apiLogout(authToken)
    } catch (err) {
      setAuthStatus(err instanceof Error ? err.message : 'Logout failed')
    }
    setAuthToken(null)
    setSessionExpiresAt(null)
    setProfile(null)
    setPotions([])
    setIngredients([])
    setQuests({ active: [], completed: [] })
    setAvailableQuests([])
    setStatsData(null)
    setCombatSummary(null)
    window.localStorage.removeItem('pm_token')
    setGameState('splash')
    window.localStorage.removeItem('pm_expires')
  }

  const attemptRefresh = async (token: string) => {
    if (refreshing) {
      return
    }
    setRefreshing(true)
    try {
      const data = await apiRefresh(token)
      setAuthToken(data.token)
      setSessionExpiresAt(data.expiresAt)
      window.localStorage.setItem('pm_token', data.token)
      window.localStorage.setItem('pm_expires', String(data.expiresAt))
      setAuthStatus('Session refreshed.')
    } catch {
      setAuthToken(null)
      setSessionExpiresAt(null)
      window.localStorage.removeItem('pm_token')
      window.localStorage.removeItem('pm_expires')
    } finally {
      setRefreshing(false)
    }
  }

  // Notification system
  const addNotification = (notification: Notification) => {
    setNotifications(prev => [...prev, notification])
  }

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const handleCraft = async () => {
    if (!authToken) {
      setActionStatus('🔒 Authentication required to access the cauldron!')
      return
    }
    if (ingredients.length < 2) {
      setActionStatus('⚠️ Insufficient reagents! Gather at least 2 ingredients.')
      return
    }
    setActionStatus('✨ Brewing magical concoction...')
    try {
      const brewResult = await apiCraft(authToken, ingredients.slice(0, 2))
      setActionStatus(`⚗️ Successfully crafted ${brewResult.potionName}!`)
      addNotification({
        id: `craft-${Date.now()}`,
        type: 'item-acquired',
        title: 'POTION CRAFTED!',
        message: `You've created: ${brewResult.potionName}`,
        icon: '⚗️',
      })
      refreshData()
    } catch (err) {
      setActionStatus(err instanceof Error ? err.message : '❌ Alchemy failed')
    }
  }

  const handleCombat = async () => {
    if (!authToken) {
      setCombatStatus('🔒 You must be logged in to enter the arena!')
      return
    }
    if (potions.length === 0) {
      setCombatStatus('⚠️ No potions in inventory! Craft some first.')
      return
    }
    setCombatStatus('⚔️ Engaging hostile creature...')
    try {
      const result = await apiCombatAttack(authToken, potions[0])
      setCombatStatus(
        result.victory
          ? `🏆 Victory! Defeated ${result.monsterName}! Earned ${result.rewardCredits} gold.`
          : `⚔️ Battle with ${result.monsterName}! You lost ${result.healthLost} HP.`,
      )
      refreshData()
    } catch (err) {
      setCombatStatus(err instanceof Error ? err.message : '❌ Combat encounter failed')
    }
  }

  const handleAcceptQuest = async () => {
    if (!authToken) {
      setQuestStatus('🔒 Must be logged in to accept quests!')
      return
    }
    if (availableQuests.length === 0) {
      setQuestStatus('📜 No quests available at the moment. Check back later.')
      return
    }
    try {
      const quest = availableQuests[0]
      await apiQuestsAccept(authToken, quest.id)
      setQuestStatus(`✅ Quest accepted: ${quest.name}!`)
      refreshData()
    } catch (err) {
      setQuestStatus(err instanceof Error ? err.message : '❌ Failed to accept quest')
    }
  }

  const handleCompleteQuest = async () => {
    if (!authToken) {
      setQuestStatus('🔒 Authentication required to claim rewards!')
      return
    }
    if (quests.active.length === 0) {
      setQuestStatus('📜 No active quests to complete.')
      return
    }
    try {
      const questId = quests.active[0]
        const result = await apiQuestsComplete(authToken, questId)
      setQuestStatus(`🎉 Quest completed: ${result.name}! Reward: ${result.reward}`)
      addNotification({
        id: `quest-${Date.now()}`,
        type: 'quest-complete',
        title: 'QUEST COMPLETED!',
        message: `${result.name} - Reward: ${result.reward}`,
        icon: '✅',
      })
        refreshData()
    } catch (err) {
      setQuestStatus(err instanceof Error ? err.message : '❌ Quest completion failed')
    }
  }

  // Splash Screen
  if (gameState === 'splash') {
    return (
      <div className="app" style={{ '--wallpaper': `url(${wallpapers[wallpaperIndex]})` } as CSSProperties}>
        <SplashScreen onEnter={() => setGameState('auth')} />
      </div>
    )
  }

  // Auth Screen
  if (gameState === 'auth') {
    return (
      <div className="app" style={{ '--wallpaper': `url(${wallpapers[wallpaperIndex]})` } as CSSProperties}>
        <AuthScreen
          loginForm={loginForm}
          registerForm={registerForm}
          loading={loading}
          error={error}
          authStatus={authStatus}
          onLoginChange={(field, value) => setLoginForm(prev => ({ ...prev, [field]: value }))}
          onRegisterChange={(field, value) => setRegisterForm(prev => ({ ...prev, [field]: value }))}
          onLogin={handleLogin}
          onRegister={handleRegister}
          onSkip={() => setGameState('town')}
        />
      </div>
    )
  }

  // Town Hub
  if (gameState === 'town') {
    const playerRank = profile ? getPlayerRank(profile.level) : 'E'
    const enhancedProfile = profile ? {
      ...profile,
      rank: playerRank,
      xp: profile.experience,
      nextLevelXP: profile.level * 100, // Simple XP formula
    } : null

    return (
      <div className="app" style={{ '--wallpaper': `url(${wallpapers[wallpaperIndex]})` } as CSSProperties}>
        <TownHub
          profile={profile}
          potions={potions}
          ingredients={ingredients}
          onLogout={handleLogout}
          onCraft={handleCraft}
          onOpenStatus={() => setStatusWindowOpen(true)}
          onOpenDailyQuests={() => setDailyQuestsOpen(true)}
        />
        
        {/* RPG System Components */}
        <SystemNotification 
          notifications={notifications} 
          onClose={removeNotification} 
        />
        
        {enhancedProfile && (
          <StatusWindow
            profile={enhancedProfile}
            isOpen={statusWindowOpen}
            onClose={() => setStatusWindowOpen(false)}
          />
        )}
        
        <DailyQuests
          isOpen={dailyQuestsOpen}
          onClose={() => setDailyQuestsOpen(false)}
          onQuestComplete={(_questId) => {
            addNotification({
              id: `daily-${Date.now()}`,
              type: 'daily-quest',
              title: 'DAILY QUEST COMPLETE!',
              message: 'Rewards claimed successfully!',
              icon: '🎁',
            })
          }}
        />
      </div>
    )
  }

  // Main Game (with nav)
  return (
    <div
      className="app"
      style={{ '--wallpaper': `url(${wallpapers[wallpaperIndex]})` } as CSSProperties}
    >
      {!apiOnline && (
        <div className="game-banner">
          ⚠️ Game Server Offline • Start the backend to unleash the magic!
        </div>
      )}

      <Routes>
        <Route path="/" element={<TownHub profile={profile} potions={potions} ingredients={ingredients} onLogout={handleLogout} onCraft={handleCraft} />} />
        <Route
          path="/alchemy"
          element={
            <div className="game-page">
              <AlchemyPage
                ingredients={ingredients}
                potions={potions}
                actionStatus={actionStatus}
                onCraft={handleCraft}
              />
              <button className="back-to-town" onClick={() => window.history.back()}>
                ← Back to Town
              </button>
            </div>
          }
        />
        <Route
          path="/combat"
          element={
            <div className="game-page">
              <CombatPage
                combatSummary={combatSummary}
                potions={potions}
                combatStatus={combatStatus}
                onCombat={handleCombat}
              />
              <button className="back-to-town" onClick={() => window.history.back()}>
                ← Back to Town
              </button>
            </div>
          }
        />
        <Route
          path="/inventory"
          element={
            <div className="game-page">
              <InventoryPage ingredients={ingredients} potions={potions} stats={statsData} />
              <button className="back-to-town" onClick={() => window.history.back()}>
                ← Back to Town
              </button>
            </div>
          }
        />
        <Route
          path="/quests"
          element={
            <div className="game-page">
              <QuestsPage
                quests={quests}
                available={availableQuests}
                questStatus={questStatus}
                onAccept={handleAcceptQuest}
                onComplete={handleCompleteQuest}
              />
              <button className="back-to-town" onClick={() => window.history.back()}>
                ← Back to Town
              </button>
            </div>
          }
        />
        <Route
          path="/profile"
          element={
            <div className="game-page">
              <ProfilePage
                profile={profile}
                stats={stats}
                loginForm={loginForm}
                registerForm={registerForm}
                loading={loading}
                error={error}
                authStatus={authStatus}
                sessionExpiresAt={sessionExpiresAt}
                onLoginChange={(field, value) =>
                  setLoginForm((prev) => ({ ...prev, [field]: value }))
                }
                onRegisterChange={(field, value) =>
                  setRegisterForm((prev) => ({ ...prev, [field]: value }))
                }
                onLogin={handleLogin}
                onRegister={handleRegister}
                onLogout={handleLogout}
              />
              <button className="back-to-town" onClick={() => window.history.back()}>
                ← Back to Town
              </button>
            </div>
          }
        />
      </Routes>
    </div>
  )
}

export default App
