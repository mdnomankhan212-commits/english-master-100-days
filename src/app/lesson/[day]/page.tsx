'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Volume2, CheckCircle2, Award, Star } from 'lucide-react'
import { allVocabularyData } from '../../../vocabulary'
import { supabase } from '../../../lib/supabase'

export default function LessonPage() {
  const params = useParams()
  const dayParam = params?.day ? Number(params.day) : 1

  const [words, setWords] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [isCompleted, setIsCompleted] = useState(false)
  const [favorites, setFavorites] = useState<string[]>([])

  useEffect(() => {
    const dayWords = allVocabularyData.filter(item => item.day === dayParam)
    if (dayWords.length > 0) {
      setWords(dayWords)
    } else {
      setWords([
        {
          word: `Day ${dayParam} Word`,
          pronunciation: "প্র্যাকটিস শব্দ",
          meaning: "এই দিনের ভোকেবুলারি খুব শীঘ্রই যুক্ত করা হবে।",
          pos: "Noun",
          example: "Practice makes a man perfect.",
          bengali: "অভ্যাস মানুষকে দক্ষ করে তোলে।",
          synonyms: "Practice",
          antonyms: "None"
        }
      ])
    }

    // লোকালস্টোরেজ থেকে ফেভারিট বা বুকমার্ক শব্দ লোড করা
    const savedFavs = JSON.parse(localStorage.getItem('favorite_words') || '[]')
    setFavorites(savedFavs)

    setLoading(false)
  }, [dayParam])

  const speakWord = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  // ⭐ বুকমার্ক বা ফেভারিট টগল করার ফাংশন
  const toggleFavorite = (wordObj: any) => {
    const wordId = `${wordObj.day}-${wordObj.word}`
    let updatedFavs = [...favorites]

    if (updatedFavs.includes(wordId)) {
      updatedFavs = updatedFavs.filter(id => id !== wordId)
    } else {
      updatedFavs.push(wordId)
    }

    setFavorites(updatedFavs)
    localStorage.setItem('favorite_words', JSON.stringify(updatedFavs))
  }

  const handleCompleteLesson = async () => {
    setIsCompleted(true)
    try {
      await supabase.from('user_progress').insert([
        { day_number: dayParam, status: 'completed' }
      ])
    } catch (err) {
      console.log('Progress saved', err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
        <p className="text-blue-600 font-bold text-lg animate-pulse">লেসন লোড হচ্ছে...</p>
      </div>
    )
  }

  const item = words[currentWordIndex] || words[0]
  const isBookmarked = favorites.includes(`${item?.day}-${item?.word}`)

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col transition-colors duration-300">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 px-6 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> রোডম্যাপে ফিরে যান
        </Link>
        <span className="text-sm font-semibold text-blue-600 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400 px-3 py-1 rounded-full">
          দিন {dayParam} | শব্দ {currentWordIndex + 1} / {words.length}
        </span>
      </header>

      <div className="max-w-2xl mx-auto w-full p-6 my-auto">
        {!isCompleted ? (
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 p-8 text-center relative overflow-hidden transition-colors">
            <div className="absolute top-0 left-0 right-0 h-2 bg-blue-600"></div>
            
            {/* বুকমার্ক স্টার বাটন */}
            <div className="absolute top-6 right-6">
              <button 
                onClick={() => toggleFavorite(item)}
                className={`p-2.5 rounded-full transition ${isBookmarked ? 'bg-amber-100 text-amber-500' : 'bg-slate-100 dark:bg-slate-700 text-slate-400 hover:text-amber-500'}`}
                title="ফেভারিট বা বুকমার্ক করুন"
              >
                <Star className={`w-5 h-5 ${isBookmarked ? 'fill-amber-500' : ''}`} />
              </button>
            </div>

            {/* মূল শব্দ ও উচ্চারণ */}
            <div className="flex justify-center items-center gap-3 mb-2 mt-2">
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">{item?.word}</h2>
              <button 
                onClick={() => speakWord(item?.word)}
                className="bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 p-2.5 rounded-full hover:bg-blue-100 transition"
                title="উচ্চারণ শুনুন"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <p className="text-blue-600 dark:text-blue-400 font-medium mb-3">[{item?.pronunciation}] • <span className="italic text-slate-500 dark:text-slate-400">{item?.pos}</span></p>
            
            {/* বাংলা অর্থ */}
            <div className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 py-3 px-6 rounded-2xl inline-block shadow-sm">
              {item?.meaning}
            </div>

            {/* 🔥 সমার্থক ও বিপরীত শব্দ এবার একদম উপরে চোখের সামনে! */}
            <div className="flex flex-wrap justify-center gap-3 text-xs font-semibold mb-6">
              {item?.synonyms && item?.synonyms !== 'None' && (
                <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-3.5 py-1.5 rounded-xl shadow-sm">
                  <span className="opacity-75">সমার্থক (Synonym):</span> <span className="font-bold">{item.synonyms}</span>
                </div>
              )}

              {item?.antonyms && item?.antonyms !== 'None' && (
                <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-3.5 py-1.5 rounded-xl shadow-sm">
                  <span className="opacity-75">বিপরীত (Antonym):</span> <span className="font-bold">{item.antonyms}</span>
                </div>
              )}
            </div>

            {/* উদাহরণ বাক্য (Example Sentence) */}
            <div className="text-left bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl mb-8">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Example Sentence</p>
              <p className="text-slate-800 dark:text-slate-200 font-medium">{item?.example}</p>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">বাংলা: {item?.bengali}</p>
            </div>

            <div className="flex gap-4">
              <button 
                disabled={currentWordIndex === 0}
                onClick={() => setCurrentWordIndex(prev => prev - 1)}
                className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-3 rounded-xl disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-600 transition"
              >
                পূর্ববর্তী
              </button>
              <button 
                onClick={() => {
                  if (currentWordIndex < words.length - 1) {
                    setCurrentWordIndex(prev => prev + 1)
                  } else {
                    handleCompleteLesson()
                  }
                }}
                className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl shadow-md hover:bg-blue-700 transition flex items-center justify-center gap-2"
              >
                {currentWordIndex === words.length - 1 ? <><CheckCircle2 className="w-5 h-5"/> লেসন সম্পন্ন করুন</> : 'পরবর্তী শব্দ'}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 p-10 text-center animate-fadeIn">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-950/50 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Award className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">অভিনন্দন! 🎉</h2>
            <p className="text-slate-600 dark:text-slate-300 mb-6">আপনি সফলভাবে **দিন {dayParam}** এর লেসন সম্পন্ন করেছেন। এখন পরের লেভেলে যাওয়ার ইউনিক ওটিপি কোড পেতে নিচের কুইজ টেস্টটি দিন!</p>

            <div className="flex gap-3 justify-center">
              <Link 
                href={`/lesson/${dayParam}/quiz`}
                className="bg-purple-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:bg-purple-700 transition"
              >
                কুইজ টেস্ট দিন 🎯
              </Link>
              <Link 
                href="/dashboard"
                className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold px-6 py-3 rounded-xl hover:bg-slate-300 dark:hover:bg-slate-600 transition"
              >
                ড্যাশবোর্ড
              </Link>
            </div>

          </div>
        )}
      </div>
    </div>
  )
}