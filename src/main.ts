import { githubFake } from "./data/github-fake";
import { savedFake } from "./data/saved-fake";
import { writerFake } from "./data/writer-fake";
import { toFacts } from "./domain/facts";
import { isValidLogin } from "./domain/login";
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

// Än så länge finns bara de falska adaptrarna. När ni har skrivit de riktiga
// väljer ni mellan dem här, till exempel med ?live i adressen:
//
//   const live = new URLSearchParams(location.search).has("live");
//   const github: GitHubSource = live ? githubLive : githubFake;
//
// Samma sak gäller skribenten och de sparade åren.
const github: GitHubSource = githubFake;
const writer: Writer = writerFake;
const saved: SavedYears = savedFake;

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

// Skribenten körs efter att statistiken syns. Går något fel här
// ska statistiken stå kvar, därför har den ett eget try/catch.
async function showSummary(year: Year): Promise<void> {
  try {
    const facts = toFacts({
      login: year.login,
      total: total(year.days),
      activeDays: activeDays(year.days),
      bestDay: bestDay(year.days),
      longestStreak: longestStreak(year.days),
      topLanguage: topLanguage(year.repos),
    });
    const summary = await writer.write(facts);
    renderSummary(app, summary);
  } catch {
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
