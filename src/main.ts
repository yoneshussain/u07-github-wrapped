import { githubFake } from "./data/github-fake";
import { githubLive } from "./data/github-live";
import { writerFake } from "./data/writer-fake";
import { writerLive } from "./data/writer-live";
import { toFacts } from "./domain/facts";
import { isValidLogin } from "./domain/login";
import { storageLocal } from "./data/saved-local";
import type { GitHubSource, SavedYears, Writer } from "./domain/ports";
import {
  activeDays,
  bestDay,
  longestStreak,
  topLanguage,
  total,
} from "./domain/stats";
import type { Year } from "./domain/year";
import {
  renderError,
  renderForm,
  renderLoading,
  renderNotFound,
  renderSaveButton,
  renderSaved,
  renderSummary,
  renderYear,
} from "./ui/render";
import { navigate, startRouter, type Params } from "./ui/router";
// import "./domain/stats.test";  // Testerna körs automatiskt när main.ts importeras

// main.ts är den enda filen som känner till alla delar.
// Här väljs adaptrarna, och här kopplas vägarna till vyerna.

// Appen använder riktig data. Med ?fake i adressen används testdatan i stället,
// så att vi kan utveckla utan nycklar och utan att slösa på gratisanropen.
// Exempel: http://localhost:5173/?fake#/u/anna
const fake = new URLSearchParams(location.search).has("fake");

const github: GitHubSource = fake ? githubFake : githubLive;
const writer: Writer = fake ? writerFake : writerLive;
const saved: SavedYears = storageLocal;

function findApp(): HTMLElement {
  const element = document.querySelector<HTMLElement>("#app");
  if (!element) throw new Error("Hittar inte #app i index.html.");
  return element;
}

const app = findApp();

// --- Vägen "/": formuläret ---

function showForm(): void {
  renderForm(app, goToYear);
}

// Formuläret anropar den här när användaren har skrivit ett namn.
function goToYear(login: string): void {
  navigate(`/u/${encodeURIComponent(login)}`);
}

// --- Vägen "/u/:login": någons år ---

async function showYear(params: Params): Promise<void> {
  // Adressen är data utifrån. Ett ogiltigt namn ger "Sidan finns inte".
  const login = params.login;
  if (!isValidLogin(login)) return showNotFound();

  renderLoading(app, "Hämtar året …");
  try {
    const year = await github.getYear(login);

    renderYear(
      app,
      year.login,
      total(year.days),
      activeDays(year.days),
      bestDay(year.days),
      longestStreak(year.days),
      topLanguage(year.repos),
    );

    // Knappen säger bara till. Här bestäms att namnet sparas via porten.
    const isSaved = saved.getUsers().includes(year.login);
    renderSaveButton(app, isSaved, () => saved.saveUser(year.login));

    void showSummary(year);
  } catch (error) {
    renderError(
      app,
      error instanceof Error ? error.message : "Något gick fel.",
    );
  }
}
// Skribenten körs efter att statistiken syns.
// Går något fel ska statistiken stå kvar.

async function showSummary(year: Year): Promise<void> {
  const heading = app.firstElementChild;
  const hasLeft = () => app.firstElementChild !== heading;

  try {
    const facts = toFacts({
      login: year.login,
      total: total(year.days),
      activeDays: activeDays(year.days),
      bestDay: bestDay(year.days),
      longestStreak: longestStreak(year.days),
      topLanguage: topLanguage(year.repos),
    });
    //Added so loading of summary is shown while waiting for the ai-generated summary
    renderSummary(app, "Genererar din sammanfattning …");

    const summary = await writer.write(facts);

    if (hasLeft()) return;

    renderSummary(app, summary);
  } catch {
    if (hasLeft()) return;

    renderSummary(app, "Sammanfattningen kunde inte hämtas just nu.");
  }
}

// --- Vägen "/sparade": de sparade åren ---

function showSaved(): void {
  renderSaved(app, saved.getUsers());
}

// --- Allt annat ---

function showNotFound(): void {
  renderNotFound(app);
}

// Vägarna. Routern kör vyn för den väg som matchar adressen.
startRouter(
  [
    { path: "/", view: showForm },
    { path: "/u/:login", view: showYear },
    { path: "/sparade", view: showSaved },
  ],
  showNotFound,
);
