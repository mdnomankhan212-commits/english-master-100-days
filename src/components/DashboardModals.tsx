import { KeyRound, Settings, Wifi, WifiOff, Sun, Moon, RotateCcw } from 'lucide-react'

interface ModalsProps {
  activeCodeDay: number | null
  secretCodeInput: string
  setSecretCodeInput: (val: string) => void
  errorMsg: string
  onCloseUnlockModal: () => void
  onUnlockSubmit: (day: number) => void
  showSettingsModal: boolean
  onCloseSettingsModal: () => void
  isOnline: boolean
  isDarkMode: boolean
  toggleDarkMode: () => void
  handleResetProgress: () => void
}

export default function DashboardModals({
  activeCodeDay,
  secretCodeInput,
  setSecretCodeInput,
  errorMsg,
  onCloseUnlockModal,
  onUnlockSubmit,
  showSettingsModal,
  onCloseSettingsModal,
  isOnline,
  isDarkMode,
  toggleDarkMode,
  handleResetProgress,
}: ModalsProps) {
  return (
    <>
      {/* 🔑 ওটিপি আনলক মোডাল */}
      {activeCodeDay !== null && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl animate-fadeIn border dark:border-slate-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">দিন {activeCodeDay} আনলক করুন</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">আগের দিনের লেসন শেষ করার পর প্রাপ্ত ইউনিক ওটিপি কোডটি দিন।</p>
              </div>
            </div>

            <input
              type="text"
              placeholder="যেমন: ENG-1234-D1-UNLOCK"
              value={secretCodeInput}
              onChange={(e) => setSecretCodeInput(e.target.value)}
              className="w-full border-2 border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white focus:border-blue-600 p-3 rounded-xl mb-2 outline-none font-mono text-sm uppercase"
            />

            {errorMsg && <p className="text-red-500 dark:text-red-400 text-xs mb-3 font-medium">{errorMsg}</p>}

            <div className="flex gap-2 mt-4">
              <button
                onClick={onCloseUnlockModal}
                className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-2.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition"
              >
                বাতিল
              </button>
              <button
                onClick={() => onUnlockSubmit(activeCodeDay)}
                className="flex-1 bg-blue-600 text-white font-semibold py-2.5 rounded-xl shadow hover:bg-blue-700 transition"
              >
                যাচাই করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ⚙️ সেটিংস পপআপ মোডাল */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl border dark:border-slate-700">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-purple-600" /> অ্যাপ সেটিংস
              </h3>
              <button
                onClick={onCloseSettingsModal}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* অনলাইন/অফলাইন স্ট্যাটাস */}
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">নেটওয়ার্ক স্ট্যাটাস</span>
                <div
                  className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                    isOnline
                      ? 'bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-300'
                      : 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                  }`}
                >
                  {isOnline ? <Wifi className="w-3.5 h-3.5 text-green-600 animate-pulse" /> : <WifiOff className="w-3.5 h-3.5 text-red-600" />}
                  <span>{isOnline ? 'অনলাইন (রেডি)' : 'অফলাইন'}</span>
                </div>
              </div>

              {/* থিম টগল */}
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">অ্যাপ থিম</span>
                <button
                  onClick={toggleDarkMode}
                  className="bg-white dark:bg-slate-800 text-slate-700 dark:text-yellow-400 px-3.5 py-1.5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs font-semibold"
                >
                  {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-purple-600" />}
                  <span>{isDarkMode ? 'লাইট মোড' : 'ডার্ক মোড'}</span>
                </button>
              </div>

              {/* প্রোগ্রেস রিসেট বাটন */}
              <div className="pt-2">
                <button
                  onClick={handleResetProgress}
                  className="w-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 p-3 rounded-2xl shadow-sm flex items-center justify-center gap-2 font-semibold transition hover:bg-red-100 text-sm"
                >
                  <RotateCcw className="w-4 h-4" /> সমস্ত প্রোগ্রেস রিসেট করুন
                </button>
              </div>
            </div>

            <button
              onClick={onCloseSettingsModal}
              className="w-full mt-5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-2.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition text-sm"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}
    </>
  )
}