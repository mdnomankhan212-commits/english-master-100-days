import Link from 'next/link'
import { Award, PlayCircle, Lock } from 'lucide-react'
import { allVocabularyData } from '../vocabulary'

interface RoadmapProps {
  daysList: number[]
  unlockedDays: number[]
  onSelectLockedDay: (day: number) => void
}

export default function RoadmapGrid({ daysList, unlockedDays, onSelectLockedDay }: RoadmapProps) {
  return (
    <div>
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
        <Award className="w-6 h-6 text-blue-600" /> শেখার রোডম্যাপ (১ - ১০০ দিন)
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {daysList.map((day) => {
          const isUnlocked = unlockedDays.includes(day)
          const hasData = allVocabularyData.some((item) => item.day === day)

          return (
            <div
              key={day}
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 flex flex-col items-center text-center relative transition hover:shadow-md"
            >
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-1">লেভেল</span>
              <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mb-3">দিন {day}</h3>

              {isUnlocked ? (
                <Link
                  href={`/lesson/${day}`}
                  className="w-full bg-blue-600 text-white font-semibold py-2 px-3 rounded-xl shadow hover:bg-blue-700 transition flex items-center justify-center gap-1.5 text-sm"
                >
                  <PlayCircle className="w-4 h-4" /> শুরু করুন
                </Link>
              ) : (
                <button
                  onClick={() => onSelectLockedDay(day)}
                  className="w-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 font-semibold py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-600 transition flex items-center justify-center gap-1.5 text-sm"
                >
                  <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400" /> আনলক করুন
                </button>
              )}

              {!hasData && (
                <span className="text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-full mt-2">
                  শীঘ্রই আসছে
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}