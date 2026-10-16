import { useEffect, useRef } from "react";
import { reducedMotion } from "../lib";

type N = { label: string; x: number; y: number };
const nodes: N[] = [
  { label: "sign up", x: 0.12, y: 0.3 }, { label: "verify email", x: 0.36, y: 0.15 },
  { label: "login", x: 0.38, y: 0.52 }, { label: "reset token", x: 0.2, y: 0.78 },
  { label: "session", x: 0.62, y: 0.38 }, { label: "role check", x: 0.8, y: 0.17 },
  { label: "user data", x: 0.84, y: 0.62 }, { label: "admin action", x: 0.6, y: 0.86 },
];
// [from, to, unexpected?] — the violet dashed edge is a path that skips the role check.
const edges: [number, number, boolean?][] = [[0, 1], [1, 2], [2, 4], [3, 2], [4, 5], [5, 6], [4, 6], [6, 7], [3, 7], [2, 6, true]];

export default function FlowCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext("2d")!;
    const rm = reducedMotion();
    let w = 0, h = 0, raf = 0, visible = true;
    const m = { x: -999, y: -999 };
    const P = (n: N) => ({ x: n.x * w, y: n.y * h });
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const near = nodes.map((n) => { const p = P(n); return Math.max(0, 1 - Math.hypot(p.x - m.x, p.y - m.y) / 150); });
      edges.forEach(([a, b, odd], i) => {
        const A = P(nodes[a]), B = P(nodes[b]), k = Math.max(near[a], near[b]);
        ctx.strokeStyle = `rgba(${odd ? "139,108,255" : "34,227,255"},${0.2 + k * 0.6})`;
        ctx.lineWidth = 1 + k; ctx.setLineDash(odd ? [5, 6] : []);
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); ctx.setLineDash([]);
        const p = rm ? 0.5 : (t / (odd ? 3400 : 2700) + i * 0.37) % 1;
        ctx.fillStyle = odd ? "#b7a4ff" : "#3dffa2"; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(A.x + (B.x - A.x) * p, A.y + (B.y - A.y) * p, 2.4, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      });
      nodes.forEach((n, i) => {
        const p = P(n), k = near[i], left = n.x > 0.7;
        ctx.fillStyle = "#07090D"; ctx.strokeStyle = `rgba(61,255,162,${0.65 + k * 0.35})`; ctx.lineWidth = 1.5;
        ctx.shadowColor = "#3dffa2"; ctx.shadowBlur = 6 + k * 18;
        ctx.beginPath(); ctx.arc(p.x, p.y, 5 + k * 4, 0, 7); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
        ctx.fillStyle = `rgba(230,237,243,${0.6 + k * 0.4})`; ctx.font = "500 12px Figtree, system-ui, sans-serif";
        ctx.textAlign = left ? "right" : "left"; ctx.fillText(n.label, p.x + (left ? -13 : 13), p.y + 4);
      });
    };
    const resize = () => {
      const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      if (rm) draw(0);
    };
    const loop = (t: number) => { if (visible) draw(t); raf = requestAnimationFrame(loop); };
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; if (rm) draw(0); };
    const leave = () => { m.x = m.y = -999; if (rm) draw(0); };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(c); resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    c.addEventListener("pointermove", move); c.addEventListener("pointerleave", leave);
    if (!rm) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); c.removeEventListener("pointermove", move); c.removeEventListener("pointerleave", leave); };
  }, []);
  return <canvas ref={ref} className="flow" role="img" aria-label="Interactive diagram of an application workflow: sign up, verify email, login, session, role check, and data access, with one unexpected path that skips the role check." />;
}
