import React, { useState } from 'react';
import { PlantSpecies, PlantRarity } from '../types';
import { PLANT_SPECIES } from '../data/plants';
import { PlantSvg } from './PlantSvg';
import { X, Lock, CheckCircle2, Sparkles, BookOpen, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PlantAlmanacModalProps {
  isOpen: boolean;
  onClose: () => void;
  unlockedSpeciesIds: string[];
  onSelectForHabit?: (species: PlantSpecies) => void;
  gardenLevel: number;
}

export const PlantAlmanacModal: React.FC<PlantAlmanacModalProps> = ({
  isOpen,
  onClose,
  unlockedSpeciesIds,
  onSelectForHabit,
  gardenLevel,
}) => {
  const [selectedPlant, setSelectedPlant] = useState<PlantSpecies>(PLANT_SPECIES[0]);
  const [previewStage, setPreviewStage] = useState<number>(5);

  if (!isOpen) return null;

  const isUnlocked = (plant: PlantSpecies) => unlockedSpeciesIds.includes(plant.id);

  const rarityColors: Record<PlantRarity, { text: string; bg: string; border: string }> = {
    common: { text: 'text-emerald-400', bg: 'bg-emerald-950/60', border: 'border-emerald-700/50' },
    rare: { text: 'text-cyan-400', bg: 'bg-cyan-950/60', border: 'border-cyan-700/50' },
    epic: { text: 'text-purple-400', bg: 'bg-purple-950/60', border: 'border-purple-700/50' },
    legendary: { text: 'text-amber-400', bg: 'bg-amber-950/60', border: 'border-amber-700/50' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-4xl max-h-[90vh] bg-stone-900 border border-stone-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-950/80 border border-emerald-700/50 text-emerald-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white font-serif">
                Botanical Almanac & Nursery
              </h2>
              <p className="text-xs text-stone-400">
                Discover rare flora species, unlock botanical milestones, and choose companions for your habits.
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

        {/* Content Body: Two column layout on larger screens */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-stone-800">
          {/* Left: Plant Catalog Grid */}
          <div className="md:col-span-7 p-5 overflow-y-auto max-h-[550px] space-y-4">
            <div className="flex items-center justify-between text-xs text-stone-400 mb-2">
              <span>{unlockedSpeciesIds.length} of {PLANT_SPECIES.length} Species Discovered</span>
              <span>Garden Level: {gardenLevel}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PLANT_SPECIES.map((plant) => {
                const unlocked = isUnlocked(plant);
                const isSelected = selectedPlant.id === plant.id;
                const rarityStyle = rarityColors[plant.rarity];

                return (
                  <button
                    key={plant.id}
                    onClick={() => setSelectedPlant(plant)}
                    className={`relative p-3 rounded-2xl border text-left flex flex-col items-center justify-between transition-all duration-200 ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-950/40 shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-500'
                        : 'border-stone-800 bg-stone-950/40 hover:border-stone-700 hover:bg-stone-800/40'
                    }`}
                  >
                    {/* Rarity Tag */}
                    <div className="w-full flex items-center justify-between text-[10px]">
                      <span className={`px-1.5 py-0.5 rounded-full uppercase font-bold border ${rarityStyle.bg} ${rarityStyle.border} ${rarityStyle.text}`}>
                        {plant.rarity}
                      </span>
                      {!unlocked && <Lock className="w-3 h-3 text-stone-500" />}
                    </div>

                    {/* Plant Preview */}
                    <div className="my-2">
                      <PlantSvg
                        species={plant}
                        stage={unlocked ? 5 : 1}
                        size="sm"
                        animate={false}
                        className={!unlocked ? 'opacity-40 grayscale' : ''}
                      />
                    </div>

                    {/* Plant Name */}
                    <div className="w-full text-center">
                      <div className="text-xs font-semibold text-stone-200 truncate">
                        {plant.name}
                      </div>
                      <div className="text-[10px] text-stone-500 truncate italic">
                        {plant.botanicalName}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Plant Showcase & Lore */}
          <div className="md:col-span-5 p-6 bg-stone-950/70 flex flex-col justify-between">
            <div>
              {/* Plant Header */}
              <div className="flex items-center justify-between">
                <div>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase border ${rarityColors[selectedPlant.rarity].bg} ${rarityColors[selectedPlant.rarity].border} ${rarityColors[selectedPlant.rarity].text}`}>
                    {selectedPlant.rarity} Flora
                  </span>
                  <h3 className="text-xl font-bold text-white mt-1.5 font-serif">
                    {selectedPlant.name}
                  </h3>
                  <p className="text-xs text-stone-400 italic font-mono">
                    {selectedPlant.botanicalName}
                  </p>
                </div>

                {isUnlocked(selectedPlant) ? (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-700/50 px-2 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-amber-400 bg-amber-950/60 border border-amber-700/50 px-2 py-1 rounded-full">
                    <Lock className="w-3.5 h-3.5" /> Locked
                  </span>
                )}
              </div>

              {/* Large Plant Viewer with Interactive Growth Stage Slider */}
              <div className="my-4 p-4 rounded-2xl bg-stone-900/90 border border-stone-800 flex flex-col items-center justify-center">
                <PlantSvg
                  species={selectedPlant}
                  stage={previewStage}
                  size="lg"
                  animate={true}
                  isWateredToday={true}
                />

                {/* Stage selector */}
                <div className="w-full mt-3 pt-3 border-t border-stone-800 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px] text-stone-400">
                    <span>Growth Preview</span>
                    <span className="text-emerald-400 font-semibold">Stage {previewStage}/6</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="6"
                    value={previewStage}
                    onChange={(e) => setPreviewStage(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-stone-800 rounded-lg"
                  />
                </div>
              </div>

              {/* Lore & Botanical description */}
              <div className="space-y-2 text-xs text-stone-300">
                <p className="leading-relaxed">
                  {selectedPlant.description}
                </p>
                <div className="p-3 rounded-xl bg-stone-900/60 border border-stone-800 text-stone-400 italic leading-relaxed">
                  "{selectedPlant.lore}"
                </div>
              </div>

              {/* Unlock condition requirement */}
              {!isUnlocked(selectedPlant) && (
                <div className="mt-4 p-3 rounded-xl bg-amber-950/40 border border-amber-700/50 text-amber-300 text-xs flex items-center gap-2">
                  <Lock className="w-4 h-4 shrink-0" />
                  <div>
                    <div className="font-semibold">Unlock Requirement</div>
                    <div className="text-[11px] text-amber-200/80">{selectedPlant.unlockRequirement.label}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Select for new habit button */}
            {onSelectForHabit && (
              <div className="mt-6 pt-4 border-t border-stone-800">
                <button
                  disabled={!isUnlocked(selectedPlant)}
                  onClick={() => {
                    onSelectForHabit(selectedPlant);
                    onClose();
                  }}
                  className={`w-full py-2.5 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${
                    isUnlocked(selectedPlant)
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/60 active:scale-95'
                      : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Plant {selectedPlant.name} Seed</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
