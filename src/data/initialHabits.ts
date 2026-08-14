import { Habit, GardenState, GardenAchievement } from '../types';
import { getTodayKey } from '../utils/date';

export function getInitialHabits(): Habit[] {
  const today = getTodayKey();
  
  // Calculate recent dates for realistic initial plant growth
  const getPastDate = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  const day1 = getPastDate(1);
  const day2 = getPastDate(2);
  const day3 = getPastDate(3);
  const day4 = getPastDate(4);
  const day5 = getPastDate(5);

  return [
    {
      id: 'habit-wellness-hydration',
      name: 'Pure Hydration',
      description: 'Drink 2L of water to stay fresh and nourished',
      category: 'health',
      zoneId: 'wellness',
      plantSpeciesId: 'succulent',
      targetPerDay: 1,
      unit: 'times',
      color: '#10b981',
      icon: '💧',
      streak: 5,
      bestStreak: 7,
      totalCompletions: 18,
      history: {
        [today]: 1,
        [day1]: 1,
        [day2]: 1,
        [day3]: 1,
        [day4]: 1,
        [day5]: 1
      },
      createdAt: getPastDate(20),
    },
    {
      id: 'habit-prod-deepwork',
      name: 'Deep Focus Sprint',
      description: '60 minutes of distraction-free intellectual creation',
      category: 'productivity',
      zoneId: 'productivity',
      plantSpeciesId: 'bamboo',
      targetPerDay: 1,
      unit: 'sessions',
      color: '#eab308',
      icon: '⚡',
      streak: 4,
      bestStreak: 5,
      totalCompletions: 14,
      history: {
        [today]: 0,
        [day1]: 1,
        [day2]: 1,
        [day3]: 1,
        [day4]: 1
      },
      createdAt: getPastDate(16),
    },
    {
      id: 'habit-mind-meditation',
      name: 'Serene Mindfulness',
      description: '10 minutes of silent breath observation and inner stillness',
      category: 'mind',
      zoneId: 'mindfulness',
      plantSpeciesId: 'sakura',
      targetPerDay: 1,
      unit: 'times',
      color: '#ec4899',
      icon: '🌸',
      streak: 6,
      bestStreak: 8,
      totalCompletions: 22,
      history: {
        [today]: 1,
        [day1]: 1,
        [day2]: 1,
        [day3]: 1,
        [day4]: 1,
        [day5]: 1
      },
      createdAt: getPastDate(25),
    },
    {
      id: 'habit-creative-craft',
      name: 'Creative Studio Hour',
      description: 'Practice sketching, writing, or musical design',
      category: 'creativity',
      zoneId: 'creativity',
      plantSpeciesId: 'bonsai',
      targetPerDay: 1,
      unit: 'sessions',
      color: '#8b5cf6',
      icon: '🎨',
      streak: 3,
      bestStreak: 4,
      totalCompletions: 11,
      history: {
        [today]: 0,
        [day1]: 1,
        [day2]: 1,
        [day3]: 1
      },
      createdAt: getPastDate(14),
    }
  ];
}

export function getInitialGardenState(): GardenState {
  return {
    level: 1,
    xp: 0,
    nextLevelXp: 100,
    sunlight: 0,
    waterDrops: 0,
    weather: 'sunny',
    layout: 'meadow',
    decor: {
      fountain: true,
      lantern: true,
      trellis: true,
      birdbath: true,
      wildflowers: true,
      butterflies: true
    },
    soundEnabled: false,
    unlockedSpeciesIds: ['succulent', 'sakura', 'sunflower', 'bamboo', 'lavender', 'bonsai'],
    lastActiveDate: getTodayKey()
  };
}

export const INITIAL_ACHIEVEMENTS: GardenAchievement[] = [
  {
    id: 'first_sprout',
    title: 'First Green Sprout',
    description: 'Complete your very first habit watering.',
    icon: 'Sprout',
    category: 'growth',
    progress: 0,
    target: 1,
    unlocked: false,
    rewardSunlight: 20
  },
  {
    id: 'streak_3',
    title: 'Rooted Consistency',
    description: 'Reach a 3-day habit streak.',
    icon: 'Flame',
    category: 'streaks',
    progress: 0,
    target: 3,
    unlocked: false,
    rewardSunlight: 50
  },
  {
    id: 'streak_7',
    title: 'Weekly Bloom',
    description: 'Maintain a 7-day habit streak on any plant.',
    icon: 'Flower2',
    category: 'streaks',
    progress: 0,
    target: 7,
    unlocked: false,
    rewardSunlight: 100
  },
  {
    id: 'water_25',
    title: 'Abundant Rainfall',
    description: 'Complete 25 total habit waterings.',
    icon: 'CloudRain',
    category: 'growth',
    progress: 0,
    target: 25,
    unlocked: false,
    rewardSunlight: 75
  },
  {
    id: 'master_botanist',
    title: 'Master Botanist',
    description: 'Reach Garden Level 5.',
    icon: 'Crown',
    category: 'mastery',
    progress: 1,
    target: 5,
    unlocked: false,
    rewardSunlight: 200
  },
  {
    id: 'variety_garden',
    title: 'Botanical Diversity',
    description: 'Cultivate 4 or more different habit plants in your garden.',
    icon: 'Layers',
    category: 'botany',
    progress: 0,
    target: 4,
    unlocked: false,
    rewardSunlight: 60
  }
];

