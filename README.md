# AI & Mechatronics Hub

The team hub of the IMechE ASOIU AI & Mechatronics team: projects, sessions and photos, attendance, the mentor network, insights, the calendar and the hub guide.

Live site: https://ai-mechatronics-hub.vercel.app · mirror: https://huseynamanatov419-dot.github.io/ai-mechatronics-hub/

## Structure

| Folder | What lives there |
|---|---|
| `public/js/data/` | Content only: team, mentors, sessions, calendar, guide… |
| `public/js/features/` | Logic for each section (render, open, route) |
| `public/js/main.js` | Startup state and event wiring |
| `src/styles/` | Design (CSS), bundled by Vite |
| `public/p`, `public/g`, `public/d` | Photos, guide screenshots, documents |

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the pieces fit together (in Azerbaijani).

## Develop

```bash
npm install
npm run dev     # local server with live reload
npm run build   # production build in dist/
```

Built with Vite, deployed on Vercel. Maintained by Hüseyn Amanatov with Claude.
