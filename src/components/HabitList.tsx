import React, { useState, useMemo } from 'react';
import { Habit, HabitCategory } from '../types';
import { PLANT_SPECIES_MAP } from '../data/plants';
import { getTodayKey, getHabitGrowthStage } from '../utils/date';
import { PlantSvg } from './PlantSvg';
import {
  Check,
  Droplet,
  Flame,
  Plus,
  Sparkles,
  ChevronRight,
  Filter,
  MoreVertical,
  Trash2,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HabitListProps {
  habits: Habit[];
  onWaterHabit: (habitId: string, event: React.MouseEvent, amount?: number) => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onOpenNewHabit: () => void;
  onSelectPlant: (habit: Habit) => void;
}

const CATEGORY_TABS: { id: string; label: string }[] = [
  { id: 'all', label: 'All Habits' },
  { id: 'health', label: 'Health' },
  { id: 'mind', label: 'Mind' },
  { id: 'fitness', label: 'Fitness' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'learning', label: 'Learning' },
  { id: 'creativity', label: 'Creativity' },
];

export const HabitList: React.FC<HabitListProps> = ({
  habits,
  onWaterHabit,
  onEditHabit,
  onDeleteHabit,
  onOpenNewHabit,
  onSelectPlant,
}) => {
  const today = getTodayKey();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [menuOpenHabitId, setMenuOpenHabitId] = useState<string | null>(null);

  const filteredHabits = useMemo(() => {
    if (activeCategory === 'all') return habits;
    return habits.filter(h => h.category === activeCategory);
  }, [habits, activeCategory]);

  const totalCompletedToday = habits.filter(h => (h.history[today] || 0) >= h.targetPerDay).length;
  const overallPercentage = habits.length > 0 ? Math.round((totalCompletedToday / habits.length) * 100) : 0;

  return (
    <div className="w-full bg-stone-900/60 backdrop-blur-md rounded-3xl border border-stone-800 p-5 sm:p-7 shadow-xl">
      {/* Header section with daily completion bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-stone-100 tracking-tight font-serif">
              Today's Botanical Tasks
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/80 border border-emerald-700/50 text-emerald-300">
              {totalCompletedToday}/{habits.length} Complete
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-400 mt-0.5">
            Water your plants daily to keep their leaves lustrous and maintain unbroken streaks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="add-new-habit-top-btn"
            onClick={onOpenNewHabit}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs sm:text-sm shadow-md hover:shadow-emerald-900/50 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Plant Habit</span>
          </button>
        </div>
      </div>

      {/* Daily Progress Ribbon */}
      <div className="my-4 p-4 rounded-2xl bg-stone-950/50 border border-stone-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-700/60 flex items-center justify-center text-emerald-400">
            <Droplet className="w-5 h-5 fill-emerald-400/20" />
          </div>
          <div>
            <div className="text-xs text-stone-400">Daily Garden Hydration</div>
            <div className="text-sm font-semibold text-stone-100">
              {overallPercentage === 100 ? 'Garden Fully Nourished! 🌸' : `${overallPercentage}% of daily goals accomplished`}
            </div>
          </div>
        </div>

        {/* Linear progress bar */}
        <div className="flex-1 max-w-xs w-full bg-stone-900 rounded-full h-2.5 overflow-hidden border border-stone-700/50">
          <div
            className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400"
            style={{ width: `${overallPercentage}%` }}
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-2 scrollbar-none border-b border-stone-800/60 mb-4">
        {CATEGORY_TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveCategory(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              activeCategory === tab.id
                ? 'bg-stone-800 text-emerald-300 border border-emerald-700/40 shadow-sm'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Habit Items List */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredHabits.map((habit) => {
            const species = PLANT_SPECIES_MAP.get(habit.plantSpeciesId) || PLANT_SPECIES_MAP.get('succulent')!;
            const stage = getHabitGrowthStage(habit.streak, habit.totalCompletions);
            const currentToday = habit.history[today] || 0;
            const isCompleted = currentToday >= habit.targetPerDay;
            const isMenuOpen = menuOpenHabitId === habit.id;

            return (
              <motion.div
                key={habit.id}
                id={`habit-row-${habit.id}`}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`group relative rounded-2xl p-4 transition-all duration-300 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isCompleted
                    ? 'bg-emerald-950/20 border-emerald-800/40 hover:border-emerald-700/60'
                    : 'bg-stone-950/40 border-stone-800/80 hover:border-stone-700'
                }`}
              >
                {/* Left side: Plant Icon & Habit Title */}
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  {/* Miniature Plant Avatar */}
                  <div
                    onClick={() => onSelectPlant(habit)}
                    className="cursor-pointer relative w-12 h-12 rounded-xl bg-stone-900/90 border border-stone-700/70 hover:border-emerald-500/80 flex items-center justify-center p-1 shadow-inner group-hover:scale-105 transition-transform"
                    title="View Plant in Nursery"
                  >
                    <PlantSvg
                      species={species}
                      stage={stage}
                      isWateredToday={isCompleted}
                      size="sm"
                      animate={false}
                    />
                    {isCompleted && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-stone-950 flex items-center justify-center text-[10px] font-bold">
                        ✓
                      </span>
                    )}
                  </div>

                  {/* Habit info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3
                        onClick={() => onSelectPlant(habit)}
                        className={`text-sm sm:text-base font-semibold truncate cursor-pointer transition-colors ${
                          isCompleted ? 'text-emerald-200 line-through opacity-85' : 'text-stone-100 hover:text-emerald-300'
                        }`}
                      >
                        {habit.name}
                      </h3>
                      
                      {/* Streak Pill */}
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-950/60 border border-amber-600/40 text-amber-300">
                        <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
                        {habit.streak}d
                      </span>
                    </div>

                    {habit.description && (
                      <p className="text-xs text-stone-400 truncate mt-0.5">
                        {habit.description}
                      </p>
                    )}

                    <div className="flex items-center gap-3 text-[11px] text-stone-400 mt-1">
                      <span className="capitalize text-stone-300">
                        {species.name}
                      </span>
                      <span>•</span>
                      <span>
                        Target: {habit.targetPerDay} {habit.unit}
                      </span>
                      <span>•</span>
                      <span className="text-emerald-400">
                        {habit.totalCompletions} total waterings
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right side: Action Controls & Incremental Water Button */}
                <div className="flex items-center justify-between sm:justify-end gap-3 z-10">
                  {/* Progress counter if multi-step (e.g. 4 glasses of water) */}
                  {habit.targetPerDay > 1 && (
                    <div className="text-xs text-stone-400 bg-stone-900/80 px-2.5 py-1 rounded-lg border border-stone-800 font-mono">
                      {currentToday} / {habit.targetPerDay} {habit.unit}
                    </div>
                  )}

                  {/* Main Water / Checkmark Button */}
                  <button
                    id={`water-habit-${habit.id}`}
                    onClick={(e) => onWaterHabit(habit.id, e)}
                    className={`px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all duration-200 shadow-md ${
                      isCompleted
                        ? 'bg-emerald-800/40 hover:bg-emerald-800/60 text-emerald-300 border border-emerald-600/40'
                        : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white hover:scale-105 active:scale-95 shadow-emerald-950/60'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-300 stroke-[3]" />
                        <span>Watered Today</span>
                      </>
                    ) : (
                      <>
                        <Droplet className="w-4 h-4 fill-white" />
                        <span>{habit.targetPerDay > 1 ? '+1 Sips / Water' : 'Water Plant'}</span>
                      </>
                    )}
                  </button>

                  {/* Action Menu (Edit / Delete) */}
                  <div className="relative">
                    <button
                      onClick={() => setMenuOpenHabitId(isMenuOpen ? null : habit.id)}
                      className="p-2 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors"
                      title="Habit Options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {isMenuOpen && (
                      <div
                        className="absolute right-0 top-full mt-1 w-36 rounded-xl bg-stone-900 border border-stone-700 shadow-xl py-1 z-30 animate-in fade-in zoom-in-95 duration-150"
                        onMouseLeave={() => setMenuOpenHabitId(null)}
                      >
                        <button
                          onClick={() => {
                            setMenuOpenHabitId(null);
                            onEditHabit(habit);
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs text-stone-200 hover:bg-stone-800 flex items-center gap-2"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Habit</span>
                        </button>
                        <button
                          onClick={() => {
                            setMenuOpenHabitId(null);
                            onDeleteHabit(habit.id);
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-rose-950/40 flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Uproot Habit</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredHabits.length === 0 && (
          <div className="text-center py-12 border border-dashed border-emerald-900/40 bg-stone-950/30 rounded-3xl p-8">
            <div className="w-14 h-14 rounded-2xl bg-emerald-950/80 border border-emerald-600/50 flex items-center justify-center text-emerald-400 mx-auto mb-3 shadow-lg">
              <Sparkles className="w-7 h-7 animate-pulse" />
            </div>
            <h4 className="text-base font-bold text-stone-100 font-serif">
              {habits.length === 0 ? 'Your Sanctuary is Awaiting Its First Seed' : 'No habits in this category'}
            </h4>
            <p className="text-xs sm:text-sm text-stone-400 mt-1.5 max-w-md mx-auto">
              {habits.length === 0
                ? 'Plant your very first daily habit (like morning mindfulness, reading, or drinking water) to watch it sprout and flourish in the shared garden soil.'
                : 'Plant a new seed or switch categories to view your habits.'}
            </p>
            <button
              onClick={onOpenNewHabit}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-emerald-950/80 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>{habits.length === 0 ? 'Plant Your First Habit' : 'Plant a Habit'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
