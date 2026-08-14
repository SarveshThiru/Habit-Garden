import React, { useState } from 'react';
import { Habit, PlantSpecies } from '../types';
import { PLANT_SPECIES_MAP } from '../data/plants';
import { PlantSvg } from './PlantSvg';
import { getHabitGrowthStage, getGrowthStageName, getPastDays, getDisplayDate, getTodayKey } from '../utils/date';
import { X, Droplet, Flame, Sparkles, Trophy, Calendar, Check, Edit2 } from 'lucide-react';
import { motion } from 'motion/react';

interface PlantDetailModalProps {
  habit: Habit | null;
  isOpen: boolean;
  onClose: () => void;
  onWater: (habitId: string, event: React.MouseEvent) => void;
  onEdit: (habit: Habit) => void;
}

export const PlantDetailModal: React.FC<PlantDetailModalProps> = ({
  habit,
  isOpen,
  onClose,
  onWater,
  onEdit,
}) => {
  const [selectedPreviewStage, setSelectedPreviewStage] = useState<number | null>(null);

  if (!isOpen || !habit) return null;

  const species: PlantSpecies = PLANT_SPECIES_MAP.get(habit.plantSpeciesId) || PLANT_SPECIES_MAP.get('succulent')!;
  const today = getTodayKey();
  const currentStage = getHabitGrowthStage(habit.streak, habit.totalCompletions);
  const activeStage = selectedPreviewStage !== null ? selectedPreviewStage : currentStage;
  const stageName = getGrowthStageName(activeStage);
  const isCompletedToday = (habit.history[today] || 0) >= habit.targetPerDay;
  const past7Days = getPastDays(7);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-2xl bg-stone-900 border border-stone-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950/70">
          <div className="flex items-center gap-3">
            <div
              className="p-2 rounded-xl border flex items-center justify-center"
              style={{
                backgroundColor: `${species.primaryColor}20`,
                borderColor: `${species.primaryColor}50`,
                color: species.primaryColor
              }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-white font-serif">
                  {habit.name}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-emerald-950/80 border border-emerald-700/50 text-emerald-300">
                  {species.name}
                </span>
              </div>
              <p className="text-xs text-stone-400 italic">
                {species.botanicalName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                onClose();
                onEdit(habit);
              }}
              className="p-2 rounded-full text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors"
              title="Edit Habit"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Main Visual Showcase */}
          <div className="relative rounded-2xl p-6 bg-gradient-to-b from-stone-950/90 to-stone-900 border border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-inner">
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-800 border border-stone-700 text-stone-200 mb-2">
                <span>Stage {activeStage} of 6:</span>
                <span className="text-emerald-400 font-bold">{stageName}</span>
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white">
                {species.name}
              </h3>
              <p className="text-xs text-stone-400 mt-1 max-w-xs">
                {species.description}
              </p>

              {/* Stage interactive preview buttons */}
              <div className="flex items-center gap-1 mt-4">
                <span className="text-[11px] text-stone-400 mr-1.5">Stages:</span>
                {[0, 1, 2, 3, 4, 5, 6].map(stg => (
                  <button
                    key={stg}
                    onClick={() => setSelectedPreviewStage(stg)}
                    className={`w-6 h-6 rounded-lg text-xs font-bold transition-all ${
                      activeStage === stg
                        ? 'bg-emerald-600 text-white shadow-md scale-110'
                        : 'bg-stone-800/80 text-stone-400 hover:bg-stone-700 hover:text-stone-200'
                    }`}
                  >
                    {stg}
                  </button>
                ))}
              </div>
            </div>

            {/* Plant SVG Display */}
            <div className="relative flex items-center justify-center p-4">
              <PlantSvg
                species={species}
                stage={activeStage}
                size="lg"
                isWateredToday={isCompletedToday}
                animate={true}
              />
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-stone-950/60 border border-stone-800/80 flex flex-col items-center text-center">
              <div className="w-8 h-8 rounded-xl bg-amber-950/60 border border-amber-600/40 flex items-center justify-center text-amber-400 mb-1.5">
                <Flame className="w-4 h-4 fill-amber-400/40" />
              </div>
              <div className="text-base font-bold text-stone-100">{habit.streak} Days</div>
              <div className="text-[11px] text-stone-400">Current Streak</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-stone-950/60 border border-stone-800/80 flex flex-col items-center text-center">
              <div className="w-8 h-8 rounded-xl bg-purple-950/60 border border-purple-600/40 flex items-center justify-center text-purple-400 mb-1.5">
                <Trophy className="w-4 h-4" />
              </div>
              <div className="text-base font-bold text-stone-100">{habit.bestStreak} Days</div>
              <div className="text-[11px] text-stone-400">Best Streak</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-stone-950/60 border border-stone-800/80 flex flex-col items-center text-center">
              <div className="w-8 h-8 rounded-xl bg-cyan-950/60 border border-cyan-600/40 flex items-center justify-center text-cyan-400 mb-1.5">
                <Droplet className="w-4 h-4 fill-cyan-400/40" />
              </div>
              <div className="text-base font-bold text-stone-100">{habit.totalCompletions}</div>
              <div className="text-[11px] text-stone-400">Total Waterings</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-stone-950/60 border border-stone-800/80 flex flex-col items-center text-center">
              <div className="w-8 h-8 rounded-xl bg-emerald-950/60 border border-emerald-600/40 flex items-center justify-center text-emerald-400 mb-1.5">
                <Calendar className="w-4 h-4" />
              </div>
              <div className="text-base font-bold text-stone-100">{habit.targetPerDay} / day</div>
              <div className="text-[11px] text-stone-400">Daily Target</div>
            </div>
          </div>

          {/* 7-Day Consistency History */}
          <div className="p-4 rounded-2xl bg-stone-950/50 border border-stone-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-300">
              <span>Recent 7-Day Hydration Rhythm</span>
              <span className="text-stone-400 font-normal">
                {isCompletedToday ? 'Watered today 💧' : 'Awaiting today\'s watering'}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {past7Days.map((dayKey) => {
                const count = habit.history[dayKey] || 0;
                const isMet = count >= habit.targetPerDay;
                const isCurrentToday = dayKey === today;

                return (
                  <div
                    key={dayKey}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                      isMet
                        ? 'bg-emerald-950/70 border-emerald-600/50 text-emerald-300 shadow-sm'
                        : isCurrentToday
                        ? 'bg-stone-800/60 border-cyan-500/40 text-stone-300 ring-1 ring-cyan-500/30'
                        : 'bg-stone-900/60 border-stone-800 text-stone-400'
                    }`}
                  >
                    <span className="text-[10px] uppercase font-mono">{getDisplayDate(dayKey).split(',')[0]}</span>
                    <div className="my-1">
                      {isMet ? (
                        <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
                      ) : (
                        <span className="text-xs text-stone-400">{count > 0 ? count : '-'}</span>
                      )}
                    </div>
                    <span className="text-[9px] text-stone-400">
                      {isMet ? 'Full' : count > 0 ? `${count}/${habit.targetPerDay}` : 'Missed'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Botanical Lore Card */}
          <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-800/30 text-xs text-emerald-200/90 leading-relaxed space-y-1">
            <div className="font-semibold text-emerald-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Botanical Lore & Wisdom</span>
            </div>
            <p className="italic">
              "{species.lore}"
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-stone-800 bg-stone-950/60 flex items-center justify-between">
          <div className="text-xs text-stone-400">
            Plant companion: <span className="text-stone-200 font-semibold">{species.name}</span>
          </div>

          <button
            onClick={(e) => onWater(habit.id, e)}
            className={`px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-md active:scale-95 ${
              isCompletedToday
                ? 'bg-emerald-800/40 text-emerald-300 border border-emerald-600/40'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-950/60'
            }`}
          >
            <Droplet className="w-4 h-4 fill-white" />
            <span>{isCompletedToday ? '+1 Extra Care Sip' : 'Water This Habit'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
