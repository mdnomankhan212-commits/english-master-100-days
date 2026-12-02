'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Star, Volume2, Trash2 } from 'lucide-react'
import { allVocabularyData } from '../../vocabulary'

export default function FavoritesPage() {
  const [favoriteWords, setFavoriteWords] = useState<any[]>([])

  useEffect(() => {
    const savedFavIds = JSON.parse(localStorage.getItem('favorite_words') || '[]')
    const matchedWords = allVocabularyData.filter(item => 
      savedFavIds.includes(`${item.day}-${item.word}`)
    )
    setFavoriteWords(matchedWords)
  }, [])

  const speakWord = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  const removeFavorite = (wordObj: any) => {
    const wordId = `${wordObj.day}-${wordObj.word}`
    const savedFavIds = JSON.parse(localStorage.getItem('favorite_words') || '[]')
    const updatedFavs = savedFavIds.filter((id: string) => id !== wordId)
    
    localStorage.setItem('favorite_words', JSON.stringify(updatedFavs))
    setFavoriteWords(favoriteWords.filter(item => `${item.day}-${item.word}` !== wordId))
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-6 transition-colors duration-300">
      <div className="max-w-3xl mx-auto">
        
        {/* হেডার */}
        <div className="flex items-center justify-between mb-6 bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 flex items-center gap-2 font-medium">
            <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ডে ফিরে যান
          </Link>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" /> ফেভারিট শব্দসমূহ
          </h1>
        </div>

        {/* শব্দ লিস্ট */}
        {favoriteWords.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 p-12 text-center">
            <Star className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">কোনো ফেভারিট শব্দ নেই!</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">লেসন পড়ার সময় স্টারে (⭐) ক্লিক করে তোমার পছন্দের শব্দগুলো এখানে সেভ করে রাখতে পারো।</p>
            <Link href="/dashboard" className="bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-xl shadow hover:bg-blue-700 transition">
              লেসনগুলোতে যান
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {favoriteWords.map((item, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 transition hover:shadow-md">
                
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded-full font-semibold">
                      দিন {item.day}
                    </span>
                    <span className="text-xs text-slate-400 italic">({item.pos})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">{item.word}</h3>
                    <button 
                      onClick={() => speakWord(item.word)}
                      className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 p-1.5 rounded-full transition"
                      title="উচ্চারণ শুনুন"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 font-medium">
                    অর্থ: <span className="text-blue-600 dark:text-blue-400 font-bold">{item.meaning}</span> ({item.pronunciation})
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 italic">"{item.example}" - {item.bengali}</p>
                </div>

                <button 
                  onClick={() => removeFavorite(item)}
                  className="self-end md:self-center bg-red-50 dark:bg-red-950/40 text-red-500 hover:bg-red-100 p-2.5 rounded-xl transition flex items-center gap-1.5 text-sm font-medium"
                  title="ফেভারিট থেকে বাদ দিন"
                >
                  <Trash2 className="w-4 h-4" /> বাদ দিন
                </button>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}