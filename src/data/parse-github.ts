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
    days: [],
    repos: [],
  };
}
