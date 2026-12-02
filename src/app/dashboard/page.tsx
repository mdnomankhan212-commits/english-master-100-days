'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { BookOpen, Sparkles, Volume2, MoreVertical, Settings, ShieldAlert, Heart, ChevronLeft, ChevronRight, Star, RotateCcw, Layers, AlertTriangle, Wand2, FileText, Trophy, Bot, Mic, LogOut, LogIn } from 'lucide-react'
import { megaDictionaryData } from '../../dictionaryData'
import RoadmapGrid from '../../components/RoadmapGrid'
import DashboardModals from '../../components/DashboardModals'
import { supabase, signOutUser } from '../../lib/supabase'

// নতুন ৪টি এডভান্সড ফিচারের কম্পোনেন্ট ইমপোর্ট
import SmartWeaknessWidget from '../../components/SmartWeaknessWidget'
import AdvancedQuizWidget from '../../components/AdvancedQuizWidget'
import AIStoryWidget from '../../components/AIStoryWidget'
import VocabularyBadgesWidget from '../../components/VocabularyBadgesWidget'

export default function DashboardPage() {
  const router = useRouter()
  const [userId, setUserId] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)

  const [unlockedDays, setUnlockedDays] = useState<number[]>([1])
  const [activeCodeDay, setActiveCodeDay] = useState<number | null>(null)
  const [secretCodeInput, setSecretCodeInput] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [userToken, setUserToken] = useState('')
  const [streak, setStreak] = useState(1)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [isOnline, setIsOnline] = useState(true)
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [showMenuDropdown, setShowMenuDropdown] = useState(false)
  
  // প্রতিদিন ১০টি শব্দ দেখানোর জন্য স্টেট
  const [dailyWords, setDailyWords] = useState<any[]>([])
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [favorites, setFavorites] = useState<string[]>([])

  const syncProgressToSupabase = async (
    uid: string,
    nextDays: number[],
    nextStreak: number,
    nextFavs: string[]
  ) => {
    try {
      await supabase.from('user_progress').upsert(
        {
          id: uid,
          completed_days: nextDays,
          current_streak: nextStreak,
          favorite_words: nextFavs,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
    } catch (err) {
      console.error('Supabase sync error:', err)
    }
  }

  useEffect(() => {
    let localFavs: string[] = []
    const savedFavs = localStorage.getItem('dictionaryFavorites')
    if (savedFavs) {
      try {
        localFavs = JSON.parse(savedFavs)
        setFavorites(localFavs)
      } catch (e) {
        console.error(e)
      }
    }

    if (megaDictionaryData && megaDictionaryData.length > 0) {
      const today = new Date().toDateString()
      let hash = 0
      for (let i = 0; i < today.length; i++) {
        hash = today.charCodeAt(i) + ((hash << 5) - hash)
      }
      const startIndex = Math.abs(hash) % (megaDictionaryData.length - 15)
      const selectedBatch = megaDictionaryData.slice(startIndex, startIndex + 10)
      setDailyWords(selectedBatch)
    }

    let token = localStorage.getItem('user_unique_token')
    if (!token) {
      token = 'ENG-' + Math.floor(1000 + Math.random() * 9000)
      localStorage.setItem('user_unique_token', token)
    }
    setUserToken(token)

    let localUnlocked: number[] = [1]
    const savedUnlocked = localStorage.getItem('unlocked_days')
    if (savedUnlocked) {
      try {
        localUnlocked = JSON.parse(savedUnlocked)
        setUnlockedDays(localUnlocked)
      } catch (e) {
        console.log(e)
      }
    }

    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      setIsDarkMode(true)
      document.documentElement.classList.add('dark')
    }

    setIsOnline(navigator.onLine)
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    const lastLoginDate = localStorage.getItem('last_login_date')
    let currentStreak = Number(localStorage.getItem('user_streak') || '1')
    const todayStr = new Date().toDateString()

    if (lastLoginDate !== todayStr) {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)

      if (lastLoginDate === yesterday.toDateString()) {
        currentStreak = currentStreak + 1
        setStreak(currentStreak)
        localStorage.setItem('user_streak', currentStreak.toString())
      } else if (!lastLoginDate) {
        currentStreak = 1
        setStreak(1)
        localStorage.setItem('user_streak', '1')
      } else {
        setStreak(currentStreak)
      }
      localStorage.setItem('last_login_date', todayStr)
    } else {
      setStreak(currentStreak)
    }

    // Supabase ইউজার ও প্রগ্রেস চেক
    const loadUserAndProgress = async () => {
      const { data } = await supabase.auth.getUser()
      const currentUser = data?.user
      if (currentUser) {
        setUserId(currentUser.id)
        setUserEmail(currentUser.email ?? null)

        const { data: progressRow } = await supabase
          .from('user_progress')
          .select('completed_days, current_streak, favorite_words')
          .eq('id', currentUser.id)
          .maybeSingle()

        if (progressRow) {
          const dbDays = Array.isArray(progressRow.completed_days) && progressRow.completed_days.length > 0
            ? progressRow.completed_days
            : localUnlocked
          const dbStreak = typeof progressRow.current_streak === 'number' && progressRow.current_streak > 0
            ? Math.max(progressRow.current_streak, currentStreak)
            : currentStreak
          const dbFavs = Array.isArray(progressRow.favorite_words) && progressRow.favorite_words.length > 0
            ? progressRow.favorite_words
            : localFavs

          setUnlockedDays(dbDays)
          setStreak(dbStreak)
          setFavorites(dbFavs)
          localStorage.setItem('unlocked_days', JSON.stringify(dbDays))
          localStorage.setItem('user_streak', dbStreak.toString())
          localStorage.setItem('dictionaryFavorites', JSON.stringify(dbFavs))
        } else {
          await syncProgressToSupabase(currentUser.id, localUnlocked, currentStreak, localFavs)
        }
      }
    }

    loadUserAndProgress()

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const speakWord = (text: string) => {
    if ('speechSynthesis' in window && text) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  const toggleFavorite = (wordText: string) => {
    let updatedFavs: string[]
    if (favorites.includes(wordText)) {
      updatedFavs = favorites.filter((w) => w !== wordText)
    } else {
      updatedFavs = [...favorites, wordText]
    }
    setFavorites(updatedFavs)
    localStorage.setItem('dictionaryFavorites', JSON.stringify(updatedFavs))
    if (userId) {
      syncProgressToSupabase(userId, unlockedDays, streak, updatedFavs)
    }
  }

  const toggleDarkMode = () => {
    if (isDarkMode) {
      setIsDarkMode(false)
      localStorage.setItem('theme', 'light')
      document.documentElement.classList.remove('dark')
    } else {
      setIsDarkMode(true)
      localStorage.setItem('theme', 'dark')
      document.documentElement.classList.add('dark')
    }
  }

  const handleLogout = async () => {
    await signOutUser()
    setUserId(null)
    setUserEmail(null)
    router.push('/login')
    router.refresh()
  }

  const handleResetProgress = async () => {
    if (window.confirm('⚠️ তুমি কি নিশ্চিত যে তোমার সমস্ত প্রোগ্রেস, স্ট্রিক, ফেভারিট এবং আনলক করা লেভেল রিসেট করতে চাও?')) {
      localStorage.removeItem('unlocked_days')
      localStorage.removeItem('user_streak')
      localStorage.removeItem('last_login_date')
      localStorage.removeItem('favorite_words')
      localStorage.removeItem('dictionaryFavorites')
      if (userId) {
        await syncProgressToSupabase(userId, [1], 1, [])
      }
      alert('সমস্ত প্রোগ্রেস সফলভাবে রিসেট করা হয়েছে! অ্যাপটি রিফ্রেশ হচ্ছে। 🔄')
      window.location.reload()
    }
  }

  const handleUnlockWithCode = (targetDay: number) => {
    const prevDay = targetDay - 1
    const expectedCode = `${userToken}-D${prevDay}-UNLOCK`

    if (secretCodeInput.trim().toUpperCase() === expectedCode) {
      const newUnlocked = Array.from(new Set([...unlockedDays, targetDay]))
      setUnlockedDays(newUnlocked)
      localStorage.setItem('unlocked_days', JSON.stringify(newUnlocked))
      if (userId) {
        syncProgressToSupabase(userId, newUnlocked, streak, favorites)
      }
      setActiveCodeDay(null)
      setSecretCodeInput('')
      setErrorMsg('')
      alert(`অভিনন্দন! দিন ${targetDay} সফলভাবে আনলক হয়ে গেছে! 🎉`)
    } else {
      setErrorMsg('ভুল ওটিপি কোড! আগের দিনের লেসন শেষ করে সঠিক কোডটি দিন।')
    }
  }

  const totalDays = 100
  const daysList = Array.from({ length: totalDays }, (_, i) => i + 1)
  const currentWord = dailyWords[currentWordIndex]
  const isFav = currentWord ? favorites.includes(currentWord.word) : false

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-8 transition-colors duration-300">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* প্রিমিয়াম হেডার */}
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 p-4 px-6 rounded-3xl flex items-center justify-between shadow-sm sticky top-4 z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-blue-600/10 dark:bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="font-extrabold text-slate-800 dark:text-white text-base sm:text-lg tracking-tight leading-none">English Master</h1>
              {userEmail && (
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5 truncate max-w-[160px] sm:max-w-xs">
                  {userEmail}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {userId ? (
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 text-xs font-bold transition"
                title="লগআউট করুন"
              >
                <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">লগআউট</span>
              </button>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 text-xs font-bold transition"
                title="লগইন করুন"
              >
                <LogIn className="w-3.5 h-3.5" /> <span className="hidden sm:inline">লগইন</span>
              </Link>
            )}

            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition shadow-inner"
              title="থিম পরিবর্তন করুন"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>

            <div className="relative">
              <button
                onClick={() => setShowMenuDropdown(!showMenuDropdown)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-2xl shadow-md shadow-blue-500/20 transition transform active:scale-95"
              >
                <MoreVertical className="w-4 h-4" /> ফিচারসমূহ
              </button>

              {showMenuDropdown && (
                <div className="absolute right-0 mt-3 w-60 max-h-96 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-2 z-50 text-xs font-medium space-y-1">
                  <Link href="/dictionary" className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <Star className="w-4 h-4 text-amber-500" /> ফেভারিট লিস্ট
                  </Link>
                  <Link href="/revision" className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <RotateCcw className="w-4 h-4 text-blue-500" /> রিভিশন মোড
                  </Link>
                  <Link href="/dictionary" className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <BookOpen className="w-4 h-4 text-emerald-500" /> শব্দভাণ্ডার
                  </Link>
                  <Link href="/flashcards" className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <Layers className="w-4 h-4 text-purple-500" /> ভিজ্যুয়াল ফ্ল্যাশকার্ড
                  </Link>
                  <Link href="/weakness" className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <AlertTriangle className="w-4 h-4 text-rose-500" /> উইকনেস ফাইন্ডার
                  </Link>
                  <Link href="/ai-story" className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <Wand2 className="w-4 h-4 text-indigo-500" /> এআই স্টোরি মেকার
                  </Link>
                  <Link href="/mock-exam" className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <FileText className="w-4 h-4 text-teal-500" /> মক টেস্ট এক্সাম
                  </Link>
                  <Link href="/badges" className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <Trophy className="w-4 h-4 text-yellow-500" /> ব্যাজ ও অ্যাচিভমেন্ট
                  </Link>
                  <Link href="/ai-tutor" className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <Bot className="w-4 h-4 text-sky-500" /> এআই টিউটর
                  </Link>
                  <Link href="/pronunciation" className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <Mic className="w-4 h-4 text-pink-500" /> স্পিচ প্র্যাকটিস
                  </Link>

                  <div className="border-t border-slate-100 dark:border-slate-800 my-1"></div>
                  
                  <button onClick={() => { setShowSettingsModal(true); setShowMenuDropdown(false); }} className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition">
                    <Settings className="w-4 h-4 text-slate-400" /> সেটিংস ও আইডি
                  </button>
                  <button onClick={() => { handleResetProgress(); setShowMenuDropdown(false); }} className="w-full px-3.5 py-2.5 rounded-xl text-left flex items-center gap-3 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 transition">
                    <ShieldAlert className="w-4 h-4" /> প্রোগ্রেস রিসেট
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* 🔥 আজকের ১০টি শব্দ প্রিমিয়াম কার্ড উইজেট */}
        {currentWord && (
          <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-indigo-800 text-white rounded-[2.5rem] p-6 sm:p-8 shadow-2xl shadow-blue-500/10 relative overflow-hidden border border-white/10">
            <div className="absolute -right-12 -bottom-12 opacity-10 pointer-events-none">
              <BookOpen className="w-72 h-72" />
            </div>

            <div className="relative z-10 space-y-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-white/10">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-spin" style={{ animationDuration: '4s' }} /> আজকের শব্দভাণ্ডার ({currentWordIndex + 1} / {dailyWords.length})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleFavorite(currentWord.word)}
                    className={`p-2.5 rounded-2xl transition backdrop-blur-md ${isFav ? 'bg-rose-500 text-white shadow-lg' : 'bg-white/15 hover:bg-white/25 text-white border border-white/10'}`}
                    title="প্রিয় তালিকায় যুক্ত করুন"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => speakWord(currentWord.word)}
                    className="bg-white/15 hover:bg-white/25 backdrop-blur-md p-2.5 rounded-2xl transition border border-white/10"
                    title="উচ্চারণ শুনুন"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-baseline gap-3 mb-1">
                  <h2 className="text-3xl sm:text-5xl font-black tracking-tight">{currentWord.word}</h2>
                  {currentWord.pronunciation && (
                    <span className="text-sm sm:text-base text-blue-200 font-medium">[{currentWord.pronunciation}]</span>
                  )}
                </div>
                <p className="text-2xl sm:text-3xl font-extrabold text-yellow-300">{currentWord.meaning}</p>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                {currentWord.category && (
                  <span className="bg-black/20 backdrop-blur-sm px-3.5 py-1.5 rounded-xl border border-white/10">
                    <strong>ক্যাটাগরি:</strong> {currentWord.category}
                  </span>
                )}
                {currentWord.synonyms && currentWord.synonyms !== 'None' && (
                  <span className="bg-black/20 backdrop-blur-sm px-3.5 py-1.5 rounded-xl border border-white/10">
                    <strong>Synonym:</strong> {currentWord.synonyms}
                  </span>
                )}
              </div>

              {currentWord.example && (
                <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 text-xs sm:text-sm space-y-1 shadow-inner">
                  <p className="font-semibold text-blue-50">"{currentWord.example}"</p>
                  {currentWord.bengaliExample && (
                    <p className="text-blue-200 font-normal">{currentWord.bengaliExample}</p>
                  )}
                </div>
              )}

              {/* প্রোগ্রেস ডট ও নেভিগেশন বাটন */}
              <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-4">
                <button
                  onClick={() => setCurrentWordIndex((prev) => (prev > 0 ? prev - 1 : dailyWords.length - 1))}
                  className="inline-flex items-center gap-1 px-4 py-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-md rounded-2xl text-xs font-bold transition border border-white/10 active:scale-95"
                >
                  <ChevronLeft className="w-4 h-4" /> আগের
                </button>

                {/* ডট প্রোগ্রেস ইন্ডিকেটর */}
                <div className="hidden sm:flex items-center gap-1.5">
                  {dailyWords.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentWordIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-300 ${idx === currentWordIndex ? 'w-6 bg-yellow-300' : 'w-2 bg-white/30 hover:bg-white/50'}`}
                      title={`শব্দ ${idx + 1}`}
                    />
                  ))}
                </div>

                <span className="sm:hidden text-xs font-semibold text-blue-200">
                  {currentWordIndex + 1} / {dailyWords.length}
                </span>

                <button
                  onClick={() => setCurrentWordIndex((prev) => (prev < dailyWords.length - 1 ? prev + 1 : 0))}
                  className="inline-flex items-center gap-1 px-4 py-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-md rounded-2xl text-xs font-bold transition border border-white/10 active:scale-95"
                >
                  পরের <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 🚀 নতুন ৪টি এডভান্সড উইজেট এখানে বসানো হলো */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SmartWeaknessWidget megaData={megaDictionaryData} />
          <AdvancedQuizWidget megaData={megaDictionaryData} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AIStoryWidget megaData={megaDictionaryData} />
          <VocabularyBadgesWidget unlockedCount={unlockedDays.length} />
        </div>

        {/* ১০০ দিনের রোডম্যাপ গ্রিড */}
        <RoadmapGrid
          daysList={daysList}
          unlockedDays={unlockedDays}
          onSelectLockedDay={(day) => setActiveCodeDay(day)}
        />
      </div>

      <DashboardModals
        activeCodeDay={activeCodeDay}
        secretCodeInput={secretCodeInput}
        setSecretCodeInput={setSecretCodeInput}
        errorMsg={errorMsg}
        onCloseUnlockModal={() => {
          setActiveCodeDay(null)
          setSecretCodeInput('')
          setErrorMsg('')
        }}
        onUnlockSubmit={handleUnlockWithCode}
        showSettingsModal={showSettingsModal}
        onCloseSettingsModal={() => setShowSettingsModal(false)}
        isOnline={isOnline}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        handleResetProgress={handleResetProgress}
      />
    </div>
  )
}