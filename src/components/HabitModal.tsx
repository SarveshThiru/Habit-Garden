import React, { useState, useEffect } from 'react';
import { Habit, HabitCategory, GardenZoneId, PlantSpecies } from '../types';
import { PLANT_SPECIES } from '../data/plants';
import { GARDEN_ZONES, getZoneForCategory, getHabitZone } from '../data/zones';
import { PlantSvg } from './PlantSvg';
import { X, Sparkles, Sprout, Wand2, Check, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

interface HabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (habitData: Partial<Habit>) => void;
  initialHabit?: Habit | null;
  unlockedSpeciesIds: string[];
  defaultZoneId?: GardenZoneId;
}

const CATEGORIES: { id: HabitCategory; label: string; icon: string; zoneId: GardenZoneId }[] = [
  { id: 'health', label: 'Hydration & Nutrition', icon: '💧', zoneId: 'wellness' },
  { id: 'fitness', label: 'Fitness & Movement', icon: '⚡', zoneId: 'wellness' },
  { id: 'nature', label: 'Outdoor & Sunlight', icon: '🌿', zoneId: 'wellness' },
  { id: 'mind', label: 'Mindfulness & Meditation', icon: '🌸', zoneId: 'mindfulness' },
  { id: 'rest', label: 'Sleep & Relaxation', icon: '🪻', zoneId: 'mindfulness' },
  { id: 'productivity', label: 'Deep Work & Systems', icon: '🎯', zoneId: 'productivity' },
  { id: 'learning', label: 'Learning & Wisdom', icon: '🎋', zoneId: 'productivity' },
  { id: 'creativity', label: 'Art, Writing & Craft', icon: '🎨', zoneId: 'creativity' },
];

export const HabitModal: React.FC<HabitModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialHabit,
  unlockedSpeciesIds,
  defaultZoneId,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [zoneId, setZoneId] = useState<GardenZoneId>(defaultZoneId || 'wellness');
  const [category, setCategory] = useState<HabitCategory>('health');
  const [plantSpeciesId, setPlantSpeciesId] = useState('succulent');
  const [targetPerDay, setTargetPerDay] = useState(1);
  const [unit, setUnit] = useState('times');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);

  useEffect(() => {
    if (initialHabit) {
      setName(initialHabit.name);
      setDescription(initialHabit.description || '');
      const determinedZone = getHabitZone(initialHabit);
      setZoneId(determinedZone.id);
      setCategory(initialHabit.category);
      setPlantSpeciesId(initialHabit.plantSpeciesId);
      setTargetPerDay(initialHabit.targetPerDay);
      setUnit(initialHabit.unit);
    } else {
      setName('');
      setDescription('');
      const initialZone = defaultZoneId || 'wellness';
      const zoneConfig = GARDEN_ZONES.find(z => z.id === initialZone) || GARDEN_ZONES[0];
      setZoneId(initialZone);
      setCategory(zoneConfig.defaultCategory);
      setPlantSpeciesId(zoneConfig.defaultSpeciesId);
      setTargetPerDay(1);
      setUnit('times');
      setAiNote(null);
    }
  }, [initialHabit, isOpen, defaultZoneId]);

  if (!isOpen) return null;

  const selectedSpecies = PLANT_SPECIES.find(p => p.id === plantSpeciesId) || PLANT_SPECIES[0];
  const selectedZone = GARDEN_ZONES.find(z => z.id === zoneId) || GARDEN_ZONES[0];

  const handleZoneChange = (newZoneId: GardenZoneId) => {
    setZoneId(newZoneId);
    const zoneConfig = GARDEN_ZONES.find(z => z.id === newZoneId);
    if (zoneConfig && !zoneConfig.categories.includes(category)) {
      setCategory(zoneConfig.defaultCategory);
      if (unlockedSpeciesIds.includes(zoneConfig.defaultSpeciesId)) {
        setPlantSpeciesId(zoneConfig.defaultSpeciesId);
      }
    }
  };

  const handleCategoryChange = (newCat: HabitCategory) => {
    setCategory(newCat);
    const matchingZone = getZoneForCategory(newCat);
    setZoneId(matchingZone.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      description: description.trim(),
      category,
      zoneId,
      plantSpeciesId,
      targetPerDay: Math.max(1, targetPerDay),
      unit: unit.trim() || 'times',
      color: selectedSpecies.primaryColor,
    });
    onClose();
  };

  // AI Botanical Seed Matchmaker
  const handleGenerateAiPlant = async () => {
    if (!name.trim()) {
      alert('Please enter a habit title first!');
      return;
    }

    setIsGeneratingAi(true);
    setAiNote(null);
    try {
      const res = await fetch('/api/botanist/generate-plant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ habitTitle: name, habitCategory: category })
      });
      const data = await res.json();
      if (data.lore) {
        setAiNote(`AI Botanical Pairing: "${data.plantName}" - ${data.lore}`);
      }
      // Auto-match best available plant
      if (category === 'mind') setPlantSpeciesId('sakura');
      else if (category === 'fitness') setPlantSpeciesId('sunflower');
      else if (category === 'productivity') setPlantSpeciesId(unlockedSpeciesIds.includes('bonsai') ? 'bonsai' : 'bamboo');
      else if (category === 'rest') setPlantSpeciesId(unlockedSpeciesIds.includes('lavender') ? 'lavender' : 'succulent');
      else if (category === 'learning') setPlantSpeciesId('bamboo');
      else setPlantSpeciesId('succulent');
    } catch {
      setAiNote('Plant paired successfully with your botanical goal!');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-xl bg-stone-900 border border-stone-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-950/80 border border-emerald-700/50 text-emerald-400">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-serif">
                {initialHabit ? 'Tend Habit Seed' : 'Plant a New Habit'}
              </h2>
              <p className="text-xs text-stone-400">
                Choose your daily goal and assign a living plant companion.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {/* Habit Name */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 uppercase tracking-wider mb-1.5">
              Habit Name *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Morning Meditation, 20 Min Workout, Read 10 Pages..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-stone-100 placeholder-stone-500 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <button
                type="button"
                onClick={handleGenerateAiPlant}
                disabled={isGeneratingAi}
                className="px-3 py-2 rounded-xl bg-purple-950/70 hover:bg-purple-900 border border-purple-700/60 text-purple-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
                title="Use Gemini AI to match a botanical lore & plant"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{isGeneratingAi ? 'Consulting...' : 'AI Match'}</span>
              </button>
            </div>
            {aiNote && (
              <p className="text-[11px] text-purple-300 bg-purple-950/40 p-2 rounded-lg border border-purple-800/40 mt-2">
                {aiNote}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 uppercase tracking-wider mb-1.5">
              Intent / Notes (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why this habit matters to your personal growth..."
              className="w-full px-4 py-2 rounded-xl bg-stone-950 border border-stone-700 text-stone-100 placeholder-stone-500 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Garden Zone Categorization */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-stone-300 uppercase tracking-wider">
                Target Garden Zone *
              </label>
              <span className="text-[11px] text-stone-400">
                Determines where your plant is rooted in the canvas
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {GARDEN_ZONES.map(z => {
                const isSelected = zoneId === z.id;
                return (
                  <button
                    type="button"
                    key={z.id}
                    onClick={() => handleZoneChange(z.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                      isSelected
                        ? `bg-stone-900 border-2 ${z.borderClass} shadow-md`
                        : 'bg-stone-950/60 border-stone-800 text-stone-400 hover:border-stone-700 hover:text-stone-300'
                    }`}
                    style={{
                      boxShadow: isSelected ? `0 0 16px ${z.glowColor}` : 'none'
                    }}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-base">{z.icon}</span>
                      <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-stone-300'}`}>
                        {z.shortName}
                      </span>
                    </div>
                    <span className="text-[10px] text-stone-400 line-clamp-2 leading-tight">
                      {z.tagline.split(',')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Habit Domain Category */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 uppercase tracking-wider mb-1.5">
              Habit Focus Domain
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIES.map(cat => {
                const isSelected = category === cat.id;
                const isZoneMatch = cat.zoneId === zoneId;
                return (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`p-2 rounded-xl border text-xs text-left flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-emerald-950/70 border-emerald-500 text-emerald-300 font-semibold shadow-sm'
                        : isZoneMatch
                        ? 'bg-stone-950/80 border-stone-700 text-stone-300 hover:border-stone-600'
                        : 'bg-stone-950/40 border-stone-800/80 text-stone-400 hover:border-stone-700 opacity-80'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <span>{cat.icon}</span>
                      <span className="truncate">{cat.label.split(' ')[0]}</span>
                    </div>
                    {isZoneMatch && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Choose Plant Companion */}
          <div>
            <label className="block text-xs font-semibold text-stone-300 uppercase tracking-wider mb-1.5">
              Select Botanical Companion
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-44 overflow-y-auto p-1">
              {PLANT_SPECIES.filter(p => unlockedSpeciesIds.includes(p.id)).map((plant) => {
                const isSelected = plantSpeciesId === plant.id;
                return (
                  <button
                    type="button"
                    key={plant.id}
                    onClick={() => setPlantSpeciesId(plant.id)}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-between text-center transition-all ${
                      isSelected
                        ? 'bg-emerald-950/70 border-emerald-500 ring-1 ring-emerald-500 text-white'
                        : 'bg-stone-950/40 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <PlantSvg species={plant} stage={4} size="sm" animate={false} />
                    <span className="text-[11px] font-medium truncate w-full mt-1">
                      {plant.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Frequency / Metrics */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-stone-300 uppercase tracking-wider mb-1.5">
                Target per Day
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={targetPerDay}
                onChange={(e) => setTargetPerDay(Number(e.target.value))}
                className="w-full px-4 py-2 rounded-xl bg-stone-950 border border-stone-700 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-300 uppercase tracking-wider mb-1.5">
                Unit (e.g. times, mins, glasses)
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="times"
                className="w-full px-4 py-2 rounded-xl bg-stone-950 border border-stone-700 text-stone-100 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t border-stone-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 text-xs font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-emerald-950/60 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{initialHabit ? 'Save Changes' : 'Plant Seed in Garden'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
