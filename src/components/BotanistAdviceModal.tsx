import React from 'react';
import { BotanistAdvice, Habit, GardenState } from '../types';
import { Sparkles, X, Sprout, Heart, Compass, RefreshCw, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

interface BotanistAdviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  advice: BotanistAdvice | null;
  isLoading: boolean;
  onRefreshAdvice: () => void;
  gardenState: GardenState;
  habits: Habit[];
}

export const BotanistAdviceModal: React.FC<BotanistAdviceModalProps> = ({
  isOpen,
  onClose,
  advice,
  isLoading,
  onRefreshAdvice,
  gardenState,
  habits,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-xl bg-stone-900 border border-emerald-800/60 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-gradient-to-r from-emerald-950/80 via-stone-900 to-teal-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-900/60 border border-emerald-500/50 text-emerald-300 shadow-md">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white font-serif">
                  Sage, Master Botanist
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-900/60 text-emerald-300 border border-emerald-600/50">
                  AI Sanctuary Guide
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Personalized garden insights, mindful advice, and botanical encouragement.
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

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin" />
                <Sparkles className="w-6 h-6 text-emerald-400 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="text-sm font-semibold text-stone-200">
                Listening to the Rustling Leaves...
              </div>
              <p className="text-xs text-stone-400 max-w-xs">
                Sage is analyzing your botanical growth and synthesizing thoughtful guidance.
              </p>
            </div>
          ) : advice ? (
            <div className="space-y-4 animate-in fade-in duration-300">
              {/* Botanist Message Bubble */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-stone-900 to-stone-900 border border-emerald-800/40 shadow-inner">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-2">
                  <MessageSquare className="w-4 h-4" />
                  <span>Sanctuary Message</span>
                </div>
                <p className="text-sm text-stone-100 leading-relaxed">
                  {advice.botanistMessage}
                </p>
              </div>

              {/* Vitality Tip Card */}
              <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
                  <Sparkles className="w-4 h-4" />
                  <span>Vitality & Growth Habit Principle</span>
                </div>
                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  {advice.vitalityTip}
                </p>
              </div>

              {/* Botanical Affirmation Quote */}
              <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-800/40 text-center space-y-1">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-purple-400">
                  <Heart className="w-3.5 h-3.5 fill-purple-400/30" />
                  <span>Today's Garden Affirmation</span>
                </div>
                <p className="text-xs sm:text-sm text-purple-200 font-serif italic">
                  "{advice.gardenAffirmation}"
                </p>
              </div>

              {/* Recommended Focus */}
              {advice.recommendedFocus && (
                <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-800/40 flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-900/40 text-amber-400 shrink-0">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-amber-300/80 font-medium">Recommended Botanical Focus</div>
                    <div className="text-xs sm:text-sm font-bold text-amber-100">{advice.recommendedFocus}</div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="text-xs text-stone-400">
                Click refresh below to consult Sage for personal botanical wisdom.
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-stone-800 bg-stone-950/60 flex items-center justify-between">
          <div className="text-xs text-stone-400">
            Garden Level: <span className="text-emerald-400 font-bold">{gardenState.level}</span> •{' '}
            <span>{habits.length} Habits Cultivated</span>
          </div>

          <button
            onClick={onRefreshAdvice}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Consult Botanist</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
