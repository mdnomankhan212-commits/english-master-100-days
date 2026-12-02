'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, PlusCircle, CheckCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function AdminPage() {
  const [day, setDay] = useState('')
  const [word, setWord] = useState('')
  const [pronunciation, setPronunciation] = useState('')
  const [meaning, setMeaning] = useState('')
  const [pos, setPos] = useState('Noun')
  const [example, setExample] = useState('')
  const [bengali, setBengali] = useState('')
  const [synonyms, setSynonyms] = useState('')
  const [antonyms, setAntonyms] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccessMsg('')

    const { error } = await supabase.from('vocabulary_lessons').insert([
      {
        day: Number(day),
        word,
        pronunciation,
        meaning,
        pos,
        example,
        bengali,
        synonyms,
        antonyms
      }
    ])

    if (error) {
      alert('সফলভাবে সেভ হয়নি: ' + error.message)
    } else {
      setSuccessMsg('নতুন শব্দ সফলভাবে ডেটাবেসে যুক্ত হয়েছে! 🎉')
      // ফর্ম ক্লিয়ার করা
      setWord('')
      setPronunciation('')
      setMeaning('')
      setExample('')
      setBengali('')
      setSynonyms('')
      setAntonyms('')
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      <header className="bg-slate-900 text-white p-4 px-6 flex items-center justify-between shadow-md">
        <Link href="/dashboard" className="text-slate-300 hover:text-white flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ডে ফিরে যান
        </Link>
        <span className="text-sm font-semibold bg-blue-600 px-3 py-1 rounded-full">
          অ্যাডমিন প্যানেল (নতুন শব্দ যুক্ত করুন)
        </span>
      </header>

      <div className="max-w-xl mx-auto w-full p-6 mt-8">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
          <h2 className="text-2xl font-extrabold text-slate-900 mb-6 flex items-center gap-2">
            <PlusCircle className="w-7 h-7 text-blue-600" /> নতুন ভোকেবুলারি যোগ করুন
          </h2>

          {successMsg && (
            <div className="mb-6 bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl flex items-center gap-2 font-medium">
              <CheckCircle className="w-5 h-5" /> {successMsg}
            </div>
          )}

          <form onSubmit={handleAddWord} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">দিনের নম্বর (Day Number)</label>
              <input 
                type="number" 
                required
                placeholder="যেমন: 1, 2, 3..." 
                value={day}
                onChange={e => setDay(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">ইংরেজি শব্দ (Word)</label>
                <input 
                  type="text" 
                  required
                  placeholder="যেমন: Accelerate" 
                  value={word}
                  onChange={e => setWord(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">উচ্চারণ (Pronunciation)</label>
                <input 
                  type="text" 
                  required
                  placeholder="যেমন: অ্যাকসেলারেইট" 
                  value={pronunciation}
                  onChange={e => setPronunciation(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">বাংলা অর্থ (Meaning)</label>
                <input 
                  type="text" 
                  required
                  placeholder="যেমন: দ্রুত করা" 
                  value={meaning}
                  onChange={e => setMeaning(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Parts of Speech</label>
                <select 
                  value={pos}
                  onChange={e => setPos(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:border-blue-600"
                >
                  <option value="Noun">Noun</option>
                  <option value="Verb">Verb</option>
                  <option value="Adjective">Adjective</option>
                  <option value="Adverb">Adverb</option>
                  <option value="Noun / Verb">Noun / Verb</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">ইংরেজি বাক্য (Example Sentence)</label>
              <input 
                type="text" 
                required
                placeholder="যেমন: This car accelerates quickly." 
                value={example}
                onChange={e => setExample(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">বাক্যের বাংলা অর্থ (Bengali Meaning)</label>
              <input 
                type="text" 
                required
                placeholder="যেমন: এই গাড়িটি দ্রুত গতি বাড়ায়।" 
                value={bengali}
                onChange={e => setBengali(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Synonyms</label>
                <input 
                  type="text" 
                  placeholder="যেমন: Increase, Speed up" 
                  value={synonyms}
                  onChange={e => setSynonyms(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Antonyms</label>
                <input 
                  type="text" 
                  placeholder="যেমন: Slow down" 
                  value={antonyms}
                  onChange={e => setAntonyms(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg hover:bg-blue-700 transition mt-4"
            >
              শব্দ ডেটাবেসে যুক্ত করুন 🚀
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}