import type { SavedYears } from "../domain/ports";
import { isValidLogin } from "../domain/login";

const STORAGE_KEY = "saved-users";

function getUsers(): string[] {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (stored === null) {
    return [];
  }

  try {
    const data: unknown = JSON.parse(stored);

    if (!Array.isArray(data)) {
      return [];
    }

    return data.filter(
      (user: unknown): user is string =>
        typeof user === "string" && isValidLogin(user),
    );
  } catch {
    return [];
  }
}

export const storageLocal: SavedYears = {
  getUsers,

  saveUser(username: string): void {
    if (!isValidLogin(username)) {
      return;
    }

    const users = getUsers();

    if (!users.some((user) => user.toLowerCase() === username.toLowerCase())) {
      users.push(username);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  },
};
