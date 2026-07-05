'use client'

import { useState } from 'react'
import axios from 'axios'
import { DriverCard as DriverCardType } from '@/types/github'
import F1Card from '@/components/F1Card'
import html2canvas from 'html2canvas'

export default function Home() {
  const [username, setUsername] = useState('')
  const [cardData, setCardData] = useState<DriverCardType | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [cardRef, setCardRef] = useState<HTMLElement | null>(null)

  const handleFetchCard = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim()) {
      setError('Please enter a GitHub username')
      return
    }

    setLoading(true)
    setError('')
    try {
      const response = await axios.get('/api/github-stats', {
        params: { username: username.trim() },
      })
      setCardData(response.data)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'Failed to fetch GitHub data')
      } else {
        setError('An unexpected error occurred')
      }
      setCardData(null)
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadCard = async () => {
    if (!cardRef) return

    try {
      const canvas = await html2canvas(cardRef, {
        backgroundColor: '#15151E',
        scale: 2,
      })
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = `f1-card-${username}.png`
      link.click()
    } catch (err) {
      console.error('Error downloading card:', err)
      setError('Failed to download card')
    }
  }

  const handleShareCard = async () => {
    if (!cardRef) return

    try {
      const canvas = await html2canvas(cardRef, {
        backgroundColor: '#15151E',
        scale: 2,
      })
      const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!)))
      const file = new File([blob], `f1-card-${username}.png`, { type: 'image/png' })

      if (navigator.share) {
        await navigator.share({
          title: `${cardData?.name} - F1 GitHub Card`,
          text: `Check out my F1 GitHub Card! ${cardData?.followers} followers, ${cardData?.stats.speed}/99 Speed Rating`,
          files: [file],
        })
      } else {
        setError('Sharing is not supported on this browser')
      }
    } catch (err) {
      console.error('Error sharing card:', err)
    }
  }

  return (
    <div className="relative min-h-screen bg-white text-black font-sans overflow-hidden flex flex-col">
      {/* Navbar */}
      <nav className="absolute top-0 w-full z-50 flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg">
            RB
          </div>
          <span className="font-bold text-sm tracking-wider">DEV TEAM</span>
        </div>
        
        <div className="hidden lg:flex items-center gap-12 font-medium text-sm">
          <a href="#" className="hover:text-blue-600">Home</a>
          <a href="#" className="hover:text-blue-600">Store</a>
          {/* F1 Logo Center */}
          <div className="px-8 text-red-600 font-black text-4xl italic tracking-tighter mx-4">
            F1
          </div>
          <a href="#" className="hover:text-blue-600">Drivers</a>
          <a href="#" className="hover:text-blue-600">About</a>
        </div>
        
        <div className="flex items-center gap-6">
          <span className="text-sm font-bold">EN <span className="text-blue-600 font-normal">LE</span></span>
          <button className="w-8 h-8 flex flex-col justify-center gap-1.5 items-end">
            <span className="w-6 h-0.5 bg-black block"></span>
            <span className="w-4 h-0.5 bg-black block"></span>
          </button>
        </div>
      </nav>

      {/* Main Content Split */}
      <div className="flex flex-col lg:flex-row flex-1 pt-24 lg:pt-0 relative">
        {/* Left Side */}
        <div className="flex-1 flex flex-col justify-center px-8 lg:px-20 relative z-20 pb-32 lg:pb-0">
          <div className="max-w-xl lg:mt-20">
            <h1 className="text-6xl lg:text-[7rem] leading-[0.85] font-black text-blue-700 uppercase tracking-tight mb-8">
              GITHUB <br/> DRIVER <br/> CARD
            </h1>
            
            <form onSubmit={handleFetchCard} className="mb-12 relative z-30">
              <div className="flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="Enter GitHub username..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-6 py-4 bg-gray-100 text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 rounded-lg font-medium border-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-fit px-12 py-4 bg-blue-700 hover:bg-blue-800 disabled:bg-gray-400 text-white font-bold rounded-full transition-colors shadow-[0_10px_20px_rgba(29,78,216,0.3)] text-lg tracking-wide uppercase"
                >
                  {loading ? 'Generating...' : 'Generate Driver Card'}
                </button>
              </div>
              {error && (
                <div className="mt-4 text-red-600 font-bold">
                  {error}
                </div>
              )}
            </form>
          </div>

          {/* F1 Car Image floating bottom left */}
          <div className="absolute bottom-10 left-[-5%] w-[120%] lg:w-[800px] z-10 pointer-events-none">
            <img src="/f1_car.png" alt="F1 Car" className="w-full object-contain" />
          </div>
        </div>

        {/* Right Side */}
        <div className="flex-1 relative min-h-[50vh] lg:min-h-screen bg-gray-50 flex items-center justify-center overflow-hidden">
          {/* Big Driver Helmet */}
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <img src="/f1_driver_helmet.png" alt="F1 Driver Helmet" className="w-[120%] h-[120%] object-cover object-center lg:object-contain scale-110 lg:scale-150 transform translate-x-10" />
          </div>

          {/* LEGEND vertical text */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/4 -rotate-90 z-20">
            <span className="text-[8rem] lg:text-[12rem] font-black text-blue-700 opacity-90 tracking-tighter">
              DEV
            </span>
          </div>
        </div>
      </div>

      {/* Blue Bottom Bar overlay across both */}
      <div className="absolute bottom-0 left-0 w-full h-24 lg:h-32 bg-blue-700 z-0 lg:flex items-center hidden">
        <div className="w-1/2 flex items-center px-12 gap-4">
          <div className="w-12 h-2 bg-white"></div>
          <div className="w-24 h-2 bg-white"></div>
        </div>
      </div>

      {/* Card Display Modal Overlay */}
      {cardData && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative max-w-5xl w-full bg-zinc-900 rounded-3xl p-8 border border-white/10 shadow-2xl my-8">
            <button 
              onClick={() => setCardData(null)}
              className="absolute top-6 right-6 text-white/50 hover:text-white text-2xl font-bold"
            >
              ✕
            </button>
            
            <div className="mb-8 flex justify-center">
              <F1Card data={cardData} onCardReady={setCardRef} />
            </div>

            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <button
                onClick={handleDownloadCard}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 uppercase tracking-wide"
              >
                📥 Download Card
              </button>
              <button
                onClick={handleShareCard}
                className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 uppercase tracking-wide"
              >
                🔗 Share Result
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
