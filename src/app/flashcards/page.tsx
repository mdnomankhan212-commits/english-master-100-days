'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Sparkles, RefreshCw, Volume2, Lightbulb, BookOpen, Layers } from 'lucide-react'
import { megaDictionaryData } from '../../dictionaryData'

export default function VisualFlashcardsPage() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  // শব্দগুলোর সাথে ভিজ্যুয়াল মেমোনিক ও মেমোরি ট্রিক যুক্ত করা
  const flashcardList = megaDictionaryData.map((item, idx) => ({
    ...item,
    mnemonic: getMnemonicTrick(item.word),
    bgGradient: getCardGradient(idx)
  }))

  const currentCard = flashcardList[currentIndex]

  function getMnemonicTrick(word: string): string {
    const tricks: Record<string, string> = {
      "Abundant": "মনে রাখো: 'Abba' (আব্বা) আমাদের জন্য 'Abundant' (প্রচুর) আম নিয়ে এসেছেন।",
      "Pragmatic": "মনে রাখো: প্রো (Pro) গেমাররা সবসময় 'Pragmatic' (বাস্তববাদী) স্ট্র্যাটেজি খেলে।",
      "Resilient": "মনে রাখো: যে রেস (Race) জিতে সে ভীষণ 'Resilient' (স্থিতিস্থাপক/কঠিন পরিস্থিতিতে টিকে থাকা)।",
      "Ubiquitous": "মনে রাখো: ইউবি (UB) ক্যাব এখন সব জায়গায় 'Ubiquitous' (সর্বব্যাপী)।",
      "Meticulous": "মনে রাখো: মা (Mati) সবসময় ঘরবাড়ি পরিষ্কার করার সময় 'Meticulous' (অতিসতর্ক/খুঁতখুঁতে) থাকেন।",
      "Benevolent": "মনে রাখো: বেনি (Benny) নামের লোকটা খুব 'Benevolent' (দয়ালু)।",
      "Candor": "মনে রাখো: ক্যান্ডি (Candy) খাওয়ার পর বাচ্চারা একদম 'Candor' (সরল ও স্পষ্টবাদী) হয়ে যায়।",
      "Diligent": "মনে রাখো: দিল্লি (Delhi) যাওয়ার জন্য ছাত্ররা খুব 'Diligent' (পরিশ্রমী) হয়ে পড়াশোনা করে।",
      "Ephemeral": "মনে রাখো: ইফি (Effie) নামের জলপরীটি খুব 'Ephemeral' (ক্ষণস্থায়ী)।",
      "Furtive": "মনে রাখো: চোরেরা ফুর্তিতে (Furtive) সবসময় গোপন কাজ করে।"
    }
    return tricks[word] || `ব্রেন হ্যাক: "${word}" শব্দটি বারবার উচ্চারণ করে নিজের জীবনের কোনো ঘটনার সাথে মিলিয়ে ফেলো!`
  }

  function getCardGradient(index: number) {
    const gradients = [
      "from-indigo-600 via-purple-600 to-pink-600",
      "from-blue-600 via-cyan-600 to-teal-600",
      "from-emerald-600 via-teal-600 to-indigo-600",
      "from-orange-600 via-amber-600 to-rose-600",
      "from-violet-600 via-purple-600 to-indigo-700"
    ]
    return gradients[index % gradients.length]
  }

  const handleNext = () => {
    setIsFlipped(false)
    setCurrentIndex((prev) => (prev + 1) % flashcardList.length)
  }

  const handlePrev = () => {
    setIsFlipped(false)
    setCurrentIndex((prev) => (prev - 1 + flashcardList.length) % flashcardList.length)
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
        <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ড
        </Link>
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
          <Layers className="w-5 h-5 text-indigo-600" /> ভিজ্যুয়াল মেমোনিক ফ্ল্যাশকার্ড
        </div>
      </header>

      <div className="max-w-2xl mx-auto w-full p-4 sm:p-6 flex-1 flex flex-col justify-center items-center">
        
        {/* প্রোগ্রেস ইন্ডিকেটর */}
        <div className="w-full flex justify-between items-center mb-4 text-xs font-bold text-slate-500 dark:text-slate-400 px-2">
          <span>কার্ড: {currentIndex + 1} / {flashcardList.length}</span>
          <span className="bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full border border-indigo-200 dark:border-indigo-800 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> সাইকোলজিক্যাল লার্নিং
          </span>
        </div>

        {/* ফ্ল্যাশকার্ড মেইন কন্টেইনার (স্মুথ কন্ডিশনাল রেন্ডারিং ও ফ্লিপ লজিক) */}
        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className="w-full aspect-[4/3] sm:aspect-[16/10] cursor-pointer mb-6 transform transition hover:scale-[1.01]"
        >
          {!isFlipped ? (
            /* সামনের পিঠ (Front Side: Word & Pronunciation) */
            <div className={`w-full h-full rounded-3xl bg-gradient-to-br ${currentCard.bgGradient} text-white p-8 flex flex-col justify-between shadow-2xl border border-white/20 relative overflow-hidden`}>
              <div className="flex justify-between items-center">
                <span className="text-xs uppercase tracking-wider bg-white/25 px-3 py-1 rounded-full font-bold backdrop-blur-md">
                  {currentCard.category}
                </span>
                <button 
                  onClick={(e) => { e.stopPropagation(); speakWord(currentCard.word); }}
                  className="p-3 bg-white/25 hover:bg-white/40 rounded-full backdrop-blur-md transition transform hover:scale-110 shadow-md"
                >
                  <Volume2 className="w-5 h-5 text-white" />
                </button>
              </div>

              <div className="text-center my-auto">
                <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-3 drop-shadow-lg text-white">{currentCard.word}</h2>
                <p className="text-indigo-100 text-sm sm:text-base font-semibold tracking-wide">উচ্চারণ: [{currentCard.pronunciation}]</p>
                <p className="text-xs text-white/80 mt-6 animate-pulse">👆 অর্থ ও মেমোনিক দেখতে কার্ডে ক্লিক করো</p>
              </div>

              <div className="flex justify-between items-center text-xs text-white/80 font-medium">
                <span>পার্ট অফ স্পিচ: {(currentCard as any).pos || 'Word'}</span>
                <span>ফ্লিপ করতে ট্যাপ করো ➔</span>
              </div>
            </div>
          ) : (
            /* পেছনের পিঠ (Back Side: Meaning, Mnemonic & Example) */
            <div className="w-full h-full rounded-3xl bg-slate-900 text-white p-6 sm:p-8 flex flex-col justify-between shadow-2xl border border-indigo-500/40 overflow-y-auto">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" /> অর্থ ও সংজ্ঞা
                  </span>
                  <span className="text-xs text-slate-400">পেছনের পিঠ (ফিরে যেতে ক্লিক করো)</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-400 mb-2">{currentCard.meaning}</h3>
              </div>

              {/* মেমোনিক বা ব্রেন হ্যাক বক্স */}
              <div className="bg-indigo-950/80 border border-indigo-500/40 p-4 rounded-2xl my-2">
                <p className="text-xs text-indigo-300 font-bold flex items-center gap-1.5 mb-1">
                  <Lightbulb className="w-4 h-4 text-amber-400" /> মেমোনিক মেমোরি ট্রিক (মনে রাখার টেকনিক):
                </p>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">{currentCard.mnemonic}</p>
              </div>

              {/* বাক্য ও উদাহরণ */}
              <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 text-xs sm:text-sm">
                <p className="text-slate-300 font-medium">🗣️ বাক্য: <span className="text-white italic">{currentCard.example}</span></p>
                <p className="text-indigo-300 mt-1">বাংলা: {currentCard.bengaliExample}</p>
              </div>
            </div>
          )}
        </div>

        {/* নেভিগেশন বাটন */}
        <div className="flex items-center justify-between w-full gap-4">
          <button
            onClick={handlePrev}
            className="flex-1 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-white py-3.5 px-6 rounded-2xl font-bold shadow-sm border border-slate-200 dark:border-slate-700 transition text-sm flex items-center justify-center gap-2"
          >
            ← আগের কার্ড
          </button>
          
          <button
            onClick={() => setIsFlipped(!isFlipped)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 px-6 rounded-2xl font-bold shadow-md transition text-sm flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> কার্ড ফ্লিপ করো
          </button>

          <button
            onClick={handleNext}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 px-6 rounded-2xl font-bold shadow-lg transition text-sm flex items-center justify-center gap-2"
          >
            পরবর্তী কার্ড →
          </button>
        </div>

      </div>
    </div>
  )
}