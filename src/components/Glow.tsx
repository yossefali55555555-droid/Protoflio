import { useEffect, useRef } from "react";
import { fineHover, reducedMotion } from "../lib";
/** Desktop-only: soft ambient glow + small ring that follow the pointer. Native cursor stays visible. */
export default function Glow() {
  const glow = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!fineHover()) return;
    const rm = reducedMotion();
    const t = { x: -200, y: -200 }, c = { x: -200, y: -200 };
    let raf = 0;
    const move = (e: PointerEvent) => {
      t.x = e.clientX; t.y = e.clientY;
      const hot = !!(e.target as Element | null)?.closest?.("a,button,[data-hot]");
      ring.current?.classList.toggle("hot", hot);
    };
    const tick = () => {
      c.x += (t.x - c.x) * (rm ? 1 : 0.16); c.y += (t.y - c.y) * (rm ? 1 : 0.16);
      glow.current && (glow.current.style.transform = `translate(${t.x}px,${t.y}px)`);
      ring.current && (ring.current.style.transform = `translate(${c.x}px,${c.y}px)`);
      raf = requestAnimationFrame(tick);
    };
    addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <>
      <div ref={glow} className="amb-glow" aria-hidden="true" />
      <div ref={ring} className="cur-ring" aria-hidden="true" />
    </>
  );
}
