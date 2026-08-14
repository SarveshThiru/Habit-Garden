import React from 'react';
import { GardenDecorConfig, GardenLayout, WeatherType } from '../types';
import { motion } from 'motion/react';

interface GardenDecorationsProps {
  layout: GardenLayout;
  decor: GardenDecorConfig;
  weather: WeatherType;
}

export const GardenDecorations: React.FC<GardenDecorationsProps> = ({
  layout,
  decor,
  weather,
}) => {
  const isNight = weather === 'night';
  const isGolden = weather === 'golden';
  const isRain = weather === 'rain';

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* 1. Butterflies (Day & Golden) */}
      {decor.butterflies && !isNight && !isRain && (
        <>
          {/* Monarch Butterfly */}
          <motion.div
            animate={{
              x: [20, 180, 320, 140, 20],
              y: [40, 90, 30, 110, 40],
              rotate: [0, 15, -10, 20, 0],
            }}
            transition={{
              duration: 22,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute top-12 left-10 w-6 h-6"
          >
            <div className="relative w-full h-full animate-bounce">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-amber-500 drop-shadow-md">
                <path d="M12 10 C10 4 3 3 4 10 C5 15 11 14 12 12 C13 14 19 15 20 10 C21 3 14 4 12 10 Z" />
                <path d="M12 12 C10 16 6 19 8 22 C10 23 11 18 12 15 C13 18 14 23 16 22 C18 19 14 16 12 12 Z" fill="#f97316" />
                <ellipse cx="12" cy="12" rx="1" ry="4" fill="#292524" />
              </svg>
            </div>
          </motion.div>

          {/* Azure Morpho Butterfly */}
          <motion.div
            animate={{
              x: [400, 260, 100, 310, 400],
              y: [120, 50, 130, 80, 120],
              rotate: [0, -15, 12, -8, 0],
            }}
            transition={{
              duration: 26,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 3,
            }}
            className="absolute top-20 right-20 w-6 h-6"
          >
            <div className="relative w-full h-full animate-bounce">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-cyan-400 drop-shadow-md">
                <path d="M12 10 C10 4 3 3 4 10 C5 15 11 14 12 12 C13 14 19 15 20 10 C21 3 14 4 12 10 Z" />
                <path d="M12 12 C10 16 6 19 8 22 C10 23 11 18 12 15 C13 18 14 23 16 22 C18 19 14 16 12 12 Z" fill="#38bdf8" />
                <ellipse cx="12" cy="12" rx="1" ry="4" fill="#1e293b" />
              </svg>
            </div>
          </motion.div>

          {/* Pink Swallowtail Butterfly */}
          <motion.div
            animate={{
              x: [150, 380, 220, 80, 150],
              y: [160, 110, 180, 130, 160],
              rotate: [10, -12, 18, -5, 10],
            }}
            transition={{
              duration: 28,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 7,
            }}
            className="absolute top-28 left-40 w-5 h-5"
          >
            <div className="relative w-full h-full animate-pulse">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-pink-400 drop-shadow-md">
                <path d="M12 10 C10 4 3 3 4 10 C5 15 11 14 12 12 C13 14 19 15 20 10 C21 3 14 4 12 10 Z" />
                <ellipse cx="12" cy="12" rx="1" ry="3.5" fill="#500724" />
              </svg>
            </div>
          </motion.div>
        </>
      )}

      {/* 2. Fireflies (Night & Twilight) */}
      {(isNight || isGolden) && (
        <div className="absolute inset-0">
          {[...Array(16)].map((_, i) => (
            <motion.div
              key={`firefly-${i}`}
              animate={{
                x: [(i * 37) % 300, ((i * 37) % 300) + 25, ((i * 37) % 300) - 20, (i * 37) % 300],
                y: [(i * 23) % 200, ((i * 23) % 200) - 20, ((i * 23) % 200) + 15, (i * 23) % 200],
                opacity: [0.2, 0.9, 0.3, 0.8, 0.2],
                scale: [0.8, 1.3, 0.9, 1.2, 0.8],
              }}
              transition={{
                duration: 4 + (i % 5) * 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.4,
              }}
              style={{
                left: `${(i * 19) % 92 + 4}%`,
                top: `${(i * 17) % 78 + 12}%`,
              }}
              className="absolute w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047]"
            />
          ))}
        </div>
      )}

      {/* 3. Ambient Stone Lantern (Japanese Toro Lantern with flickering flame) */}
      {decor.lantern && (
        <div className="absolute bottom-6 left-6 hidden md:block opacity-90">
          <div className="relative flex flex-col items-center">
            {/* Lantern Glow */}
            <div
              className={`absolute -top-4 w-16 h-16 rounded-full transition-opacity duration-1000 ${
                isNight
                  ? 'bg-amber-400/30 blur-md opacity-100'
                  : isGolden
                  ? 'bg-amber-400/20 blur-md opacity-70'
                  : 'opacity-0'
              }`}
            />
            {/* Stone Roof Cap */}
            <div className="w-10 h-3 bg-stone-700 rounded-t-full border-t border-stone-500 shadow-md" />
            <div className="w-12 h-1.5 bg-stone-800 rounded-sm" />
            {/* Chamber with warm light */}
            <div className="w-8 h-7 bg-stone-900 border border-stone-700 flex items-center justify-center relative overflow-hidden shadow-inner">
              <div
                className={`w-3 h-4 rounded-full transition-all duration-300 ${
                  isNight || isGolden
                    ? 'bg-gradient-to-t from-orange-500 to-amber-300 shadow-[0_0_10px_#f59e0b] animate-pulse'
                    : 'bg-stone-600/40'
                }`}
              />
            </div>
            {/* Stone Pillar Base */}
            <div className="w-4 h-6 bg-stone-800 border-x border-stone-700" />
            <div className="w-9 h-2.5 bg-stone-700 rounded-sm border-t border-stone-600" />
            <div className="w-12 h-2 bg-stone-900/90 rounded-b-md" />
          </div>
        </div>
      )}

      {/* 4. Garden Fountain / Water Feature */}
      {decor.fountain && layout !== 'zen' && (
        <div className="absolute bottom-6 right-8 hidden lg:block opacity-90">
          <div className="relative flex flex-col items-center">
            {/* Water Sprinkler Spout */}
            <motion.div
              animate={{ height: [6, 12, 6], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="w-1.5 bg-cyan-300 rounded-full shadow-[0_0_6px_#38bdf8] mb-0.5"
            />
            {/* Top Tier Basin */}
            <div className="w-8 h-2.5 bg-stone-700 rounded-full border border-stone-500 relative overflow-hidden flex items-center justify-center">
              <div className="w-6 h-1 bg-cyan-400/80 rounded-full animate-pulse" />
            </div>
            <div className="w-2.5 h-3 bg-stone-800" />
            {/* Middle Tier Basin */}
            <div className="w-14 h-3.5 bg-stone-700 rounded-full border border-stone-500 relative overflow-hidden flex items-center justify-center shadow-md">
              <div className="w-12 h-1.5 bg-cyan-400/70 rounded-full" />
              {/* Dripping Water Streams */}
              <div className="absolute -bottom-1 left-2 w-0.5 h-2 bg-cyan-300 animate-ping opacity-60" />
              <div className="absolute -bottom-1 right-2 w-0.5 h-2 bg-cyan-300 animate-ping opacity-60" />
            </div>
            <div className="w-4 h-4 bg-stone-800" />
            {/* Large Ground Pool Basin */}
            <div className="w-20 h-4 bg-stone-800 rounded-full border border-stone-600 relative overflow-hidden flex items-center justify-center shadow-lg">
              <div className="w-18 h-2.5 bg-gradient-to-r from-teal-500/80 via-cyan-400/90 to-teal-500/80 rounded-full relative">
                {/* Gentle Water Ripples */}
                <div className="absolute inset-0 bg-white/20 rounded-full animate-ping opacity-25" />
              </div>
            </div>
            {/* Basin Stone Trim */}
            <div className="w-22 h-1.5 bg-stone-900 rounded-full" />
          </div>
        </div>
      )}

      {/* 5. Classical Birdbath with Water Ripples */}
      {decor.birdbath && layout !== 'zen' && (
        <div className="absolute top-16 right-10 hidden xl:block opacity-85">
          <div className="flex flex-col items-center">
            {/* Little Visitor Bird */}
            <motion.div
              animate={{ y: [0, -2, 0], rotate: [0, 3, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="flex items-center gap-0.5 mb-0.5"
            >
              <div className="w-2.5 h-2 bg-amber-600 rounded-full" />
              <div className="w-1 h-0.5 bg-amber-400" />
            </motion.div>
            {/* Birdbath Basin */}
            <div className="w-11 h-3 bg-stone-700 border border-stone-500 rounded-full relative flex items-center justify-center shadow-sm">
              <div className="w-8 h-1.5 bg-cyan-400/70 rounded-full" />
            </div>
            {/* Pedestal Stem */}
            <div className="w-2.5 h-6 bg-stone-800 border-x border-stone-700" />
            <div className="w-7 h-2 bg-stone-700 rounded-b-md" />
          </div>
        </div>
      )}

      {/* 6. Climbing Trellis Arch */}
      {decor.trellis && (
        <div className="absolute top-6 left-6 hidden xl:block opacity-80">
          <div className="relative w-16 h-28 border-2 border-amber-900/60 rounded-t-full flex flex-col justify-around p-1 shadow-sm">
            {/* Lattice Crossbars */}
            <div className="w-full h-0.5 bg-amber-900/40" />
            <div className="w-full h-0.5 bg-amber-900/40" />
            <div className="w-full h-0.5 bg-amber-900/40" />
            <div className="w-full h-0.5 bg-amber-900/40" />
            {/* Climbing Ivy & Morning Glories */}
            <div className="absolute -top-1 left-3 w-3 h-3 rounded-full bg-emerald-500/80" />
            <div className="absolute top-4 left-0 w-2.5 h-2.5 rounded-full bg-emerald-600/90" />
            <div className="absolute top-8 right-1 w-3 h-3 rounded-full bg-emerald-500/80" />
            <div className="absolute top-12 left-1 w-2.5 h-2.5 rounded-full bg-purple-400/90 shadow-sm" />
            <div className="absolute top-18 right-2 w-2 h-2 rounded-full bg-pink-400/90" />
          </div>
        </div>
      )}

      {/* 7. Zen Sanctuary Special Decor (Bamboo Shishi-Odoshi & Koi Pond) */}
      {layout === 'zen' && (
        <div className="absolute bottom-4 right-10 hidden sm:block opacity-90">
          <div className="flex flex-col items-center">
            {/* Bamboo Fountain Spout */}
            <div className="relative flex items-center mb-1">
              <div className="w-12 h-2 bg-amber-700 rounded-sm transform -rotate-12 origin-left shadow-sm flex items-center justify-end">
                {/* Water Stream */}
                <div className="w-1 h-3 bg-cyan-300 animate-pulse rounded-full" />
              </div>
            </div>
            {/* Zen Water Basin with Koi fish */}
            <div className="w-24 h-8 bg-stone-800 rounded-full border-2 border-stone-600 relative overflow-hidden flex items-center justify-center shadow-lg">
              <div className="w-20 h-5 bg-gradient-to-r from-teal-700 via-emerald-800 to-teal-700 rounded-full relative overflow-hidden">
                {/* Swimming Red & White Koi */}
                <motion.div
                  animate={{
                    x: [-20, 20, -20],
                    y: [-2, 2, -2],
                  }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-1 left-6 w-3 h-1.5 bg-orange-500 rounded-full flex items-center shadow-sm"
                >
                  <div className="w-1 h-1 bg-white rounded-full" />
                  <div className="w-0.5 h-0.5 bg-black" />
                </motion.div>
                {/* Floating Water Lily Pad */}
                <div className="absolute bottom-1 right-3 w-3 h-3 bg-emerald-500 rounded-full border-b border-emerald-700 flex items-center justify-center">
                  <div className="w-1 h-1 bg-pink-300 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. Wildflower & Herb Edge Borders */}
      {decor.wildflowers && (
        <div className="absolute bottom-0 inset-x-0 h-6 flex items-end justify-between px-8 opacity-70 pointer-events-none">
          {[...Array(14)].map((_, i) => {
            const colors = ['#ec4899', '#a855f7', '#eab308', '#38bdf8', '#10b981', '#fb7185'];
            const color = colors[i % colors.length];
            const height = 10 + (i % 5) * 3;

            return (
              <div
                key={`wildflower-${i}`}
                className="flex flex-col items-center animate-pulse"
                style={{ animationDelay: `${i * 0.25}s` }}
              >
                <div
                  className="w-2 h-2 rounded-full shadow-sm"
                  style={{ backgroundColor: color }}
                />
                <div
                  className="w-0.5 bg-emerald-800"
                  style={{ height: `${height}px` }}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
