export function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPastDays(days: number): string[] {
  const result: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    result.push(formatDateKey(d));
  }
  return result;
}

export function getDisplayDate(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', weekday: 'short' });
}

export function calculateStreak(history: Record<string, number>, targetPerDay: number = 1): { current: number; best: number } {
  const today = getTodayKey();
  const dates = Object.keys(history).sort().reverse();
  
  if (dates.length === 0) return { current: 0, best: 0 };

  // Calculate current streak
  let currentStreak = 0;
  const checkDate = new Date();
  
  // If completed today
  const todayVal = history[today] || 0;
  let isStreakActive = todayVal >= targetPerDay;
  
  if (isStreakActive) {
    currentStreak++;
    checkDate.setDate(checkDate.getDate() - 1);
  } else {
    // Check if completed yesterday
    checkDate.setDate(checkDate.getDate() - 1);
    const yestKey = formatDateKey(checkDate);
    if ((history[yestKey] || 0) >= targetPerDay) {
      isStreakActive = true;
    }
  }

  while (isStreakActive) {
    const key = formatDateKey(checkDate);
    const count = history[key] || 0;
    if (count >= targetPerDay) {
      if (key !== today) currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Calculate best streak across all history
  const allDays = Object.keys(history).sort();
  let bestStreak = 0;
  let tempStreak = 0;
  let prevDate: Date | null = null;

  for (const dayStr of allDays) {
    if ((history[dayStr] || 0) >= targetPerDay) {
      const [y, m, d] = dayStr.split('-').map(Number);
      const curr = new Date(y, m - 1, d);
      
      if (!prevDate) {
        tempStreak = 1;
      } else {
        const diffTime = Math.abs(curr.getTime() - prevDate.getTime());
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          tempStreak++;
        } else {
          tempStreak = 1;
        }
      }
      prevDate = curr;
      if (tempStreak > bestStreak) bestStreak = tempStreak;
    }
  }

  return {
    current: currentStreak,
    best: Math.max(bestStreak, currentStreak)
  };
}

export function getHabitGrowthStage(streak: number, totalCompletions: number): number {
  // Stage 0: Seed (0 completions)
  // Stage 1: Sprout (1-2 completions)
  // Stage 2: Seedling (3-6 completions)
  // Stage 3: Young Plant (7-13 completions)
  // Stage 4: Budding (14-20 completions)
  // Stage 5: Full Bloom (21+ completions or streak >= 7)
  // Stage 6: Radiant Masterpiece (streak >= 14 or total >= 50)
  if (totalCompletions === 0) return 0;
  if (streak >= 14 || totalCompletions >= 40) return 6;
  if (streak >= 7 || totalCompletions >= 21) return 5;
  if (totalCompletions >= 14) return 4;
  if (totalCompletions >= 7) return 3;
  if (totalCompletions >= 3) return 2;
  return 1;
}

export function getGrowthStageName(stage: number): string {
  switch (stage) {
    case 0: return 'Dormant Seed';
    case 1: return 'Tender Sprout';
    case 2: return 'Growing Seedling';
    case 3: return 'Flourishing Sapling';
    case 4: return 'Budding Petals';
    case 5: return 'Full Radiant Bloom';
    case 6: return 'Mythic Flora';
    default: return 'Sprout';
  }
}
