'use client'
import { useState, useEffect } from 'react'
import { Trophy, Award, RefreshCw } from 'lucide-react'

export default function AdvancedQuizWidget({ megaData }: { megaData: any[] }) {
  const [question, setQuestion] = useState<any>(null)
  const [options, setOptions] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)

  const generateQuestion = () => {
    if (!megaData || megaData.length < 4) return
    const randomIndex = Math.floor(Math.random() * megaData.length)
    const target = megaData[randomIndex]

    // ৩টি ভুল অপশন বা মানে রেন্ডম শব্দ পিক করা
    const wrongOptions: string[] = []
    while (wrongOptions.length < 3) {
      const rand = megaData[Math.floor(Math.random() * megaData.length)].meaning
      if (rand !== target.meaning && !wrongOptions.includes(rand)) {
        wrongOptions.push(rand)
      }
    }

    const allOpts = [...wrongOptions, target.meaning].sort(() => Math.random() - 0.5)
    setQuestion(target)
    setOptions(allOpts)
    setSelected(null)
  }

  useEffect(() => {
    generateQuestion()
  }, [megaData])

  if (!question) return null

  const handleSelect = (opt: string) => {
    setSelected(opt)
    if (opt === question.meaning) {
      setScore(prev => prev + 10)
    }
  }

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-3 py-1 rounded-full">
          <Trophy className="w-3.5 h-3.5" /> মেগা কুইজ চ্যালেঞ্জ (স্কোর: {score})
        </span>
        <button onClick={generateQuestion} className="text-slate-400 hover:text-blue-600">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="text-center py-2">
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">এই শব্দের সঠিক অর্থ কোনটি?</p>
        <h3 className="text-3xl font-black text-slate-900 dark:text-white">{question.word}</h3>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {options.map((opt, idx) => {
          let btnStyle = "bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
          if (selected) {
            if (opt === question.meaning) btnStyle = "bg-emerald-500 text-white border-emerald-500"
            else if (opt === selected) btnStyle = "bg-rose-500 text-white border-rose-500"
          }
          return (
            <button
              key={idx}
              disabled={selected !== null}
              onClick={() => handleSelect(opt)}
              className={`p-3 rounded-2xl border text-xs font-bold transition text-left ${btnStyle}`}
            >
              {opt}
            </button>
          )
        })}
      </div>

      {selected && (
        <div className="text-center pt-2">
          <button onClick={generateQuestion} className="px-6 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-md hover:bg-blue-700 transition">
            পরের প্রশ্ন →
          </button>
        </div>
      )}
    </div>
  )
}