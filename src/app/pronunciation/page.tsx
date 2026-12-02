'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Mic, MicOff, Volume2, CheckCircle2, XCircle, RefreshCw } from 'lucide-react'
import { megaDictionaryData } from '../../dictionaryData'

// ব্রাউজারের স্পিচ রিকগনিশন টাইপ ডিক্লেরেশন
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}

export default function PronunciationPage() {
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [status, setStatus] = useState<'idle' | 'success' | 'retry'>('idle')
  const [score, setScore] = useState(0)

  const practiceWords = megaDictionaryData

  const currentWordObj = practiceWords[currentWordIndex] || practiceWords[0]

  const speakTargetWord = (word: string) => {
    if ('speechSynthesis' in window && word) {
      const utterance = new SpeechSynthesisUtterance(word)
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  const startListening = () => {
    if (!currentWordObj) return
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('দুঃখিত! তোমার ব্রাউজার স্পিচ রিকগনিশন সাপোর্ট করে না। দয়া করে Google Chrome ব্যবহার করো।')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setIsListening(true)
      setStatus('idle')
      setTranscript('শুনছি... পরিষ্কার করে উচ্চারণ করো')
    }

    recognition.onresult = (event: any) => {
      const spokenText = event.results[0][0].transcript.toLowerCase().trim()
      setTranscript(spokenText)
      setIsListening(false)

      if (spokenText === currentWordObj.word.toLowerCase()) {
        setStatus('success')
        setScore((prev) => prev + 10)
      } else {
        setStatus('retry')
      }
    }

    recognition.onerror = () => {
      setIsListening(false)
      setTranscript('শব্দটি স্পষ্টভাবে শোনা যায়নি, আবার চেষ্টা করো।')
      setStatus('retry')
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.start()
  }

  const nextWord = () => {
    setStatus('idle')
    setTranscript('')
    setCurrentWordIndex((prev) => (prev + 1) % practiceWords.length)
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col transition-colors duration-300">
      {/* হেডার */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 px-6 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-emerald-600 flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ড
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            স্কোর: {score} XP
          </span>
          <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-white">
            <Mic className="w-5 h-5 text-emerald-600" /> প্রোনাউন্সিয়েশন চেকার
          </div>
        </div>
      </header>

      <div className="max-w-xl mx-auto w-full flex-1 flex flex-col justify-center p-6">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-700 p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-emerald-500"></div>

          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 block">
            শব্দ নং {currentWordIndex + 1} / {practiceWords.length}
          </span>

          {/* টার্গেট শব্দ */}
          <div className="mb-6">
            <div className="flex items-center justify-center gap-3 mb-2">
              <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white">{currentWordObj?.word}</h2>
              <button
                onClick={() => speakTargetWord(currentWordObj?.word || '')}
                className="p-2 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-2xl hover:scale-105 transition"
                title="সঠিক উচ্চারণ শুনুন"
              >
                <Volume2 className="w-6 h-6" />
              </button>
            </div>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{currentWordObj?.meaning}</p>
            {currentWordObj?.pronunciation && (
              <p className="text-xs text-slate-400 mt-1">উচ্চারণ ইঙ্গিত: [{currentWordObj.pronunciation}]</p>
            )}
          </div>

          {/* মাইক্রোফোন অ্যানিমেশন ও স্ট্যাটাস */}
          <div className="my-8 flex flex-col items-center">
            <button
              onClick={startListening}
              disabled={isListening}
              className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all transform hover:scale-105 ${
                isListening
                  ? 'bg-rose-500 animate-pulse ring-8 ring-rose-200 dark:ring-rose-900'
                  : 'bg-emerald-600 hover:bg-emerald-700 ring-8 ring-emerald-100 dark:ring-emerald-950'
              }`}
            >
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>
            <p className="text-sm font-medium text-slate-500 mt-4">
              {isListening ? 'শুনছি... ইংরেজি শব্দটি মুখে বলো' : 'মাইক্রোফোন আইকনে ক্লিক করে বলা শুরু করো'}
            </p>
          </div>

          {/* আউটপুট ও ফিডব্যাক */}
          {transcript && (
            <div className="mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-400 mb-1">তুমি উচ্চারণ করেছ:</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">"{transcript}"</p>

              {status === 'success' && (
                <div className="mt-3 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" /> অসাধারণ! উচ্চারণ ১০০% সঠিক হয়েছে! 🎉
                </div>
              )}

              {status === 'retry' && (
                <div className="mt-3 flex items-center justify-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
                  <XCircle className="w-5 h-5" /> মিলেনি। আরেকবার স্পষ্টভাবে চেষ্টা করো।
                </div>
              )}
            </div>
          )}

          {/* নেক্সট বাটন */}
          <div className="flex justify-center">
            <button
              onClick={nextWord}
              className="bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 shadow-md transition text-sm"
            >
              পরবর্তী শব্দ <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}