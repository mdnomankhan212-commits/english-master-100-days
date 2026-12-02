'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, AlertTriangle, RefreshCw, Trash2, BookOpen, Volume2, Sparkles } from 'lucide-react'

interface WrongWordItem {
  word: string
  meaning: string
  pronunciation?: string
}

export default function WeaknessVaultPage() {
  const [wrongWords, setWrongWords] = useState<WrongWordItem[]>([])

  // লোকাল স্টোরেজ থেকে ইউজারের ভুল করা শব্দগুলো লোড করা
  useEffect(() => {
    const savedWrongWords = localStorage.getItem('english_master_wrong_words')
    if (savedWrongWords) {
      try {
        setWrongWords(JSON.parse(savedWrongWords))
      } catch (e) {
        setWrongWords([])
      }
    } else {
      // ডেমো বা ফলব্যাক ডেটা যদি কোনো ভুল শব্দ না থাকে
      setWrongWords([
        { word: "Ephemeral", meaning: "ক্ষণস্থায়ী", pronunciation: "ইফিমিরাল" },
        { word: "Meticulous", meaning: "অতিসতর্ক / খুঁতখুঁতে", pronunciation: "মেটিকিউলাস" },
        { word: "Reticent", meaning: "স্বল্পভাষী", pronunciation: "রেটিসেণ্ট" }
      ])
    }
  }, [])

  // উইকনেস লিস্ট পরিষ্কার করা
  const clearWrongWords = () => {
    setWrongWords([])
    localStorage.removeItem('english_master_wrong_words')
  }

  const speakWord = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col transition-colors duration-300">
      {/* হেডার */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 px-6 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-rose-600 flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ড
        </Link>
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
          <AlertTriangle className="w-5 h-5 text-rose-500" /> উইকনেস ফাইন্ডার ও ভুল শব্দের ভাণ্ডার
        </div>
      </header>

      <div className="max-w-3xl mx-auto w-full p-4 sm:p-6 space-y-6 flex-1">
        
        {/* ব্যানার */}
        <div className="bg-gradient-to-r from-rose-900 via-rose-950 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-rose-500/30 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 opacity-10">
            <AlertTriangle className="w-40 h-40" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 px-3 py-1 rounded-full border border-rose-500/30">
            স্মার্ট উইকনেস অ্যানালাইজার
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-3 mb-2">যে শব্দগুলোতে ভুল করেছিলে!</h2>
          <p className="text-slate-300 text-sm leading-relaxed mb-4">
            টেস্ট বা কুইজে যে শব্দগুলোর উত্তর ভুল হয়েছিল, সিস্টেম অটোমেটিক সেগুলোকে এখানে জমিয়ে রেখেছে। এগুলো বারবার রিভিশন দিয়ে নিজের দুর্বলতাগুলো পুরোপুরি দূর করে নাও।
          </p>
          {wrongWords.length > 0 && (
            <button
              onClick={clearWrongWords}
              className="bg-rose-600/80 hover:bg-rose-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Trash2 className="w-4 h-4" /> লিস্ট ক্লিয়ার করো
            </button>
          )}
        </div>

        {/* ভুল শব্দের তালিকা */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-rose-500" /> দুর্বল শব্দের তালিকা ({wrongWords.length}টি)
            </h3>
            <span className="text-xs text-slate-400">স্পেশাল রিভিশন ভল্ট</span>
          </div>

          {wrongWords.length === 0 ? (
            <div className="text-center py-12">
              <Sparkles className="w-12 h-12 text-emerald-500 mx-auto mb-3 animate-bounce" />
              <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-1">দারুণ খবর! কোনো দুর্বল শব্দ নেই 🎉</h4>
              <p className="text-xs text-slate-500">তুমি সব কুইজে সঠিক উত্তর দিয়েছ। মেগা টেস্ট দিয়ে আবার প্র্যাকটিস করতে পারো।</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {wrongWords.map((item, index) => (
                <div
                  key={index}
                  className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/70 p-4 rounded-2xl flex items-center justify-between transition hover:border-rose-500/50"
                >
                  <div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                      {item.word}
                      {item.pronunciation && <span className="text-xs font-normal text-slate-400">[{item.pronunciation}]</span>}
                    </h4>
                    <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mt-1">অর্থ: {item.meaning}</p>
                  </div>
                  <button
                    onClick={() => speakWord(item.word)}
                    className="p-2.5 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-100 transition"
                    title="উচ্চারণ শুনুন"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}