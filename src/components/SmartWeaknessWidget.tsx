'use client'
import { useState, useEffect } from 'react'
import { AlertTriangle, RotateCw, Volume2, CheckCircle2 } from 'lucide-react'

export default function SmartWeaknessWidget({ megaData }: { megaData: any[] }) {
  const [weakWords, setWeakWords] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showMeaning, setShowMeaning] = useState(false)

  useEffect(() => {
    // লোকাল স্টোরেজ থেকে ইউজারের কঠিন বা ভুল হওয়া শব্দগুলো লোড করা
    const savedWeak = localStorage.getItem('weakWords')
    if (savedWeak) {
      try {
        setWeakWords(JSON.parse(savedWeak))
      } catch (e) {
        console.error(e)
      }
    } else if (megaData && megaData.length > 0) {
      // যদি ইউজার উইকনেস না থাকে, ডেমো হিসেবে ১০,০০০ ডেটা থেকে ৫টি কঠিন শব্দ পিক করবে
      setWeakWords(megaData.slice(100, 105))
    }
  }, [megaData])

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text))
    }
  }

  if (!weakWords.length) return null

  const current = weakWords[currentIndex]

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-3 py-1 rounded-full">
          <AlertTriangle className="w-3.5 h-3.5" /> স্মার্ট উইকনেস ও এসআরএস রিভিশন
        </span>
        <span className="text-xs font-semibold text-slate-400">{currentIndex + 1} / {weakWords.length}</span>
      </div>

      <div className="text-center py-4 space-y-2">
        <div className="flex items-center justify-center gap-2">
          <h3 className="text-2xl font-black text-slate-900 dark:text-white">{current.word}</h3>
          <button onClick={() => speak(current.word)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-full">
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-slate-400">[{current.pronunciation || 'উচ্চারণ'}]</p>

        {showMeaning ? (
          <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-700 mt-3 animate-fadeIn">
            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{current.meaning}</p>
            <p className="text-xs text-slate-500 mt-1">"{current.example}"</p>
          </div>
        ) : (
          <button
            onClick={() => setShowMeaning(true)}
            className="mt-2 px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-xs font-bold rounded-xl text-slate-700 dark:text-slate-200 transition"
          >
            অর্থ দেখতে ক্লিক করুন
          </button>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
        <button
          onClick={() => { setShowMeaning(false); setCurrentIndex((prev) => (prev > 0 ? prev - 1 : weakWords.length - 1)) }}
          className="text-xs font-bold text-slate-500 hover:text-blue-600"
        >
          ← আগেরটি
        </button>
        <button
          onClick={() => { setShowMeaning(false); setCurrentIndex((prev) => (prev < weakWords.length - 1 ? prev + 1 : 0)) }}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition"
        >
          পরের শব্দ ঠিক আছে ✓
        </button>
      </div>
    </div>
  )
}