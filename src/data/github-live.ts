import type { GitHubSource } from "../domain/ports";
import { parseYear } from "./parse-github";

export const githubLive: GitHubSource = {
  async getYear(login) {
    const username = encodeURIComponent(login);
    const response = await fetch(`/api/github?login=${username}`);
    const data: unknown = await response.json().catch((err) => {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(`The JSON data was not valid: ${message}`);
    });

    if (!response.ok) {
      if (
        typeof data !== "object" ||
        data === null ||
        !("error" in data) ||
        typeof data.error !== "string"
      ) {
        throw new Error("Could not fetch the year!");
      } else {
        throw new Error(`${data.error}`);
      }
    }

    return parseYear(data);
  },
};
