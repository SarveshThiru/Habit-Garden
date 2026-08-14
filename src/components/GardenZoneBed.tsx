import React from 'react';
import { Habit, PlantSpecies, GardenZone, GardenZoneId, GardenLayout } from '../types';
import { PLANT_SPECIES_MAP } from '../data/plants';
import { getHabitGrowthStage, getGrowthStageName } from '../utils/date';
import { PlantSvg } from './PlantSvg';
import { Plus, Check, Droplet, Flame, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GardenZoneBedProps {
  zone: GardenZone;
  habits: Habit[];
  today: string;
  activeTool: 'inspect' | 'water';
  wateringPlantId: string | null;
  hoveredHabitId: string | null;
  onHoverHabit: (id: string | null) => void;
  onPlantClick: (habit: Habit, e: React.MouseEvent) => void;
  onOpenNewHabit: (zoneId: GardenZoneId) => void;
  layout: GardenLayout;
  isFocusedView?: boolean;
}

export const GardenZoneBed: React.FC<GardenZoneBedProps> = ({
  zone,
  habits,
  today,
  activeTool,
  wateringPlantId,
  hoveredHabitId,
  onHoverHabit,
  onPlantClick,
  onOpenNewHabit,
  layout,
  isFocusedView = false,
}) => {
  const wateredCount = habits.filter(h => (h.history[today] || 0) >= h.targetPerDay).length;
  const zoneVitality = habits.length > 0 ? Math.round((wateredCount / habits.length) * 100) : 100;
  const bloomingCount = habits.filter(h => getHabitGrowthStage(h.streak, h.totalCompletions) >= 4).length;

  return (
    <div
      id={`garden-zone-${zone.id}`}
      className={`relative rounded-3xl border ${zone.borderClass} p-4 sm:p-5 transition-all duration-500 overflow-hidden shadow-xl bg-gradient-to-b ${zone.headerBg} flex flex-col justify-between`}
      style={{
        boxShadow: `0 8px 30px -10px ${zone.glowColor}`
      }}
    >
      {/* Zone Header Plaque */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-stone-900/90 border border-white/15 flex items-center justify-center text-lg shadow-md shrink-0">
            {zone.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-white font-serif tracking-tight">
                {zone.name}
              </h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${zone.badgeClass}`}>
                {habits.length} {habits.length === 1 ? 'Flora' : 'Flora'}
              </span>
            </div>
            <p className="text-[11px] text-stone-300 line-clamp-1">
              {zone.tagline}
            </p>
          </div>
        </div>

        {/* Zone Vitality & Quick Add */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-stone-950/80 border border-white/10 text-[11px]">
            <span className="text-emerald-400 font-bold">{zoneVitality}% Vitality</span>
            <span className="text-stone-600">•</span>
            <span className="text-cyan-300">{wateredCount}/{habits.length} Watered</span>
          </div>

          <button
            onClick={() => onOpenNewHabit(zone.id)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-700 text-stone-200 text-[11px] font-semibold transition-all active:scale-95 cursor-pointer shadow-sm"
            title={`Plant a new seed in the ${zone.shortName} Zone`}
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Add Seed</span>
          </button>
        </div>
      </div>

      {/* Terraced Soil Bed */}
      <div
        className={`relative rounded-2xl p-4 sm:p-6 transition-all duration-500 bg-gradient-to-b ${zone.soilClass} border border-black/30 shadow-inner min-h-[220px] flex flex-col justify-center`}
      >
        {/* Subtle Bed Path / Soil Texture */}
        <div className="absolute inset-x-4 bottom-2 h-4 pointer-events-none opacity-25 flex items-center justify-around">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="w-8 h-3 rounded-full bg-stone-950/80 border border-white/5"
              style={{ transform: `rotate(${(i * 13) % 20 - 10}deg)` }}
            />
          ))}
        </div>

        {habits.length === 0 ? (
          /* Empty Zone State: Inviting Dormant Plot */
          <div className="relative z-10 py-6 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-16 rounded-2xl bg-stone-950/60 border-2 border-dashed border-stone-700/80 flex flex-col items-center justify-center mb-3 text-stone-400">
              <span className="text-xl opacity-60 mb-0.5">{zone.icon}</span>
              <span className="text-[9px] font-mono uppercase tracking-wider text-stone-500">Unseeded</span>
            </div>

            <div className="text-xs font-semibold text-stone-200 mb-1">
              Dormant {zone.shortName} Bed
            </div>
            <p className="text-[11px] text-stone-400 max-w-xs mb-3">
              No flora rooted in this zone yet. Plant a seed to cultivate your {zone.shortName.toLowerCase()} habits.
            </p>

            <button
              onClick={() => onOpenNewHabit(zone.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-emerald-600/60 text-emerald-300 text-xs font-semibold shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Plant Seed in {zone.shortName} Zone</span>
            </button>
          </div>
        ) : (
          /* Populated Zone Bed with Plants */
          <div className={`relative z-10 grid gap-6 items-end ${
            isFocusedView
              ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
          }`}>
            <AnimatePresence>
              {habits.map((habit, index) => {
                const species: PlantSpecies = PLANT_SPECIES_MAP.get(habit.plantSpeciesId) || PLANT_SPECIES_MAP.get('succulent')!;
                const stage = getHabitGrowthStage(habit.streak, habit.totalCompletions);
                const stageName = getGrowthStageName(stage);
                const isWatered = (habit.history[today] || 0) >= habit.targetPerDay;
                const currentWater = habit.history[today] || 0;
                const isCurrentlyWatering = wateringPlantId === habit.id;
                const isHovered = hoveredHabitId === habit.id;

                return (
                  <motion.div
                    key={habit.id}
                    id={`garden-plant-${habit.id}`}
                    layout
                    initial={{ opacity: 0, scale: 0.85, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onMouseEnter={() => onHoverHabit(habit.id)}
                    onMouseLeave={() => onHoverHabit(null)}
                    onClick={(e) => onPlantClick(habit, e)}
                    className={`group relative flex flex-col items-center justify-end cursor-pointer transition-all duration-300 p-2 rounded-2xl ${
                      isHovered ? 'scale-105' : ''
                    }`}
                    style={{
                      transform: `translateY(${index % 2 === 1 ? '-4px' : '2px'})`
                    }}
                  >
                    {/* Sunbeam Spotlight on hover */}
                    {isHovered && (
                      <div className="absolute -top-10 inset-x-0 h-36 bg-gradient-to-b from-amber-300/15 via-emerald-400/10 to-transparent rounded-full blur-md pointer-events-none" />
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
                        <span className="text-[10px] font-bold text-cyan-300 bg-cyan-950/90 px-2 py-0.5 rounded-full border border-cyan-500/50 mt-1 shadow-lg">
                          +35 EXP Nourished!
                        </span>
                      </motion.div>
                    )}

                    {/* Wooden Garden Slate / Stake Plant Marker */}
                    <div className="mb-2 z-10 flex flex-col items-center">
                      <div
                        className={`px-2.5 py-1 rounded-2xl border backdrop-blur-md shadow-lg transition-all flex items-center gap-1.5 ${
                          isWatered
                            ? 'bg-emerald-950/85 border-emerald-500/60 text-emerald-200'
                            : 'bg-stone-900/90 border-amber-600/50 text-amber-200'
                        }`}
                      >
                        {/* Streak Flame */}
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-400">
                          <Flame className="w-3.5 h-3.5 fill-amber-400/40" />
                          {habit.streak}d
                        </span>

                        <span className="text-stone-500 font-mono text-[10px]">|</span>

                        {/* Plant Name */}
                        <span className="text-xs font-semibold tracking-tight text-white max-w-[100px] truncate">
                          {habit.name}
                        </span>

                        {/* Hydration Icon Marker */}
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

                      {/* Wooden Stake Peg sticking into earth */}
                      <div className="w-1 h-2 bg-amber-900/90 rounded-b-sm border-x border-amber-950" />
                    </div>

                    {/* The Living Plant */}
                    <div className="relative flex flex-col items-center justify-center my-1">
                      {/* Plant Hydration Glimmer Aura */}
                      {isWatered && (
                        <div
                          className="absolute inset-0 rounded-full blur-lg opacity-40 pointer-events-none animate-pulse"
                          style={{ backgroundColor: species.primaryColor }}
                        />
                      )}

                      {/* Plant SVG */}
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
                        {/* Soil pebbles */}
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
                      <div className="text-[11px] text-stone-300 font-medium truncate max-w-[120px]">
                        {species.name}
                      </div>
                      <div className="text-[10px] text-stone-400 flex items-center justify-center gap-1">
                        <span>Stage {stage}:</span>
                        <span className="text-emerald-400 font-semibold">{stageName}</span>
                      </div>

                      {/* Water action prompt tooltip */}
                      <div className="mt-1">
                        {isWatered ? (
                          <span className="text-[10px] text-emerald-400 font-medium bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/40">
                            Thriving ({currentWater}/{habit.targetPerDay})
                          </span>
                        ) : (
                          <span className="text-[10px] text-cyan-300 font-bold bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-600/50 shadow-sm animate-pulse">
                            💧 Tap to Water ({currentWater}/{habit.targetPerDay})
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Till an extra bed in this zone */}
              <motion.div
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onOpenNewHabit(zone.id)}
                className="group relative flex flex-col items-center justify-end cursor-pointer p-3 min-h-[190px]"
              >
                <div className="mb-2 flex flex-col items-center">
                  <div className="px-2.5 py-0.5 rounded-xl bg-stone-900/90 border border-emerald-500/50 text-emerald-300 text-[11px] font-bold shadow-md flex items-center gap-1 group-hover:bg-emerald-900/50">
                    <Plus className="w-3 h-3" />
                    <span>Till Plot</span>
                  </div>
                  <div className="w-1 h-1.5 bg-amber-900/80 rounded-b-sm" />
                </div>

                <div className="relative my-1 flex flex-col items-center justify-center">
                  <div className="w-14 h-16 rounded-xl bg-gradient-to-br from-amber-900/40 via-stone-800 to-emerald-950 border border-dashed border-emerald-500/50 flex flex-col items-center justify-center text-emerald-300 group-hover:border-emerald-400 group-hover:text-emerald-200 transition-all shadow-inner">
                    <Plus className="w-5 h-5 mb-0.5" />
                    <span className="text-[8px] font-bold uppercase tracking-wider text-stone-300">Seed</span>
                  </div>
                  <div className="relative -mt-2 w-24 h-4 rounded-full bg-gradient-to-r from-[#3d2417] via-[#523321] to-[#3d2417] border border-amber-900/40 shadow-sm flex items-center justify-center">
                    <span className="text-[8px] text-amber-300/80 font-mono italic">Zone Earth</span>
                  </div>
                </div>

                <div className="mt-1 text-center">
                  <div className="text-[11px] font-semibold text-stone-300 group-hover:text-white">
                    New {zone.shortName} Seed
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};
