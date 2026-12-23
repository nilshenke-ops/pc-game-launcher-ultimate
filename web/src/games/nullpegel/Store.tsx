import { useState } from "react";
import { Download } from "lucide-react";
import { addToDevice, possible, remove, store, useStore } from "./client/store";
import type { Lang } from "./ui";

/** "Keep it on this device": voluntary, the game always runs without it. */
export function StoreBox({ L, lang, open }: { L: Lang; lang: string; open: boolean }) {
  const d = useStore(), [show, setShow] = useState(open), apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent) && matchMedia("(pointer: coarse)").matches, size = (matchMedia("(pointer: coarse)").matches ? 6 : 13.5).toLocaleString(lang);
  if (d.installed && d.stored) return null;
  if (!show) return <button className="np-btn sm np-storebtn" onClick={() => setShow(true)}><Download size={15} />{d.stored ? L("Auf dem Gerät gespeichert", "Stored on this device") : L("Herunterladen (freiwillig)", "Download (optional)")}</button>;
  return (
    <div className="np-card np-store">
      <div className="np-kicker">{L("Auf diesem Gerät", "On this device")}</div>
      <p>{d.stored ? L("Gespeichert. Gegen Bots spielst du jetzt auch ohne Internet.", "Stored. You can now play against bots without internet.") : L(`Freiwillig: Speichere das Spiel (rund ${size} MB) und spiele gegen Bots auch ohne Internet.`, `Optional: store the game (about ${size} MB) and play against bots without internet.`)}</p>
      {d.busy && <div className="np-loadbar" role="progressbar" aria-valuenow={Math.round(d.share * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${d.share})` }} /></div>}
      {d.failed && <p className="np-warn" role="alert">{L("Das hat nicht geklappt. Prüfe Verbindung und Speicherplatz.", "That did not work. Check your connection and storage.")}</p>}
      <div className="np-storego">
        {d.stored ? <button className="np-btn sm" onClick={() => void remove()}>{L("Wieder löschen", "Delete again")}</button> : possible() ? <button className="np-btn sm" disabled={d.busy} onClick={() => void store()}>{d.busy ? `${Math.round(d.share * 100)} %` : L("Speichern", "Store")}</button> : <small>{L("Lade die Seite einmal neu, dann kannst du speichern.", "Reload the page once, then you can store it.")}</small>}
        {d.canInstall && <button className="np-btn sm" onClick={() => void addToDevice()}>{L("Als App hinzufügen", "Add as an app")}</button>}
      </div>
      {apple && !d.installed && <small>{L("Als App: in Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.", "As an app: tap “Share” in Safari, then “Add to Home Screen”.")}</small>}
    </div>
  );
}
