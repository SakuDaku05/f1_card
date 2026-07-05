'use client'

import { useEffect, useRef, useMemo, useState } from 'react'
import { DriverCard as DriverCardType } from '@/types/github'

interface F1CardProps {
  data: DriverCardType
  onCardReady?: (element: HTMLElement) => void
}

const DRIVER_TIERS = [
  { minScore: 90, image: 'https://media.formula1.com/d_default_fallback_image.png/content/dam/fom-website/drivers/M/MAXVER01_Max_Verstappen/maxver01.png.transform/2col/image.png' },
  { minScore: 85, image: 'https://media.formula1.com/d_default_fallback_image.png/content/dam/fom-website/drivers/L/LEWHAM01_Lewis_Hamilton/lewham01.png.transform/2col/image.png' },
  { minScore: 80, image: 'https://media.formula1.com/d_default_fallback_image.png/content/dam/fom-website/drivers/C/CHALEC01_Charles_Leclerc/chalec01.png.transform/2col/image.png' },
  { minScore: 75, image: 'https://media.formula1.com/d_default_fallback_image.png/content/dam/fom-website/drivers/L/LANNOR01_Lando_Norris/lannor01.png.transform/2col/image.png' },
  { minScore: 70, image: 'https://media.formula1.com/d_default_fallback_image.png/content/dam/fom-website/drivers/C/CARSAI01_Carlos_Sainz/carsai01.png.transform/2col/image.png' },
  { minScore: 65, image: 'https://media.formula1.com/d_default_fallback_image.png/content/dam/fom-website/drivers/G/GEORUS01_George_Russell/georus01.png.transform/2col/image.png' },
  { minScore: 60, image: 'https://media.formula1.com/d_default_fallback_image.png/content/dam/fom-website/drivers/F/FERALO01_Fernando_Alonso/feralo01.png.transform/2col/image.png' },
  { minScore: 50, image: 'https://media.formula1.com/d_default_fallback_image.png/content/dam/fom-website/drivers/O/OSCPIA01_Oscar_Piastri/oscpia01.png.transform/2col/image.png' },
  { minScore: 40, image: 'https://media.formula1.com/d_default_fallback_image.png/content/dam/fom-website/drivers/S/SERPER01_Sergio_Perez/serper01.png.transform/2col/image.png' },
  { minScore: 0, image: 'https://media.formula1.com/d_default_fallback_image.png/content/dam/fom-website/drivers/Y/YUKTSU01_Yuki_Tsunoda/yuktsu01.png.transform/2col/image.png' },
]

export default function F1Card({ data, onCardReady }: F1CardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [rotation, setRotation] = useState({ x: 0, y: 0 })
  const [glarePosition, setGlarePosition] = useState({ x: 50, y: 50 })
  const [isHovering, setIsHovering] = useState(false)

  useEffect(() => {
    if (cardRef.current && onCardReady) {
      onCardReady(cardRef.current)
    }
  }, [onCardReady, data])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    
    const rotateX = ((y - centerY) / centerY) * -15
    const rotateY = ((x - centerX) / centerX) * 15
    
    const glareX = (x / rect.width) * 100
    const glareY = (y / rect.height) * 100

    setRotation({ x: rotateX, y: rotateY })
    setGlarePosition({ x: glareX, y: glareY })
  }

  const handleMouseEnter = () => setIsHovering(true)
  
  const handleMouseLeave = () => {
    setIsHovering(false)
    setRotation({ x: 0, y: 0 })
    setGlarePosition({ x: 50, y: 50 })
  }

  const overall = useMemo(() => Math.round(
    (data.stats.speed +
      data.stats.power +
      data.stats.control +
      data.stats.strategy +
      data.stats.consistency +
      data.stats.versatility) /
      6
  ), [data.stats])

  const driverImage = useMemo(() => {
    const tier = DRIVER_TIERS.find(t => overall >= t.minScore)
    return tier ? tier.image : DRIVER_TIERS[DRIVER_TIERS.length - 1].image
  }, [overall])

  const position = 'DRV'
  const teamColor = data.teamColor || '#ff0000'

  return (
    <div 
      className="flex justify-center w-full my-4 perspective-[1000px]"
      style={{ perspective: '1000px' }}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative w-[360px] h-[520px] overflow-hidden flex flex-col font-sans select-none transition-transform duration-200 ease-out will-change-transform"
        style={{
          background: `linear-gradient(135deg, ${teamColor}, #1a1a1a 40%, #000000)`,
          clipPath: 'polygon(15% 0, 85% 0, 100% 12%, 100% 88%, 50% 100%, 0 88%, 0 12%)',
          boxShadow: isHovering ? `0 20px 40px ${teamColor}88` : `0 0 20px ${teamColor}66`,
          border: `2px solid ${teamColor}`,
          transform: isHovering 
            ? `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale3d(1.05, 1.05, 1.05)`
            : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Dynamic Holographic Glare Effect */}
        <div 
          className="absolute inset-0 z-50 pointer-events-none mix-blend-overlay transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at ${glarePosition.x}% ${glarePosition.y}%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 60%)`,
            opacity: isHovering ? 0.6 : 0,
          }}
        />

        {/* Card Inner Border Effect */}
        <div 
          className="absolute inset-1 pointer-events-none"
          style={{
            clipPath: 'polygon(15% 0, 85% 0, 100% 12%, 100% 88%, 50% 100%, 0 88%, 0 12%)',
            border: `1px solid rgba(255, 255, 255, 0.3)`,
          }}
        ></div>

        {/* Top Left Stats (Rating & Position) */}
        <div className="absolute top-10 left-6 flex flex-col items-center z-20">
          <span className="text-5xl font-black text-white leading-none tracking-tighter">
            {overall}
          </span>
          <span className="text-xl font-bold text-white/90 uppercase tracking-widest mt-1">
            {position}
          </span>
          <div className="w-8 h-8 mt-2 flex items-center justify-center">
             <div className="w-full h-full bg-white text-black font-black flex items-center justify-center rounded-sm text-xs">
               GH
             </div>
          </div>
        </div>

        {/* Driver Portrait Image */}
        <div className="absolute top-4 right-[-20px] w-64 h-64 z-10 flex items-end justify-center">
          <img 
            src={driverImage} 
            alt="Driver" 
            className="w-[90%] h-[90%] object-contain transform translate-y-4"
          />
        </div>

        {/* Bottom Section */}
        <div className="absolute bottom-6 left-0 w-full px-6 flex flex-col items-center z-20">
          {/* Driver Name */}
          <div className="text-3xl font-black text-white uppercase tracking-wider mb-1 w-full text-center whitespace-nowrap overflow-hidden text-ellipsis">
            {data.name || data.username}
          </div>
          
          {/* Divider */}
          <div className="w-full h-[1px] bg-white/40 mb-3" />
          
          {/* Stats Grid */}
          <div className="w-full grid grid-cols-2 gap-x-8 gap-y-1 px-4">
            <div className="flex justify-between items-center">
              <span className="font-bold text-xl text-white">{data.stats.speed}</span>
              <span className="font-medium text-white/70 uppercase">SPD</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-bold text-xl text-white">{data.stats.strategy}</span>
              <span className="font-medium text-white/70 uppercase">STR</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="font-bold text-xl text-white">{data.stats.power}</span>
              <span className="font-medium text-white/70 uppercase">PWR</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-bold text-xl text-white">{data.stats.consistency}</span>
              <span className="font-medium text-white/70 uppercase">CON</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="font-bold text-xl text-white">{data.stats.control}</span>
              <span className="font-medium text-white/70 uppercase">CTR</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-bold text-xl text-white">{data.stats.versatility}</span>
              <span className="font-medium text-white/70 uppercase">VER</span>
            </div>
          </div>
          
          {/* Divider */}
          <div className="w-full h-[1px] bg-white/40 mt-3 mb-2" />
          
          {/* Footer (Team / GitHub Logo) */}
          <div className="flex items-center justify-center gap-3 w-full">
             <span className="font-bold text-sm text-white/90 tracking-widest uppercase">
               {data.team}
             </span>
             <span className="w-1.5 h-1.5 rounded-full bg-white/60"></span>
             <span className="font-bold text-sm text-white/90">
               #{data.racingNumber}
             </span>
          </div>
        </div>

        {/* Glow/Overlay effects */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-90 z-0"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent z-30 pointer-events-none mix-blend-overlay"></div>
      </div>
    </div>
  )
}
