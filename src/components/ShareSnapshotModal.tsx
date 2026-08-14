import React, { useState, useEffect, useRef } from 'react';
import { toPng, toBlob } from 'html-to-image';
import { Habit, GardenState } from '../types';
import { gardenAudio } from '../utils/audio';
import {
  X,
  Share2,
  Download,
  Copy,
  Check,
  Sparkles,
  Camera,
  RefreshCw,
  ExternalLink,
  Flame,
  Droplet,
  Sprout,
  Image as ImageIcon,
  MessageCircle,
  Twitter,
  Linkedin,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ShareSnapshotModalProps {
  isOpen: boolean;
  onClose: () => void;
  habits: Habit[];
  gardenState: GardenState;
}

export const ShareSnapshotModal: React.FC<ShareSnapshotModalProps> = ({
  isOpen,
  onClose,
  habits,
  gardenState
}) => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(true);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [includeWatermark, setIncludeWatermark] = useState(true);

  const thrivingCount = habits.filter(h => (h.history[gardenState.lastActiveDate] || 0) >= h.targetPerDay).length;
  const maxStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak), 0) : 0;
  const bloomingCount = habits.filter(h => (h.totalCompletions >= 15 || h.streak >= 7)).length;

  const shareText = `🌿 Check out my living Habit Garden! Currently at Level ${gardenState.level} with ${habits.length} thriving plant species and a ${maxStreak}-day streak. Cultivating daily mindfulness and personal willpower.`;
  const shareUrl = typeof window !== 'undefined' ? window.location.origin : 'https://habitgarden.app';

  const generateSnapshot = async () => {
    setIsGenerating(true);
    setStatusMessage(null);
    try {
      const node = document.getElementById('living-garden-sanctuary');
      if (!node) {
        throw new Error('Garden canvas element not found');
      }

      // Small delay to ensure all animations/DOM are stable
      await new Promise(resolve => setTimeout(resolve, 300));

      const filter = (domNode: HTMLElement) => {
        // Exclude specific temporary controls or decor dropdowns if open during capture
        if (domNode.classList && domNode.classList.contains('no-export')) {
          return false;
        }
        return true;
      };

      const dataUrl = await toPng(node, {
        quality: 0.98,
        pixelRatio: 2,
        cacheBust: true,
        skipFonts: true,
        fontEmbedCSS: '',
        filter: filter as any,
        style: {
          borderRadius: '24px',
        }
      });

      const blob = await toBlob(node, {
        quality: 0.98,
        pixelRatio: 2,
        cacheBust: true,
        skipFonts: true,
        fontEmbedCSS: '',
        filter: filter as any
      });

      setImageSrc(dataUrl);
      setImageBlob(blob);
      gardenAudio.playGrowthSparkle();
    } catch (err) {
      console.error('Failed to generate snapshot:', err);
      setStatusMessage('Unable to capture garden image. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      generateSnapshot();
    } else {
      setImageSrc(null);
      setImageBlob(null);
      setCopiedText(false);
      setCopiedImage(false);
      setStatusMessage(null);
    }
  }, [isOpen]);

  // Web Share API with File payload
  const handleNativeShare = async () => {
    if (!navigator.share) {
      setStatusMessage('Web Share is not supported on this browser. Use copy or download buttons below.');
      return;
    }

    try {
      if (imageBlob && navigator.canShare) {
        const file = new File([imageBlob], `habit-garden-level-${gardenState.level}.png`, {
          type: 'image/png'
        });

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'My Habit Garden Sanctuary',
            text: shareText,
            files: [file]
          });
          showNotification('Snapshot shared successfully!');
          return;
        }
      }

      // Fallback share without file if file sharing not supported
      await navigator.share({
        title: 'My Habit Garden Sanctuary',
        text: shareText,
        url: shareUrl
      });
      showNotification('Garden link shared successfully!');
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Error sharing:', err);
        setStatusMessage('Could not complete share action.');
      }
    }
  };

  // Copy Image directly to Clipboard
  const handleCopyImage = async () => {
    if (!imageBlob) return;
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        const item = new ClipboardItem({ 'image/png': imageBlob });
        await navigator.clipboard.write([item]);
        setCopiedImage(true);
        showNotification('Snapshot image copied to clipboard! Ready to paste.');
        setTimeout(() => setCopiedImage(false), 3000);
      } else {
        throw new Error('ClipboardItem not supported');
      }
    } catch (err) {
      console.warn('Clipboard image write failed, falling back to download:', err);
      handleDownload();
    }
  };

  // Copy Text Caption & Link
  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setCopiedText(true);
      showNotification('Garden summary text copied to clipboard!');
      setTimeout(() => setCopiedText(false), 3000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  // Download High-Res Image
  const handleDownload = () => {
    if (!imageSrc) return;
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().slice(0, 10);
    link.download = `habit-garden-lvl${gardenState.level}-${timestamp}.png`;
    link.href = imageSrc;
    link.click();
    showNotification('Snapshot downloaded in high resolution!');
  };

  // Social Sharing Web Intent Links
  const handleSocialShare = (platform: 'twitter' | 'whatsapp' | 'linkedin' | 'reddit' | 'facebook') => {
    const encodedText = encodeURIComponent(shareText);
    const encodedUrl = encodeURIComponent(shareUrl);
    let url = '';

    switch (platform) {
      case 'twitter':
        url = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}&hashtags=HabitGarden,Mindfulness,Habits`;
        break;
      case 'whatsapp':
        url = `https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}`;
        break;
      case 'linkedin':
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
        break;
      case 'reddit':
        url = `https://reddit.com/submit?url=${encodedUrl}&title=${encodeURIComponent(`My Habit Garden Sanctuary (Level ${gardenState.level})`)}`;
        break;
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
    }

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const showNotification = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-4xl bg-stone-900 border border-emerald-800/60 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto text-stone-100 max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 shadow-md">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold font-serif text-stone-100 flex items-center gap-2">
                <span>Garden Snapshot</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950 text-emerald-400 border border-emerald-600/40">
                  HD Quality
                </span>
              </h3>
              <p className="text-xs text-stone-400">
                Capture, download, or share your living sanctuary with the world.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={generateSnapshot}
              disabled={isGenerating}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-stone-100 transition-colors disabled:opacity-50"
              title="Retake snapshot"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Notification Toast */}
          <AnimatePresence>
            {statusMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="px-4 py-2.5 rounded-xl bg-emerald-950/90 border border-emerald-500/70 text-emerald-200 text-xs sm:text-sm font-medium flex items-center justify-between shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
                <button
                  onClick={() => setStatusMessage(null)}
                  className="text-stone-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Image Preview Container */}
          <div className="relative rounded-2xl border border-stone-700/80 bg-stone-950/90 overflow-hidden shadow-inner flex items-center justify-center min-h-[280px] sm:min-h-[380px] group">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center p-12 text-center space-y-3">
                <div className="relative w-14 h-14">
                  <div className="w-14 h-14 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Camera className="w-5 h-5 text-emerald-400 animate-pulse" />
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-stone-200">Composing Botanical Snapshot...</h4>
                  <p className="text-xs text-stone-400 mt-1">Rendering high-resolution foliage, sky, and flora.</p>
                </div>
              </div>
            ) : imageSrc ? (
              <div className="relative w-full h-full flex flex-col items-center">
                <img
                  src={imageSrc}
                  alt="Habit Garden Sanctuary Snapshot"
                  className="w-full h-auto max-h-[440px] object-contain rounded-2xl transition-transform duration-300"
                />

                {/* Overlay Statistics Ribbon */}
                <div className="absolute bottom-3 inset-x-3 sm:inset-x-6 px-4 py-2 rounded-xl bg-stone-950/85 backdrop-blur-md border border-white/10 flex items-center justify-between text-xs text-stone-300 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <Sprout className="w-3.5 h-3.5" />
                      <span>Level {gardenState.level}</span>
                    </div>
                    <span className="text-stone-600">|</span>
                    <div className="flex items-center gap-1 text-amber-400">
                      <Flame className="w-3.5 h-3.5" />
                      <span>{maxStreak}d Streak</span>
                    </div>
                    <span className="text-stone-600 hidden sm:inline">|</span>
                    <div className="hidden sm:flex items-center gap-1 text-cyan-300">
                      <Droplet className="w-3.5 h-3.5" />
                      <span>{thrivingCount}/{habits.length} Watered</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-stone-400 font-serif italic">
                    Habit Garden Sanctuary
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-stone-400 text-sm">
                No preview available. Click retake above.
              </div>
            )}
          </div>

          {/* Primary Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Native Web Share Sheet */}
            <button
              onClick={handleNativeShare}
              disabled={isGenerating || !imageSrc}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-semibold shadow-lg shadow-emerald-950/80 transition-all active:scale-95 disabled:opacity-50"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Snapshot</span>
            </button>

            {/* Copy Image to Clipboard */}
            <button
              onClick={handleCopyImage}
              disabled={isGenerating || !imageSrc}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-sm font-semibold transition-all active:scale-95 disabled:opacity-50"
            >
              {copiedImage ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">Copied Image!</span>
                </>
              ) : (
                <>
                  <ImageIcon className="w-4 h-4 text-purple-400" />
                  <span>Copy Image</span>
                </>
              )}
            </button>

            {/* Download High-Res PNG */}
            <button
              onClick={handleDownload}
              disabled={isGenerating || !imageSrc}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-sm font-semibold transition-all active:scale-95 disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-cyan-400" />
              <span>Download PNG</span>
            </button>
          </div>

          {/* Social Platforms & Direct Sharing Intent Links */}
          <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800/80 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-300">
              <span>Share directly to social media & messaging:</span>
              <button
                onClick={handleCopyText}
                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedText ? 'Caption Copied!' : 'Copy Caption'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* X / Twitter */}
              <button
                onClick={() => handleSocialShare('twitter')}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs font-medium text-stone-200 transition-all active:scale-95"
              >
                <Twitter className="w-4 h-4 text-sky-400 fill-sky-400/20" />
                <span>X (Twitter)</span>
              </button>

              {/* WhatsApp */}
              <button
                onClick={() => handleSocialShare('whatsapp')}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs font-medium text-stone-200 transition-all active:scale-95"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 fill-emerald-400/20" />
                <span>WhatsApp</span>
              </button>

              {/* LinkedIn */}
              <button
                onClick={() => handleSocialShare('linkedin')}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs font-medium text-stone-200 transition-all active:scale-95"
              >
                <Linkedin className="w-4 h-4 text-blue-400 fill-blue-400/20" />
                <span>LinkedIn</span>
              </button>

              {/* Reddit */}
              <button
                onClick={() => handleSocialShare('reddit')}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-xs font-medium text-stone-200 transition-all active:scale-95"
              >
                <Send className="w-4 h-4 text-orange-400" />
                <span>Reddit</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-stone-950 border-t border-stone-800/80 flex items-center justify-between text-xs text-stone-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>High-DPI rendering captures exact foliage, lighting, and stage states</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
