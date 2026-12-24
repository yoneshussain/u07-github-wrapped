import type { SavedYears } from "../domain/ports";

// Sparar bara i minnet, så listan töms när sidan laddas om.
// Byts mot Abihas saved-local.ts.
const users: string[] = [];

export const savedFake: SavedYears = {
  saveUser(username) {
    if (!users.includes(username)) users.push(username);
  },
  getUsers() {
    return [...users];
  },
};
