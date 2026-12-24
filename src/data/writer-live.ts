import type { Writer } from "../domain/ports";

// Den riktiga skribenten. Den skickar fakta till vår serverless-funktion,
// som har nyckeln och frågar AI:n. Nyckeln når aldrig webbläsaren.

export const writerLive: Writer = {
  async write(facts) {
    const response = await fetch("/api/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ facts }),
      signal: AbortSignal.timeout(30_000), // ge upp efter 30 sekunder
    });
    if (!response.ok) {
      throw new Error(`Skribenten svarade ${response.status}.`);
    }

    const body: unknown = await response.json();
    return parseSummary(body);
  },
};

// Svaret är data utifrån. Vi kontrollerar att text verkligen är en sträng.
function parseSummary(body: unknown): string {
  if (
    typeof body !== "object" ||
    body === null ||
    !("text" in body) ||
    typeof body.text !== "string" ||
    body.text.trim() === ""
  ) {
    throw new Error("Skribenten svarade utan text.");
  }
  return body.text;
}
