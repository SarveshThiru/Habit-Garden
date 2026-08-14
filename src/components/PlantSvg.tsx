import React from 'react';
import { PlantSpecies } from '../types';

interface PlantSvgProps {
  species: PlantSpecies;
  stage: number; // 0 to 6
  isWateredToday?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  animate?: boolean;
}

export const PlantSvg: React.FC<PlantSvgProps> = ({
  species,
  stage,
  isWateredToday = false,
  size = 'md',
  className = '',
  animate = true,
}) => {
  const primary = species.primaryColor || '#10b981';
  const secondary = species.secondaryColor || '#34d399';
  const accent = species.accentColor || '#fb7185';
  const bloom = species.bloomColor || '#fbcfe8';

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-28 h-28',
    lg: 'w-40 h-40',
    xl: 'w-56 h-56'
  };

  // Seed / Stage 0
  if (stage === 0) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${sizeClasses[size]} ${className} ${animate ? 'transition-transform duration-500 hover:scale-105' : ''}`}
        aria-label={`${species.name} Seed`}
      >
        {/* Soil mound */}
        <ellipse cx="50" cy="85" rx="35" ry="10" fill="#451a03" opacity="0.8" />
        <ellipse cx="50" cy="83" rx="28" ry="7" fill="#78350f" />
        {/* Seed */}
        <ellipse cx="50" cy="78" rx="7" ry="5" fill="#a16207" />
        <path d="M47 76 Q50 72 53 76" stroke="#ca8a04" strokeWidth="1.5" fill="none" />
        {/* Subtle glow dot */}
        <circle cx="50" cy="77" r="2" fill={secondary} opacity="0.6" className="animate-pulse" />
      </svg>
    );
  }

  // Sprout / Stage 1
  if (stage === 1) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${sizeClasses[size]} ${className} ${animate ? 'transition-transform duration-500 hover:scale-105' : ''}`}
        aria-label={`${species.name} Sprout`}
      >
        <ellipse cx="50" cy="86" rx="32" ry="9" fill="#451a03" opacity="0.8" />
        <ellipse cx="50" cy="84" rx="26" ry="6" fill="#78350f" />
        {/* Tiny Stem */}
        <path d="M50 84 Q50 68 50 62" stroke="#15803d" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* Left Sprout Leaf */}
        <path d="M50 64 C42 62 38 52 46 56 C50 58 50 64 50 64 Z" fill={primary} />
        {/* Right Sprout Leaf */}
        <path d="M50 64 C58 62 62 52 54 56 C50 58 50 64 50 64 Z" fill={secondary} />
        {/* Water dew drop */}
        {isWateredToday && (
          <circle cx="48" cy="54" r="2" fill="#38bdf8" className="animate-bounce" />
        )}
      </svg>
    );
  }

  // Seedling / Stage 2
  if (stage === 2) {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${sizeClasses[size]} ${className} ${animate ? 'transition-transform duration-500 hover:scale-105' : ''}`}
        aria-label={`${species.name} Seedling`}
      >
        <ellipse cx="50" cy="88" rx="34" ry="8" fill="#451a03" opacity="0.8" />
        <ellipse cx="50" cy="86" rx="28" ry="6" fill="#78350f" />
        {/* Stem */}
        <path d="M50 86 Q49 65 50 48" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* Lower Leaves */}
        <path d="M50 72 C36 70 34 58 46 64 Z" fill={primary} />
        <path d="M50 68 C64 66 66 54 54 60 Z" fill={secondary} />
        {/* Upper Leaves */}
        <path d="M50 52 C38 46 40 36 48 42 Z" fill={primary} />
        <path d="M50 50 C62 44 60 34 52 40 Z" fill={secondary} />
        {/* Tiny top bud */}
        <circle cx="50" cy="46" r="3.5" fill={accent} />
        {isWateredToday && (
          <circle cx="43" cy="42" r="2" fill="#38bdf8" />
        )}
      </svg>
    );
  }

  // Species-specific rich rendering for Stages 3, 4, 5, 6
  return (
    <div className={`relative inline-flex items-center justify-center ${sizeClasses[size]} ${className}`}>
      {/* Golden / Mythic Aura for Stage 6 */}
      {stage >= 6 && (
        <div 
          className="absolute inset-0 rounded-full blur-md opacity-40 animate-pulse pointer-events-none"
          style={{ background: `radial-gradient(circle, ${accent} 0%, ${bloom} 70%, transparent 100%)` }}
        />
      )}

      <svg
        viewBox="0 0 120 120"
        className={`w-full h-full ${animate ? 'transition-all duration-700 hover:scale-105' : ''}`}
        aria-label={`${species.name} - Stage ${stage}`}
      >
        {/* Base Pot / Soil Mound */}
        <ellipse cx="60" cy="104" rx="42" ry="10" fill="#381a07" opacity="0.6" />
        <ellipse cx="60" cy="101" rx="36" ry="8" fill="#582a10" />
        
        {/* RENDER BY PLANT TYPE */}
        {species.type === 'flower' && (
          <g className="origin-bottom">
            {/* Stem */}
            <path
              d="M60 101 Q58 75 60 50"
              stroke="#15803d"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Foliage leaves */}
            <path d="M59 85 C40 82 34 68 52 74 Z" fill={primary} />
            <path d="M61 75 C79 72 85 58 67 64 Z" fill={secondary} />
            <path d="M59 65 C44 60 42 48 54 54 Z" fill={primary} />
            
            {/* Stage 3: Small buds */}
            {stage === 3 && (
              <g transform="translate(60, 48)">
                <ellipse cx="0" cy="0" rx="7" ry="9" fill={accent} />
                <ellipse cx="0" cy="-2" rx="4" ry="6" fill={bloom} />
              </g>
            )}

            {/* Stage 4: Opening Blossom */}
            {stage === 4 && (
              <g transform="translate(60, 45)">
                <circle cx="-7" cy="-5" r="7" fill={secondary} />
                <circle cx="7" cy="-5" r="7" fill={secondary} />
                <circle cx="0" cy="-10" r="8" fill={primary} />
                <circle cx="-5" cy="5" r="7" fill={accent} />
                <circle cx="5" cy="5" r="7" fill={accent} />
                <circle cx="0" cy="0" r="6" fill="#fef08a" />
              </g>
            )}

            {/* Stage 5 & 6: Full Glorious Blossom */}
            {stage >= 5 && (
              <g transform="translate(60, 40)" className={stage >= 6 ? 'filter drop-shadow-md' : ''}>
                {/* Petals */}
                <path d="M0 0 C-18 -18 -22 5 0 0 Z" fill={bloom} />
                <path d="M0 0 C18 -18 22 5 0 0 Z" fill={bloom} />
                <path d="M0 0 C-18 18 -5 24 0 0 Z" fill={primary} />
                <path d="M0 0 C18 18 5 24 0 0 Z" fill={primary} />
                <path d="M0 0 C-22 -5 -15 -24 0 0 Z" fill={accent} />
                <path d="M0 0 C22 -5 15 -24 0 0 Z" fill={accent} />
                <path d="M0 0 C0 -26 12 -22 0 0 Z" fill={secondary} />
                <path d="M0 0 C0 -26 -12 -22 0 0 Z" fill={secondary} />
                
                {/* Secondary inner petals */}
                <circle cx="-6" cy="-6" r="6" fill={primary} opacity="0.9" />
                <circle cx="6" cy="-6" r="6" fill={primary} opacity="0.9" />
                <circle cx="-6" cy="6" r="6" fill={accent} opacity="0.9" />
                <circle cx="6" cy="6" r="6" fill={accent} opacity="0.9" />
                
                {/* Center pistil */}
                <circle cx="0" cy="0" r="7" fill="#fbbf24" />
                <circle cx="0" cy="0" r="4" fill="#f59e0b" />
                
                {/* Golden Stamens */}
                <circle cx="-2" cy="-2" r="1.5" fill="#fef08a" />
                <circle cx="2" cy="-2" r="1.5" fill="#fef08a" />
                <circle cx="0" cy="2" r="1.5" fill="#fef08a" />
              </g>
            )}
          </g>
        )}

        {/* SUCCULENT */}
        {species.type === 'succulent' && (
          <g className="origin-bottom">
            {/* Clay pot */}
            <path d="M42 101 L46 112 L74 112 L78 101 Z" fill="#b45309" />
            <ellipse cx="60" cy="101" rx="19" ry="4" fill="#d97706" />

            {/* Rosette leaves layers */}
            {/* Outer layer */}
            <path d="M60 96 C35 94 30 76 60 86 Z" fill="#047857" />
            <path d="M60 96 C85 94 90 76 60 86 Z" fill="#047857" />
            <path d="M60 96 C42 106 32 90 56 90 Z" fill="#065f46" />
            <path d="M60 96 C78 106 88 90 64 90 Z" fill="#065f46" />

            {/* Mid layer */}
            <path d="M60 92 C40 82 42 66 60 76 Z" fill={primary} />
            <path d="M60 92 C80 82 78 66 60 76 Z" fill={primary} />
            <path d="M60 92 C50 70 70 70 60 88 Z" fill={secondary} />

            {/* Upper tight rosette */}
            {stage >= 4 && (
              <>
                <path d="M60 84 C48 76 52 60 60 70 Z" fill={secondary} />
                <path d="M60 84 C72 76 68 60 60 70 Z" fill={secondary} />
                <ellipse cx="60" cy="72" rx="6" ry="9" fill={accent} />
                <ellipse cx="60" cy="70" rx="3" ry="5" fill={bloom} />
              </>
            )}

            {/* Stage 5+ Flower Spike */}
            {stage >= 5 && (
              <g>
                <path d="M60 72 Q68 50 64 35" stroke="#059669" strokeWidth="2.5" fill="none" />
                <circle cx="64" cy="35" r="5" fill={accent} />
                <circle cx="67" cy="40" r="4" fill={bloom} />
                <circle cx="61" cy="44" r="3.5" fill={accent} />
              </g>
            )}
          </g>
        )}

        {/* SUNFLOWER */}
        {species.type === 'sunflower' && (
          <g className="origin-bottom">
            <path d="M60 101 Q62 65 60 38" stroke="#15803d" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            {/* Broad Sun leaves */}
            <path d="M60 82 C32 78 28 62 55 68 Z" fill="#16a34a" />
            <path d="M60 68 C88 64 92 48 65 54 Z" fill="#22c55e" />
            <path d="M60 52 C38 46 36 34 56 42 Z" fill="#16a34a" />

            {/* Sunflower Head */}
            {stage === 3 && (
              <circle cx="60" cy="36" r="10" fill="#ca8a04" />
            )}

            {stage >= 4 && (
              <g transform="translate(60, 36)">
                {/* 12 Radiant Golden Petals */}
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
                  <ellipse
                    key={i}
                    cx="0"
                    cy="-18"
                    rx={stage >= 5 ? 5.5 : 4}
                    ry={stage >= 5 ? 12 : 8}
                    fill={i % 2 === 0 ? primary : secondary}
                    transform={`rotate(${deg})`}
                  />
                ))}
                {/* Big Seed Center */}
                <circle cx="0" cy="0" r={stage >= 5 ? 14 : 10} fill="#78350f" />
                <circle cx="0" cy="0" r={stage >= 5 ? 11 : 8} fill="#451a03" />
                {/* Seed spiral texture */}
                <circle cx="-3" cy="-3" r="1.5" fill="#ca8a04" />
                <circle cx="3" cy="-3" r="1.5" fill="#ca8a04" />
                <circle cx="0" cy="3" r="1.5" fill="#ca8a04" />
                <circle cx="-4" cy="2" r="1" fill="#ca8a04" />
                <circle cx="4" cy="2" r="1" fill="#ca8a04" />
              </g>
            )}
          </g>
        )}

        {/* BAMBOO */}
        {species.type === 'bamboo' && (
          <g className="origin-bottom">
            {/* Main Culm 1 */}
            <path d="M52 101 L52 30" stroke={primary} strokeWidth="6" strokeLinecap="round" />
            {/* Culm Rings */}
            <line x1="48" y1="85" x2="56" y2="85" stroke="#14532d" strokeWidth="2" />
            <line x1="48" y1="68" x2="56" y2="68" stroke="#14532d" strokeWidth="2" />
            <line x1="48" y1="50" x2="56" y2="50" stroke="#14532d" strokeWidth="2" />
            <line x1="48" y1="35" x2="56" y2="35" stroke="#14532d" strokeWidth="2" />

            {/* Second Culm */}
            <path d="M68 101 L68 42" stroke={secondary} strokeWidth="4.5" strokeLinecap="round" />
            <line x1="65" y1="80" x2="71" y2="80" stroke="#166534" strokeWidth="1.5" />
            <line x1="65" y1="62" x2="71" y2="62" stroke="#166534" strokeWidth="1.5" />
            <line x1="65" y1="46" x2="71" y2="46" stroke="#166534" strokeWidth="1.5" />

            {/* Bamboo Leaves */}
            <path d="M52 68 C35 62 25 50 40 54 Z" fill={accent} />
            <path d="M52 50 C28 42 22 30 38 36 Z" fill={accent} />
            <path d="M52 35 C32 24 30 12 46 20 Z" fill={bloom} />
            
            <path d="M68 62 C85 58 95 48 80 52 Z" fill={accent} />
            <path d="M68 46 C90 40 98 28 82 34 Z" fill={bloom} />
            
            {stage >= 5 && (
              <>
                <path d="M52 28 C60 15 75 10 65 24 Z" fill={secondary} />
                <circle cx="52" cy="20" r="3" fill="#a7f3d0" className="animate-pulse" />
              </>
            )}
          </g>
        )}

        {/* BONSAI */}
        {species.type === 'bonsai' && (
          <g className="origin-bottom">
            {/* Ceramic Bonsai Tray */}
            <path d="M30 98 L36 108 L84 108 L90 98 Z" fill="#334155" />
            <ellipse cx="60" cy="98" rx="30" ry="4" fill="#475569" />
            
            {/* Gnarled Trunk */}
            <path
              d="M58 98 Q50 82 62 68 Q75 56 60 44 Q52 38 56 32"
              stroke="#78350f"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />
            {/* Branch Right */}
            <path d="M62 68 Q78 64 82 58" stroke="#78350f" strokeWidth="4" strokeLinecap="round" fill="none" />
            {/* Branch Left */}
            <path d="M58 52 Q40 48 36 42" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" fill="none" />

            {/* Pine Needle Clouds */}
            {/* Right foliage pad */}
            <ellipse cx="82" cy="56" rx="14" ry="7" fill={primary} />
            <ellipse cx="80" cy="54" rx="10" ry="5" fill={secondary} />
            
            {/* Left foliage pad */}
            <ellipse cx="36" cy="40" rx="12" ry="6" fill={primary} />
            <ellipse cx="38" cy="38" rx="8" ry="4" fill={secondary} />

            {/* Crown Top pad */}
            <ellipse cx="56" cy="28" rx="18" ry="9" fill={primary} />
            <ellipse cx="56" cy="25" rx="14" ry="6" fill={secondary} />
            <ellipse cx="56" cy="23" rx="8" ry="4" fill={bloom} />

            {stage >= 5 && (
              <circle cx="56" cy="20" r="2.5" fill="#fef08a" className="animate-ping" />
            )}
          </g>
        )}

        {/* LAVENDER */}
        {species.type === 'lavender' && (
          <g className="origin-bottom">
            {/* Multiple slender stalks */}
            <path d="M60 101 L60 30" stroke="#15803d" strokeWidth="2.5" />
            <path d="M54 101 Q48 70 46 36" stroke="#16a34a" strokeWidth="2" />
            <path d="M66 101 Q72 70 74 36" stroke="#16a34a" strokeWidth="2" />

            {/* Base slender foliage */}
            <path d="M58 85 C40 82 38 72 50 78 Z" fill="#22c55e" />
            <path d="M62 82 C80 80 82 70 70 76 Z" fill="#22c55e" />

            {/* Lavender Floral Spires */}
            {/* Center Spire */}
            {[28, 34, 40, 46, 52, 58].map((y, i) => (
              <g key={`c-${i}`}>
                <ellipse cx="57" cy={y} rx="5" ry="3" fill={primary} />
                <ellipse cx="63" cy={y} rx="5" ry="3" fill={secondary} />
                <ellipse cx="60" cy={y - 2} rx="4" ry="2.5" fill={bloom} />
              </g>
            ))}

            {/* Left Spire */}
            {[34, 40, 46, 52].map((y, i) => (
              <g key={`l-${i}`}>
                <ellipse cx="44" cy={y} rx="4" ry="2.5" fill={primary} />
                <ellipse cx="49" cy={y} rx="4" ry="2.5" fill={secondary} />
              </g>
            ))}

            {/* Right Spire */}
            {[34, 40, 46, 52].map((y, i) => (
              <g key={`r-${i}`}>
                <ellipse cx="71" cy={y} rx="4" ry="2.5" fill={primary} />
                <ellipse cx="76" cy={y} rx="4" ry="2.5" fill={secondary} />
              </g>
            ))}

            {stage >= 5 && (
              <ellipse cx="60" cy="24" rx="4" ry="4" fill={accent} className="animate-pulse" />
            )}
          </g>
        )}

        {/* LOTUS */}
        {species.type === 'lotus' && (
          <g className="origin-bottom">
            {/* Water ripples */}
            <ellipse cx="60" cy="98" rx="42" ry="7" fill="#0891b2" opacity="0.4" />
            <ellipse cx="60" cy="98" rx="32" ry="5" fill="#06b6d4" opacity="0.6" />
            {/* Floating Lily Pad */}
            <ellipse cx="40" cy="95" rx="22" ry="6" fill="#059669" />
            <path d="M40 95 L50 93" stroke="#047857" strokeWidth="1.5" />

            {/* Lotus Petal Layers */}
            <g transform="translate(60, 75)">
              {/* Outer Cyan/Teal Petals */}
              <path d="M0 10 C-30 -10 -25 -30 0 -15 Z" fill={primary} />
              <path d="M0 10 C30 -10 25 -30 0 -15 Z" fill={primary} />
              
              {/* Mid Layer */}
              <path d="M0 12 C-20 -15 -15 -38 0 -22 Z" fill={secondary} />
              <path d="M0 12 C20 -15 15 -38 0 -22 Z" fill={secondary} />
              
              {/* Center Crown */}
              <path d="M0 14 C-10 -20 0 -45 0 -28 Z" fill={bloom} />
              <path d="M0 14 C10 -20 0 -45 0 -28 Z" fill={bloom} />
              
              {/* Golden Core */}
              <circle cx="0" cy="-5" r="6" fill="#fbbf24" />
              <circle cx="0" cy="-5" r="3" fill="#f59e0b" />
            </g>
          </g>
        )}

        {/* FALLBACK / OTHER SPECIES (BERRY, FERN, CACTUS, MUSHROOM, MYTHIC) */}
        {['berry', 'fern', 'cactus', 'mushroom', 'mythic'].includes(species.type) && (
          <g className="origin-bottom">
            {/* Sturdy mystical trunk / stem */}
            <path
              d="M60 101 Q56 70 60 45"
              stroke={primary}
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
            {/* Foliage / mushroom cap / canopy */}
            <ellipse cx="60" cy="45" rx="34" ry="24" fill={secondary} />
            <ellipse cx="60" cy="40" rx="26" ry="18" fill={primary} />
            <ellipse cx="60" cy="35" rx="16" ry="10" fill={bloom} />
            
            {/* Fruit / Crystals / Glowing spots */}
            <circle cx="48" cy="42" r="5" fill={accent} />
            <circle cx="72" cy="42" r="5" fill={accent} />
            <circle cx="60" cy="24" r="6" fill={bloom} />
            <circle cx="40" cy="52" r="4" fill={accent} />
            <circle cx="80" cy="52" r="4" fill={accent} />
          </g>
        )}

        {/* WATER DROPLET / VITALITY SPARKLE IF WATERED TODAY */}
        {isWateredToday && (
          <g className="animate-bounce">
            <circle cx="34" cy="30" r="3" fill="#38bdf8" />
            <path d="M34 25 Q32 28 34 30 Q36 28 34 25 Z" fill="#38bdf8" />
            <circle cx="86" cy="34" r="2.5" fill="#38bdf8" />
          </g>
        )}

        {/* SPARKLES FOR BLOOM / STAGE 5+ */}
        {stage >= 5 && (
          <g className="animate-pulse">
            <polygon points="25,20 27,24 31,25 27,26 25,30 23,26 19,25 23,24" fill="#fef08a" />
            <polygon points="95,22 97,25 100,26 97,27 95,30 93,27 90,26 93,25" fill="#fef08a" />
          </g>
        )}
      </svg>
    </div>
  );
};
