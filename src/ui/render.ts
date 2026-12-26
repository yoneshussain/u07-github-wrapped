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
  onSave: () => void,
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

  const saveButton = text("button", "Spara");
  saveButton.addEventListener("click", onSave);

  root.replaceChildren(
    text("h1", `${login}, året i kod`),
    ...(total === 0 ? [activityMessage] : []),
    statsContainer,
    saveButton,
    link("Ett år till", "#/"),
  );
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
