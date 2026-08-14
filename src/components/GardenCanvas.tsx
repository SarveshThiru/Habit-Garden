import React, { useState, useMemo } from 'react';
import { Habit, PlantSpecies, WeatherType, GardenLayout, GardenDecorConfig, GardenZoneId } from '../types';
import { PlantSvg } from './PlantSvg';
import { getHabitGrowthStage, getGrowthStageName, getTodayKey } from '../utils/date';
import { PLANT_SPECIES_MAP } from '../data/plants';
import { GARDEN_ZONES, getHabitZone } from '../data/zones';
import { GardenDecorations } from './GardenDecorations';
import { WeatherAtmosphere } from './WeatherAtmosphere';
import { GardenZoneBed } from './GardenZoneBed';
import { gardenAudio } from '../utils/audio';
import {
  Droplet,
  Flame,
  Sparkles,
  Plus,
  Sun,
  Moon,
  CloudRain,
  Sunrise,
  Layers,
  SlidersHorizontal,
  CloudLightning,
  Eye,
  Check,
  Compass,
  Camera,
  Share2,
  Grid
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GardenCanvasProps {
  habits: Habit[];
  weather: WeatherType;
  layout: GardenLayout;
  decor: GardenDecorConfig;
  onSelectPlant: (habit: Habit) => void;
  onWaterHabit: (habitId: string, event: React.MouseEvent) => void;
  onWaterAllHabits: () => void;
  onOpenNewHabit: (zoneId?: GardenZoneId) => void;
  onChangeLayout: (layout: GardenLayout) => void;
  onToggleDecor: (key: keyof GardenDecorConfig) => void;
  onOpenShareSnapshot?: () => void;
}

export const GardenCanvas: React.FC<GardenCanvasProps> = ({
  habits,
  weather,
  layout,
  decor,
  onSelectPlant,
  onWaterHabit,
  onWaterAllHabits,
  onOpenNewHabit,
  onChangeLayout,
  onToggleDecor,
  onOpenShareSnapshot,
}) => {
  const today = getTodayKey();
  const [activeTool, setActiveTool] = useState<'inspect' | 'water'>('water');
  const [wateringPlantId, setWateringPlantId] = useState<string | null>(null);
  const [showCloudburst, setShowCloudburst] = useState(false);
  const [isDecorMenuOpen, setIsDecorMenuOpen] = useState(false);
  const [hoveredHabitId, setHoveredHabitId] = useState<string | null>(null);
  const [activeZoneFilter, setActiveZoneFilter] = useState<'all' | GardenZoneId>('all');
  const [displayMode, setDisplayMode] = useState<'zoned' | 'unified'>('zoned');

  // Atmosphere visual configuration
  const weatherConfig = useMemo(() => {
    switch (weather) {
      case 'golden':
        return {
          sky: 'from-amber-900/60 via-orange-950/70 to-stone-950',
          skyGlow: 'from-amber-500/20 via-orange-400/10 to-transparent',
          sunMoonElement: (
            <div className="absolute top-6 right-16 w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 blur-[2px] shadow-[0_0_40px_#f59e0b] opacity-80" />
          ),
          horizonColor: 'border-amber-700/40',
          icon: <Sunrise className="w-4 h-4 text-amber-300" />,
          label: 'Golden Hour'
        };
      case 'night':
        return {
          sky: 'from-slate-950 via-indigo-950/80 to-neutral-950',
          skyGlow: 'from-indigo-900/30 via-purple-900/15 to-transparent',
          sunMoonElement: (
            <div className="absolute top-6 right-16 flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-slate-100/90 shadow-[0_0_30px_#818cf8] relative overflow-hidden">
                <div className="absolute top-2 left-3 w-4 h-4 rounded-full bg-slate-300/60" />
                <div className="absolute bottom-3 right-4 w-3 h-3 rounded-full bg-slate-300/40" />
              </div>
            </div>
          ),
          horizonColor: 'border-indigo-800/40',
          icon: <Moon className="w-4 h-4 text-indigo-300" />,
          label: 'Starlit Night'
        };
      case 'rain':
        return {
          sky: 'from-slate-950 via-cyan-950/70 to-stone-950',
          skyGlow: 'from-cyan-800/25 via-blue-900/15 to-transparent',
          sunMoonElement: (
            <div className="absolute top-6 right-16 w-20 h-10 bg-slate-700/70 rounded-full blur-sm opacity-60" />
          ),
          horizonColor: 'border-cyan-800/40',
          icon: <CloudRain className="w-4 h-4 text-cyan-300" />,
          label: 'Gentle Rain'
        };
      case 'sunny':
      default:
        return {
          sky: 'from-sky-950/50 via-emerald-950/30 to-stone-950',
          skyGlow: 'from-emerald-500/15 via-sky-500/10 to-transparent',
          sunMoonElement: (
            <div className="absolute top-6 right-16 w-16 h-16 rounded-full bg-amber-300/90 shadow-[0_0_45px_#fde047] blur-[1px]" />
          ),
          horizonColor: 'border-emerald-800/40',
          icon: <Sun className="w-4 h-4 text-amber-400" />,
          label: 'Sunny Day'
        };
    }
  }, [weather]);

  // Layout terrain parameters
  const layoutConfig = useMemo(() => {
    switch (layout) {
      case 'terraces':
        return {
          name: 'Cedar Terraces & Raised Planters',
          terrainClass: 'bg-gradient-to-b from-stone-900 via-[#271c14] to-[#1a120c]',
          plotContainerClass: 'border-amber-900/60 bg-[#2d1b0f]/80 shadow-[0_8px_16px_rgba(0,0,0,0.5)] rounded-2xl',
          pathElement: (
            <div className="absolute inset-x-0 bottom-12 h-5 bg-stone-800/80 border-y border-stone-700/60 flex items-center justify-around opacity-40">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="w-8 h-full border-r border-stone-600/50" />
              ))}
            </div>
          )
        };
      case 'zen':
        return {
          name: 'Zen Sanctuary & Raked Ripple Gravel',
          terrainClass: 'bg-gradient-to-b from-stone-900 via-[#1c1917] to-[#141210]',
          plotContainerClass: 'border-stone-700/60 bg-[#1c1917]/90 shadow-md rounded-full',
          pathElement: (
            <div className="absolute inset-0 pointer-events-none opacity-20">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="zenRipples" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 0 20 Q 10 10, 20 20 T 40 20" fill="none" stroke="#a8a29e" strokeWidth="1" />
                    <path d="M 0 35 Q 10 25, 20 35 T 40 35" fill="none" stroke="#a8a29e" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#zenRipples)" />
              </svg>
            </div>
          )
        };
      case 'conservatory':
        return {
          name: 'Victorian Glass Conservatory',
          terrainClass: 'bg-gradient-to-b from-stone-950 via-[#1e1e24] to-[#121216]',
          plotContainerClass: 'border-emerald-700/50 bg-[#1b261e]/90 shadow-xl rounded-2xl',
          pathElement: (
            <div className="absolute inset-0 pointer-events-none opacity-15">
              <div className="w-full h-full grid grid-cols-6 grid-rows-3 gap-3 p-4">
                {[...Array(18)].map((_, i) => (
                  <div key={i} className="border border-white/40 rounded-sm" />
                ))}
              </div>
            </div>
          )
        };
      case 'meadow':
      default:
        return {
          name: 'Lush Meadow & Rolling Hills',
          terrainClass: 'bg-gradient-to-b from-stone-900 via-[#132317] to-[#0a160d]',
          plotContainerClass: 'border-emerald-800/40 bg-emerald-950/30 rounded-3xl',
          pathElement: (
            <div className="absolute inset-x-8 bottom-8 h-8 pointer-events-none opacity-30 flex items-center justify-around">
              {[...Array(7)].map((_, i) => (
                <div
                  key={i}
                  className="w-12 h-6 rounded-full bg-stone-700 border border-stone-600/70 transform rotate-12 shadow-sm"
                  style={{ transform: `rotate(${(i * 17) % 30 - 15}deg) translateY(${((i * 7) % 6) - 3}px)` }}
                />
              ))}
            </div>
          )
        };
    }
  }, [layout]);

  const thrivingCount = habits.filter(h => (h.history[today] || 0) >= h.targetPerDay).length;
  const bloomingCount = habits.filter(h => getHabitGrowthStage(h.streak, h.totalCompletions) >= 4).length;
  const gardenVitalityScore = habits.length > 0 ? Math.round((thrivingCount / habits.length) * 100) : 100;

  // Handle in-garden direct plant click
  const handlePlantClick = (habit: Habit, event: React.MouseEvent) => {
    if (activeTool === 'water') {
      const isWatered = (habit.history[today] || 0) >= habit.targetPerDay;
      // Trigger water animation
      setWateringPlantId(habit.id);
      setTimeout(() => setWateringPlantId(null), 1200);

      onWaterHabit(habit.id, event);
    } else {
      onSelectPlant(habit);
    }
  };

  // Handle Garden-wide Rain Shower
  const handleTriggerCloudburst = () => {
    setShowCloudburst(true);
    gardenAudio.playRainShower();
    onWaterAllHabits();
    setTimeout(() => {
      setShowCloudburst(false);
    }, 2500);
  };

  return (
    <div
      id="living-garden-sanctuary"
      className={`relative w-full rounded-3xl overflow-hidden border border-emerald-800/40 shadow-2xl transition-all duration-700 bg-gradient-to-b ${weatherConfig.sky} p-4 sm:p-7 min-h-[580px] flex flex-col justify-between select-none`}
    >
      {/* Sky atmospheric & background layer */}
      <div className={`absolute inset-0 pointer-events-none ${weatherConfig.skyGlow}`} />
      {weatherConfig.sunMoonElement}

      {/* Dynamic Interactive Weather Atmosphere & Particles */}
      <WeatherAtmosphere weather={weather} />

      {/* Cloudburst Garden-Wide Celebration Shower */}
      <AnimatePresence>
        {showCloudburst && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 pointer-events-none flex flex-col items-center justify-center bg-cyan-950/40 backdrop-blur-sm"
          >
            {/* Rainbow Arc */}
            <div className="absolute top-10 w-96 h-48 rounded-t-full border-t-[8px] border-t-pink-400 border-x-transparent border-b-transparent opacity-60 shadow-[0_0_30px_#ec4899]" />
            <div className="absolute top-12 w-[360px] h-44 rounded-t-full border-t-[8px] border-t-amber-400 border-x-transparent border-b-transparent opacity-60" />
            <div className="absolute top-14 w-[330px] h-40 rounded-t-full border-t-[8px] border-t-emerald-400 border-x-transparent border-b-transparent opacity-60" />
            <div className="absolute top-16 w-[300px] h-36 rounded-t-full border-t-[8px] border-t-cyan-400 border-x-transparent border-b-transparent opacity-60" />

            {/* Raindrops Shower */}
            {[...Array(40)].map((_, i) => (
              <motion.div
                key={`burst-drop-${i}`}
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 500, opacity: [0, 1, 0] }}
                transition={{
                  duration: 1.2,
                  repeat: 2,
                  delay: (i * 0.04) % 0.8,
                  ease: 'linear'
                }}
                style={{ left: `${(i * 2.5) % 100}%` }}
                className="absolute w-1 h-6 bg-cyan-300 rounded-full shadow-[0_0_8px_#38bdf8]"
              />
            ))}

            <div className="px-6 py-3 rounded-2xl bg-stone-900/90 border border-cyan-500 text-white shadow-2xl flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-cyan-300 animate-spin" />
              <div>
                <div className="text-sm font-bold text-cyan-200 font-serif">Spring Cloudburst!</div>
                <div className="text-xs text-stone-300">Every plant in the sanctuary received a gentle nourishing drink.</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Garden Dashboard & Controls Header */}
      <div className="relative z-20 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10 backdrop-blur-sm">
        {/* Garden Title & Ecosystem status */}
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center p-2 rounded-xl bg-emerald-950/80 border border-emerald-600/50 text-emerald-300 shadow-md">
              <Compass className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-serif">
                  Living Botanical Garden
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-950/90 text-emerald-300 border border-emerald-600/60 shadow-sm">
                  {layoutConfig.name.split(' ')[0]} Sanctuary
                </span>
              </div>
              <p className="text-xs text-stone-300 mt-0.5">
                A unified living ecosystem where every completed habit flourishes in shared soil.
              </p>
            </div>
          </div>
        </div>

        {/* Garden Controls & Tool Switchers */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Garden Vitality Pill */}
          <div className="flex items-center gap-2 bg-stone-950/80 px-3 py-1.5 rounded-2xl border border-white/10 text-xs">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{gardenVitalityScore}% Vitality</span>
            </div>
            <span className="text-stone-600">|</span>
            <div className="flex items-center gap-1 text-cyan-300">
              <Droplet className="w-3.5 h-3.5 fill-cyan-400/30" />
              <span>{thrivingCount}/{habits.length} Watered</span>
            </div>
            <span className="text-stone-600">|</span>
            <div className="flex items-center gap-1 text-pink-300">
              <span>{bloomingCount} Blooming</span>
            </div>
          </div>

          {/* Interactive Tool Mode (Watering Can vs Inspect) */}
          <div className="flex items-center bg-stone-950/90 p-0.5 rounded-2xl border border-stone-700">
            <button
              onClick={() => setActiveTool('water')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTool === 'water'
                  ? 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white shadow-md'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
              title="Click any plant in the garden to water it directly"
            >
              <Droplet className="w-3.5 h-3.5 fill-white" />
              <span>Watering Can</span>
            </button>
            <button
              onClick={() => setActiveTool('inspect')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTool === 'inspect'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
              title="Click any plant in the garden to view detailed lore & history"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect</span>
            </button>
          </div>

          {/* Garden-Wide Rain Shower / Cloudburst */}
          <button
            onClick={handleTriggerCloudburst}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-600/60 text-cyan-200 text-xs font-semibold shadow-sm transition-all active:scale-95"
            title="Water all thirsty habits simultaneously with a gentle spring cloudburst"
          >
            <CloudLightning className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Spring Shower (Water All)</span>
            <span className="sm:hidden">Water All</span>
          </button>

          {/* Layout Style Switcher Dropdown */}
          <div className="relative">
            <div className="flex items-center bg-stone-950/90 p-0.5 rounded-2xl border border-stone-700">
              <button
                onClick={() => onChangeLayout('meadow')}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  layout === 'meadow' ? 'bg-emerald-800 text-white' : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Meadow Sanctuary Layout"
              >
                Meadow
              </button>
              <button
                onClick={() => onChangeLayout('terraces')}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  layout === 'terraces' ? 'bg-amber-800 text-white' : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Cedar Terraces Layout"
              >
                Terraces
              </button>
              <button
                onClick={() => onChangeLayout('zen')}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  layout === 'zen' ? 'bg-stone-700 text-white' : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Zen Rock Sanctuary Layout"
              >
                Zen
              </button>
              <button
                onClick={() => onChangeLayout('conservatory')}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  layout === 'conservatory' ? 'bg-teal-800 text-white' : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Glass Conservatory Layout"
              >
                Glasshouse
              </button>
            </div>
          </div>

          {/* Garden Decor Customizer Toggle */}
          <div className="relative">
            <button
              onClick={() => setIsDecorMenuOpen(!isDecorMenuOpen)}
              className={`p-2 rounded-2xl border transition-all ${
                isDecorMenuOpen
                  ? 'bg-emerald-800 text-white border-emerald-500'
                  : 'bg-stone-950/80 border-stone-700 text-stone-300 hover:text-white'
              }`}
              title="Garden Decorations & Wildlife"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {/* Decor Popup Menu */}
            {isDecorMenuOpen && (
              <div className="absolute right-0 top-12 w-64 p-3 bg-stone-900/95 border border-stone-700 rounded-2xl shadow-2xl backdrop-blur-xl z-50 space-y-2 animate-in fade-in zoom-in-95">
                <div className="text-xs font-bold text-stone-200 pb-1.5 border-b border-stone-800 flex items-center justify-between">
                  <span>Garden Scenery & Wildlife</span>
                  <button
                    onClick={() => setIsDecorMenuOpen(false)}
                    className="text-stone-400 hover:text-stone-200 text-xs"
                  >
                    Done
                  </button>
                </div>
                <div className="space-y-1 text-xs">
                  <label className="flex items-center justify-between p-1.5 hover:bg-stone-800/60 rounded-lg cursor-pointer">
                    <span className="text-stone-300">Stone Fountain</span>
                    <input
                      type="checkbox"
                      checked={decor.fountain}
                      onChange={() => onToggleDecor('fountain')}
                      className="accent-emerald-500 rounded"
                    />
                  </label>
                  <label className="flex items-center justify-between p-1.5 hover:bg-stone-800/60 rounded-lg cursor-pointer">
                    <span className="text-stone-300">Stone Pagoda Lantern</span>
                    <input
                      type="checkbox"
                      checked={decor.lantern}
                      onChange={() => onToggleDecor('lantern')}
                      className="accent-emerald-500 rounded"
                    />
                  </label>
                  <label className="flex items-center justify-between p-1.5 hover:bg-stone-800/60 rounded-lg cursor-pointer">
                    <span className="text-stone-300">Ivy Trellis Arch</span>
                    <input
                      type="checkbox"
                      checked={decor.trellis}
                      onChange={() => onToggleDecor('trellis')}
                      className="accent-emerald-500 rounded"
                    />
                  </label>
                  <label className="flex items-center justify-between p-1.5 hover:bg-stone-800/60 rounded-lg cursor-pointer">
                    <span className="text-stone-300">Birdbath Basin</span>
                    <input
                      type="checkbox"
                      checked={decor.birdbath}
                      onChange={() => onToggleDecor('birdbath')}
                      className="accent-emerald-500 rounded"
                    />
                  </label>
                  <label className="flex items-center justify-between p-1.5 hover:bg-stone-800/60 rounded-lg cursor-pointer">
                    <span className="text-stone-300">Border Wildflowers</span>
                    <input
                      type="checkbox"
                      checked={decor.wildflowers}
                      onChange={() => onToggleDecor('wildflowers')}
                      className="accent-emerald-500 rounded"
                    />
                  </label>
                  <label className="flex items-center justify-between p-1.5 hover:bg-stone-800/60 rounded-lg cursor-pointer">
                    <span className="text-stone-300">Fluttering Butterflies</span>
                    <input
                      type="checkbox"
                      checked={decor.butterflies}
                      onChange={() => onToggleDecor('butterflies')}
                      className="accent-emerald-500 rounded"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Share Snapshot Button */}
          {onOpenShareSnapshot && (
            <button
              onClick={onOpenShareSnapshot}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md shadow-emerald-950/80 transition-all active:scale-95 cursor-pointer"
              title="Capture and share a high-definition snapshot of your living garden"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Share Snapshot</span>
            </button>
          )}
        </div>
      </div>

      {/* Garden Zones Navigation & Filter Ribbon */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 pt-2 pb-3">
        {/* Zone Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-stone-950/80 border border-stone-800 backdrop-blur-md shadow-lg">
          <button
            onClick={() => setActiveZoneFilter('all')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeZoneFilter === 'all'
                ? 'bg-emerald-900/90 text-emerald-200 border border-emerald-500/60 shadow-sm'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Zones ({habits.length})</span>
          </button>

          {GARDEN_ZONES.map(z => {
            const count = habits.filter(h => getHabitZone(h).id === z.id).length;
            const isSelected = activeZoneFilter === z.id;
            return (
              <button
                key={z.id}
                onClick={() => setActiveZoneFilter(z.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? `bg-stone-900 text-white border ${z.borderClass} shadow-md`
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/50'
                }`}
                style={{
                  boxShadow: isSelected ? `0 0 12px ${z.glowColor}` : 'none'
                }}
              >
                <span>{z.icon}</span>
                <span>{z.shortName}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-stone-800 text-stone-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Display Mode Switcher (Zoned Terraces vs Open Unified Meadow) */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-stone-950/80 p-0.5 rounded-xl border border-stone-800 text-xs">
            <button
              onClick={() => setDisplayMode('zoned')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-all ${
                displayMode === 'zoned' ? 'bg-stone-800 text-white font-semibold shadow-sm' : 'text-stone-400 hover:text-stone-200'
              }`}
              title="Organize plants into distinct terraced Garden Zone beds"
            >
              <Grid className="w-3 h-3 text-emerald-400" />
              <span>Zoned Beds</span>
            </button>
            <button
              onClick={() => setDisplayMode('unified')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-all ${
                displayMode === 'unified' ? 'bg-stone-800 text-white font-semibold shadow-sm' : 'text-stone-400 hover:text-stone-200'
              }`}
              title="View all flora mingled together in a single open meadow landscape"
            >
              <Layers className="w-3 h-3 text-amber-400" />
              <span>Open Meadow</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Living Garden Landscape */}
      <div
        className={`relative z-10 my-2 sm:my-3 rounded-3xl overflow-hidden border border-emerald-900/30 p-4 sm:p-6 min-h-[420px] transition-all duration-700 shadow-inner ${layoutConfig.terrainClass}`}
      >
        {/* Layout specific paths / stones / decorative textures */}
        {layoutConfig.pathElement}

        {/* Dynamic Living Garden Scenery & Decor Elements */}
        <GardenDecorations
          layout={layout}
          decor={decor}
          weather={weather}
        />

        {displayMode === 'zoned' ? (
          /* Zoned Beds Layout: Categorized Habit Parcels */
          <div className={`relative z-10 grid gap-6 ${
            activeZoneFilter === 'all'
              ? 'grid-cols-1 lg:grid-cols-2'
              : 'grid-cols-1'
          }`}>
            {GARDEN_ZONES
              .filter(z => activeZoneFilter === 'all' || activeZoneFilter === z.id)
              .map(z => {
                const zoneHabits = habits.filter(h => getHabitZone(h).id === z.id);
                return (
                  <GardenZoneBed
                    key={z.id}
                    zone={z}
                    habits={zoneHabits}
                    today={today}
                    activeTool={activeTool}
                    wateringPlantId={wateringPlantId}
                    hoveredHabitId={hoveredHabitId}
                    onHoverHabit={setHoveredHabitId}
                    onPlantClick={handlePlantClick}
                    onOpenNewHabit={onOpenNewHabit}
                    layout={layout}
                    isFocusedView={activeZoneFilter !== 'all'}
                  />
                );
              })}
          </div>
        ) : (
          /* Unified Meadow Layout */
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8 items-end">
            <AnimatePresence>
              {habits
                .filter(h => activeZoneFilter === 'all' || getHabitZone(h).id === activeZoneFilter)
                .map((habit, index) => {
                  const species: PlantSpecies = PLANT_SPECIES_MAP.get(habit.plantSpeciesId) || PLANT_SPECIES_MAP.get('succulent')!;
                  const stage = getHabitGrowthStage(habit.streak, habit.totalCompletions);
                  const stageName = getGrowthStageName(stage);
                  const isWatered = (habit.history[today] || 0) >= habit.targetPerDay;
                  const currentWater = habit.history[today] || 0;
                  const isCurrentlyWatering = wateringPlantId === habit.id;
                  const isHovered = hoveredHabitId === habit.id;
                  const habitZone = getHabitZone(habit);

                  return (
                    <motion.div
                      key={habit.id}
                      id={`garden-plant-${habit.id}`}
                      layout
                      initial={{ opacity: 0, scale: 0.85, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      onMouseEnter={() => setHoveredHabitId(habit.id)}
                      onMouseLeave={() => setHoveredHabitId(null)}
                      onClick={(e) => handlePlantClick(habit, e)}
                      className={`group relative flex flex-col items-center justify-end cursor-pointer transition-all duration-300 p-3 rounded-3xl ${
                        isHovered ? 'scale-105' : ''
                      }`}
                      style={{
                        transform: `translateY(${(index % 2 === 1) ? '-4px' : '4px'})`
                      }}
                    >
                      {/* Sunbeam Spotlight on hover */}
                      {isHovered && (
                        <div className="absolute -top-12 inset-x-0 h-40 bg-gradient-to-b from-amber-300/15 via-emerald-400/10 to-transparent rounded-full blur-md pointer-events-none" />
                      )}

                      {/* Active Watering Animation Droplet Shower */}
                      {isCurrentlyWatering && (
                        <motion.div
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="absolute -top-10 z-30 flex flex-col items-center pointer-events-none"
                        >
                          <div className="text-2xl animate-bounce">🚰</div>
                          <div className="flex gap-1 mt-1">
                            <div className="w-1.5 h-3 bg-cyan-300 rounded-full animate-ping" />
                            <div className="w-1.5 h-3 bg-cyan-300 rounded-full animate-ping delay-75" />
                            <div className="w-1.5 h-3 bg-cyan-300 rounded-full animate-ping delay-150" />
                          </div>
                          <span className="text-[10px] font-bold text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-500/50 mt-1 shadow-lg">
                            +35 EXP Nourished!
                          </span>
                        </motion.div>
                      )}

                      {/* Wooden Garden Slate / Stake Plant Marker */}
                      <div className="mb-2 z-10 flex flex-col items-center">
                        <div
                          className={`px-3 py-1.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all flex items-center gap-2 ${
                            isWatered
                              ? 'bg-emerald-950/85 border-emerald-500/60 text-emerald-200'
                              : 'bg-stone-900/90 border-amber-600/50 text-amber-200'
                          }`}
                        >
                          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-400">
                            <Flame className="w-3.5 h-3.5 fill-amber-400/40" />
                            {habit.streak}d
                          </span>

                          <span className="text-stone-500 font-mono text-[10px]">|</span>

                          <span className="text-xs font-semibold tracking-tight text-white max-w-[110px] truncate">
                            {habit.name}
                          </span>

                          {isWatered ? (
                            <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          ) : (
                            <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center animate-pulse">
                              <Droplet className="w-3 h-3 fill-cyan-400" />
                            </span>
                          )}
                        </div>

                        <div className="w-1 h-2.5 bg-amber-900/90 rounded-b-sm border-x border-amber-950" />
                      </div>

                      {/* The Living Plant */}
                      <div className="relative flex flex-col items-center justify-center my-1">
                        {isWatered && (
                          <div
                            className="absolute inset-0 rounded-full blur-lg opacity-40 pointer-events-none animate-pulse"
                            style={{ backgroundColor: species.primaryColor }}
                          />
                        )}

                        <PlantSvg
                          species={species}
                          stage={stage}
                          isWateredToday={isWatered}
                          size="md"
                          animate={true}
                        />

                        {/* Rich Soil Mound */}
                        <div className="relative -mt-3 flex flex-col items-center">
                          <div
                            className={`w-28 h-5 rounded-full transition-all ${
                              isWatered
                                ? 'bg-gradient-to-r from-[#29180f] via-[#3d2315] to-[#29180f] shadow-[0_4px_12px_rgba(16,185,129,0.2)]'
                                : 'bg-gradient-to-r from-[#382317] via-[#4d301f] to-[#382317]'
                            }`}
                          />
                          <div className="absolute inset-0 flex items-center justify-around px-3 opacity-60">
                            <div className="w-1.5 h-1 rounded-full bg-stone-500" />
                            <div className="w-2 h-1 rounded-full bg-[#1c120c]" />
                            <div className="w-1.5 h-1 rounded-full bg-amber-800" />
                            <div className="w-2 h-1 rounded-full bg-stone-600" />
                          </div>
                        </div>
                      </div>

                      {/* Botanical Sub-Label & Stage Lore */}
                      <div className="mt-1 text-center">
                        <div className="text-[11px] text-stone-300 font-medium flex items-center justify-center gap-1">
                          <span>{species.name}</span>
                          <span className="text-[10px] text-stone-400">• {habitZone.icon} {habitZone.shortName}</span>
                        </div>
                        <div className="text-[10px] text-stone-400 flex items-center justify-center gap-1">
                          <span>Stage {stage}:</span>
                          <span className="text-emerald-400 font-semibold">{stageName}</span>
                        </div>

                        <div className="mt-1.5">
                          {isWatered ? (
                            <span className="text-[10px] text-emerald-400 font-medium bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/40">
                              Thriving Today ({currentWater}/{habit.targetPerDay})
                            </span>
                          ) : (
                            <span className="text-[10px] text-cyan-300 font-bold bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-600/50 shadow-sm animate-pulse">
                              💧 Tap with Can ({currentWater}/{habit.targetPerDay})
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
            </AnimatePresence>

            {/* Plant A New Seed Plot */}
            <motion.div
              id="open-seed-plot"
              whileHover={{ scale: 1.03, y: -4 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onOpenNewHabit(activeZoneFilter !== 'all' ? activeZoneFilter : undefined)}
              className="group relative flex flex-col items-center justify-end cursor-pointer p-4 min-h-[220px]"
            >
              <div className="mb-2 flex flex-col items-center">
                <div className="px-3 py-1 rounded-2xl bg-stone-900/90 border border-emerald-500/50 text-emerald-300 text-xs font-bold shadow-md flex items-center gap-1.5 group-hover:bg-emerald-900/50">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Till New Bed</span>
                </div>
                <div className="w-1 h-2 bg-amber-900/80 rounded-b-sm" />
              </div>

              <div className="relative my-2 flex flex-col items-center justify-center">
                <div className="w-16 h-20 rounded-2xl bg-gradient-to-br from-amber-900/50 via-stone-800 to-emerald-950 border-2 border-dashed border-emerald-500/60 flex flex-col items-center justify-center text-emerald-300 group-hover:border-emerald-400 group-hover:text-emerald-200 transition-all shadow-inner">
                  <Plus className="w-7 h-7 mb-1" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-stone-300">Seed</span>
                </div>

                <div className="relative -mt-2 w-28 h-5 rounded-full bg-gradient-to-r from-[#3d2417] via-[#523321] to-[#3d2417] border border-amber-900/40 shadow-md flex items-center justify-center">
                  <span className="text-[9px] text-amber-300/80 font-mono italic">Fertile Earth</span>
                </div>
              </div>

              <div className="mt-1 text-center">
                <div className="text-xs font-semibold text-stone-200 group-hover:text-white">
                  Plant a New Seed
                </div>
                <div className="text-[10px] text-stone-400 max-w-[140px]">
                  {activeZoneFilter !== 'all' ? `Seed in ${activeZoneFilter} zone` : 'Cultivate a new positive habit'}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {/* Garden Ground Footing & Botanical Legend */}
      <div className="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-stone-300 pt-3 border-t border-white/10 gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" />
            <span className="font-semibold text-emerald-300">Ecosystem Vital:</span>
            <span className="text-stone-300">Shared rich garden soil & mycorrhizal roots</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-stone-400">
          <span>Mode: <strong className="text-stone-200 capitalize">{activeTool}</strong></span>
          <span>•</span>
          <span>Tap any flora in the garden to nourish or inspect</span>
        </div>
      </div>
    </div>
  );
};
