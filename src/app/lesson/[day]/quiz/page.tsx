'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, CheckCircle2, XCircle, Award } from 'lucide-react'
import { allVocabularyData } from '../../../../vocabulary'

export default function QuizPage() {
  const params = useParams()
  const dayParam = params?.day ? Number(params.day) : 1

  const [questions, setQuestions] = useState<any[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [userToken, setUserToken] = useState('')

  // ওয়েব অডিও এপিআই দিয়ে সাউন্ড বাজানোর ফাংশন (কোনো এক্সট্রা ফাইল লাগবে না)
  const playSound = (type: 'success' | 'error') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const osc = audioCtx.createOscillator()
      const gainNode = audioCtx.createGain()

      osc.type = type === 'success' ? 'sine' : 'sawtooth'
      osc.frequency.setValueAtTime(type === 'success' ? 587.33 : 150, audioCtx.currentTime) // Success (D5) / Error (Low)
      
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3)

      osc.connect(gainNode)
      gainNode.connect(audioCtx.destination)

      osc.start()
      osc.stop(audioCtx.currentTime + 0.3)
    } catch (e) {
      console.log('Audio not supported', e)
    }
  }

  useEffect(() => {
    let token = localStorage.getItem('user_unique_token')
    if (!token) {
      token = 'ENG-' + Math.floor(1000 + Math.random() * 9000)
      localStorage.setItem('user_unique_token', token)
    }
    setUserToken(token)

    // বর্তমান দিনের শব্দগুলো লোড করা
    const dayWords = allVocabularyData.filter(item => item.day === dayParam)
    
    // আগের লেভেলগুলোর শব্দ থেকে ৫-১০টা শব্দ মিক্স করে চ্যালেঞ্জ বাড়ানো (Spaced Repetition)
    const previousWords = allVocabularyData.filter(item => item.day < dayParam && item.day >= Math.max(1, dayParam - 3))
    const mixedReviewWords = previousWords.sort(() => 0.5 - Math.random()).slice(0, 5)

    const activePool = [...dayWords, ...mixedReviewWords]

    if (activePool.length > 0) {
      let generatedQuestions: any[] = []
      let qId = 1

      activePool.forEach((wordObj) => {
        const otherWords = allVocabularyData.filter(w => w.word !== wordObj.word)

        // ১. অর্থ টেস্ট (Meaning Question)
        const optMeaning = [...otherWords.sort(() => 0.5 - Math.random()).slice(0, 3).map(w => w.meaning), wordObj.meaning].sort(() => 0.5 - Math.random())
        generatedQuestions.push({
          id: qId++,
          type: 'অর্থ টেস্ট (Meaning)',
          question: `What is the meaning of "${wordObj.word}"? (${wordObj.pronunciation || ''})`,
          options: optMeaning,
          correctAnswer: wordObj.meaning,
          originalWord: wordObj
        })

        // ২. সমার্থক শব্দ টেস্ট (Synonym Question)
        if (wordObj.synonyms && wordObj.synonyms !== 'None') {
          const optSyn = [...otherWords.sort(() => 0.5 - Math.random()).slice(0, 3).map(w => w.synonyms || w.meaning), wordObj.synonyms].sort(() => 0.5 - Math.random())
          generatedQuestions.push({
            id: qId++,
            type: 'সমার্থক শব্দ (Synonym)',
            question: `What is a synonym (সমার্থক শব্দ) for "${wordObj.word}"?`,
            options: optSyn,
            correctAnswer: wordObj.synonyms,
            originalWord: wordObj
          })
        }

        // ৩. বিপরীত শব্দ টেস্ট (Antonym Question)
        if (wordObj.antonyms && wordObj.antonyms !== 'None') {
          const optAnt = [...otherWords.sort(() => 0.5 - Math.random()).slice(0, 3).map(w => w.antonyms || w.meaning), wordObj.antonyms].sort(() => 0.5 - Math.random())
          generatedQuestions.push({
            id: qId++,
            type: 'বিপরীত শব্দ (Antonym)',
            question: `What is an antonym (বিপরীতার্থক শব্দ) for "${wordObj.word}"?`,
            options: optAnt,
            correctAnswer: wordObj.antonyms,
            originalWord: wordObj
          })
        }

        // ৪. বাক্য বা সেন্টেন্স কনটেক্সট টেস্ট (Sentence Completion)
        if (wordObj.example) {
          const maskedSentence = wordObj.example.replace(new RegExp(wordObj.word, 'gi'), '_____')
          const optSent = [...otherWords.sort(() => 0.5 - Math.random()).slice(0, 3).map(w => w.word), wordObj.word].sort(() => 0.5 - Math.random())
          generatedQuestions.push({
            id: qId++,
            type: 'বাক্য পূরণ (Sentence Context)',
            question: `Fill in the blank: "${maskedSentence}"`,
            options: optSent,
            correctAnswer: wordObj.word,
            originalWord: wordObj
          })
        }
      })

      setQuestions(generatedQuestions.sort(() => 0.5 - Math.random()))
    }
    setLoading(false)
  }, [dayParam])

  const handleOptionClick = (option: string) => {
    if (selectedOption !== null) return

    setSelectedOption(option)
    const currentQ = questions[currentQuestionIndex]
    const correct = option === currentQ.correctAnswer
    setIsCorrect(correct)

    if (correct) {
      setScore(prev => prev + 1)
      playSound('success') // সঠিক উত্তরে মিষ্টি সাউন্ড
    } else {
      playSound('error') // ভুল হলে অ্যালার্ট সাউন্ড
      
      // ভুল করা শব্দগুলো 'weakWords' (Mistake Vault)-এ সেভ করা
      const wordObj = currentQ.originalWord
      const wordId = `${wordObj.day}-${wordObj.word}`
      const savedWeak = JSON.parse(localStorage.getItem('weakWords') || '[]')
      if (!savedWeak.includes(wordId)) {
        savedWeak.push(wordId)
        localStorage.setItem('weakWords', JSON.stringify(savedWeak))
      }
    }
  }

  const handleNextQuestion = () => {
    setSelectedOption(null)
    setIsCorrect(null)
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    } else {
      setQuizCompleted(true)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
        <p className="text-purple-600 font-bold text-lg animate-pulse">হার্ডকোর মাস্টার কুইজ জেনারেট হচ্ছে...</p>
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">এই দিনের জন্য এখনো কোনো প্রশ্ন তৈরি হয়নি।</h2>
        <Link href="/dashboard" className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl shadow hover:bg-blue-700 transition">
          ড্যাশবোর্ডে ফিরে যান
        </Link>
      </div>
    )
  }

  const currentQ = questions[currentQuestionIndex]
  const uniqueOtpCode = `${userToken}-D${dayParam}-UNLOCK`
  
  // পাসিং রুল: অন্তত ৮০% নম্বর পেতে হবে
  const passingScore = Math.ceil(questions.length * 0.8) 
  const isPassed = score >= passingScore

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col transition-colors duration-300">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 px-6 flex items-center justify-between shadow-sm">
        <Link href={`/lesson/${dayParam}`} className="text-slate-600 dark:text-slate-300 hover:text-purple-600 flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> লেসনে ফিরে যান
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold bg-purple-100 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 px-2.5 py-1 rounded-full uppercase tracking-wider">
            {currentQ.type}
          </span>
          <span className="text-sm font-semibold text-purple-600 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-400 px-3 py-1 rounded-full">
            দিন {dayParam} | প্রশ্ন {currentQuestionIndex + 1} / {questions.length}
          </span>
        </div>
      </header>

      <div className="max-w-xl mx-auto w-full p-6 my-auto">
        {!quizCompleted ? (
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 p-8 relative overflow-hidden transition-colors">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-purple-600 to-indigo-600"></div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 text-center leading-relaxed">{currentQ.question}</h2>

            <div className="space-y-3 mb-8">
              {currentQ.options.map((option: string, idx: number) => {
                let btnStyle = "bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 hover:border-purple-200"
                
                if (selectedOption !== null) {
                  if (option === currentQ.correctAnswer) {
                    btnStyle = "bg-green-50 dark:bg-green-950/40 border-green-200 text-green-700 dark:text-green-300 font-bold"
                  } else if (option === selectedOption) {
                    btnStyle = "bg-red-50 dark:bg-red-950/40 border-red-200 text-red-700 dark:text-red-300"
                  } else {
                    btnStyle = "opacity-50 bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionClick(option)}
                    disabled={selectedOption !== null}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition font-medium flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{option}</span>
                    {selectedOption !== null && option === currentQ.correctAnswer && (
                      <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                    )}
                    {selectedOption !== null && option === selectedOption && option !== currentQ.correctAnswer && (
                      <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                    )}
                  </button>
                )
              })}
            </div>

            {selectedOption !== null && (
              <div className="animate-fadeIn">
                <button
                  onClick={handleNextQuestion}
                  className="w-full bg-purple-600 text-white font-bold py-3.5 rounded-xl shadow-lg hover:bg-purple-700 transition flex items-center justify-center gap-2"
                >
                  {currentQuestionIndex < questions.length - 1 ? 'পরবর্তী প্রশ্ন ➔' : 'ফলাফল দেখুন 🏆'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 p-10 text-center animate-fadeIn transition-colors">
            <div className="w-20 h-20 bg-purple-100 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Award className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">মাস্টার চ্যালেঞ্জ সম্পন্ন! 🎉</h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-4">তোমার স্কোর: <span className="font-bold text-purple-600 dark:text-purple-400">{score} / {questions.length}</span></p>
            
            {isPassed ? (
              <div className="bg-green-50 dark:bg-green-950/40 border-2 border-dashed border-green-300 dark:border-green-800 p-4 rounded-2xl mb-6">
                <p className="text-xs font-bold text-green-700 dark:text-green-300 uppercase mb-1">অসাধারণ! তুমি হার্ডকোর টেস্টে পাশ করেছ।</p>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-1">পরের দিন (দিন {dayParam + 1}) আনলক করার ইউনিক ওটিপি কোড:</p>
                <p className="text-lg font-mono font-extrabold text-slate-800 dark:text-slate-100 tracking-wider">
                  {uniqueOtpCode}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">কোডটি কপি করে রাখুন বা মনে রাখুন!</p>
              </div>
            ) : (
              <div className="bg-amber-50 dark:bg-amber-950/40 border-2 border-dashed border-amber-300 dark:border-amber-800 p-4 rounded-2xl mb-6">
                <p className="text-sm font-bold text-amber-700 dark:text-amber-300">চ্যালেঞ্জ কঠিন ছিল! ওটিপি কোড পেতে কমপক্ষে ৮০% নম্বর পেয়ে পাশ করতে হবে। ভুল হওয়া শব্দগুলো রিভিশন দিয়ে আবার চেষ্টা করো!</p>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              <Link 
                href="/dashboard"
                className="bg-purple-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:bg-purple-700 transition"
              >
                ড্যাশবোর্ডে ফিরে যান
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}