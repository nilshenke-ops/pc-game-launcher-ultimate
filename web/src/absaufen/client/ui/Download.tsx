import { fmt, T } from "../i18n";
import { addToDevice, inProgram, onWindows, possible, PROGRAM, remove, store, useDownload } from "../download";
import { handheld } from "./Turn";
import { Icon } from "./icons";
import { Btn, Plate } from "./parts";

/** Optional: keep the game on the device and give it its own icon. */
export function DownloadSheet({ close }: { close: () => void }) {
  const d = useDownload(), t = T.download, apple = handheld() && /iPhone|iPad|Macintosh/.test(navigator.userAgent);
  return (
    <div className="ab-shade" onClick={close}><div onClick={(e) => e.stopPropagation()}><Plate className="ab-how ab-download" label={t.title}>
      <header className="ab-applogo"><img src={`${import.meta.env.BASE_URL}absaufen/icon.svg`} alt="" width={72} height={72} /><h2>{t.title}</h2></header><p>{t.free}</p>
      {inProgram() ? <p className="ab-good" data-testid="in-program">{fmt(t.inApp, { v: inProgram() })}</p> : onWindows() && !handheld() && <>
        <h3>{t.win}</h3><p>{t.winText}</p>
        <a className="ab-btn ab-main" href={PROGRAM} download="ABSAUFEN-Setup.exe" data-testid="get-program"><Icon n="stow" size={22} />{t.winGet}</a>
        <p className="ab-small">{t.winHint}</p></>}
      <h3>{t.store}</h3>
      <p role="status" data-testid="download-state">{d.failed ? t.failed : d.stored ? t.stored : d.busy ? fmt(t.busy, { n: Math.round(d.share * 100) }) : possible() ? t.size : t.never}</p>
      {d.busy && <div className="ab-bar"><i style={{ transform: `scaleX(${d.share})` }} /></div>}
      {!d.busy && (d.stored ? <Btn kind="quiet" onClick={() => void remove()}>{t.remove}</Btn> : possible() && <Btn kind="brass" data-testid="store" onClick={() => void store()}>{t.store}</Btn>)}
      {!inProgram() && <><h3>{t.app}</h3>
      {d.canInstall ? <Btn kind="brass" onClick={() => void addToDevice()}>{t.install}</Btn> : <p>{d.installed ? t.installed : apple ? t.apple : handheld() ? t.android : t.desktop}</p>}</>}
      <p className="ab-small">{t.auto}</p>
      <Btn kind="main" data-back onClick={close}>{t.close}</Btn>
    </Plate></div></div>
  );
}
