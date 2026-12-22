import { de, fmt } from "../i18n/de";
import { addToDevice, possible, remove, store, useDownload } from "../download";
import { handheld } from "./Turn";
import { Btn, Plate } from "./parts";

/** Optional: keep the game on the device and give it its own icon. */
export function DownloadSheet({ close }: { close: () => void }) {
  const d = useDownload(), t = de.download, apple = handheld() && /iPhone|iPad|Macintosh/.test(navigator.userAgent);
  return (
    <div className="ab-shade" onClick={close}><div onClick={(e) => e.stopPropagation()}><Plate className="ab-how ab-download" label={t.title}>
      <h2>{t.title}</h2><p>{t.free}</p>
      <h3>{t.store}</h3>
      <p role="status" data-testid="download-state">{d.failed ? t.failed : d.stored ? t.stored : d.busy ? fmt(t.busy, { n: Math.round(d.share * 100) }) : possible() ? t.size : t.never}</p>
      {d.busy && <div className="ab-bar"><i style={{ transform: `scaleX(${d.share})` }} /></div>}
      {!d.busy && (d.stored ? <Btn kind="quiet" onClick={() => void remove()}>{t.remove}</Btn> : possible() && <Btn kind="brass" data-testid="store" onClick={() => void store()}>{t.store}</Btn>)}
      <h3>{t.app}</h3>
      {d.canInstall ? <Btn kind="brass" onClick={() => void addToDevice()}>{t.install}</Btn> : <p>{d.installed ? t.installed : apple ? t.apple : handheld() ? t.android : t.desktop}</p>}
      <Btn kind="main" data-back onClick={close}>{t.close}</Btn>
    </Plate></div></div>
  );
}
