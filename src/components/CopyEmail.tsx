import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { profile } from "../data/content";
export default function CopyEmail() {
  const [state, setState] = useState<"idle" | "ok" | "err">("idle");
  const copy = async () => {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(profile.email);
      else { const t = document.createElement("textarea"); t.value = profile.email; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
      setState("ok");
    } catch { setState("err"); }
    setTimeout(() => setState("idle"), 2200);
  };
  return (
    <button className="btn ghost" onClick={copy} type="button">
      {state === "ok" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      <span aria-live="polite">{state === "ok" ? "Email copied" : state === "err" ? "Copy failed — select it manually" : "Copy email"}</span>
    </button>
  );
}
