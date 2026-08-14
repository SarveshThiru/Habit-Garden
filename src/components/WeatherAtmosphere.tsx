import React, { useState, useEffect, useRef, useCallback } from 'react';
import { WeatherType } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { gardenAudio } from '../utils/audio';

interface WeatherAtmosphereProps {
  weather: WeatherType;
}

interface InteractiveRipple {
  id: number;
  x: number;
  y: number;
  color: string;
}

interface ShootingStar {
  id: number;
  startX: number;
  startY: number;
  angle: number;
  length: number;
}

export const WeatherAtmosphere: React.FC<WeatherAtmosphereProps> = ({ weather }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [ripples, setRipples] = useState<InteractiveRipple[]>([]);
  const [shootingStars, setShootingStars] = useState<ShootingStar[]>([]);
  const [lightningFlash, setLightningFlash] = useState(false);
  const [solarPulse, setSolarPulse] = useState(false);

  // Mouse / Touch interaction tracker
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  // Interactive weather taps (splashes in rain, solar pulse in sun, shooting star at night)
  const handleAtmosphereClick = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (weather === 'rain') {
      // Create splash ripple
      const newRipple: InteractiveRipple = {
        id: Date.now() + Math.random(),
        x,
        y,
        color: '#38bdf8',
      };
      setRipples((prev) => [...prev.slice(-8), newRipple]);
      gardenAudio.playWaterDrop();
    } else if (weather === 'sunny' || weather === 'golden') {
      // Trigger sunray lens flare pulse
      setSolarPulse(true);
      setTimeout(() => setSolarPulse(false), 900);
      gardenAudio.playGrowthSparkle();
    } else if (weather === 'night') {
      // Summon a wishing shooting star
      const newStar: ShootingStar = {
        id: Date.now() + Math.random(),
        startX: Math.max(10, Math.min(90, (x / rect.width) * 100 - 20)),
        startY: Math.max(5, Math.min(50, (y / rect.height) * 100 - 15)),
        angle: 35 + Math.random() * 20,
        length: 120 + Math.random() * 80,
      };
      setShootingStars((prev) => [...prev.slice(-4), newStar]);
      gardenAudio.playGrowthSparkle();
    }
  };

  // Periodic random shooting stars during night
  useEffect(() => {
    if (weather !== 'night') return;

    const interval = setInterval(() => {
      if (Math.random() > 0.4) {
        const star: ShootingStar = {
          id: Date.now(),
          startX: 10 + Math.random() * 60,
          startY: 5 + Math.random() * 30,
          angle: 30 + Math.random() * 25,
          length: 100 + Math.random() * 100,
        };
        setShootingStars((prev) => [...prev.slice(-3), star]);
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [weather]);

  // Periodic subtle distant lightning in rain
  useEffect(() => {
    if (weather !== 'rain') return;

    const interval = setInterval(() => {
      if (Math.random() > 0.6) {
        setLightningFlash(true);
        setTimeout(() => setLightningFlash(false), 140);
        // Double flicker
        setTimeout(() => {
          setLightningFlash(true);
          setTimeout(() => setLightningFlash(false), 100);
        }, 220);
      }
    }, 12000);

    return () => clearInterval(interval);
  }, [weather]);

  // Auto clean ripples
  useEffect(() => {
    if (ripples.length === 0) return;
    const timeout = setTimeout(() => {
      setRipples((prev) => prev.slice(1));
    }, 1500);
    return () => clearTimeout(timeout);
  }, [ripples]);

  // Auto clean shooting stars
  useEffect(() => {
    if (shootingStars.length === 0) return;
    const timeout = setTimeout(() => {
      setShootingStars((prev) => prev.slice(1));
    }, 1800);
    return () => clearTimeout(timeout);
  }, [shootingStars]);

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onClick={handleAtmosphereClick}
      className="absolute inset-0 pointer-events-auto overflow-hidden z-10 select-none cursor-crosshair"
      title={
        weather === 'rain'
          ? 'Click anywhere to create water ripples'
          : weather === 'night'
          ? 'Click the night sky to summon a shooting star'
          : 'Click for solar shimmer burst'
      }
    >
      {/* ========================================================
          1. SUNNY DAY ANIMATIONS & GLOWS
         ======================================================== */}
      {weather === 'sunny' && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Volumetric Rotating Sunray Beams */}
          <div className="absolute -top-16 -right-16 w-96 h-96 opacity-60">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 75, repeat: Infinity, ease: 'linear' }}
              className="w-full h-full relative"
            >
              {[...Array(12)].map((_, i) => (
                <div
                  key={`ray-${i}`}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ transform: `rotate(${i * 30}deg)` }}
                >
                  <div className="w-1.5 h-full bg-gradient-to-b from-amber-300/40 via-yellow-200/10 to-transparent blur-[3px]" />
                </div>
              ))}
            </motion.div>
          </div>

          {/* Broad Crepuscular Sunbeams descending across garden */}
          <div
            className="absolute top-0 right-0 w-[600px] h-[400px] pointer-events-none opacity-45"
            style={{
              background: `radial-gradient(ellipse at 85% 15%, rgba(253, 224, 71, 0.25) 0%, rgba(251, 191, 36, 0.12) 40%, transparent 75%)`,
              transform: `translate(${(mousePos.x - 50) * 0.08}px, ${(mousePos.y - 50) * 0.08}px)`,
              transition: 'transform 0.4s ease-out',
            }}
          />

          {/* Diagonal God-Rays */}
          <div className="absolute inset-0 opacity-25 overflow-hidden">
            <div className="absolute -top-20 right-10 w-[700px] h-full transform -rotate-25 bg-gradient-to-r from-transparent via-amber-200/25 to-transparent blur-md" />
            <div className="absolute -top-20 right-40 w-[450px] h-full transform -rotate-25 bg-gradient-to-r from-transparent via-yellow-100/20 to-transparent blur-lg" />
          </div>

          {/* Shimmering Solar Dust Motes & Golden Pollen (Reactive to mouse position) */}
          {[...Array(24)].map((_, i) => {
            const xOffset = ((i * 17) % 90) + 5;
            const yOffset = ((i * 23) % 80) + 10;
            const size = 3 + (i % 4);

            return (
              <motion.div
                key={`sun-mote-${i}`}
                animate={{
                  y: [0, -18, 5, -12, 0],
                  x: [0, 12, -8, 14, 0],
                  opacity: [0.3, 0.9, 0.4, 0.95, 0.3],
                  scale: [0.8, 1.3, 0.9, 1.2, 0.8],
                }}
                transition={{
                  duration: 6 + (i % 5) * 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.25,
                }}
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  left: `${xOffset}%`,
                  top: `${yOffset}%`,
                  transform: `translate(${(mousePos.x - xOffset) * 0.05}px, ${(mousePos.y - yOffset) * 0.05}px)`,
                }}
                className="absolute rounded-full bg-gradient-to-tr from-amber-300 to-yellow-100 shadow-[0_0_8px_#fef08a]"
              />
            );
          })}

          {/* Interactive Solar Burst Glow on click */}
          <AnimatePresence>
            {solarPulse && (
              <motion.div
                initial={{ scale: 0.2, opacity: 0.9 }}
                animate={{ scale: 2.8, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="absolute top-6 right-16 w-32 h-32 rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 blur-xl pointer-events-none"
              />
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ========================================================
          2. GOLDEN HOUR / SUNSET ATMOSPHERE
         ======================================================== */}
      {weather === 'golden' && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Glowing Horizon Flare */}
          <div
            className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-orange-500/20 via-amber-600/10 to-transparent pointer-events-none"
            style={{
              transform: `translateY(${(mousePos.y - 50) * 0.05}px)`,
            }}
          />

          {/* Warm Horizontal Light Beams */}
          <div className="absolute top-1/4 right-0 w-[550px] h-32 bg-gradient-to-l from-orange-400/25 via-amber-500/15 to-transparent blur-lg transform -rotate-12" />
          <div className="absolute top-1/2 right-0 w-[680px] h-40 bg-gradient-to-l from-amber-500/20 via-orange-500/10 to-transparent blur-xl transform -rotate-6" />

          {/* Drifting Golden Dandelion Tufts & Evening Embers */}
          {[...Array(22)].map((_, i) => {
            const initialX = (i * 29) % 100;
            const initialY = 15 + ((i * 19) % 75);

            return (
              <motion.div
                key={`golden-ember-${i}`}
                animate={{
                  x: [0, -60, -120, -180, -240],
                  y: [0, -10, 8, -6, 4],
                  opacity: [0, 0.85, 0.95, 0.6, 0],
                  rotate: [0, 45, 90, 140, 180],
                }}
                transition={{
                  duration: 10 + (i % 6) * 2,
                  repeat: Infinity,
                  ease: 'linear',
                  delay: i * 0.4,
                }}
                style={{
                  left: `${initialX}%`,
                  top: `${initialY}%`,
                }}
                className="absolute flex items-center justify-center"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-amber-400 to-orange-300 shadow-[0_0_10px_#f97316]" />
                <div className="w-4 h-0.5 bg-amber-300/40 rounded-full blur-[0.5px]" />
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ========================================================
          3. RAIN ATMOSPHERE & SPLASH PHYSICS
         ======================================================== */}
      {weather === 'rain' && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Subtle Atmospheric Lightning Sheet Flash */}
          <div
            className={`absolute inset-0 bg-cyan-100/20 transition-opacity duration-100 pointer-events-none ${
              lightningFlash ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Multilayer Slanted Raindrop Particles */}
          <div className="absolute inset-0 overflow-hidden">
            {/* Layer 1: Foreground Fast Rain */}
            {[...Array(38)].map((_, i) => {
              const left = (i * 2.7) % 100;
              const delay = (i * 0.07) % 1.2;
              const duration = 0.45 + (i % 5) * 0.08;
              const height = 18 + (i % 4) * 6;

              return (
                <motion.div
                  key={`rain-fg-${i}`}
                  initial={{ y: -40, opacity: 0 }}
                  animate={{
                    y: ['0%', '115%'],
                    opacity: [0, 0.85, 0.7, 0],
                  }}
                  transition={{
                    duration,
                    repeat: Infinity,
                    ease: 'linear',
                    delay,
                  }}
                  style={{
                    left: `${left}%`,
                    height: `${height}px`,
                    transform: 'rotate(12deg)',
                  }}
                  className="absolute top-0 w-[1.5px] bg-gradient-to-b from-cyan-200/40 via-cyan-300/80 to-sky-100 rounded-full shadow-[0_0_4px_#38bdf8]"
                />
              );
            })}

            {/* Layer 2: Background Soft Mist Rain */}
            {[...Array(30)].map((_, i) => {
              const left = (i * 3.4) % 100;
              const delay = (i * 0.09) % 1.5;
              const duration = 0.7 + (i % 4) * 0.1;

              return (
                <motion.div
                  key={`rain-bg-${i}`}
                  initial={{ y: -30, opacity: 0 }}
                  animate={{
                    y: ['0%', '110%'],
                    opacity: [0, 0.4, 0.3, 0],
                  }}
                  transition={{
                    duration,
                    repeat: Infinity,
                    ease: 'linear',
                    delay,
                  }}
                  style={{
                    left: `${left}%`,
                    height: '12px',
                    transform: 'rotate(10deg)',
                  }}
                  className="absolute top-0 w-[1px] bg-cyan-300/40 rounded-full"
                />
              );
            })}
          </div>

          {/* Natural Ground Splashes on Soil Baseline */}
          <div className="absolute inset-x-0 bottom-8 h-12 overflow-hidden pointer-events-none">
            {[...Array(14)].map((_, i) => (
              <motion.div
                key={`ground-splash-${i}`}
                animate={{
                  scale: [0, 1.4, 0],
                  opacity: [0, 0.8, 0],
                  y: [0, -6, 0],
                }}
                transition={{
                  duration: 0.6,
                  repeat: Infinity,
                  ease: 'easeOut',
                  delay: (i * 0.28) % 1.6,
                }}
                style={{
                  left: `${((i * 7.5) % 92) + 4}%`,
                  bottom: `${(i * 3) % 10}px`,
                }}
                className="absolute flex flex-col items-center"
              >
                <div className="w-3 h-1 rounded-full border border-cyan-300/80 bg-cyan-400/30" />
                <div className="w-1 h-1 rounded-full bg-cyan-200" />
              </motion.div>
            ))}
          </div>

          {/* Rolling Low Soil Mist */}
          <motion.div
            animate={{ x: [-30, 30, -30], opacity: [0.15, 0.3, 0.15] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-cyan-900/30 via-slate-800/15 to-transparent blur-md"
          />
        </div>
      )}

      {/* ========================================================
          4. STARLIT NIGHT & COSMIC CELESTIALS
         ======================================================== */}
      {weather === 'night' && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Luminous Lunar Glow Halo */}
          <div
            className="absolute top-2 right-12 w-36 h-36 rounded-full bg-indigo-500/15 blur-2xl pointer-events-none"
            style={{
              transform: `translate(${(mousePos.x - 50) * 0.05}px, ${(mousePos.y - 50) * 0.05}px)`,
            }}
          />

          {/* Celestial Aurora Curtains */}
          <motion.div
            animate={{
              opacity: [0.15, 0.35, 0.2, 0.3, 0.15],
              scaleY: [0.9, 1.1, 0.95, 1.05, 0.9],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-teal-500/15 via-indigo-500/10 to-transparent blur-xl transform -skew-y-3"
          />

          {/* Twinkling Constellation Stars */}
          {[...Array(42)].map((_, i) => {
            const x = (i * 19.3) % 96 + 2;
            const y = (i * 13.7) % 65 + 3;
            const size = (i % 3 === 0) ? 3 : (i % 2 === 0) ? 2 : 1.5;
            const isBright = i % 5 === 0;

            return (
              <motion.div
                key={`star-${i}`}
                animate={{
                  opacity: isBright ? [0.3, 1, 0.4, 0.9, 0.3] : [0.2, 0.8, 0.3, 0.7, 0.2],
                  scale: isBright ? [0.9, 1.4, 0.9, 1.3, 0.9] : [0.9, 1.1, 0.9, 1.1, 0.9],
                }}
                transition={{
                  duration: 2.5 + (i % 4) * 0.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: (i * 0.18) % 3,
                }}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  width: `${size}px`,
                  height: `${size}px`,
                }}
                className={`absolute rounded-full ${
                  isBright
                    ? 'bg-cyan-100 shadow-[0_0_6px_#cffafe]'
                    : 'bg-indigo-100 shadow-[0_0_3px_#e0e7ff]'
                }`}
              />
            );
          })}

          {/* Shooting Stars / Meteors */}
          {shootingStars.map((star) => (
            <motion.div
              key={`shooting-${star.id}`}
              initial={{
                x: 0,
                y: 0,
                opacity: 1,
                scale: 0.6,
              }}
              animate={{
                x: star.length,
                y: star.length * 0.65,
                opacity: [0, 1, 0.8, 0],
                scale: [0.6, 1.2, 0.8, 0.2],
              }}
              transition={{
                duration: 0.9,
                ease: 'easeOut',
              }}
              style={{
                left: `${star.startX}%`,
                top: `${star.startY}%`,
                transform: `rotate(${star.angle}deg)`,
              }}
              className="absolute z-20 pointer-events-none flex items-center"
            >
              {/* Meteor Head */}
              <div className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_12px_#ffffff]" />
              {/* Trail Tail */}
              <div
                className="h-1 bg-gradient-to-r from-white via-cyan-300 to-transparent rounded-full -ml-1 blur-[0.5px]"
                style={{ width: `${star.length}px` }}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* ========================================================
          5. INTERACTIVE WATER RIPPLES (On click / tap)
         ======================================================== */}
      {ripples.map((ripple) => (
        <motion.div
          key={ripple.id}
          initial={{ scale: 0, opacity: 0.9 }}
          animate={{ scale: 3.5, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{
            left: `${ripple.x}px`,
            top: `${ripple.y}px`,
            transform: 'translate(-50%, -50%)',
          }}
          className="absolute pointer-events-none rounded-full border-2 border-cyan-300 shadow-[0_0_12px_#38bdf8]"
        >
          {/* Inner ripple wave */}
          <div className="w-8 h-8 rounded-full border border-cyan-100 opacity-60 animate-ping" />
        </motion.div>
      ))}
    </div>
  );
};
