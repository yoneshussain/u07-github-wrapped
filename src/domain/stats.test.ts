import {
  total,
  activeDays,
  bestDay,
  longestStreak,
  topLanguage,
} from "./stats";

import type { Day, Repo } from "./year";

const testDays: Day[] = [
  { date: "2026-12-01", count: 3 },
  { date: "2026-12-02", count: 0 },
  { date: "2026-12-03", count: 5 },
  { date: "2026-12-04", count: 2 },
  { date: "2026-12-05", count: 4 },
];

const testRepos: Repo[] = [
  { name: "repo1", language: "TypeScript", commits: 10 },
  { name: "repo2", language: "JavaScript", commits: 15 },
  { name: "repo3", language: "TypeScript", commits: 10 },
  { name: "repo4", language: null, commits: 30 },
];

// TOTAL CONTRIBUTIONS

console.assert(total(testDays) === 14, "Total: Should return 14 contributions");

console.assert(total([]) === 0, "Total: Empty array should return 0");

console.assert(
  total([{ date: "2026-12-01", count: 0 }]) === 0,
  "Total: No contributions should return 0",
);
// ACTIVE DAYS

console.assert(
  activeDays(testDays) === 4,
  "Active days: Should return 4 active days",
);

console.assert(
  activeDays([]) === 0,
  "Active days: Empty array should return 0",
);

console.assert(
  activeDays([{ date: "2026-12-01", count: 0 }]) === 0,
  "Active days: No activity should return 0",
);

// BEST DAY

console.assert(
  bestDay(testDays)?.date === "2026-12-03",
  "Best day: Should return the correct date",
);

console.assert(
  bestDay(testDays)?.count === 5,
  "Best day: Should return 5 contributions",
);

console.assert(
  bestDay([]) === null,
  "Best day: Empty array should return null",
);

console.assert(
  bestDay([{ date: "2026-12-01", count: 0 }]) === null,
  "Best day: No contributions should return null",
);

console.assert(
  bestDay([
    { date: "2026-12-01", count: 5 },
    { date: "2026-12-02", count: 5 },
  ])?.date === "2026-12-01",
  "Best day: Equal contributions should return the first day",
);

// LONGEST STREAK

console.assert(
  longestStreak(testDays) === 3,
  "Longest streak: Should return 3 consecutive days",
);

console.assert(
  longestStreak([]) === 0,
  "Longest streak: Empty array should return 0",
);

console.assert(
  longestStreak([{ date: "2026-12-01", count: 0 }]) === 0,
  "Longest streak: No activity should return 0",
);

console.assert(
  longestStreak([
    { date: "2026-12-01", count: 1 },
    { date: "2026-12-02", count: 2 },
    { date: "2026-12-03", count: 3 },
  ]) === 3,
  "Longest streak: All active days should return 3",
);

console.assert(
  longestStreak([
    { date: "2026-12-01", count: 1 },
    { date: "2026-12-02", count: 0 },
    { date: "2026-12-03", count: 1 },
  ]) === 1,
  "Longest streak: Inactive days should break the streak",
);

// TOP LANGUAGE

console.assert(
  topLanguage(testRepos) === "TypeScript",
  "Top language: Should combine commits and ignore null languages",
);

console.assert(
  topLanguage([]) === null,
  "Top language: Empty array should return null",
);

console.assert(
  topLanguage([{ name: "repo1", language: null, commits: 20 }]) === null,
  "Top language: Missing language should return null",
);

console.assert(
  topLanguage([
    { name: "repo1", language: "JavaScript", commits: 10 },
    { name: "repo2", language: "TypeScript", commits: 10 },
  ]) === "JavaScript",
  "Top language: Equal commits should return the first language",
);

console.assert(
  topLanguage([{ name: "repo1", language: "TypeScript", commits: 0 }]) === null,
  "Top language: Zero commits should return null",
);

console.log("Statistics tests completed.");
