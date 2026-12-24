export interface WeatherDef { id: string; /** 0 … 1 share of the wind sails */ wind: number; fog: number; rain: number; clouds: number; dark: number; weight: number; min: number; max: number }
const w = (id: string, wind: number, fog: number, rain: number, clouds: number, dark: number, weight: number, min: number, max: number): WeatherDef => ({ id, wind, fog, rain, clouds, dark, weight, min, max });
export const WEATHER: WeatherDef[] = [
  w("klar", 0.5, 0, 0, 0.3, 0, 30, 360, 700), w("nebel", 0.3, 1, 0, 0.6, 0.1, 12, 240, 420), w("regen", 0.55, 0.35, 1, 0.9, 0.3, 16, 240, 480), w("sturm", 0.95, 0.45, 1, 1, 0.5, 9, 200, 360),
  w("salzwind", 0.68, 0.3, 0, 0.45, 0.05, 12, 240, 420), w("leuchtschauer", 0.4, 0.1, 0, 0.5, 0.2, 8, 180, 320), w("windstille", 0.03, 0.05, 0, 0.12, 0, 12, 240, 420),
];
export const weatherDef = (id: string) => WEATHER.find((x) => x.id === id) ?? WEATHER[0];
