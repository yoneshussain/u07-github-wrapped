import type { Day } from "./year";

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
