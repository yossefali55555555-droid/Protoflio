import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
const links = [["about", "About"], ["work", "What I do"], ["projects", "Projects"], ["contact", "Contact"]];
export default function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a href="#top" className="brand" onClick={() => setOpen(false)}>Youssef Ali</a>
        <nav aria-label="Primary" className="links">{links.map(([id, l]) => <a key={id} href={`#${id}`}>{l}</a>)}</nav>
        <button className="burger" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-menu" aria-label="Mobile" className="mobile" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}>
            {links.map(([id, l]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{l}</a>)}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
