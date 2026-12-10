// The "Apps" (3.78): each has its own page, menu entry and colour. Shared by the pages, the tool overview and the menu.
import { CloudSun, Crosshair, Globe2, Flame, Palette, PenLine, type LucideIcon } from "lucide-react";

export type AppId = "weather" | "aim" | "clock" | "sketch" | "habits" | "colors";
export const APPS: Record<AppId, { label: string; text: string; icon: LucideIcon; path: string; color: string }> = {
  weather: { label: "Wetter", text: "Aktuelles Wetter, 24 Stunden und 7 Tage für deine Orte.", icon: CloudSun, path: "/wetter", color: "#38bdf8" },
  aim: { label: "Aim-Trainer", text: "Zielen und Reaktion trainieren – mit Bestwerten.", icon: Crosshair, path: "/aim", color: "#f43f5e" },
  clock: { label: "Weltuhr", text: "Uhrzeiten weltweit und ein Zeitplaner für Sessions mit Freunden.", icon: Globe2, path: "/weltuhr", color: "#a78bfa" },
  sketch: { label: "Skizzenblock", text: "Zeichnen, skizzieren, Strategien aufmalen und als Bild speichern.", icon: PenLine, path: "/skizze", color: "#fbbf24" },
  habits: { label: "Gewohnheiten", text: "Tägliche Ziele abhaken, Serien halten und Fortschritt sehen.", icon: Flame, path: "/gewohnheiten", color: "#fb923c" },
  colors: { label: "Farbstudio", text: "Farben wählen, umrechnen, Paletten erzeugen und Kontrast prüfen.", icon: Palette, path: "/farben", color: "#34d399" },
};
export const APP_ORDER: AppId[] = ["weather", "aim", "clock", "sketch", "habits", "colors"];
