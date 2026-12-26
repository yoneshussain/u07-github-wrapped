import type { Writer } from "../domain/ports";

export const writerFake: Writer = {
  async write() {
    return "Det här är en testtext från den falska skribenten. Här kommer AI:ns sammanfattning av året att stå.";
  },
};
