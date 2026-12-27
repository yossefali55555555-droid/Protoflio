# Youssef Ali — Cinematic Technical Portfolio (3D Interactive Experience)

A full-screen, scroll-driven **3D web experience** that presents the portfolio as a
directed cinematic journey through eight interconnected scenes, built with **Three.js +
GSAP ScrollTrigger**. This is the primary experience; a matching **PowerPoint** and
**PDF** are included for offline / email use.

---

## How to run it

The experience uses ES modules and loads image textures, so it must be served over HTTP
(opening `index.html` directly with `file://` is blocked by the browser for modules).

**Option A — one command (Python, already on this machine):**
```powershell
cd "$HOME\Desktop\Cinematic_Portfolio_3D"
python -m http.server 8777
```
Then open **http://localhost:8777** in Chrome, Edge or Firefox.

**Option B — double-click:** run `start.bat` (Windows) — it starts the same server and
opens the browser for you.

Then just **scroll**. Use the dots on the right to jump between scenes.

> Everything is self-contained and offline-capable: Three.js and GSAP are vendored in
> `js/vendor/`, and all evidence lives in `assets/evidence/`. No internet or build step
> required (the only online resource is the web-font link, which falls back to system
> fonts offline).

---

## The eight scenes

| # | Scene | What happens | Real content shown |
|---|---|---|---|
| 01 | System Awakening | Particles emerge from darkness; a wireframe structure materializes; name reveal | — |
| 02 | Digital Identity | Positioning statement with depth between type and 3D | — |
| 03 | Cybersecurity | Animated node/connection network + travelling data pulses | Burp Suite GraphQL test · HackerOne triage (real panels) |
| 04 | Backend Engineering | Live architecture graph with animated request packets | Social-Media API structure · JWT & OTP source code |
| 05 | Evidence Chamber | Floating gallery of captioned artifact panels, camera glides through | Dell LFI · Socket.IO code · schema code · certificate |
| 06 | Projects | Three 3D project cards in space | Real projects only |
| 07 | Professional Identity | Converging torus-knot structure; competitive-edge points | — |
| 08 | Enter | Final name reveal inside a glowing structure + verified contacts | Public contact channels |

---

## Technology & design decisions

- **Three.js (r160, vendored)** for all 3D: procedural particle field, instanced network
  nodes, line graphs, animated point "packets", captioned texture panels, and emissive
  wireframe structures.
- **GSAP + ScrollTrigger (vendored)** drive a single normalized scroll progress; the
  camera flies along a keyframed spatial path and HTML overlays cross-fade in sync.
- **Vanilla Three.js was chosen over React / React-Three-Fiber on purpose:** it ships as
  a zero-build, double-click-to-run deliverable with no toolchain, smaller footprint and
  more predictable performance — which matches the "runs on ordinary desktop hardware"
  and "complete, working experience" requirements better than a bundler-dependent React
  app. The scene graph is modular and documented in `js/main.js` if a React/R3F port is
  wanted later.
- **Performance:** capped device-pixel-ratio, instanced meshes for nodes, additive
  sprite-based glow instead of a heavy post-processing stack, exponential fog for depth,
  and **framerate-independent (time-based) camera damping** so motion is consistent on
  slow and fast machines alike.
- **Accessibility / resilience:** honors `prefers-reduced-motion` (reduces particle
  counts and snaps scrolling), and if **WebGL is unavailable** it degrades gracefully to
  a readable static version of all content.
- **Visual language:** deep charcoal base, cyan/green/soft-pink neon accents,
  glassmorphic panels, Space Grotesk display + JetBrains Mono — consistent across every
  scene and matching the PowerPoint/PDF identity.

---

## File structure

```
Cinematic_Portfolio_3D/
├── index.html                 # structure + scene overlays
├── css/style.css              # cinematic styling, fallbacks, reduced-motion
├── js/
│   ├── main.js                # the entire 3D engine + scene content + scroll choreography
│   └── vendor/                # three.module.js, gsap.min.js, ScrollTrigger.min.js
├── assets/evidence/           # the real, sanitized screenshots & rendered code
├── Technical_Portfolio.pptx   # editable PowerPoint version (same identity)
├── Technical_Portfolio.pdf    # PDF version
├── Evidence_Index.md          # provenance + sanitization of every artifact
├── start.bat                  # convenience launcher (Windows)
└── README.md
```

---

## Credibility note

No evidence is fabricated. Every screenshot and code panel is a real artifact from the
owner's own `cyber` / `nodejs` project folders, sanitized per `Evidence_Index.md`
(license strings, host IPs and usernames blurred; credentials and personal identifiers
excluded). The 3D visuals exist to *present* that real work, never to invent it.
