import React from 'react';
import { GardenAchievement } from '../types';
import { Trophy, X, CheckCircle2, Flame, Sprout, Flower2, CloudRain, Crown, Layers, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  achievements: GardenAchievement[];
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  onClose,
  achievements,
}) => {
  if (!isOpen) return null;

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sprout': return <Sprout className="w-5 h-5 text-emerald-400" />;
      case 'Flame': return <Flame className="w-5 h-5 text-amber-400 fill-amber-400/20" />;
      case 'Flower2': return <Flower2 className="w-5 h-5 text-pink-400" />;
      case 'CloudRain': return <CloudRain className="w-5 h-5 text-cyan-400" />;
      case 'Crown': return <Crown className="w-5 h-5 text-yellow-400" />;
      case 'Layers': return <Layers className="w-5 h-5 text-purple-400" />;
      default: return <Trophy className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-xl bg-stone-900 border border-stone-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-950/60 border border-amber-600/40 text-amber-400">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white font-serif">
                  Botanical Milestones & Achievements
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-950/80 text-amber-300 border border-amber-600/50">
                  {unlockedCount}/{achievements.length} Claimed
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Unlock honors by nurturing consistency, streaks, and plant diversity.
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

        {/* List Body */}
        <div className="p-6 overflow-y-auto space-y-3">
          {achievements.map((ach) => {
            const percentage = Math.min(100, Math.round((ach.progress / ach.target) * 100));

            return (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                  ach.unlocked
                    ? 'bg-emerald-950/20 border-emerald-800/40'
                    : 'bg-stone-950/50 border-stone-800 opacity-80'
                }`}
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <div
                    className={`p-3 rounded-2xl border flex items-center justify-center shrink-0 ${
                      ach.unlocked
                        ? 'bg-emerald-900/40 border-emerald-600/50'
                        : 'bg-stone-900 border-stone-800'
                    }`}
                  >
                    {getIcon(ach.icon)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-stone-100 truncate">
                        {ach.title}
                      </h4>
                      {ach.unlocked && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-700/50 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Unlocked
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {ach.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="flex-1 bg-stone-900 rounded-full h-1.5 overflow-hidden border border-stone-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            ach.unlocked
                              ? 'bg-emerald-400'
                              : 'bg-gradient-to-r from-amber-500 to-emerald-400'
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-stone-400 shrink-0">
                        {Math.min(ach.progress, ach.target)}/{ach.target}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-950/60 border border-amber-700/40 text-amber-300 text-xs font-semibold">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    +{ach.rewardSunlight} Sun
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-stone-800 bg-stone-950/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
