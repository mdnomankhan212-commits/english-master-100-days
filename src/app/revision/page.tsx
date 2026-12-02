'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Brain, Volume2, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react'
import { allVocabularyData } from '../../vocabulary'

export default function RevisionPage() {
  const [weakWordsList, setWeakWordsList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // লোকালস্টোরেজ থেকে ভুল করা বা দুর্বল শব্দগুলোর আইডি (day-word) লোড করা
    const savedWeakIds = JSON.parse(localStorage.getItem('weakWords') || '[]')
    
    if (savedWeakIds.length > 0) {
      // vocabulary.ts থেকে ওই শব্দগুলোর পূর্ণাঙ্গ অবজেক্ট খুঁজে বের করা
      const matchedWords = allVocabularyData.filter(item => {
        const id = `${item.day}-${item.word}`
        return savedWeakIds.includes(id)
      })
      setWeakWordsList(matchedWords)
    }
    setLoading(false)
  }, [])

  const speakWord = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  // একটি শব্দ মুখস্থ হয়ে গেলে বা রিভিশন শেষ হলে লিস্ট থেকে রিমুভ করার ফাংশন
  const handleRemoveWeakWord = (day: number, word: string) => {
    const wordId = `${day}-${word}`
    const savedWeakIds = JSON.parse(localStorage.getItem('weakWords') || '[]')
    const updatedIds = savedWeakIds.filter((id: string) => id !== wordId)
    
    localStorage.setItem('weakWords', JSON.stringify(updatedIds))
    setWeakWordsList(prev => prev.filter(item => !(item.day === day && item.word === word)))
  }

  // সব রিভিশন লিস্ট ক্লিয়ার করার ফাংশন
  const handleClearAll = () => {
    if (window.confirm('তুমি কি সমস্ত দুর্বল শব্দ বা মিস্টেক ভল্ট পরিষ্কার করতে চাও?')) {
      localStorage.removeItem('weakWords')
      setWeakWordsList([])
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
        <p className="text-purple-600 font-bold text-lg animate-pulse">রিভিশন ভল্ট লোড হচ্ছে...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col transition-colors duration-300">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 px-6 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-purple-600 flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ডে ফিরে যান
        </Link>
        <span className="text-sm font-semibold text-purple-600 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-400 px-3 py-1 rounded-full flex items-center gap-1.5">
          <Brain className="w-4 h-4" /> মিস্টেক ভল্ট ও রিভিশন
        </span>
      </header>

      <div className="max-w-3xl mx-auto w-full p-6 my-6">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 p-8 mb-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-purple-600"></div>
          
          <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-amber-500" /> দুর্বল শব্দ বা ভুলের বাক্স
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">কুইজে ভুল হওয়া শব্দগুলো এখানে জমা হয়েছে। এগুলো বারবার পড়ে পাকাপোক্ত করে ফেলো!</p>
            </div>

            {weakWordsList.length > 0 && (
              <button
                onClick={handleClearAll}
                className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition hover:bg-red-100"
              >
                <Trash2 className="w-4 h-4" /> সব ক্লিয়ার করুন
              </button>
            )}
          </div>

          {weakWordsList.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <Brain className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-1">কোনো দুর্বল শব্দ নেই!</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">তুমি কুইজে কোনো ভুল করোনি অথবা ভল্ট ফাঁকা আছে। দারুণ!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {weakWordsList.map((item, index) => (
                <div key={index} className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 p-5 rounded-2xl relative shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold bg-purple-100 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 px-2.5 py-0.5 rounded-full uppercase">
                        দিন {item.day}
                      </span>
                      <button
                        onClick={() => speakWord(item.word)}
                        className="text-purple-600 dark:text-purple-400 p-1.5 hover:bg-purple-100 dark:hover:bg-purple-900/50 rounded-full transition"
                        title="উচ্চারণ শুনুন"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-baseline gap-2 mb-1">
                      <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{item.word}</h3>
                      <span className="text-xs text-slate-400 font-medium">[{item.pronunciation}]</span>
                    </div>

                    <p className="text-base font-bold text-purple-700 dark:text-purple-300 mb-3">{item.meaning}</p>

                    <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 mb-4">
                      {item.synonyms && item.synonyms !== 'None' && <p><strong>সমার্থক:</strong> {item.synonyms}</p>}
                      {item.antonyms && item.antonyms !== 'None' && <p><strong>বিপরীত:</strong> {item.antonyms}</p>}
                      <p className="italic text-slate-500 dark:text-slate-400 mt-1">"{item.example}"</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveWeakWord(item.day, item.word)}
                    className="w-full bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition hover:bg-green-100"
                  >
                    <CheckCircle2 className="w-4 h-4" /> মুখস্থ হয়েছে (লিস্ট থেকে সরান)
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