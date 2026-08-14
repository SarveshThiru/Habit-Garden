import { PlantSpecies } from '../types';

export const PLANT_SPECIES: PlantSpecies[] = [
  {
    id: 'sakura',
    name: 'Blossoming Cherry',
    botanicalName: 'Prunus Serenity',
    type: 'flower',
    rarity: 'common',
    description: 'Delicate pink petals that flourish with mindful habits and calm reflection.',
    lore: 'Said to catch the gentle breezes of peace, this tree unfurls soft blossoms whenever you take time to breathe.',
    primaryColor: '#ec4899',
    secondaryColor: '#f472b6',
    accentColor: '#fb7185',
    bloomColor: '#fbcfe8',
    unlockRequirement: {
      type: 'default',
      value: 0,
      label: 'Starter Plant'
    }
  },
  {
    id: 'succulent',
    name: 'Emerald Jade Succulent',
    botanicalName: 'Crassula Hydrata',
    type: 'succulent',
    rarity: 'common',
    description: 'Thick, plump rosette leaves that hold life-giving moisture and quiet resilience.',
    lore: 'Native to sunlit cliffs, it thrives on steady daily sips and consistent modest care.',
    primaryColor: '#10b981',
    secondaryColor: '#34d399',
    accentColor: '#6ee7b7',
    bloomColor: '#a7f3d0',
    unlockRequirement: {
      type: 'default',
      value: 0,
      label: 'Starter Plant'
    }
  },
  {
    id: 'sunflower',
    name: 'Solar Helianthus',
    botanicalName: 'Helianthus Vitalis',
    type: 'sunflower',
    rarity: 'common',
    description: 'Towers upward with radiant golden petals that follow every ray of physical energy.',
    lore: 'Its golden face turns toward movement, celebrating every step, stretch, and workout.',
    primaryColor: '#eab308',
    secondaryColor: '#facc15',
    accentColor: '#f59e0b',
    bloomColor: '#fef08a',
    unlockRequirement: {
      type: 'default',
      value: 0,
      label: 'Starter Plant'
    }
  },
  {
    id: 'bamboo',
    name: 'Zen Evergreen Bamboo',
    botanicalName: 'Phyllostachys Sapientia',
    type: 'bamboo',
    rarity: 'common',
    description: 'Elegantly segmented emerald culms representing flexibility and expanding knowledge.',
    lore: 'Bends with the wind but never breaks. Its hollow stalk creates space for wisdom to settle.',
    primaryColor: '#15803d',
    secondaryColor: '#22c55e',
    accentColor: '#86efac',
    bloomColor: '#bbf7d0',
    unlockRequirement: {
      type: 'default',
      value: 0,
      label: 'Starter Plant'
    }
  },
  {
    id: 'lavender',
    name: 'Royal Twilight Lavender',
    botanicalName: 'Lavandula Somnus',
    type: 'lavender',
    rarity: 'rare',
    description: 'Aromatic violet spires that release a soothing mist when you prioritize deep rest.',
    lore: 'Distills the indigo tones of twilight into fragrant blossoms that lull restless minds to slumber.',
    primaryColor: '#8b5cf6',
    secondaryColor: '#a78bfa',
    accentColor: '#c084fc',
    bloomColor: '#e9d5ff',
    unlockRequirement: {
      type: 'level',
      value: 2,
      label: 'Reach Garden Level 2'
    }
  },
  {
    id: 'bonsai',
    name: 'Ancient Juniper Bonsai',
    botanicalName: 'Juniperus Focus',
    type: 'bonsai',
    rarity: 'rare',
    description: 'A miniature ancient tree pruned with precision through intentional deep focus.',
    lore: 'Each twisted pine needle honors a moment of undisturbed work in a noisy world.',
    primaryColor: '#047857',
    secondaryColor: '#059669',
    accentColor: '#d97706',
    bloomColor: '#34d399',
    unlockRequirement: {
      type: 'streak',
      value: 3,
      label: 'Achieve a 3-Day Habit Streak'
    }
  },
  {
    id: 'lotus',
    name: 'Sacred Moon Lotus',
    botanicalName: 'Nelumbo Serenitatis',
    type: 'lotus',
    rarity: 'rare',
    description: 'Floats serenely atop shimmering waters, opening its pristine petals to the morning sun.',
    lore: 'Emerges unblemished from the murkiest depths, symbolizing clarity born of daily meditation.',
    primaryColor: '#06b6d4',
    secondaryColor: '#38bdf8',
    accentColor: '#e0e7ff',
    bloomColor: '#cffafe',
    unlockRequirement: {
      type: 'totalWaterings',
      value: 10,
      label: 'Water Habits 10 Times'
    }
  },
  {
    id: 'berry',
    name: 'Wild Ruby Bramble',
    botanicalName: 'Rubus Vitalitas',
    type: 'berry',
    rarity: 'rare',
    description: 'Juicy, glowing ruby berries laden with vitamins and nourishing life energy.',
    lore: 'Bears sweetest fruit when the body is nourished with wholesome meals and pure water.',
    primaryColor: '#e11d48',
    secondaryColor: '#f43f5e',
    accentColor: '#fda4af',
    bloomColor: '#ffe4e6',
    unlockRequirement: {
      type: 'level',
      value: 3,
      label: 'Reach Garden Level 3'
    }
  },
  {
    id: 'fern',
    name: 'Silver Moon Fern',
    botanicalName: 'Athyrium Nocturna',
    type: 'fern',
    rarity: 'epic',
    description: 'Intricate silver-tipped frills that unfurl under starlight with mindful reflection.',
    lore: 'Leaves shimmer in the dark like written words on parchment, thriving when you journal your journey.',
    primaryColor: '#0284c7',
    secondaryColor: '#38bdf8',
    accentColor: '#94a3b8',
    bloomColor: '#bae6fd',
    unlockRequirement: {
      type: 'streak',
      value: 7,
      label: 'Achieve a 7-Day Habit Streak'
    }
  },
  {
    id: 'cactus',
    name: 'Starlight Crystal Saguaro',
    botanicalName: 'Carnegiea Lumina',
    type: 'cactus',
    rarity: 'epic',
    description: 'Majestic desert sentinel crowned with glowing crystalline nocturnal flowers.',
    lore: 'Stands firm through harsh heat and digital noise, rewarding stillness with rare nocturnal blooms.',
    primaryColor: '#0d9488',
    secondaryColor: '#14b8a6',
    accentColor: '#f59e0b',
    bloomColor: '#99f6e4',
    unlockRequirement: {
      type: 'totalWaterings',
      value: 25,
      label: 'Water Habits 25 Times'
    }
  },
  {
    id: 'mushroom',
    name: 'Bioluminescent Spore Shroom',
    botanicalName: 'Mycena Phosphoria',
    type: 'mushroom',
    rarity: 'epic',
    description: 'Glows in the shaded understory, sparking novel ideas and artistic breakthroughs.',
    lore: 'Connects to a vast hidden mycorrhizal network of boundless imagination and creative flow.',
    primaryColor: '#7c3aed',
    secondaryColor: '#a855f7',
    accentColor: '#c084fc',
    bloomColor: '#f3e8ff',
    unlockRequirement: {
      type: 'level',
      value: 5,
      label: 'Reach Garden Level 5'
    }
  },
  {
    id: 'mythic',
    name: 'Cosmic World Tree',
    botanicalName: 'Arbor Aeterna',
    type: 'mythic',
    rarity: 'legendary',
    description: 'A legendary sapling whose canopy holds constellations and whose roots touch the core.',
    lore: 'The ultimate botanical embodiment of disciplined mastery. Its leaves hum with cosmic harmony.',
    primaryColor: '#d97706',
    secondaryColor: '#f59e0b',
    accentColor: '#6366f1',
    bloomColor: '#fef3c7',
    unlockRequirement: {
      type: 'streak',
      value: 14,
      label: 'Achieve a 14-Day Habit Streak'
    }
  }
];

export const PLANT_SPECIES_MAP = new Map(PLANT_SPECIES.map(p => [p.id, p]));
