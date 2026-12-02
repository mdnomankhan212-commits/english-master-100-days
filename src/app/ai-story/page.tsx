'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ArrowLeft, Sparkles, BookOpen, Volume2, RefreshCw, Copy, Check, Square } from 'lucide-react'
import { megaDictionaryData } from '../../dictionaryData'

interface KeyWordItem {
  word: string
  meaning: string
  pronunciation?: string
}

interface StoryItem {
  title: string
  rangeLabel: string
  englishText: string
  banglaMeaning: string
  keyWords: KeyWordItem[]
}

export default function AIStoryPage() {
  const [selectedDayRange, setSelectedDayRange] = useState('1-5')
  const [currentStory, setCurrentStory] = useState<StoryItem | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [seedCounter, setSeedCounter] = useState(0)

  const pickWordsForRange = useCallback((range: string, seed: number): KeyWordItem[] => {
    const fallbackWords: KeyWordItem[] = [
      { word: 'Meticulous', meaning: 'অতিসতর্ক / খুঁতখুঁতে', pronunciation: 'মেটিকুলাস' },
      { word: 'Enthusiasm', meaning: 'উদ্দীপনা / উৎসাহ', pronunciation: 'এনথুজিয়াজম' },
      { word: 'Consistent', meaning: 'ধারাবাহিক', pronunciation: 'কনসিসটেন্ট' },
    ]

    if (!Array.isArray(megaDictionaryData) || megaDictionaryData.length < 3) {
      return fallbackWords
    }

    const rangeStartMap: Record<string, number> = {
      '1-5': 0,
      '6-10': 60,
      '11-15': 120,
      '16-20': 180,
      '21-30': 260,
    }

    const baseOffset = rangeStartMap[range] ?? 0
    const picked: KeyWordItem[] = []
    const usedWords = new Set<string>()

    for (let attempt = 0; attempt < 40 && picked.length < 3; attempt++) {
      const idx = (baseOffset + seed * 7 + attempt * 13) % megaDictionaryData.length
      const item = megaDictionaryData[idx]
      if (item?.word && item?.meaning && !usedWords.has(item.word.toLowerCase())) {
        usedWords.add(item.word.toLowerCase())
        picked.push({
          word: item.word,
          meaning: item.meaning,
          pronunciation: item.pronunciation,
        })
      }
    }

    return picked.length === 3 ? picked : fallbackWords
  }, [])

  const buildStoryFromWords = useCallback((range: string, words: KeyWordItem[], seed: number): StoryItem => {
    const [w1, w2, w3] = words
    const variants = [
      {
        title: `Focus & Growth (Level ${range})`,
        en: `During his daily study session, Rony focused on mastering "${w1.word}". At first, "${w2.word}" felt challenging, yet he stayed calm and practiced with "${w3.word}". Step by step, steady effort turned difficult concepts into clear confidence.`,
        bn: `প্রতিদিনের পড়ার সময় রনি "${w1.word}" (${w1.meaning}) আয়ত্ত করার ওপর জোর দেয়। শুরুতে "${w2.word}" (${w2.meaning}) কঠিন মনে হলেও সে শান্ত থাকে এবং "${w3.word}" (${w3.meaning}) দিয়ে চর্চা চালিয়ে যায়। ধাপে ধাপে নিয়মিত প্রচেষ্টা কঠিন বিষয়কেও সহজ ও আত্মবিশ্বাসী করে তোলে।`,
      },
      {
        title: `Smart Habit in Action (Level ${range})`,
        en: `True progress starts when you apply "${w1.word}" in real situations. Whenever "${w2.word}" creates pressure, a clear plan built around "${w3.word}" keeps you moving forward without losing momentum.`,
        bn: `প্রকৃত উন্নতি তখনই শুরু হয় যখন বাস্তব পরিস্থিতিতে "${w1.word}" (${w1.meaning}) প্রয়োগ করা হয়। যখনই "${w2.word}" (${w2.meaning}) চাপ তৈরি করে, তখন "${w3.word}" (${w3.meaning})-কে কেন্দ্র করে তৈরি পরিষ্কার পরিকল্পনা গতি ধরে রাখতে সাহায্য করে।`,
      },
      {
        title: `Everyday Vocabulary Challenge (Level ${range})`,
        en: `Every morning brings a fresh chance to practice "${w1.word}". Even if "${w2.word}" appears along the way, pairing curiosity with "${w3.word}" makes learning rewarding and memorable.`,
        bn: `প্রতিটি সকাল "${w1.word}" (${w1.meaning}) অনুশীলনের নতুন সুযোগ নিয়ে আসে। পথে "${w2.word}" (${w2.meaning}) সামনে এলেও কৌতূহলের সাথে "${w3.word}" (${w3.meaning}) যুক্ত করলে শেখা আরও ফলপ্রসূ ও মনে রাখার মতো হয়।`,
      },
    ]

    const chosen = variants[seed % variants.length]
    return {
      title: chosen.title,
      rangeLabel: `লেভেল ${range}`,
      englishText: chosen.en,
      banglaMeaning: chosen.bn,
      keyWords: words,
    }
  }, [])

  const runStoryGeneration = useCallback(
    (range: string, nextSeed: number) => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
        setIsSpeaking(false)
      }
      setLoading(true)
      setSelectedDayRange(range)
      setCopied(false)

      setTimeout(() => {
        const words = pickWordsForRange(range, nextSeed)
        const story = buildStoryFromWords(range, words, nextSeed)
        setCurrentStory(story)
        setLoading(false)
      }, 450)
    },
    [pickWordsForRange, buildStoryFromWords]
  )

  useEffect(() => {
    runStoryGeneration('1-5', 0)
  }, [runStoryGeneration])

  const handleRangeClick = (range: string) => {
    const nextSeed = seedCounter + 1
    setSeedCounter(nextSeed)
    runStoryGeneration(range, nextSeed)
  }

  const handleRegenerateClick = () => {
    const nextSeed = seedCounter + 1
    setSeedCounter(nextSeed)
    runStoryGeneration(selectedDayRange, nextSeed)
  }

  const toggleSpeakText = (text: string) => {
    if (!('speechSynthesis' in window)) return

    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }

    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.95
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }

  const speakSingleWord = (word: string) => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
    const utterance = new SpeechSynthesisUtterance(word)
    utterance.lang = 'en-US'
    window.speechSynthesis.speak(utterance)
  }

  const handleCopyStory = () => {
    if (!currentStory) return
    const wordsSummary = currentStory.keyWords.map((k) => `${k.word} (${k.meaning})`).join(', ')
    const fullText = `${currentStory.title} [${currentStory.rangeLabel}]\n\nEnglish:\n${currentStory.englishText}\n\nবাংলা অনুবাদ:\n${currentStory.banglaMeaning}\n\nগুরুত্বপূর্ণ শব্দ:\n${wordsSummary}`
    navigator.clipboard.writeText(fullText)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col transition-colors duration-300">
      {/* হেডার */}
      <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 px-6 flex items-center justify-between shadow-sm sticky top-0 z-20">
        <Link
          href="/dashboard"
          className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-2 font-semibold text-sm transition"
        >
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ড
        </Link>
        <div className="flex items-center gap-2 font-extrabold text-slate-800 dark:text-white text-sm sm:text-base">
          <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" /> এআই স্টোরি ও সেন্টেন্স মেকার
        </div>
      </header>

      <div className="max-w-3xl mx-auto w-full p-4 sm:p-6 space-y-6 flex-1">
        {/* ব্যানার */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-indigo-500/30 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 opacity-10 pointer-events-none">
            <Sparkles className="w-40 h-40" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full border border-indigo-500/30">
              স্মার্ট রিডিং প্র্যাকটিস • ১০,০০০+ মেগা ডিকশনারি
            </span>

            <button
              type="button"
              onClick={handleRegenerateClick}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition active:scale-95 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> নতুন গল্প বানান
            </button>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold mt-3 mb-2">শেখা শব্দ দিয়ে তৈরি গল্পের জগত!</h2>
          <p className="text-slate-300 text-sm leading-relaxed mb-4">
            লেভেল রেঞ্জ বেছে নাও বা নতুন গল্প জেনারেট করো—প্রতিটি গল্পে নতুন শব্দ, বাংলা অনুবাদ এবং অডিও উচ্চারণ যুক্ত করা হয়েছে।
          </p>

          {/* লেভেল রেঞ্জ সিলেক্টর বাটন */}
          <div className="flex flex-wrap gap-2 pt-2">
            {['1-5', '6-10', '11-15', '16-20', '21-30'].map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => handleRangeClick(range)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  selectedDayRange === range
                    ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300/40'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> লেভেল {range}
              </button>
            ))}
          </div>
        </div>

        {/* স্টোরি ডিসপ্লে কার্ড */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
          {loading ? (
            <div className="text-center py-16">
              <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">এআই গল্প তৈরি করছে...</p>
            </div>
          ) : currentStory ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                    {currentStory.rangeLabel}
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {currentStory.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyStory}
                    className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition flex items-center gap-1.5 text-xs font-bold"
                    title="গল্প কপি করুন"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'কপি হয়েছে' : 'কপি'}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSpeakText(currentStory.englishText)}
                    className={`p-2.5 rounded-xl transition flex items-center gap-1.5 text-xs font-bold ${
                      isSpeaking
                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                        : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100'
                    }`}
                  >
                    {isSpeaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    {isSpeaking ? 'বন্ধ করুন' : 'সম্পূর্ণ গল্প শুনুন'}
                  </button>
                </div>
              </div>

              {/* ইংরেজি অনুচ্ছেদ */}
              <div className="bg-slate-50 dark:bg-slate-950/70 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <h4 className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2">
                  English Story
                </h4>
                <p className="text-slate-800 dark:text-slate-200 text-base leading-relaxed font-medium">
                  {currentStory.englishText}
                </p>
              </div>

              {/* বাংলা অনুবাদ */}
              <div className="bg-blue-50/60 dark:bg-blue-950/25 p-5 rounded-2xl border border-blue-100 dark:border-blue-900/40">
                <h4 className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-2">
                  বাংলা অনুবাদ
                </h4>
                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                  {currentStory.banglaMeaning}
                </p>
              </div>

              {/* হাইলাইটেড ভোকাবুলারি */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                  এই গল্পের গুরুত্বপূর্ণ শব্দসমূহ:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {currentStory.keyWords.map((kw, idx) => (
                    <div
                      key={`${kw.word}-${idx}`}
                      className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl flex items-start justify-between gap-2"
                    >
                      <div>
                        <span className="font-extrabold text-indigo-600 dark:text-indigo-400 text-sm block">
                          {kw.word}
                        </span>
                        {kw.pronunciation && (
                          <span className="text-[11px] text-slate-400 block">[{kw.pronunciation}]</span>
                        )}
                        <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 font-medium">{kw.meaning}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => speakSingleWord(kw.word)}
                        className="p-2 rounded-lg bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 border border-slate-200 dark:border-slate-700 transition shrink-0"
                        title={`${kw.word} উচ্চারণ শুনুন`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}