'use client'
import { useState } from 'react'
import { Wand2, Sparkles } from 'lucide-react'

export default function AIStoryWidget({ megaData }: { megaData: any[] }) {
  const [story, setStory] = useState<{ title: string; content: string; words: string[] } | null>(null)
  const [loading, setLoading] = useState(false)

  const generateStory = () => {
    if (!megaData || megaData.length === 0) return
    setLoading(true)

    setTimeout(() => {
      // রেন্ডম ৩টি শব্দ সিলেক্ট করা
      const w1 = megaData[Math.floor(Math.random() * megaData.length)]
      const w2 = megaData[Math.floor(Math.random() * megaData.length)]
      const w3 = megaData[Math.floor(Math.random() * megaData.length)]

      setStory({
        title: "Smart Daily Success Story",
        content: `To achieve true success, one must maintain high ${w1.word} (${w1.meaning}) in daily life. Without proper focus, people often face ${w2.word} (${w2.meaning}) during critical moments. However, staying consistent with ${w3.word} (${w3.meaning}) leads to ultimate victory.`,
        words: [w1.word, w2.word, w3.word]
      })
      setLoading(false)
    }, 600)
  }

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50 px-3 py-1 rounded-full">
          <Wand2 className="w-3.5 h-3.5" /> এআই কনটেক্সচুয়াল স্টোরি মেকার
        </span>
        <button
          onClick={generateStory}
          disabled={loading}
          className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition"
        >
          <Sparkles className="w-3.5 h-3.5" /> {loading ? 'তৈরি হচ্ছে...' : 'স্টোরি বানান'}
        </button>
      </div>

      {story ? (
        <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-2">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{story.title}</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">"{story.content}"</p>
          <div className="flex flex-wrap gap-1.5 pt-2">
            {story.words.map((w, i) => (
              <span key={i} className="text-[10px] bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-md font-bold">
                #{w}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-6 text-slate-400 text-xs">
          বাটনটিতে ক্লিক করে ১০,০০০ শব্দের ভাণ্ডার থেকে রেন্ডম শব্দ দিয়ে তাৎক্ষণিক ছোট গল্প তৈরি করে নিন!
        </div>
      )}
    </div>
  )
}