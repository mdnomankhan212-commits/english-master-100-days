'use client'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Send, Bot, User, Sparkles, RefreshCw, Volume2, Square, Trash2 } from 'lucide-react'
import { allVocabularyData } from '../../vocabulary'
import { megaDictionaryData } from '../../dictionaryData'

interface Message {
  id: number
  sender: 'bot' | 'user'
  text: string
  suggestion?: string
  time: string
}

const STORAGE_KEY = 'english_master_tutor_history_final_v1'

const dailyTopics = [
  'Describe your daily morning routine in 2-3 sentences.',
  'What is your biggest goal for 2027 and how are you preparing for it?',
  'Talk about a book or habit that changed your life.',
  'Why is learning English vocabulary important for your future?',
  'Describe a difficult situation you overcame recently.',
  'How do you stay disciplined when studying on your own?',
]

export default function AiTutorPage() {
  const [currentTopic, setCurrentTopic] = useState(dailyTopics[0])
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [speakingId, setSpeakingId] = useState<number | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const getTimeNow = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const getDefaultWelcome = (): Message[] => [
    {
      id: 1,
      sender: 'bot',
      text: 'স্বাগতম! আমি তোমার পার্সোনাল AI English Tutor। নিচের টপিকটি নিয়ে ২-৩টি ইংরেজি বাক্য লিখে পাঠাও, অথবা যেকোনো শব্দের অর্থ, সিনোনিম ও উদাহরণ জানতে চাও!',
      time: getTimeNow(),
    },
  ]

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed)
          return
        }
      }
    } catch (e) {
      console.error(e)
    }
    setMessages(getDefaultWelcome())
  }, [])

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    }
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const toggleSpeak = (id: number, text: string) => {
    if (!('speechSynthesis' in window)) return

    if (speakingId === id) {
      window.speechSynthesis.cancel()
      setSpeakingId(null)
      return
    }

    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.95
    utterance.onstart = () => setSpeakingId(id)
    utterance.onend = () => setSpeakingId(null)
    utterance.onerror = () => setSpeakingId(null)
    window.speechSynthesis.speak(utterance)
  }

  const changeTopic = () => {
    const filtered = dailyTopics.filter((t) => t !== currentTopic)
    const pool = filtered.length > 0 ? filtered : dailyTopics
    const nextTopic = pool[Math.floor(Math.random() * pool.length)]
    setCurrentTopic(nextTopic)
  }

  const clearHistory = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      setSpeakingId(null)
    }
    localStorage.removeItem(STORAGE_KEY)
    setMessages([
      {
        id: Date.now(),
        sender: 'bot',
        text: 'চ্যাট হিস্টোরি পরিষ্কার করা হয়েছে! নতুন কোনো শব্দ লিখে পাঠাও অথবা আজকের টপিক নিয়ে ইংরেজিতে লেখো।',
        time: getTimeNow(),
      },
    ])
  }

  const generateTutorResponse = (userMsg: string) => {
    const trimmed = userMsg.trim()
    const lowerMsg = trimmed.toLowerCase()
    const combinedWords = [
      ...(Array.isArray(megaDictionaryData) ? megaDictionaryData : []),
      ...(Array.isArray(allVocabularyData) ? allVocabularyData : []),
    ]

    const matchedWord = combinedWords.find((w) => {
      if (!w?.word) return false
      const target = w.word.toLowerCase()
      return (
        lowerMsg === target ||
        lowerMsg === `meaning of ${target}` ||
        lowerMsg === `sentence with ${target}` ||
        lowerMsg.startsWith(`${target} `)
      )
    })

    if (matchedWord) {
      const lines = [
        `শব্দ: "${matchedWord.word}" ${matchedWord.pronunciation ? `[${matchedWord.pronunciation}]` : ''} — অর্থ: ${matchedWord.meaning}`,
      ]
      if (matchedWord.example) {
        lines.push(`উদাহরণ: "${matchedWord.example}"`)
      }
      if ((matchedWord as any).bengaliExample) {
  lines.push(`বাংলা অর্থ: ${(matchedWord as any).bengaliExample}`)
}

      const synText =
        matchedWord.synonyms && matchedWord.synonyms !== 'None'
          ? `সমার্থক শব্দ (Synonyms): ${matchedWord.synonyms}`
          : 'এই শব্দটি দিয়ে নিজেই একটি নতুন বাক্য তৈরি করে আমাকে পাঠাতে পারো!'

      return {
        text: lines.join('\n'),
        suggestion: synText,
      }
    }

    let feedback = 'চমৎকার চেষ্টা! তোমার বাক্যটি অর্থবহ হয়েছে এবং বুঝতে সুবিধা হচ্ছে।'
    const notes: string[] = []

    if (trimmed.length < 10) {
      feedback = 'বাক্যটি আরেকটু বড় ও পূর্ণাঙ্গ করে লেখার চেষ্টা করো, এতে তোমার ইংরেজি প্রকাশক্ষমতা বাড়বে।'
    } else {
      const firstChar = trimmed[0]
      const lastChar = trimmed[trimmed.length - 1]
      if (/[a-z]/.test(firstChar)) {
        notes.push('বাক্যের প্রথম অক্ষরটি Capital Letter (বড় হাতের) দিয়ে শুরু করো।')
      }
      if (!['.', '!', '?'].includes(lastChar)) {
        notes.push('বাক্যের শেষে সঠিক বিরামচিহ্ন (., ! বা ?) ব্যবহার করো।')
      }
      if (notes.length > 0) {
        feedback = `ভালো লিখেছ! ছোট্ট একটি উন্নতির জায়গা:\n• ${notes.join('\n• ')}`
      }
    }

    const megaList = Array.isArray(megaDictionaryData) && megaDictionaryData.length > 0 ? megaDictionaryData : combinedWords
    const randomSmartWord = megaList[Math.floor(Math.random() * megaList.length)]

    const suggestion = randomSmartWord
      ? `স্মার্ট শব্দ সাজেশন: "${randomSmartWord.word}" (${randomSmartWord.meaning}) ব্যবহার করে দেখতে পারো।${randomSmartWord.example ? ` উদাহরণ: "${randomSmartWord.example}"` : ''}`
      : undefined

    return { text: feedback, suggestion }
  }

  const submitMessage = (rawText: string) => {
    const clean = rawText.trim()
    if (!clean || isTyping) return

    const userMessage: Message = {
      id: Date.now(),
      sender: 'user',
      text: clean,
      time: getTimeNow(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputText('')
    setIsTyping(true)

    setTimeout(() => {
      const response = generateTutorResponse(clean)
      const botMessage: Message = {
        id: Date.now() + 1,
        sender: 'bot',
        text: response.text,
        suggestion: response.suggestion,
        time: getTimeNow(),
      }
      setMessages((prev) => [...prev, botMessage])
      setIsTyping(false)
    }, 550)
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    submitMessage(inputText)
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col transition-colors duration-300">
      {/* হেডার */}
      <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 px-6 flex items-center justify-between shadow-sm sticky top-0 z-20">
        <Link
          href="/dashboard"
          className="text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-2 font-semibold text-sm transition"
        >
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ড
        </Link>

        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <span className="font-extrabold text-slate-800 dark:text-white text-sm sm:text-base">
            AI Vocabulary Tutor
          </span>
        </div>

        <button
          type="button"
          onClick={clearHistory}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
          title="চ্যাট হিস্টোরি মুছুন"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">ক্লিয়ার</span>
        </button>
      </header>

      <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col p-4 sm:p-6">
        {/* ডেইলি প্র্যাকটিস টপিক কার্ড */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-5 rounded-3xl shadow-md mb-4 flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              আজকের প্র্যাকটিস টপিক
            </span>
            <p className="font-bold text-sm sm:text-base mt-1.5 leading-snug">{currentTopic}</p>
          </div>
          <button
            type="button"
            onClick={changeTopic}
            className="p-2.5 bg-white/15 hover:bg-white/25 rounded-2xl transition shrink-0 active:scale-95"
            title="টপিক পরিবর্তন করুন"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>

        {/* কুইক সাজেশন */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {['Privacy', 'Consistent', 'I wake up early every day to study English.'].map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => submitMessage(quick)}
              className="px-3 py-1 rounded-full text-[11px] font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition truncate max-w-full"
            >
              {quick}
            </button>
          ))}
        </div>

        {/* চ্যাট মেসেজ বক্স */}
        <div className="flex-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 overflow-y-auto space-y-4 mb-4 shadow-sm max-h-[55vh]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.sender === 'bot'
                    ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400'
                    : 'bg-blue-600 text-white'
                }`}
              >
                {msg.sender === 'bot' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[82%] p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === 'bot'
                    ? 'bg-slate-50 dark:bg-slate-950/70 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800'
                    : 'bg-blue-600 text-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="whitespace-pre-line">{msg.text}</p>
                  {msg.sender === 'bot' && (
                    <button
                      type="button"
                      onClick={() => toggleSpeak(msg.id, msg.text)}
                      className={`shrink-0 mt-0.5 p-1 rounded-lg transition ${
                        speakingId === msg.id
                          ? 'text-rose-600 bg-rose-50 dark:bg-rose-950/40'
                          : 'text-slate-400 hover:text-indigo-600'
                      }`}
                      title={speakingId === msg.id ? 'বন্ধ করুন' : 'শুনুন'}
                    >
                      {speakingId === msg.id ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  )}
                </div>

                {msg.suggestion && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-xs text-indigo-600 dark:text-indigo-400 font-medium flex items-start gap-1.5">
                    <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{msg.suggestion}</span>
                  </div>
                )}

                <span
                  className={`block text-[10px] mt-2 ${
                    msg.sender === 'bot' ? 'text-slate-400' : 'text-blue-100'
                  }`}
                >
                  {msg.time}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="text-xs text-slate-400 animate-pulse pl-11">
              AI টিউটর উত্তর তৈরি করছে...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* ইনপুট ফর্ম */}
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            placeholder="ইংরেজিতে বাক্য লিখুন অথবা যেকোনো শব্দ জিজ্ঞেস করুন..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3.5 text-sm text-slate-800 dark:text-white outline-none focus:border-indigo-600 shadow-sm"
          />
          <button
            type="submit"
            disabled={isTyping}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-3.5 rounded-2xl font-semibold shadow-md transition flex items-center gap-2 active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  )
}