export type HabitCategory =
  | 'health'
  | 'mind'
  | 'productivity'
  | 'fitness'
  | 'creativity'
  | 'rest'
  | 'learning'
  | 'nature';

export type GardenZoneId = 'wellness' | 'productivity' | 'mindfulness' | 'creativity';

export interface GardenZone {
  id: GardenZoneId;
  name: string;
  shortName: string;
  tagline: string;
  icon: string;
  categories: HabitCategory[];
  themeColor: string;
  badgeClass: string;
  borderClass: string;
  headerBg: string;
  soilClass: string;
  glowColor: string;
  defaultCategory: HabitCategory;
  defaultSpeciesId: string;
}

export type PlantType =
  | 'flower'
  | 'succulent'
  | 'bonsai'
  | 'tree'
  | 'fern'
  | 'bamboo'
  | 'lotus'
  | 'berry'
  | 'lavender'
  | 'sunflower'
  | 'cactus'
  | 'mushroom'
  | 'mythic';

export type PlantRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type WeatherType = 'sunny' | 'golden' | 'rain' | 'night';

export type GardenLayout = 'meadow' | 'terraces' | 'zen' | 'conservatory';

export interface GardenDecorConfig {
  fountain: boolean;
  lantern: boolean;
  trellis: boolean;
  birdbath: boolean;
  wildflowers: boolean;
  butterflies: boolean;
}

export interface PlantSpecies {
  id: string;
  name: string;
  botanicalName: string;
  type: PlantType;
  rarity: PlantRarity;
  description: string;
  lore: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bloomColor: string;
  unlockRequirement: {
    type: 'level' | 'streak' | 'totalWaterings' | 'habitsCount' | 'default';
    value: number;
    label: string;
  };
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  category: HabitCategory;
  zoneId?: GardenZoneId;
  plantSpeciesId: string;
  targetPerDay: number;
  unit: string;
  color: string;
  icon: string;
  createdAt: string;
  streak: number;
  bestStreak: number;
  totalCompletions: number;
  history: Record<string, number>; // 'YYYY-MM-DD': completion count
  lastWateredDate?: string;
}

export interface GardenState {
  level: number;
  xp: number;
  nextLevelXp: number;
  sunlight: number;
  waterDrops: number;
  weather: WeatherType;
  layout: GardenLayout;
  decor: GardenDecorConfig;
  soundEnabled: boolean;
  unlockedSpeciesIds: string[];
  lastActiveDate: string;
}

export interface GardenAchievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'growth' | 'streaks' | 'botany' | 'mastery';
  progress: number;
  target: number;
  unlocked: boolean;
  unlockedAt?: string;
  rewardSunlight: number;
}

export interface BotanistAdvice {
  botanistMessage: string;
  vitalityTip: string;
  gardenAffirmation: string;
  recommendedFocus: string;
}
