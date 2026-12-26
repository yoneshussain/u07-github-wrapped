import type { Day } from "./year";

// Gör statistiken till meningar. Skribenten får bara de här meningarna,
// så modellen får bara siffror som appen har räknat fram.

export type YearStats = {
  login: string;
  total: number;
  activeDays: number;
  bestDay: Day | null; // null om året är tomt
  longestStreak: number;
  topLanguage: string | null; // null om inget språk är känt
};

export function toFacts(stats: YearStats): string[] {
  const facts = [`${stats.login} gjorde ${stats.total} bidrag under 2026.`];

  if (stats.activeDays > 0) {
    facts.push(`Antal dagar med minst ett bidrag: ${stats.activeDays}.`);
  }
  if (stats.bestDay) {
    facts.push(
      `Den bästa dagen var ${formatDate(stats.bestDay.date)} med ${stats.bestDay.count} bidrag.`,
    );
  }
  if (stats.longestStreak > 0) {
    const unit = stats.longestStreak === 1 ? "dag" : "dagar";
    facts.push(
      `Den längsta sviten var ${stats.longestStreak} ${unit} i följd.`,
    );
  }
  if (stats.topLanguage) {
    facts.push(`Det mest använda språket var ${stats.topLanguage}.`);
  }

  return facts;
}

// "2026-12-09" blir "9 december".
function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("sv-SE", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}
