import type { Year } from "../domain/year";

export function parseYear(raw: unknown): Year {
  if (
    typeof raw !== "object" ||
    raw === null ||
    !("login" in raw) ||
    typeof raw.login !== "string"
  ) {
    throw new Error("Datan är inte giltig!");
  }

  return {
    login: raw.login,
    days: parseDays(raw),
    repos: parseRepos(raw),
  };
}

function parseDays(raw: unknown): Year["days"] {
  if (
    typeof raw !== "object" ||
    raw === null ||
    !("contributionDays" in raw) ||
    !Array.isArray(raw.contributionDays) ||
    raw.contributionDays.some(
      (day) =>
        typeof day !== "object" ||
        day === null ||
        !("date" in day) ||
        typeof day.date !== "string" ||
        !("contributionCount" in day) ||
        typeof day.contributionCount !== "number" ||
        !(day.contributionCount >= 0) ||
        !Number.isInteger(day.contributionCount),
    )
  ) {
    throw new Error(`Datan för "days" är inte giltig!`);
  }

  return raw.contributionDays.map((day) => {
    return { date: day.date, count: day.contributionCount };
  });
}

function parseRepos(raw: unknown): Year["repos"] {
  if (
    typeof raw !== "object" ||
    raw === null ||
    !("repositories" in raw) ||
    !Array.isArray(raw.repositories) ||
    raw.repositories.some(
      (repo) =>
        typeof repo !== "object" ||
        repo === null ||
        !("name" in repo) ||
        typeof repo.name !== "string" ||
        !("primaryLanguage" in repo) ||
        (typeof repo.primaryLanguage !== "string" &&
          repo.primaryLanguage !== null) ||
        !("totalCount" in repo) ||
        typeof repo.totalCount !== "number" ||
        !Number.isInteger(repo.totalCount) ||
        !(repo.totalCount >= 0),
    )
  ) {
    throw new Error(`Datan för "repos" är inte giltig!`);
  }

  return raw.repositories.map((repo) => {
    return {
      name: repo.name,
      language: repo.primaryLanguage,
      commits: repo.totalCount,
    };
  });
}
