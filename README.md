# iMaps — Apple Maps-style Website Clone

A modern Apple-inspired map website clone focused on clean design and map interaction.

## Stack

- React + Vite
- TailwindCSS
- Leaflet + React-Leaflet map rendering
- OpenStreetMap + Carto tiles
- Nominatim geocoding for search

## Features

- Apple-like clean/glass UI
- Full-page interactive map
- Search location (forward geocoding)
- Preset curated places with cards
- Click-to-focus markers
- “Use my location” (browser geolocation)
- Light/Dark mode map styles
- Responsive desktop/mobile layout

## Run locally

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Build

```bash
cd frontend
npm run build
```

## Notes

- This clone intentionally has **no auth pages**.
- If geolocation permission is denied, the app remains centered on default coordinates.
- Nominatim has usage policies/rate limits; for production, use your own geocoding provider.
