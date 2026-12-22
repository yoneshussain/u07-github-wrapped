import type { GitHubSource } from "../domain/ports";
import { parseYear } from "./parse-github";

export const githubLive: GitHubSource = {
  async getYear(login) {
    const username = encodeURIComponent(login);
    const response = await fetch(`/api/github?login=${username}`);

    if (!response.ok) {
      throw new Error("Could not fetch the year for the user");
    }

    const data: unknown = await response.json();
    return parseYear(data);
  },
};
