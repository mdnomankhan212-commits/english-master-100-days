'use client'
import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Search, Volume2, BookOpen, Sparkles, Filter, ChevronDown, Heart, ChevronRight } from 'lucide-react'
import { megaDictionaryData } from '../../dictionaryData'
import { allVocabularyData } from '../../vocabulary'

const dictionaryCategories: Record<string, string[]> = {
  "Daily Life & Lifestyle": [
    "Morning Routine", "Household Items", "Cooking & Kitchen", "Grocery & Shopping",
    "Family & Relatives", "Emotions & Feelings", "Health & Wellness", "Clothing & Fashion",
    "Hobbies & Leisure", "Weather & Nature"
  ],
  "Academic & Education": [
    "School & Classroom", "Mathematics & Logic", "Science & Physics", "Chemistry & Elements",
    "Biology & Anatomy", "Geography & Maps", "History & Civilization", "Literature & Poetry",
    "Grammar & Linguistics", "Exams & Research"
  ],
  "Business & Corporate": [
    "Entrepreneurship", "Finance & Banking", "Marketing & Sales", "Management & Leadership",
    "Human Resources", "Corporate Law", "Stock Market & Trading", "E-commerce & Digital Business",
    "Real Estate & Property", "Global Trade & Logistics"
  ],
  "Technology & Computing": [
    "Software & Coding", "Hardware & Devices", "Artificial Intelligence", "Cybersecurity & Safety",
    "Internet & Networking", "Mobile Apps & UI/UX", "Data Science & Analytics", "Cloud Computing",
    "Blockchain & Crypto", "Digital Media & Tech"
  ],
  "Travel & Adventure": [
    "Airports & Flights", "Hotels & Accommodation", "City Exploration", "Nature & Wildlife",
    "Mountains & Trekking", "Beaches & Oceans", "Transport & Commuting", "Direction & Navigation",
    "Tourism & Culture", "Emergency & Help"
  ],
  "Professional & Workplace": [
    "Office Environment", "Job Interviews", "Presentations & Meetings", "Email & Correspondence",
    "Project Management", "Customer Service", "Negotiation & Deals", "Workplace Ethics",
    "Career Growth", "Freelancing & Remote Work"
  ],
  "Advanced & Literary": [
    "Idioms & Phrases", "Phrasal Verbs", "Synonyms & Antonyms", "Literary Metaphors",
    "Rhetoric & Arguments", "Philosophical Terms", "Psychological Terms", "Rare & Unique Words",
    "Formal & Elegant", "Old & Classic English"
  ],
  "Social & Human Relations": [
    "Friendship & Bonding", "Communication & Speech", "Society & Community", "Law & Justice",
    "Politics & Governance", "Media & Journalism", "Art & Creativity", "Psychology of Mind",
    "Ethics & Morals", "Human Rights & Society"
  ],
  "Science, Space & Nature": [
    "Astronomy & Space", "Physics Laws", "Earth Sciences", "Ecosystem & Ecology",
    "Energy & Power", "Genetics & DNA", "Mechanics & Engineering", "Chemistry Lab",
    "Meteorology & Weather", "Evolution & Species"
  ],
  "Emotions, Mind & Success": [
    "Motivation & Success", "Stress & Mental Health", "Happiness & Joy", "Fear & Anxiety",
    "Anger & Conflict", "Focus & Productivity", "Time Management", "Ambition & Goals",
    "Wisdom & Philosophy", "Personal Growth"
  ]
}

export default function DictionaryPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMainCategory, setSelectedMainCategory] = useState<string>('All')
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('All')
  const [visibleCount, setVisibleCount] = useState<number>(60)
  const [favorites, setFavorites] = useState<string[]>([])

  // লোকাল স্টোরেজ থেকে ফেভারিট শব্দগুলো লোড করা
  useEffect(() => {
    const savedFavs = localStorage.getItem('dictionaryFavorites')
    if (savedFavs) {
      try {
        setFavorites(JSON.parse(savedFavs))
      } catch (e) {
        console.error(e)
      }
    }
  }, [])

  // ফেভারিট টগল বা সেভ করার ফাংশন
  const toggleFavorite = (wordText: string) => {
    let updatedFavs: string[]
    if (favorites.includes(wordText)) {
      updatedFavs = favorites.filter((w) => w !== wordText)
    } else {
      updatedFavs = [...favorites, wordText]
    }
    setFavorites(updatedFavs)
    localStorage.setItem('dictionaryFavorites', JSON.stringify(updatedFavs))
  }

  const combinedWords = useMemo(() => {
    const courseWords = allVocabularyData.map((item, index) => ({
      id: 10000 + index,
      word: item.word,
      pronunciation: item.pronunciation || '',
      meaning: item.meaning,
      pos: item.pos || 'Word',
      category: '100-Day Course',
      subCategory: 'General Course',
      synonyms: item.synonyms || 'None',
      antonyms: item.antonyms || 'None',
      example: item.example || '',
      bengaliExample: (item as any).bengali || (item as any).bengaliExample || ''
    }))

    return [...megaDictionaryData, ...courseWords]
  }, [])

  const handleMainCategoryChange = (cat: string) => {
    setSelectedMainCategory(cat)
    setSelectedSubCategory('All')
    setVisibleCount(60)
  }

  const handleSubCategoryChange = (subCat: string) => {
    setSelectedSubCategory(subCat)
    setVisibleCount(60)
  }

  const filteredWords = useMemo(() => {
    const query = searchQuery ? searchQuery.toLowerCase() : ''
    return combinedWords.filter((item) => {
      if (selectedMainCategory === 'Favorites') {
        return favorites.includes(item.word) &&
          ((item.word && item.word.toLowerCase().includes(query)) ||
           (item.meaning && item.meaning.toLowerCase().includes(query)))
      }

      const matchesSearch =
        (item.word && item.word.toLowerCase().includes(query)) ||
        (item.meaning && item.meaning.toLowerCase().includes(query)) ||
        (item.synonyms && typeof item.synonyms === 'string' && item.synonyms.toLowerCase().includes(query))

      const matchesMain =
        selectedMainCategory === 'All' || item.category === selectedMainCategory

      const matchesSub =
        selectedSubCategory === 'All' || item.subCategory === selectedSubCategory

      return matchesSearch && matchesMain && matchesSub
    })
  }, [searchQuery, selectedMainCategory, selectedSubCategory, combinedWords, favorites])

  const displayedWords = useMemo(() => {
    return filteredWords.slice(0, visibleCount)
  }, [filteredWords, visibleCount])

  const speakWord = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  const mainCategories = ['All', 'Favorites', '100-Day Course', ...Object.keys(dictionaryCategories)]

  const currentSubCategories = selectedMainCategory !== 'All' && selectedMainCategory !== 'Favorites' && selectedMainCategory !== '100-Day Course'
    ? dictionaryCategories[selectedMainCategory] || []
    : []

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col transition-colors duration-300">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 px-6 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <Link href="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 flex items-center gap-2 font-medium">
          <ArrowLeft className="w-5 h-5" /> ড্যাশবোর্ড
        </Link>
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600" />
          <span className="font-bold text-slate-800 dark:text-white text-sm sm:text-base">
            বিশাল শব্দভাণ্ডার ({combinedWords.length} শব্দ)
          </span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto w-full p-6">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-md border border-slate-200 dark:border-slate-700 p-6 mb-6">
          <div className="relative mb-5">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="ইংরেজি শব্দ, বাংলা অর্থ অথবা সমার্থক শব্দ লিখে খুঁজুন..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setVisibleCount(60)
              }}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-white outline-none focus:border-blue-600 transition"
            />
          </div>

          <div className="mb-2">
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" /> প্রধান ক্যাটাগরি নির্বাচন করুন
            </p>
            <div className="flex flex-wrap gap-2">
              {mainCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleMainCategoryChange(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                    selectedMainCategory === cat
                      ? 'bg-blue-600 text-white shadow-sm'
                      : cat === 'Favorites'
                      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {cat === 'Favorites' && <Heart className="w-3.5 h-3.5 fill-current" />}
                  {cat === 'Favorites' ? `প্রিয় শব্দ (${favorites.length})` : cat}
                </button>
              ))}
            </div>
          </div>

          {currentSubCategories.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/60">
              <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5" /> সাব-ক্যাটাগরি ফিল্টার ({selectedMainCategory})
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleSubCategoryChange('All')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    selectedSubCategory === 'All'
                      ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  সব সাব-ক্যাটাগরি
                </button>
                {currentSubCategories.map((subCat) => (
                  <button
                    key={subCat}
                    onClick={() => handleSubCategoryChange(subCat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      selectedSubCategory === subCat
                        ? 'bg-blue-500 text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {subCat}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mb-4 px-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>মোট {filteredWords.length}টি শব্দ পাওয়া গেছে</span>
          <span>দেখানো হচ্ছে {displayedWords.length}টি</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedWords.length > 0 ? (
            displayedWords.map((item, index) => {
              const isFav = favorites.includes(item.word)
              return (
                <div
                  key={item.id || index}
                  className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition flex flex-col justify-between relative group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded-full">
                        {item.category} {item.subCategory ? `› ${item.subCategory}` : ''}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleFavorite(item.word)}
                          className={`p-1.5 rounded-full transition ${
                            isFav
                              ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/50'
                              : 'text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-700'
                          }`}
                          title={isFav ? "প্রিয় তালিকা থেকে সরান" : "প্রিয় তালিকায় যুক্ত করুন"}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          onClick={() => speakWord(item.word)}
                          className="text-slate-400 hover:text-blue-600 p-1.5 rounded-full hover:bg-blue-50 dark:hover:bg-slate-700 transition"
                          title="উচ্চারণ শুনুন"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2 mb-1">
                      <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{item.word}</h3>
                      {item.pronunciation && (
                        <span className="text-xs text-slate-400">[{item.pronunciation}]</span>
                      )}
                    </div>

                    <p className="text-base font-bold text-blue-700 dark:text-blue-300 mb-3">{item.meaning}</p>

                    <div className="flex flex-wrap gap-2 mb-3 text-[11px]">
                      {item.synonyms && item.synonyms !== 'None' && (
                        <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                          <strong>Syn:</strong> {item.synonyms}
                        </span>
                      )}
                      {item.antonyms && item.antonyms !== 'None' && (
                        <span className="bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-800">
                          <strong>Ant:</strong> {item.antonyms}
                        </span>
                      )}
                    </div>
                  </div>

                  {item.example && (
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/70 text-xs">
                      <p className="text-slate-700 dark:text-slate-300 font-medium">"{item.example}"</p>
                      {(item as any).bengaliExample && (
                        <p className="text-slate-500 dark:text-slate-400 mt-1">{(item as any).bengaliExample}</p>
                      )}
                    </div>
                  )}
                </div>
              )
            })
          ) : (
            <div className="col-span-full text-center py-12 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700">
              <Sparkles className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                {selectedMainCategory === 'Favorites'
                  ? 'কোনো প্রিয় শব্দ যুক্ত করা হয়নি! যেকোনো শব্দের পাশের হার্ট আইকনে ক্লিক করে এখানে সেভ করতে পারো।'
                  : 'কোনো শব্দ খুঁজে পাওয়া যায়নি। অন্য কিছু লিখে চেষ্টা করো!'}
              </p>
            </div>
          )}
        </div>

        {visibleCount < filteredWords.length && (
          <div className="mt-8 text-center">
            <button
              onClick={() => setVisibleCount((prev) => prev + 60)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-2xl shadow-md transition"
            >
              আরও শব্দ দেখুন ({filteredWords.length - visibleCount}টি বাকি) <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}