// Det som syns på sidan. UI:t vet inte varifrån datan kommer.
// Text utifrån sätts med textContent, aldrig med innerHTML.
import type { Day } from "../domain/year";

function text(tag: string, content: string): HTMLElement {
  const element = document.createElement(tag);
  element.textContent = content;
  return element;
}

function link(content: string, href: string): HTMLAnchorElement {
  const element = document.createElement("a");
  element.textContent = content;
  element.href = href;
  return element;
}

export function renderForm(
  root: HTMLElement,
  onSubmit: (login: string) => void,
): void {
  const input = document.createElement("input");
  input.name = "login";
  input.required = true;
  input.autocomplete = "off";

  const label = text("label", "Användarnamn på GitHub ");
  label.append(input);

  const form = document.createElement("form");
  form.append(label, text("button", "Visa året"));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit(input.value.trim());
  });

  root.replaceChildren(text("h1", "Året i kod"), form);
  input.focus();
}

export function renderYear(
  root: HTMLElement,
  login: string,
  total: number,
  active: number,
  best: Day | null,
  streak: number,
  language: string | null,
): void {
  const statsContainer = document.createElement("section");
  statsContainer.className = "stats-grid";

  statsContainer.append(
    statsCard("Totala bidrag", String(total)),
    statsCard("Aktiva dagar", String(active)),
    statsCard(
      "Bästa dagen",
      best?.date ?? "Ingen aktivitet",
      `${best?.count ?? 0} bidrag`,
    ),
    statsCard("Längsta sviten", `${streak} dagar`),
    statsCard("Mest använda språket", language ?? "Inget språk"),
  );

  const activityMessage = text(
    "p",
    "Ingen GitHub-aktivitet hittades för det här året.",
  );

  activityMessage.className = "empty-state";

  //Added to help with styling the existing button
  const backButton = link("Ett år till", "#/");
  backButton.className = "secondary-button";

  root.replaceChildren(
    text("h1", `${login}, året i kod`),
    ...(total === 0 ? [activityMessage] : []),
    statsContainer,
    backButton,
  );
}

// Lägger till AI-texten under statistiken som redan syns.
// Statistiken ritas först, texten kommer när skribenten har svarat.
export function renderSummary(root: HTMLElement, summary: string): void {
  const existingSummary = root.querySelector(".ai-summary");
  existingSummary?.remove();
  //Added to help with styling the summary section
  const section = document.createElement("section");
  section.className = "ai-summary";

  const heading = text("h2", "Ditt år sammanfattat av AI");
  const paragraph = text("p", summary);

  section.append(heading, paragraph);
  root.append(section);
}

// Lägger till Spara-knappen under statistiken.
// Vyn vet inte hur namnet sparas, den anropar bara onSave.
export function renderSaveButton(
  root: HTMLElement,
  isSaved: boolean,
  onSave: () => void,
): void {
  const button = document.createElement("button");
  button.textContent = isSaved ? "Sparat" : "Spara";
  button.disabled = isSaved;
  button.addEventListener("click", () => {
    onSave();
    button.textContent = "Sparat";
    button.disabled = true;
  });
  root.append(button);
}

// Sidan #/sparade: en länk per sparat namn, eller en text om listan är tom.
export function renderSaved(root: HTMLElement, usernames: string[]): void {
  const heading = text("h1", "Sparade år");
  if (usernames.length === 0) {
    root.replaceChildren(
      heading,
      text("p", "Du har inte sparat något år än."),
      link("Till startsidan", "#/"),
    );
    return;
  }

  const list = document.createElement("ul");
  for (const username of usernames) {
    const item = document.createElement("li");
    item.append(link(username, `#/u/${encodeURIComponent(username)}`));
    list.append(item);
  }
  root.replaceChildren(heading, list);
}

export function renderLoading(root: HTMLElement, message: string): void {
  root.replaceChildren(text("p", message));
}

export function renderError(root: HTMLElement, message: string): void {
  const error = text("p", message);
  error.className = "error";
  root.replaceChildren(
    text("h1", "Något gick snett"),
    error,
    link("Tillbaka", "#/"),
  );
}

export function renderNotFound(root: HTMLElement): void {
  root.replaceChildren(
    text("h1", "Sidan finns inte"),
    link("Till startsidan", "#/"),
  );
}

function statsCard(
  title: string,
  value: string,
  description?: string,
): HTMLElement {
  const card = document.createElement("article");
  card.className = "stats-card";

  const heading = text("h2", title);
  const number = text("p", value);
  number.className = "stats-value";

  card.append(heading, number);

  if (description) {
    card.append(text("p", description));
  }
  return card;
}
