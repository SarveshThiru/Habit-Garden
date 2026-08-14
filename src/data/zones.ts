import { HabitCategory, GardenZoneId, GardenZone } from '../types';

export const GARDEN_ZONES: GardenZone[] = [
  {
    id: 'wellness',
    name: 'Wellness & Vitality Zone',
    shortName: 'Wellness',
    tagline: 'Physical health, hydration, and natural bodily movement',
    icon: '🌿',
    categories: ['health', 'fitness', 'nature'],
    themeColor: '#10b981',
    badgeClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50',
    borderClass: 'border-emerald-700/50',
    headerBg: 'from-emerald-950/90 via-emerald-900/40 to-stone-900/80',
    soilClass: 'from-[#1e3323] via-[#2a4430] to-[#17261a]',
    glowColor: 'rgba(16, 185, 129, 0.15)',
    defaultCategory: 'health',
    defaultSpeciesId: 'succulent'
  },
  {
    id: 'productivity',
    name: 'Productivity & Focus Zone',
    shortName: 'Productivity',
    tagline: 'Deep work sessions, intellectual discipline, and systems',
    icon: '⚡',
    categories: ['productivity', 'learning'],
    themeColor: '#eab308',
    badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-500/50',
    borderClass: 'border-amber-700/50',
    headerBg: 'from-amber-950/90 via-amber-900/40 to-stone-900/80',
    soilClass: 'from-[#382b13] via-[#4d3a1a] to-[#261d0d]',
    glowColor: 'rgba(234, 179, 8, 0.15)',
    defaultCategory: 'productivity',
    defaultSpeciesId: 'bamboo'
  },
  {
    id: 'mindfulness',
    name: 'Mindfulness & Serenity Zone',
    shortName: 'Mindfulness',
    tagline: 'Meditation, calm breathing, quiet reflection, and restorative rest',
    icon: '🌸',
    categories: ['mind', 'rest'],
    themeColor: '#ec4899',
    badgeClass: 'bg-pink-950/80 text-pink-300 border-pink-500/50',
    borderClass: 'border-pink-700/50',
    headerBg: 'from-pink-950/90 via-pink-900/40 to-stone-900/80',
    soilClass: 'from-[#331c28] via-[#472537] to-[#24131c]',
    glowColor: 'rgba(236, 72, 153, 0.15)',
    defaultCategory: 'mind',
    defaultSpeciesId: 'sakura'
  },
  {
    id: 'creativity',
    name: 'Creativity & Studio Zone',
    shortName: 'Creativity',
    tagline: 'Artistic creation, expressive writing, music, and craft',
    icon: '🎨',
    categories: ['creativity'],
    themeColor: '#8b5cf6',
    badgeClass: 'bg-purple-950/80 text-purple-300 border-purple-500/50',
    borderClass: 'border-purple-700/50',
    headerBg: 'from-purple-950/90 via-purple-900/40 to-stone-900/80',
    soilClass: 'from-[#2b1b3b] via-[#3d2454] to-[#1e1329]',
    glowColor: 'rgba(139, 92, 246, 0.15)',
    defaultCategory: 'creativity',
    defaultSpeciesId: 'bonsai'
  }
];

export const GARDEN_ZONE_MAP = new Map<GardenZoneId, GardenZone>(
  GARDEN_ZONES.map(zone => [zone.id, zone])
);

export function getZoneForCategory(category: HabitCategory): GardenZone {
  const found = GARDEN_ZONES.find(z => z.categories.includes(category));
  return found || GARDEN_ZONES[0];
}

export function getHabitZone(habit: { category: HabitCategory; zoneId?: GardenZoneId }): GardenZone {
  if (habit.zoneId && GARDEN_ZONE_MAP.has(habit.zoneId)) {
    return GARDEN_ZONE_MAP.get(habit.zoneId)!;
  }
  return getZoneForCategory(habit.category);
}
