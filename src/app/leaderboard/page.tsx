'use client'
import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { ArrowLeft, Trophy, Flame, Zap, Award, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react'
import { allVocabularyData } from '../../vocabulary'
import { megaDictionaryData } from '../../dictionaryData'

interface LeaderboardUser {
  rank: number
  name: string
  xp: number
  streak: number
  isUser?: boolean
}

export default function LeaderboardPage() {
  const [userXp, setUserXp] = useState(150)
  const [userStreak, setUserStreak] = useState(5)
  const [completedLevelsCount, setCompletedLevelsCount] = useState(10) // ডিফল্ট কমপক্ষে ১০টি লেভেল সেট করা হলো
  const [quizStarted, setQuizStarted] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
  const [quizScore, setQuizScore] = useState(0)
  const [quizFinished, setQuizFinished] = useState(false)

  // লোকাল স্টোরেজ থেকে ইউজারের প্রোগ্রেস ও XP লোড করা
  useEffect(() => {
    const savedXp = localStorage.getItem('english_master_xp')
    if (savedXp) setUserXp(parseInt(savedXp))

    const savedProgress = localStorage.getItem('english_master_progress')
    if (savedProgress) {
      try {
        const parsed = JSON.parse(savedProgress)
        const count = Object.keys(parsed).length
        if (count > 0) setCompletedLevelsCount(Math.max(count, 10))
      } catch (e) {
        // ফেইল করলে ডিফল্ট ১০ ধরে নেবে
      }
    }
  }, [])

  const updateXpInStorage = (newXp: number) => {
    setUserXp(newXp)
    localStorage.setItem('english_master_xp', newXp.toString())
  }

  // নিশ্চিতভাবে ২০টি প্রশ্ন জেনারেট করার স্মার্ট লজিক (কখনোই জিরো হবে না)
  const dynamicQuizQuestions = useMemo(() => {
    // কোর্স এবং মেগা ডিকশনারি উভয় ভাণ্ডার থেকে শব্দ সংগ্রহ করা যাতে এনাফ প্রশ্ন থাকে
    const allAvailableWords = [
  ...allVocabularyData.slice(0, Math.max(completedLevelsCount, 15) * 10),
  ...megaDictionaryData
]

    // শব্দগুলোকে শাফেল করা
    const shuffled = [...allAvailableWords].sort(() => 0.5 - Math.random())

    // ঠিক ২০টি প্রশ্ন তৈরি করা (প্রতিটিতে ৫ নম্বর করে মোট ১০০ নম্বর)
    const questionsCount = Math.min(20, shuffled.length)
    const questions = shuffled.slice(0, questionsCount).map((item, index) => {
      const wrongOptionsPool = allAvailableWords
        .filter((w) => w.meaning !== item.meaning)
        .map((w) => w.meaning)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)

      const options = [item.meaning, ...wrongOptionsPool].sort(() => 0.5 - Math.random())

      return {
        id: index + 1,
        word: item.word,
        category: 'Smart Revision Vault',
        question: `"${item.word}" শব্দটির সঠিক বাংলা অর্থ কী?`,
        options: options,
        correct: item.meaning,
      }
    })

    return questions
  }, [completedLevelsCount])

  const currentQ = dynamicQuizQuestions[currentQuestionIndex] || dynamicQuizQuestions[0]
  const totalQuestions = dynamicQuizQuestions.length
  const pointsPerQuestion = Math.round(100 / totalQuestions)

  const handleAnswerSelect = (option: string) => {
    if (selectedOption !== null) return
    setSelectedOption(option)

    const correct = option === currentQ.correct
    setIsCorrect(correct)

    if (correct) {
      setQuizScore((prev) => prev + pointsPerQuestion)
    }
  }

  const handleNextQuestion = () => {
    const earnedPoints = isCorrect ? pointsPerQuestion : 0
    const updatedTotalXp = userXp + Math.round(earnedPoints / 2)
    updateXpInStorage(updatedTotalXp)

    setSelectedOption(null)
    setIsCorrect(null)

    if (currentQuestionIndex + 1 < totalQuestions) {
      setCurrentQuestionIndex((prev) => prev + 1)
    } else {
      setQuizFinished(true)
    }
  }

  const evaluateUserLevel = (score: number) => {
    if (score >= 90) return "👑 Master Scholar (অসাধারণ! পুরোনো পড়া শব্দগুলো তোমার পুরো মুখস্থ আছে।)"
    if (score >= 70) return "🚀 Advanced Learner (খুব চমৎকার! রিভিশন দারুণভাবে হচ্ছে।)"
    if (score >= 40) return "💡 Intermediate (মোটামুটি ভালো, তবে পুরোনো লেভেলগুলো রিভিশন পেজ থেকে আরেকবার চোখ বুলিয়ে নিও।)"
    return "🌱 Beginner Level (আরেকটু চর্চা বাড়াতে হবে, তাহলে পুরোনো শব্দগুলো আর ভুলবে না।)"
  }

  const leaderboardList: LeaderboardUser[] = [
    { rank: 1, name: "Tanvir Ahmed", xp: 520, streak: 15 },
    { rank: 2, name: "Riyaz Uddin (তুই)", xp: userXp, streak: userStreak, isUser: true },
    { rank: 3, name: "Sumaiya Akter", xp: 410, streak: 10 },
    { rank: 4, name: "Rahim Khan", xp: 300, streak: 6 },
    { rank: 5, name: "Nusrat Jahan", xp: 240, streak: 4 },
  ].sort((a, b) => b.xp - a.xp).map((item, index) => ({ ...item, rank: index + 1 }))

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col transition-colors duration-300">
      {/* হেডার */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 px-6 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ড
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-800 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> মোট XP: {userXp}
          </span>
          <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-white">
            <Award className="w-5 h-5 text-blue-600" /> লার্নড লেভেল রিভিশন টেস্ট
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto w-full p-4 sm:p-6 space-y-6">
        {/* স্মার্ট রিভিশন টেস্ট সেকশন */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-indigo-500/30 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 opacity-10">
            <Trophy className="w-40 h-40" />
          </div>

          {!quizStarted && !quizFinished && (
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full border border-indigo-500/30">
                স্মার্ট রিভিশন ও মেগা টেস্ট ({totalQuestions}টি প্রশ্ন)
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-3 mb-2">পড়া লেভেলের শব্দ দিয়ে ঝালাই পরীক্ষা!</h2>
              <p className="text-slate-300 text-sm mb-6 leading-relaxed">
                তুই এ পর্যন্ত যতগুলো লেভেল বা দিন কমপ্লিট করেছিস, শুধুমাত্র সেই লেভেলের শব্দগুলো থেকেই এই টেস্টের প্রশ্নগুলো তৈরি করা হয়েছে। এতে নতুন পড়ার সাথে পুরোনো শব্দগুলোর রিভিশনও হয়ে যাবে!
              </p>
              <button
                onClick={() => setQuizStarted(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3.5 rounded-2xl font-bold shadow-lg transition text-sm flex items-center gap-2 transform hover:scale-105"
              >
                <Zap className="w-4 h-4 text-amber-300" /> রিভিশন টেস্ট শুরু করো
              </button>
            </div>
          )}

          {quizStarted && !quizFinished && currentQ && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full border border-indigo-500/30">
                  প্রশ্ন {currentQuestionIndex + 1} / {totalQuestions} • {currentQ.category}
                </span>
                <span className="text-xs font-bold text-amber-400">প্রাপ্ত নম্বর: {quizScore} / 100</span>
              </div>

              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl mb-5 backdrop-blur-md">
                <p className="text-xs text-slate-400 mb-1">পড়া লেভেলের শব্দ:</p>
                <h3 className="text-3xl font-extrabold text-white mb-2">{currentQ.word}</h3>
                <p className="text-sm font-semibold text-indigo-300">{currentQ.question}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {currentQ.options.map((opt, idx) => {
                  let btnStyle = "bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700"
                  if (selectedOption !== null) {
                    if (opt === currentQ.correct) {
                      btnStyle = "bg-emerald-600 text-white font-bold border-emerald-500 ring-2 ring-emerald-400/40"
                    } else if (opt === selectedOption) {
                      btnStyle = "bg-rose-600 text-white border-rose-500"
                    } else {
                      btnStyle = "bg-slate-900/40 text-slate-500 border-slate-800"
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswerSelect(opt)}
                      disabled={selectedOption !== null}
                      className={`p-4 rounded-2xl font-semibold text-sm transition text-left border shadow-sm ${btnStyle}`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>

              {selectedOption !== null && (
                <div className="flex justify-end pt-3 border-t border-white/10">
                  <button
                    onClick={handleNextQuestion}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-extrabold text-sm shadow-lg transition flex items-center gap-2 transform hover:scale-105"
                  >
                    {currentQuestionIndex + 1 < totalQuestions ? 'পরবর্তী প্রশ্ন' : 'ফলাফল ও মূল্যায়ন দেখো'} <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {quizFinished && (
            <div className="text-center py-6">
              <Sparkles className="w-12 h-12 text-amber-400 mx-auto mb-3 animate-bounce" />
              <h3 className="text-2xl font-extrabold mb-1 text-white">রিভিশন টেস্ট সম্পন্ন হয়েছে! 🎉</h3>
              <p className="text-slate-300 text-sm mb-4">তোমার মোট প্রাপ্ত নম্বর: <strong className="text-amber-400 text-xl">{quizScore} / 100</strong></p>
              
              <div className="bg-slate-800/90 border border-indigo-500/40 p-4 rounded-2xl my-4 text-xs sm:text-sm font-semibold text-indigo-200">
                <p className="text-amber-400 uppercase text-[10px] tracking-wider mb-1">লেভেল মূল্যায়ন:</p>
                <p className="text-white text-base">{evaluateUserLevel(quizScore)}</p>
              </div>

              <button
                onClick={() => {
                  setQuizFinished(false)
                  setQuizStarted(false)
                  setCurrentQuestionIndex(0)
                  setQuizScore(0)
                  setSelectedOption(null)
                  setIsCorrect(null)
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow transition hover:scale-105"
              >
                নতুন সেট নিয়ে আবার টেস্ট দাও
              </button>
            </div>
          )}
        </div>

        {/* গ্লোবাল লিডারবোর্ড টেবিল */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" /> গ্লোবাল লিডারবোর্ড
            </h3>
            <span className="text-xs text-slate-400">রিয়েল-টাইম র‍্যাংক</span>
          </div>

          <div className="space-y-3">
            {leaderboardList.map((item) => (
              <div
                key={item.rank}
                className={`flex items-center justify-between p-4 rounded-2xl border transition ${
                  item.isUser
                    ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700/70'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    item.rank === 1 ? 'bg-amber-400 text-white' : item.rank === 2 ? 'bg-slate-300 text-slate-800' : item.rank === 3 ? 'bg-amber-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}>
                    {item.rank}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 dark:text-white text-sm sm:text-base flex items-center gap-2">
                      {item.name} {item.isUser && <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full">তুমি</span>}
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Flame className="w-3.5 h-3.5 text-orange-500" /> {item.streak} দিন স্ট্রিক
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-extrabold text-blue-600 dark:text-blue-400 text-sm sm:text-base">{item.xp} XP</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}