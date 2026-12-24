// Start of the single-file version: the same game without the website around it.
import { Game } from "./game";
import { firstLang } from "./settings";
firstLang(navigator.language.startsWith("de") ? "de" : "en");
void new Game(document.getElementById("game")!).boot();
