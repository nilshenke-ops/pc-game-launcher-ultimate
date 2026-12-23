import { dropPhoto, useAlbum } from "../album";
import { T } from "../i18n";
import { Icon } from "./icons";
import { Btn } from "./parts";

/** Pictures of the underwater camera, kept on this device. */
export function Album() {
  const list = useAlbum((a) => a.list);
  if (!list.length) return null;
  return (
    <section className="ab-album" aria-label={T.result.album}><h3>{T.result.album}</h3><div>{list.map((p) => (
      <figure key={p.at}><img src={p.src} alt="" width={160} height={90} /><figcaption><a className="ab-btn ab-quiet" href={p.src} download={`absaufen-${p.at}.jpg`}>{T.result.save}</a><Btn kind="quiet" aria-label={T.saves.remove} onClick={() => dropPhoto(p.at)}><Icon n="close" size={18} /></Btn></figcaption></figure>))}</div></section>
  );
}
