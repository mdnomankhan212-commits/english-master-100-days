'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)
    setMessage(null)

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) {
          setErrorMsg(error.message)
        } else {
          setMessage(
            'অ্যাকাউন্ট তৈরি হয়েছে! ইমেইল ইমেইল চেক কর, লগইন করে ড্যাশবোর্ডে যাও।'
          )
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) {
          setErrorMsg(error.message)
        } else {
          router.push('/dashboard')
          router.refresh()
        }
      }
    } catch {
      setErrorMsg('কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা কর।')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-emerald-400">
            English Master – 100 Days
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {isSignUp
              ? 'নতুন অ্যাকাউন্ট খুলে নিজের প্রগ্রেস সেভ কর'
              : 'নিজের অ্যাকাউন্টে লগইন করে পড়া শুরু কর'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              ইমেইল
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              পাসওয়ার্ড
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-emerald-400"
            />
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {errorMsg}
            </div>
          )}

          {message && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-500 py-2.5 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {loading
              ? 'অপেক্ষা কর...'
              : isSignUp
              ? 'অ্যাকাউন্ট তৈরি কর'
              : 'লগইন কর'}
          </button>
        </form>

        <div className="mt-5 text-center text-sm text-slate-400">
          {isSignUp ? 'আগে থেকেই অ্যাকাউন্ট আছে?' : 'নতুন ইউজার? অ্যাকাউন্ট নেই?'}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp)
              setErrorMsg(null)
              setMessage(null)
            }}
            className="font-semibold text-emerald-400 hover:underline"
          >
            {isSignUp ? 'লগইন কর' : 'সাইন-আপ কর'}
          </button>
        </div>
      </div>
    </div>
  )
}