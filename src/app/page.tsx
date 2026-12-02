import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-600 to-blue-800 text-white flex flex-col items-center justify-center p-6 text-center">
      <span className="bg-blue-500/30 text-blue-100 px-4 py-1.5 rounded-full text-sm font-medium mb-4 border border-blue-400/30">
        students.bd শিক্ষামূলক প্ল্যাটফর্ম
      </span>
      <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">
        English Master – 100 Days
      </h1>
      <p className="max-w-xl text-lg text-blue-100 mb-8">
        বাংলাভাষী শিক্ষার্থীদের জন্য Riyaz uddin noman কর্তৃক তৈরি ১০০ দিনের ইংরেজি ভোকেবুলারি শেখার আধুনিক অ্যাপ।
      </p>
      <div className="flex gap-4">
        <Link 
          href="/dashboard"
          className="bg-white text-blue-700 font-bold px-8 py-3.5 rounded-xl shadow-lg hover:bg-blue-50 transition transform hover:-translate-y-0.5"
        >
          কোর্স শুরু করুন
        </Link>
      </div>
    </main>
  )
}