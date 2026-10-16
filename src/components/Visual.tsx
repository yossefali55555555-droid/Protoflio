import type { ReactElement } from "react";
import type { VisualKind } from "../data/content";

const V: Record<VisualKind, ReactElement> = {
  dev: <><rect className="bar b1" x="30" y="28" width="120" height="8" rx="4" /><rect className="bar b2" x="46" y="48" width="96" height="8" rx="4" /><rect className="bar b3" x="46" y="68" width="70" height="8" rx="4" /><rect className="bar b4" x="30" y="88" width="104" height="8" rx="4" /><rect className="blink" x="146" y="86" width="6" height="12" /></>,
  logic: <><path className="ln" d="M30 60 100 28 170 60M30 60 100 92 170 60" /><path className="flow odd" d="M30 60H170" /><circle className="nd" cx="30" cy="60" r="6" /><circle className="nd" cx="100" cy="28" r="6" /><circle className="nd" cx="100" cy="92" r="6" /><circle className="nd" cx="170" cy="60" r="6" /></>,
  review: <><g className="lines"><rect x="30" y="24" width="110" height="6" rx="3" /><rect x="30" y="44" width="80" height="6" rx="3" /><rect x="30" y="64" width="124" height="6" rx="3" /><rect x="30" y="84" width="92" height="6" rx="3" /></g><g className="lens"><circle cx="150" cy="40" r="16" /><path d="m162 52 14 14" /></g></>,
  auth: <><circle className="ring" cx="100" cy="64" r="26" /><path className="ln" d="M84 54V44a16 16 0 0 1 32 0v10" /><rect className="nd-fill" x="76" y="54" width="48" height="36" rx="8" /><circle className="dot" cx="100" cy="70" r="4" /></>,
  api: <><path className="flow" d="M52 60H80M120 60H148" /><rect className="box" x="20" y="44" width="32" height="32" rx="8" /><rect className="box" x="84" y="44" width="32" height="32" rx="8" /><rect className="box" x="148" y="44" width="32" height="32" rx="8" /></>,
  research: <><circle className="ln" cx="100" cy="60" r="18" /><circle className="ln" cx="100" cy="60" r="34" /><circle className="ln" cx="100" cy="60" r="50" /><line className="sweep" x1="100" y1="60" x2="100" y2="10" /><circle className="dot" cx="128" cy="40" r="3" /><circle className="dot odd" cx="74" cy="82" r="3" /></>,
};

export default function Visual({ kind }: { kind: VisualKind }) {
  return <svg className={`vis vis-${kind}`} viewBox="0 0 200 120" aria-hidden="true" focusable="false">{V[kind]}</svg>;
}
