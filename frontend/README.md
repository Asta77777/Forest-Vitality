# VitalityForest Frontend 🌲

Waldgesundheits-Monitoring Dashboard mit Vegetationsindex-Analyse und KI-Insights.

## Quick Start

```bash
# Dependencies installieren
npm install

# Dev Server starten
npm run dev

# Build für Production
npm run build
```

Öffne http://localhost:5173 und logge dich mit beliebiger E-Mail + 4+ Zeichen Passwort ein.

---

## Tech Stack

- **React 18** + TypeScript
- **Vite** für schnelles Development
- **React Router** mit Lazy Loading
- **Leaflet** für Karten
- **React Query** (vorbereitet für F2)
- **Zustand** (vorbereitet für State Management)

---

## Projektstruktur

```
src/
├── components/
│   ├── ai/              # AiChatPanel, InsightCard
│   ├── indexCalculator/ # IndexSelector, RunAnalysisButton
│   ├── layout/          # Sidebar, Topbar
│   └── map/             # MapView, DrawTools, IndexLegend
├── hooks/               # Mock Hooks (für F2 zu ersetzen)
├── layouts/             # MainLayout mit Auth-Protection
├── pages/               # Alle 5 Seiten
├── router/              # React Router Config
├── types/               # TypeScript Typen
├── constants/           # API Endpoints, Routes, Map Config
└── config/              # Environment Variablen
```

---

## Für F2: Hooks ersetzen

Die aktuellen Hooks in `src/hooks/` sind **Mocks** für UI-Entwicklung. Ersetze sie mit React Query:

| Mock Hook | Zu ersetzen mit |
|-----------|-----------------|
| `useAuth` | React Query + JWT Auth |
| `useRegions` | `useQuery` / `useMutation` für `/api/regions` |
| `useAnalysis` | `useQuery` / `useMutation` für `/api/analysis` |
| `useSentinelImages` | `useQuery` für `/api/sentinel` |
| `useAiInsights` | `useMutation` für `/api/ai/insights` |

**Interface beibehalten!** Die Pages erwarten diese Rückgabewerte:
```typescript
// useRegions soll zurückgeben:
{ regions, isLoading, selectedRegion, selectRegion, createRegion, deleteRegion }

// useAnalysis soll zurückgeben:
{ results, currentJob, isLoading, runAnalysis, getResultsByRegion }
```

---

## Environment Variablen

Erstelle `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_SENTINEL_API_KEY=your-key
VITE_MAP_TILE_URL=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
```

---

## Scripts

| Command | Beschreibung |
|---------|-------------|
| `npm run dev` | Dev Server auf port 5173 |
| `npm run build` | Production Build |
| `npm run lint` | ESLint prüfen |
| `npm run preview` | Production Build lokal testen |

---

## Bekannte Limitierungen

- **DrawTools**: Demo-Modus - generiert Mock-Polygone. Für echtes Zeichnen → `leaflet-draw` Plugin integrieren
- **Analysis Overlay**: Kein echtes Raster-Overlay, nur Indikator. Braucht GeoTIFF-Rendering
- **Auth**: localStorage Mock - Production braucht echte JWT-Auth

---

## Lizenz

Internes Projekt - VitalityForest Team
