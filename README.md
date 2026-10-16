# Youssef Ali — Portfolio

React + Vite + TypeScript, Motion, Lucide. Frontend-only.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
```

## Deploy to Vercel
1. Push this folder to a GitHub repo.
2. On vercel.com choose **Add New → Project**, import the repo.
3. Vercel detects Vite automatically (`npm run build`, output `dist`). Click **Deploy**.
(Or run `npx vercel` from this folder.)

## Replace your photo
Save your image as **`public/images/profile.jpg`** (square-ish, ~800×800px). It is cropped with `object-fit: cover` into the neon frame. To use another name or format, change `photo` in `src/data/content.ts`. Without a file, a "YA" monogram shows instead.

## Edit projects
Open **`src/data/content.ts`** → the `projects` array. Add, edit, or delete objects; each card re-renders automatically.
- `visual`: `"auth" | "api" | "research" | "dev" | "logic" | "review"` picks the animated thumbnail.
- `link`: set a real URL to show the "View project" button. Leave `""` and the button stays hidden.

## Update contact details
Change `email` in `src/data/content.ts`. It feeds the `mailto:` link, the copy button, and the displayed address. Footer year updates automatically.

## Edit text / colors
Copy for About and What I Do lives in `src/App.tsx`. Colors and spacing are CSS variables at the top of `src/styles.css`.

## Motion & accessibility
All animation is disabled under `prefers-reduced-motion`. The cursor ring/glow only runs on devices with a fine pointer, and never hides the native cursor.
