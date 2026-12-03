# FLYWHEEL — Engineering Experience 2026

An interactive, mobile-responsive engineering showcase for a stationary flywheel exhibition model.

## Features
- Interactive 3D flywheel with orbit controls, rotation toggle and exploded-view interaction
- Industrial graphite and brushed-metal visual language
- Design dimensions, theoretical calculations and assumptions
- Manufacturing sequence and engineering applications
- Safety note for stationary exhibition use
- Responsive layout for iPhone, tablet and desktop

## Local development
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```

## Deployment
Import this repository into Vercel or Cloudflare Pages. Use the Vite preset, build command `npm run build`, and output directory `dist`.

## Engineering data note
The current model and calculations use the project brief's interpreted dimensions: Ø125 mm outer diameter, 28 mm final thickness, concentric Ø38 × 14 mm and Ø16 × 13 mm stepped recesses. Density is assumed as 7,850 kg/m³. The estimated mass and inertia are theoretical and must be checked against the actual machined component. The 300 rpm energy example is illustrative only and is not an approved operating speed. Physical demonstration is intended to remain stationary unless independently verified for safe operation.

## Team
Add confirmed team member names and course details before public presentation.