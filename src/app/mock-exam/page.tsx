'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Clock, Award, CheckCircle2, XCircle, RotateCcw, ShieldAlert } from 'lucide-react'

interface Question {
  id: number
  question: string
  options: string[]
  correctAnswer: number
}

export default function MockExamPage() {
  const [examStarted, setExamStarted] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  const [score, setScore] = useState<number | null>(null)
  const [timeLeft, setTimeLeft] = useState(300) // ৫ মিনিট (৩০০ সেকেন্ড) টাইমড এক্সাম

  // প্রশ্নব্যাংক
  const questions: Question[] = [
    {
      id: 1,
      question: "What is the meaning of 'Meticulous'?",
      options: ["অতিসতর্ক / খুঁতখুঁতে", "স্বল্পভাষী", "ক্ষণস্থায়ী", "সহনশীল"],
      correctAnswer: 0
    },
    {
      id: 2,
      question: "Choose the correct synonym for 'Ephemeral':",
      options: ["Permanent", "Temporary", "Eternal", "Endless"],
      correctAnswer: 1
    },
    {
      id: 3,
      question: "What does 'Reticent' mean?",
      options: ["অতিরিক্ত কথা বলা", "স্বল্পভাষী বা চুপচাপ", "সাহসী", "আনন্দিত"],
      correctAnswer: 1
    },
    {
      id: 4,
      question: "What is the antonym of 'Enthusiasm'?",
      options: ["Passion", "Indifference", "Energy", "Excitement"],
      correctAnswer: 1
    },
    {
      id: 5,
      question: "Choose the correct spelling:",
      options: ["Achievemnt", "Achievement", "Acheivement", "Acheivment"],
      correctAnswer: 1
    }
  ]

  // টাইমার লজিক
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (examStarted && score === null && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            submitExam()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [examStarted, score, timeLeft])

  const handleOptionSelect = (optionIndex: number) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIndex]: optionIndex
    })
  }

  const submitExam = () => {
    let calculatedScore = 0
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        calculatedScore += 20 // প্রতি প্রশ্নে ২০ নম্বর করে মোট ১০০
      }
    })
    setScore(calculatedScore)
  }

  const restartExam = () => {
    setExamStarted(false)
    setCurrentQuestionIndex(0)
    setSelectedAnswers({})
    setScore(null)
    setTimeLeft(300)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col transition-colors duration-300">
      {/* হেডার */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 px-6 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ড
        </Link>
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
          <Clock className="w-5 h-5 text-purple-600" /> স্মার্ট মক টেস্ট সিমুলেটর
        </div>
      </header>

      <div className="max-w-2xl mx-auto w-full p-4 sm:p-6 space-y-6 flex-1 flex flex-col justify-center">
        
        {!examStarted ? (
          /* এক্সাম স্টার্ট স্ক্রিন */
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-xl border border-slate-200 dark:border-slate-700 text-center space-y-6">
            <div className="w-16 h-16 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">টাইমড মক টেস্ট চ্যালেঞ্জ</h2>
              <p className="text-slate-600 dark:text-slate-300 text-sm max-w-md mx-auto">
                রিয়েল বোর্ড এক্সাম স্টাইলে ৫টি গুরুত্বপূর্ণ ভোকাবুলারি প্রশ্নের উত্তর দাও। সময় মাত্র ৫ মিনিট। প্রস্তুত থাকলে শুরু করো!
              </p>
            </div>
            <button
              onClick={() => setExamStarted(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3.5 rounded-2xl font-bold text-base transition shadow-lg shadow-purple-600/30"
            >
              পরীক্ষা শুরু করুন 🚀
            </button>
          </div>
        ) : score === null ? (
          /* রানিং এক্সাম ইন্টারফেস */
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 dark:border-slate-700 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                প্রশ্ন {currentQuestionIndex + 1} / {questions.length}
              </span>
              <div className="flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 px-3 py-1.5 rounded-xl font-mono font-bold text-sm border border-rose-200 dark:border-rose-900">
                <Clock className="w-4 h-4 animate-spin" /> {formatTime(timeLeft)}
              </div>
            </div>

            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mb-4">
                {questions[currentQuestionIndex].question}
              </h3>

              <div className="space-y-3">
                {questions[currentQuestionIndex].options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleOptionSelect(idx)}
                    className={`w-full text-left p-4 rounded-2xl font-semibold text-sm transition border ${
                      selectedAnswers[currentQuestionIndex] === idx
                        ? 'bg-purple-600 text-white border-purple-600 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-purple-500/50'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
              <button
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40"
              >
                পূর্ববর্তী
              </button>

              {currentQuestionIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-sm"
                >
                  পরবর্তী
                </button>
              ) : (
                <button
                  onClick={submitExam}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                >
                  জমা দিন (Submit)
                </button>
              )}
            </div>
          </div>
        ) : (
          /* রেজাল্ট কার্ড */
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-xl border border-slate-200 dark:border-slate-700 text-center space-y-6">
            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto shadow-lg ${
              score >= 80 ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-amber-50 text-amber-600 border border-amber-200'
            }`}>
              <Award className="w-10 h-10" />
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-400 px-3 py-1 rounded-full border border-purple-500/20">
                মক টেস্ট রিপোর্ট কার্ড
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-3 mb-1">
                প্রাপ্ত স্কোর: {score} / 100
              </h2>
              <p className="text-slate-500 text-sm">
                {score >= 80 ? 'অসাধারণ পারফরম্যান্স! তোমার প্রস্তুতি একদম পারফেক্ট। 🎉' : 'খুব ভালো চেষ্টা! আরও একটু প্র্যাকটিস করলেই ১০০ তে ১০০ পাবে। 💪'}
              </p>
            </div>

            <button
              onClick={restartExam}
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-2xl font-bold text-xs transition flex items-center justify-center gap-2 mx-auto shadow-sm"
            >
              <RotateCcw className="w-4 h-4" /> আবার পরীক্ষা দিন
            </button>
          </div>
        )}

      </div>
    </div>
  )
}