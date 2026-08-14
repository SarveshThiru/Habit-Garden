import React, { useState, useEffect, useCallback } from 'react';
import { Habit, GardenState, PlantSpecies, WeatherType, GardenLayout, GardenDecorConfig, BotanistAdvice, GardenAchievement, GardenZoneId } from './types';
import { getInitialHabits, getInitialGardenState, INITIAL_ACHIEVEMENTS } from './data/initialHabits';
import { PLANT_SPECIES, PLANT_SPECIES_MAP } from './data/plants';
import { GardenCanvas } from './components/GardenCanvas';
import { HabitList } from './components/HabitList';
import { HabitModal } from './components/HabitModal';
import { PlantAlmanacModal } from './components/PlantAlmanacModal';
import { PlantDetailModal } from './components/PlantDetailModal';
import { BotanistAdviceModal } from './components/BotanistAdviceModal';
import { AchievementsModal } from './components/AchievementsModal';
import { ShareSnapshotModal } from './components/ShareSnapshotModal';
import { getTodayKey, calculateStreak, getHabitGrowthStage } from './utils/date';
import { gardenAudio } from './utils/audio';
import {
  Sprout,
  Sun,
  Sunrise,
  Moon,
  CloudRain,
  Volume2,
  VolumeX,
  BookOpen,
  Trophy,
  Sparkles,
  Plus,
  Compass,
  CheckCircle2,
  Flame,
  Droplet,
  Camera,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const PRIMARY_STORAGE_KEYS = {
  HABITS: 'habit_garden_habits',
  STATE: 'habit_garden_state',
  ACHIEVEMENTS: 'habit_garden_achievements',
  ADVICE: 'habit_garden_advice'
};

// Legacy keys for backwards compatibility with previous sessions
const LEGACY_STORAGE_KEYS = {
  HABITS: ['habit_garden_habits', 'habit_garden_habits_v3', 'habit_garden_habits_v2', 'habit_garden_habits_v1'],
  STATE: ['habit_garden_state', 'habit_garden_state_v3', 'habit_garden_state_v2', 'habit_garden_state_v1'],
  ACHIEVEMENTS: ['habit_garden_achievements', 'habit_garden_achievements_v3', 'habit_garden_achievements_v2'],
  ADVICE: ['habit_garden_advice', 'habit_garden_advice_v3', 'habit_garden_advice_v2']
};

function loadStoredData<T>(legacyKeys: string[], fallback: T): T {
  for (const key of legacyKeys) {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null && saved !== undefined && saved !== '') {
        const parsed = JSON.parse(saved);
        return parsed;
      }
    } catch {
      // continue searching
    }
  }
  return fallback;
}

export default function App() {
  // State Initialization: Load existing user's garden if exists, or start fresh if new user
  const [habits, setHabits] = useState<Habit[]>(() => {
    return loadStoredData<Habit[]>(LEGACY_STORAGE_KEYS.HABITS, getInitialHabits());
  });

  const [gardenState, setGardenState] = useState<GardenState>(() => {
    const initial = getInitialGardenState();
    const loaded = loadStoredData<Partial<GardenState> | null>(LEGACY_STORAGE_KEYS.STATE, null);
    if (loaded) {
      return {
        ...initial,
        ...loaded,
        layout: loaded.layout || initial.layout,
        decor: {
          ...initial.decor,
          ...(loaded.decor || {})
        }
      };
    }
    return initial;
  });

  const [achievements, setAchievements] = useState<GardenAchievement[]>(() => {
    return loadStoredData<GardenAchievement[]>(LEGACY_STORAGE_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
  });

  const [botanistAdvice, setBotanistAdvice] = useState<BotanistAdvice | null>(() => {
    return loadStoredData<BotanistAdvice | null>(LEGACY_STORAGE_KEYS.ADVICE, null);
  });

  // Modal State
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [selectedZoneForNewHabit, setSelectedZoneForNewHabit] = useState<GardenZoneId | undefined>(undefined);
  const [isAlmanacOpen, setIsAlmanacOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedDetailHabit, setSelectedDetailHabit] = useState<Habit | null>(null);
  const [isBotanistOpen, setIsBotanistOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [isShareSnapshotOpen, setIsShareSnapshotOpen] = useState(false);
  const [isConsultingAi, setIsConsultingAi] = useState(false);
  const [levelUpToast, setLevelUpToast] = useState<{ show: boolean; level: number; unlockedName?: string } | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(PRIMARY_STORAGE_KEYS.HABITS, JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem(PRIMARY_STORAGE_KEYS.STATE, JSON.stringify(gardenState));
  }, [gardenState]);

  useEffect(() => {
    localStorage.setItem(PRIMARY_STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
  }, [achievements]);

  useEffect(() => {
    if (botanistAdvice) {
      localStorage.setItem(PRIMARY_STORAGE_KEYS.ADVICE, JSON.stringify(botanistAdvice));
    }
  }, [botanistAdvice]);

  // Audio ambient toggle sync
  useEffect(() => {
    gardenAudio.toggleAmbient(gardenState.soundEnabled, gardenState.weather);
  }, [gardenState.soundEnabled, gardenState.weather]);

  // Level Up & Species Unlock Evaluator
  const evaluateProgress = useCallback((newXp: number, currentLevel: number, currentUnlocked: string[]) => {
    const xpRequirement = currentLevel * 250;
    if (newXp >= xpRequirement) {
      const nextLevel = currentLevel + 1;
      const leftoverXp = newXp - xpRequirement;
      
      // Check unlocked species for this new level
      const newlyUnlockedSpecies = PLANT_SPECIES.filter(
        p => p.unlockRequirement.type === 'level' && p.unlockRequirement.value <= nextLevel && !currentUnlocked.includes(p.id)
      ).map(p => p.id);

      const allUnlocked = Array.from(new Set([...currentUnlocked, ...newlyUnlockedSpecies]));
      
      gardenAudio.playLevelUp();
      setLevelUpToast({
        show: true,
        level: nextLevel,
        unlockedName: newlyUnlockedSpecies.length > 0 ? PLANT_SPECIES_MAP.get(newlyUnlockedSpecies[0])?.name : undefined
      });

      return {
        level: nextLevel,
        xp: leftoverXp,
        nextLevelXp: nextLevel * 250,
        unlockedSpeciesIds: allUnlocked
      };
    }
    return null;
  }, []);

  // Update achievements check
  const updateAchievementsProgress = useCallback((currentHabits: Habit[], currentLevel: number) => {
    const totalWaterings = currentHabits.reduce((sum, h) => sum + h.totalCompletions, 0);
    const maxStreak = Math.max(0, ...currentHabits.map(h => h.streak));
    const uniqueSpeciesCount = new Set(currentHabits.map(h => h.plantSpeciesId)).size;

    setAchievements(prev => prev.map(ach => {
      let progress = ach.progress;
      if (ach.id === 'first_sprout') progress = totalWaterings;
      else if (ach.id === 'streak_3' || ach.id === 'streak_7') progress = maxStreak;
      else if (ach.id === 'water_25') progress = totalWaterings;
      else if (ach.id === 'master_botanist') progress = currentLevel;
      else if (ach.id === 'variety_garden') progress = uniqueSpeciesCount;

      const isNowUnlocked = progress >= ach.target;
      return {
        ...ach,
        progress,
        unlocked: ach.unlocked || isNowUnlocked
      };
    }));
  }, []);

  // Water / Nourish Habit Action
  const handleWaterHabit = (habitId: string, _event: React.MouseEvent, amount: number = 1) => {
    const today = getTodayKey();

    setHabits(prevHabits => {
      const updated = prevHabits.map(h => {
        if (h.id !== habitId) return h;

        const currentCount = h.history[today] || 0;
        const newCount = currentCount + amount;
        const newHistory = { ...h.history, [today]: newCount };
        
        // Recalculate streak
        const { current: streak, best: bestStreak } = calculateStreak(newHistory, h.targetPerDay);
        const totalCompletions = h.totalCompletions + amount;

        // Sound effect
        gardenAudio.playWaterDrop();
        if (newCount === h.targetPerDay) {
          setTimeout(() => gardenAudio.playGrowthSparkle(), 120);
        }

        return {
          ...h,
          history: newHistory,
          streak,
          bestStreak,
          totalCompletions,
          lastWateredDate: today
        };
      });

      // Update XP & Sunlight
      const xpGain = 35;
      const sunGain = 15;

      setGardenState(prevState => {
        const nextXp = prevState.xp + xpGain;
        const levelCheck = evaluateProgress(nextXp, prevState.level, prevState.unlockedSpeciesIds);

        const newState: GardenState = {
          ...prevState,
          xp: levelCheck ? levelCheck.xp : nextXp,
          level: levelCheck ? levelCheck.level : prevState.level,
          nextLevelXp: levelCheck ? levelCheck.nextLevelXp : prevState.nextLevelXp,
          unlockedSpeciesIds: levelCheck ? levelCheck.unlockedSpeciesIds : prevState.unlockedSpeciesIds,
          sunlight: prevState.sunlight + sunGain,
          waterDrops: prevState.waterDrops + 1,
          lastActiveDate: today
        };

        updateAchievementsProgress(updated, newState.level);
        return newState;
      });

      // Also update currently inspected detail habit if open
      if (selectedDetailHabit && selectedDetailHabit.id === habitId) {
        const found = updated.find(h => h.id === habitId);
        if (found) setSelectedDetailHabit(found);
      }

      return updated;
    });
  };

  // Add or Edit Habit
  const handleSaveHabit = (habitData: Partial<Habit>) => {
    const today = getTodayKey();

    if (editingHabit) {
      setHabits(prev => prev.map(h => {
        if (h.id === editingHabit.id) {
          return {
            ...h,
            ...habitData,
            color: habitData.color || h.color
          } as Habit;
        }
        return h;
      }));
      setEditingHabit(null);
    } else {
      const newHabit: Habit = {
        id: `habit-${Date.now()}`,
        name: habitData.name || 'New Botanical Habit',
        description: habitData.description || '',
        category: habitData.category || 'health',
        plantSpeciesId: habitData.plantSpeciesId || 'succulent',
        targetPerDay: habitData.targetPerDay || 1,
        unit: habitData.unit || 'times',
        color: habitData.color || '#10b981',
        icon: 'Sprout',
        createdAt: today,
        streak: 0,
        bestStreak: 0,
        totalCompletions: 0,
        history: {}
      };

      setHabits(prev => [newHabit, ...prev]);
      gardenAudio.playGrowthSparkle();
    }
  };

  // Delete Habit
  const handleDeleteHabit = (habitId: string) => {
    setHabits(prev => prev.filter(h => h.id !== habitId));
    if (selectedDetailHabit?.id === habitId) {
      setIsDetailOpen(false);
      setSelectedDetailHabit(null);
    }
  };

  // Plant detail selector
  const handleSelectPlant = (habit: Habit) => {
    setSelectedDetailHabit(habit);
    setIsDetailOpen(true);
  };

  // Consult AI Botanist
  const handleConsultBotanist = async () => {
    setIsConsultingAi(true);
    setIsBotanistOpen(true);

    try {
      const habitPayload = habits.map(h => ({
        name: h.name,
        streak: h.streak,
        completedToday: (h.history[getTodayKey()] || 0) >= h.targetPerDay,
        category: h.category,
        stage: getHabitGrowthStage(h.streak, h.totalCompletions)
      }));

      const topStreak = Math.max(0, ...habits.map(h => h.streak));
      const totalWaterings = habits.reduce((sum, h) => sum + h.totalCompletions, 0);

      const res = await fetch('/api/botanist/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habits: habitPayload,
          gardenLevel: gardenState.level,
          totalWaterings,
          activeStreak: topStreak,
          weather: gardenState.weather
        })
      });

      const data = await res.json();
      if (data && data.botanistMessage) {
        setBotanistAdvice(data);
      }
    } catch {
      // Fallback
      setBotanistAdvice({
        botanistMessage: `Welcome to the living sanctuary! Your garden is flourishing at Level ${gardenState.level}. Each gentle sip of water you give your habits strengthens their roots for tomorrow's bright blossom.`,
        vitalityTip: "Small habits practiced consistently each day create profound lifelong growth.",
        gardenAffirmation: "Deep roots withstand all winds.",
        recommendedFocus: habits[0]?.name || "Daily Hydration"
      });
    } finally {
      setIsConsultingAi(false);
    }
  };

  // Weather switch handler
  const handleWeatherChange = (weather: WeatherType) => {
    setGardenState(prev => ({ ...prev, weather }));
  };

  // Layout switch handler
  const handleChangeLayout = (layout: GardenLayout) => {
    setGardenState(prev => ({ ...prev, layout }));
  };

  // Decor toggle handler
  const handleToggleDecor = (key: keyof GardenDecorConfig) => {
    setGardenState(prev => ({
      ...prev,
      decor: {
        ...prev.decor,
        [key]: !prev.decor[key]
      }
    }));
  };

  // Garden-wide Spring Cloudburst watering action (waters all habits)
  const handleWaterAllHabits = () => {
    const today = getTodayKey();

    setHabits(prevHabits => {
      const updated = prevHabits.map(h => {
        const currentCount = h.history[today] || 0;
        const addAmount = currentCount < h.targetPerDay ? (h.targetPerDay - currentCount) : 1;
        const newCount = currentCount + addAmount;
        const newHistory = { ...h.history, [today]: newCount };
        const { current: streak, best: bestStreak } = calculateStreak(newHistory, h.targetPerDay);
        const totalCompletions = h.totalCompletions + addAmount;

        return {
          ...h,
          history: newHistory,
          streak,
          bestStreak,
          totalCompletions,
          lastWateredDate: today
        };
      });

      // Grant EXP & Sunlight for the entire garden
      const xpGain = prevHabits.length * 30;
      const sunGain = prevHabits.length * 12;

      setGardenState(prevState => {
        const nextXp = prevState.xp + xpGain;
        const levelCheck = evaluateProgress(nextXp, prevState.level, prevState.unlockedSpeciesIds);

        const newState: GardenState = {
          ...prevState,
          xp: levelCheck ? levelCheck.xp : nextXp,
          level: levelCheck ? levelCheck.level : prevState.level,
          nextLevelXp: levelCheck ? levelCheck.nextLevelXp : prevState.nextLevelXp,
          unlockedSpeciesIds: levelCheck ? levelCheck.unlockedSpeciesIds : prevState.unlockedSpeciesIds,
          sunlight: prevState.sunlight + sunGain,
          waterDrops: prevState.waterDrops + prevHabits.length,
          lastActiveDate: today
        };

        updateAchievementsProgress(updated, newState.level);
        return newState;
      });

      return updated;
    });
  };

  // Sound toggle handler
  const handleToggleSound = () => {
    setGardenState(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const totalCompletionsToday = habits.filter(h => (h.history[getTodayKey()] || 0) >= h.targetPerDay).length;
  const maxActiveStreak = Math.max(0, ...habits.map(h => h.streak));
  const xpPercent = Math.min(100, Math.round((gardenState.xp / gardenState.nextLevelXp) * 100));

  return (
    <div className="min-h-screen w-full bg-stone-950 text-stone-100 flex flex-col selection:bg-emerald-500 selection:text-stone-950 font-sans">
      {/* Top Main Navigation Bar */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-stone-950/85 border-b border-stone-800/80 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Logo & Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 p-0.5 shadow-lg shadow-emerald-950/60 flex items-center justify-center">
                <div className="w-full h-full bg-stone-950 rounded-[14px] flex items-center justify-center">
                  <Sprout className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white font-serif">
                    Habit Garden
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950/90 text-emerald-300 border border-emerald-700/50">
                    Live Sanctuary
                  </span>
                </div>
                <p className="text-[11px] text-stone-400">
                  Every completed habit nurtures living flora & builds streaks
                </p>
              </div>
            </div>

            {/* Mobile quick actions */}
            <div className="flex md:hidden items-center gap-1.5">
              <button
                onClick={handleToggleSound}
                className="p-2 rounded-xl bg-stone-900 border border-stone-800 text-stone-300"
                title={gardenState.soundEnabled ? 'Mute ambient' : 'Unmute ambient sound'}
              >
                {gardenState.soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-stone-500" />}
              </button>
              <button
                onClick={() => {
                  setEditingHabit(null);
                  setIsHabitModalOpen(true);
                }}
                className="p-2 rounded-xl bg-emerald-600 text-white font-semibold shadow-md"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center / Right Controls & Garden Vitality Stats */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Level & XP Gauge */}
            <div className="flex items-center gap-2.5 bg-stone-900/90 px-3 py-1.5 rounded-2xl border border-stone-800 shadow-inner">
              <div className="w-7 h-7 rounded-xl bg-emerald-950/90 border border-emerald-600/50 flex items-center justify-center text-xs font-bold text-emerald-300">
                L{gardenState.level}
              </div>
              <div className="flex flex-col min-w-[75px] sm:min-w-[90px]">
                <div className="flex items-center justify-between text-[10px] text-stone-400 font-mono">
                  <span>EXP</span>
                  <span className="text-emerald-400 font-semibold">{gardenState.xp}/{gardenState.nextLevelXp}</span>
                </div>
                <div className="w-full bg-stone-800 rounded-full h-1.5 overflow-hidden mt-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                    style={{ width: `${xpPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Sunlight Counter */}
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-950/50 border border-amber-600/40 text-amber-300 text-xs font-semibold shadow-sm"
              title="Sunlight earned from daily consistency"
            >
              <Sun className="w-4 h-4 text-amber-400 fill-amber-400/30" />
              <span>{gardenState.sunlight} Sun</span>
            </div>

            {/* Streak Counter */}
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-orange-950/50 border border-orange-600/40 text-orange-300 text-xs font-semibold shadow-sm"
              title="Current top unbroken streak"
            >
              <Flame className="w-4 h-4 text-orange-400 fill-orange-400/30" />
              <span>{maxActiveStreak}d Streak</span>
            </div>

            {/* Weather Mode Selector */}
            <div className="flex items-center bg-stone-900/90 p-0.5 rounded-2xl border border-stone-800">
              <button
                onClick={() => handleWeatherChange('sunny')}
                className={`p-1.5 rounded-xl transition-all ${
                  gardenState.weather === 'sunny'
                    ? 'bg-amber-950/80 text-amber-400 border border-amber-600/50 shadow-sm'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Sunny Atmosphere"
              >
                <Sun className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleWeatherChange('golden')}
                className={`p-1.5 rounded-xl transition-all ${
                  gardenState.weather === 'golden'
                    ? 'bg-orange-950/80 text-orange-400 border border-orange-600/50 shadow-sm'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Golden Hour"
              >
                <Sunrise className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleWeatherChange('rain')}
                className={`p-1.5 rounded-xl transition-all ${
                  gardenState.weather === 'rain'
                    ? 'bg-cyan-950/80 text-cyan-400 border border-cyan-600/50 shadow-sm'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Rain Atmosphere"
              >
                <CloudRain className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleWeatherChange('night')}
                className={`p-1.5 rounded-xl transition-all ${
                  gardenState.weather === 'night'
                    ? 'bg-indigo-950/80 text-indigo-400 border border-indigo-600/50 shadow-sm'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Starlit Night"
              >
                <Moon className="w-4 h-4" />
              </button>
            </div>

            {/* Ambient Sound Toggle */}
            <button
              onClick={handleToggleSound}
              className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-2xl border text-xs font-medium transition-all ${
                gardenState.soundEnabled
                  ? 'bg-emerald-950/60 border-emerald-600/50 text-emerald-300'
                  : 'bg-stone-900/90 border-stone-800 text-stone-400 hover:text-stone-200'
              }`}
              title={gardenState.soundEnabled ? 'Ambient sound on' : 'Enable relaxing garden ambience'}
            >
              {gardenState.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="text-[11px]">{gardenState.soundEnabled ? 'Audio On' : 'Mute'}</span>
            </button>

            {/* Share Snapshot Button */}
            <button
              onClick={() => setIsShareSnapshotOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
              title="Capture & Share high-definition preview of your garden"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Share Snapshot</span>
            </button>

            {/* Botanical Almanac Button */}
            <button
              onClick={() => setIsAlmanacOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-stone-900 hover:bg-stone-800 border border-stone-700/80 text-stone-200 text-xs font-medium transition-all"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
              <span>Almanac</span>
            </button>

            {/* Achievements Modal Button */}
            <button
              onClick={() => setIsAchievementsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-stone-900 hover:bg-stone-800 border border-stone-700/80 text-stone-200 text-xs font-medium transition-all"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Milestones</span>
            </button>

            {/* AI Botanist Consultation Button */}
            <button
              onClick={handleConsultBotanist}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-purple-900/60 to-indigo-900/60 hover:from-purple-800/80 hover:to-indigo-800/80 border border-purple-600/50 text-purple-200 text-xs font-medium shadow-sm transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Ask Botanist</span>
            </button>
          </div>
        </div>
      </header>

      {/* Level Up Celebration Toast */}
      <AnimatePresence>
        {levelUpToast?.show && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-2xl bg-emerald-900/95 border-2 border-emerald-400 text-white shadow-2xl backdrop-blur-lg flex items-center gap-3"
          >
            <div className="p-2 rounded-xl bg-emerald-800 text-emerald-200 animate-bounce">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase font-bold text-emerald-300 tracking-wider">
                Sanctuary Level Up!
              </div>
              <div className="text-sm font-semibold">
                You reached Garden Level {levelUpToast.level}!
              </div>
              {levelUpToast.unlockedName && (
                <div className="text-xs text-emerald-200">
                  Unlocked new species: <span className="font-bold">{levelUpToast.unlockedName}</span>
                </div>
              )}
            </div>
            <button
              onClick={() => setLevelUpToast(null)}
              className="ml-3 text-xs bg-emerald-800 hover:bg-emerald-700 px-2.5 py-1 rounded-lg"
            >
              Celebrate
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Botanical Garden Visual Sanctuary */}
        <GardenCanvas
          habits={habits}
          weather={gardenState.weather}
          layout={gardenState.layout}
          decor={gardenState.decor}
          onSelectPlant={handleSelectPlant}
          onWaterHabit={handleWaterHabit}
          onWaterAllHabits={handleWaterAllHabits}
          onOpenNewHabit={(zoneId) => {
            setEditingHabit(null);
            setSelectedZoneForNewHabit(zoneId);
            setIsHabitModalOpen(true);
          }}
          onChangeLayout={handleChangeLayout}
          onToggleDecor={handleToggleDecor}
          onOpenShareSnapshot={() => setIsShareSnapshotOpen(true)}
        />

        {/* Botanical Tasks & Daily Habit Tracker */}
        <HabitList
          habits={habits}
          onWaterHabit={handleWaterHabit}
          onEditHabit={(habit) => {
            setEditingHabit(habit);
            setIsHabitModalOpen(true);
          }}
          onDeleteHabit={handleDeleteHabit}
          onOpenNewHabit={() => {
            setEditingHabit(null);
            setSelectedZoneForNewHabit(undefined);
            setIsHabitModalOpen(true);
          }}
          onSelectPlant={handleSelectPlant}
        />

        {/* Quick Sanctuary Wisdom Ribbon */}
        {botanistAdvice && (
          <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-emerald-950/40 via-stone-900 to-teal-950/40 border border-emerald-800/40 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-900/60 border border-emerald-500/50 flex items-center justify-center text-emerald-300 shrink-0">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Sage's Botanical Thought of the Day</span>
                </div>
                <p className="text-xs sm:text-sm text-stone-200 italic mt-0.5">
                  "{botanistAdvice.gardenAffirmation}"
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsBotanistOpen(true)}
              className="shrink-0 px-4 py-2 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 border border-emerald-600/50 text-emerald-200 text-xs font-semibold transition-colors"
            >
              View Full Botanical Counsel
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-stone-800/60 bg-stone-950/80 py-6 px-4 text-center text-xs text-stone-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sprout className="w-4 h-4 text-emerald-500" />
            <span>Habit Garden • Grow personal willpower into living botanical art</span>
          </div>
          <div>
            <span>{totalCompletionsToday} habits hydrated today • {gardenState.unlockedSpeciesIds.length} flora unlocked</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <HabitModal
        isOpen={isHabitModalOpen}
        onClose={() => {
          setIsHabitModalOpen(false);
          setEditingHabit(null);
          setSelectedZoneForNewHabit(undefined);
        }}
        onSave={handleSaveHabit}
        initialHabit={editingHabit}
        unlockedSpeciesIds={gardenState.unlockedSpeciesIds}
        defaultZoneId={selectedZoneForNewHabit}
      />

      <PlantAlmanacModal
        isOpen={isAlmanacOpen}
        onClose={() => setIsAlmanacOpen(false)}
        unlockedSpeciesIds={gardenState.unlockedSpeciesIds}
        gardenLevel={gardenState.level}
        onSelectForHabit={(species: PlantSpecies) => {
          setEditingHabit(null);
          setIsHabitModalOpen(true);
        }}
      />

      <PlantDetailModal
        habit={selectedDetailHabit}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedDetailHabit(null);
        }}
        onWater={handleWaterHabit}
        onEdit={(habit) => {
          setIsDetailOpen(false);
          setEditingHabit(habit);
          setIsHabitModalOpen(true);
        }}
      />

      <BotanistAdviceModal
        isOpen={isBotanistOpen}
        onClose={() => setIsBotanistOpen(false)}
        advice={botanistAdvice}
        isLoading={isConsultingAi}
        onRefreshAdvice={handleConsultBotanist}
        gardenState={gardenState}
        habits={habits}
      />

      <AchievementsModal
        isOpen={isAchievementsOpen}
        onClose={() => setIsAchievementsOpen(false)}
        achievements={achievements}
      />

      <ShareSnapshotModal
        isOpen={isShareSnapshotOpen}
        onClose={() => setIsShareSnapshotOpen(false)}
        habits={habits}
        gardenState={gardenState}
      />
    </div>
  );
}
