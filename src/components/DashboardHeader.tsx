'use client'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { Star, Brain, Settings, Flame, CheckCircle, BookOpen, Bot, Mic, Trophy, MoreVertical, Layers, AlertTriangle, Sparkles, Sun, Moon, Clock } from 'lucide-react'

interface HeaderProps {
  streak: number
  completedCount: number
  totalDays: number
  userToken: string
  onOpenSettings: () => void
}

export default function DashboardHeader({
  streak,
  completedCount,
  totalDays,
  userToken,
  onOpenSettings,
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(true)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // পেজ লোড হলে localStorage বা html ট্যাগ থেকে থিম চেক করা
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const isDark = savedTheme === 'dark' || (!savedTheme && document.documentElement.classList.contains('dark'))
    setIsDarkMode(isDark)
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  // ইনস্ট্যান্ট থিম টগল করার ফাংশন
  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
      setIsDarkMode(false)
    } else {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
      setIsDarkMode(true)
    }
  }

  // বাইরে ক্লিক করলে ড্রপডাউন বন্ধ হয়ে যাবে
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div>
      {/* হেডার ন্যাভবার ও ড্রপডাউন মেনু */}
      <div className="flex items-center justify-between gap-4 mb-6 relative">
        {/* লোগো বা টাইটেল */}
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-slate-800 dark:text-white text-base sm:text-lg">
            English Master 🚀
          </span>
        </div>

        {/* ডানপাশের বাটন গ্রুপ (থিম টগল, সেটিংস এবং থ্রি-ডট মেনু) */}
        <div className="flex items-center gap-2 relative" ref={dropdownRef}>
          
          {/* ইনস্ট্যান্ট থিম টগল বাটন (Sun / Moon) */}
          <button
            onClick={toggleTheme}
            className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 p-2.5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-center transition hover:scale-105 cursor-pointer"
            title={isDarkMode ? "লাইট মোডে পরিবর্তন করুন" : "ডার্ক মোডে পরিবর্তন করুন"}
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-indigo-600" />
            )}
          </button>

          {/* থ্রি-ডট মোর বাটন */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-3.5 py-2.5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 font-semibold transition hover:scale-105 text-xs sm:text-sm"
              title="অন্যান্য ফিচারসমূহ"
            >
              <MoreVertical className="w-4 h-4 text-blue-600" />
              <span>ফিচারসমূহ</span>
            </button>

            {/* ড্রপডাউন পপআপ মেনু */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl py-2 z-50 flex flex-col space-y-1">
                <Link
                  href="/favorites"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" /> ফেভারিট
                </Link>
                <Link
                  href="/revision"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <Brain className="w-4 h-4 text-purple-600 dark:text-purple-400" /> রিভিশন
                </Link>
                <Link
                  href="/dictionary"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" /> শব্দভাণ্ডার
                </Link>
                <Link
                  href="/flashcards"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <Layers className="w-4 h-4 text-pink-600 dark:text-pink-400" /> ভিজ্যুয়াল ফ্ল্যাশকার্ড
                </Link>
                <Link
                  href="/weakness"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <AlertTriangle className="w-4 h-4 text-rose-500" /> উইকনেস ফাইন্ডার
                </Link>
                <Link
                  href="/ai-story"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <Sparkles className="w-4 h-4 text-indigo-500" /> এআই স্টোরি মেকার
                </Link>
                <Link
                  href="/mock-exam"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <Clock className="w-4 h-4 text-purple-600" /> মক টেস্ট এক্সাম
                </Link>
                <Link
                  href="/badges"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <Trophy className="w-4 h-4 text-amber-500" /> ব্যাজ ও অ্যাচিভমেন্ট
                </Link>
                <Link
                  href="/ai-tutor"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> AI টিউটর
                </Link>
                <Link
                  href="/pronunciation"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <Mic className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> স্পিচ প্র্যাকটিস
                </Link>
                <Link
                  href="/leaderboard"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 font-medium transition"
                >
                  <Trophy className="w-4 h-4 text-amber-500" /> লিডারবোর্ড
                </Link>
              </div>
            )}
          </div>

          {/* সেটিংস বাটন */}
          <button
            onClick={onOpenSettings}
            className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-2 font-medium transition hover:scale-105 whitespace-nowrap cursor-pointer"
          >
            <Settings className="w-5 h-5 text-purple-600" />
            <span className="text-xs hidden sm:inline">সেটিংস</span>
          </button>
        </div>
      </div>

      {/* মেইন ব্যানার ও স্ট্রিক ড্যাশবোর্ড কার্ড */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 p-8 mb-8 text-center relative overflow-hidden transition-colors">
        <div className="absolute top-0 left-0 right-0 h-2 bg-blue-600"></div>

        <div className="flex justify-center items-center gap-6 mb-4">
          {/* স্ট্রিক কাউন্টার */}
          <div className="bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-sm">
            <Flame className="w-6 h-6 text-orange-500 animate-bounce" />
            <div className="text-left">
              <p className="text-[10px] text-orange-600 dark:text-orange-400 font-bold uppercase">ডেইলি স্ট্রিক</p>
              <p className="text-lg font-extrabold text-orange-700 dark:text-orange-300">{streak} দিন টানা</p>
            </div>
          </div>

          {/* প্রোগ্রেস কাউন্টার */}
          <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-sm">
            <CheckCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <div className="text-left">
              <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase">আনলকড লেভেল</p>
              <p className="text-lg font-extrabold text-blue-700 dark:text-blue-300">{completedCount} / {totalDays}</p>
            </div>
          </div>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">English Master – 100 Days</h1>
        <p className="text-slate-600 dark:text-slate-300">ইউনিক ওটিপি কোড দিয়ে লেভেল আনলক করো এবং তোমার ভোকাবুলারি যাত্রা চালিয়ে যাও! 🚀</p>
        {userToken && <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 font-mono">ইউজার আইডি: {userToken}</p>}
      </div>
    </div>
  )
}