'use client'
import { Trophy, Star, ShieldCheck, Zap } from 'lucide-react'

export default function VocabularyBadgesWidget({ unlockedCount }: { unlockedCount: number }) {
  const badges = [
    { name: "Vocabulary Novice", desc: "প্রথম ১০টি শব্দ ব্রাউজ করেছ", unlocked: unlockedCount >= 1, icon: Star, color: "text-amber-500 bg-amber-50 dark:bg-amber-950/40" },
    { name: "Word Master", desc: "কমপক্ষে ৩০টি লেভেল বা শব্দ কভার করেছ", unlocked: unlockedCount >= 30, icon: ShieldCheck, color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40" },
    { name: "IELTS & GRE Ninja", desc: "১০,০০০ শব্দের মেগা ভাণ্ডারে প্রবেশ করেছ", unlocked: true, icon: Zap, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40" },
  ]

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-3 py-1 rounded-full">
          <Trophy className="w-3.5 h-3.5" /> ভোকাবুলারি লেভেল ও ব্যাজ
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {badges.map((b, i) => {
          const IconComponent = b.icon
          return (
            <div key={i} className={`p-3.5 rounded-2xl border transition flex flex-col justify-between ${b.unlocked ? 'border-amber-200 dark:border-amber-900/50 bg-amber-50/20 dark:bg-slate-900/40' : 'opacity-50 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900'}`}>
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 rounded-xl ${b.color}`}>
                  <IconComponent className="w-4 h-4" />
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${b.unlocked ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-200 text-slate-600'}`}>
                  {b.unlocked ? 'আনলকড' : 'লকড'}
                </span>
              </div>
              <div>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">{b.name}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{b.desc}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}