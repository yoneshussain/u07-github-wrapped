import type { Day, Repo } from "./year";

// Statistiken räknas fram här, med rena funktioner:
// samma data in ger alltid samma svar ut.
//
// Startrepot räknar fram en enda sak: antalet bidrag. Resten skriver ni,
// till exempel den bästa dagen, den längsta sviten och det mest använda språket.

export function total(days: Day[]): number {
  return days.reduce((sum, day) => sum + day.count, 0);
}

export function activeDays(days: Day[]): number {
  return days.filter((day) => day.count > 0).length;
}

export function bestDay(days: Day[]): Day | null {
  return days.reduce<Day | null>((best, day) => {
    if (day.count > 0 && (best === null || day.count > best.count)) {
      return day;
    }
    return best;
  }, null);
}

export function longestStreak(days: Day[]): number {
  let current = 0;
  let longest = 0;

  for (const day of days) {
    if (day.count > 0) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  }

  return longest;
}

export function topLanguage(repos: Repo[]): string | null {
  const languages: Record<string, number> = {};
  for (const repo of repos) {
    if (repo.language === null) {
      continue;
    }

    languages[repo.language] = (languages[repo.language] ?? 0) + repo.commits;
  }
  let bestLanguage: string | null = null;
  let maxCommits = 0;

  for (const [language, commits] of Object.entries(languages)) {
    if (commits > maxCommits) {
      maxCommits = commits;
      bestLanguage = language;
    }
  }
  return bestLanguage;
}
