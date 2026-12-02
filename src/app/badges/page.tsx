'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Trophy, Lock, CheckCircle2 } from 'lucide-react'

interface Badge {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  requirement: string
}

export default function BadgesPage() {
  const [badges] = useState<Badge[]>([
    {
      id: 'streak_king',
      title: 'Streak King',
      description: 'টানা ৭ দিন নিয়মিত অ্যাপ ব্যবহার করে স্ট্রিক বজায় রাখুন।',
      icon: '🔥',
      unlocked: true,
      requirement: '৭ দিন স্ট্রিক'
    },
    {
      id: 'vocab_ninja',
      title: 'Vocabulary Ninja',
      description: 'মেগা ডিকশনারি বা লেভেল থেকে অন্তত ৫০টি শব্দ মুখস্থ করুন।',
      icon: '🥷',
      unlocked: true,
      requirement: '৫০ শব্দ মুখস্থ'
    },
    {
      id: 'mastermind',
      title: 'Mastermind',
      description: 'মেগা টেস্ট বা মক এক্সামে ১০০ তে ১০০ নম্বর অর্জন করুন।',
      icon: '🧠',
      unlocked: false,
      requirement: 'মেগা টেস্টে ১০০%'
    },
    {
      id: 'speed_runner',
      title: 'Speed Runner',
      description: 'মাত্র ২ মিনিটের মধ্যে একটি সম্পূর্ণ লেভেলের কুইজ শেষ করুন।',
      icon: '⚡',
      unlocked: false,
      requirement: 'ফাস্ট ফিনিশ'
    }
  ])

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col transition-colors duration-300">
      {/* হেডার */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 px-6 flex items-center justify-between shadow-sm">
        <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ড
        </Link>
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
          <Trophy className="w-5 h-5 text-amber-500" /> ব্যাজ ও অ্যাচিভমেন্ট সিস্টেম
        </div>
      </header>

      <div className="max-w-3xl mx-auto w-full p-4 sm:p-6 space-y-6 flex-1">
        
        {/* ব্যানার */}
        <div className="bg-gradient-to-r from-amber-900 via-amber-950 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-amber-500/30 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 opacity-10">
            <Trophy className="w-40 h-40" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full border border-amber-500/30">
            অ্যাচিভমেন্ট ট্রফি কেবিনেট
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-3 mb-2">তোমার অর্জন ও ট্রফিগুলো!</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            পড়াশোনার পাশাপাশি বিভিন্ন চ্যালেঞ্জ সম্পন্ন করে প্রিমিয়াম ব্যাজগুলো আনলক করো এবং তোমার প্রোফাইলকে আরও সমৃদ্ধ করো।
          </p>
        </div>

        {/* ব্যাজ লিস্ট গ্রিড */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-5 rounded-3xl border transition-all flex items-start gap-4 ${
                badge.unlocked
                  ? 'bg-white dark:bg-slate-800 border-amber-500/40 shadow-md'
                  : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-70'
              }`}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-inner shrink-0 ${
                badge.unlocked ? 'bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900' : 'bg-slate-200 dark:bg-slate-800'
              }`}>
                {badge.icon}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                    {badge.title}
                  </h3>
                  {badge.unlocked ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-900">
                      <CheckCircle2 className="w-3 h-3" /> আনলকড
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full">
                      <Lock className="w-3 h-3" /> লকড
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 leading-relaxed">
                  {badge.description}
                </p>
                <span className="inline-block text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-900/50">
                  টার্গেট: {badge.requirement}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}