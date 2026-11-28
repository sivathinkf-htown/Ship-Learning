# Ship Structures

Learn how a ship's hull is built, on an interactive 3D model.

Five short lessons, from the whole ship down to single plates and stiffeners:

1. **The whole ship**: the main spaces and what each one is for
2. **Tour of the mid-ship block**: a slice of the hull, one group of parts at a time
3. **How loads flow**: follow the sea pressing on the side, part to part
4. **The ship as a beam**: why the hull bends, with the neutral axis worked out from the model's own steel
5. **Where cracks start**: the usual weak spots, and why

Five ship types (oil tanker, bulk carrier, container ship, LNG carrier, offshore supply vessel), a searchable glossary, and a library of the steel sections stiffeners are made from.

All descriptions are simplified, plain-English drafts for learning; the models are not to scale.

## Built with

- React 19 + TypeScript + Vite
- Three.js via `@react-three/fiber` and `@react-three/drei`
- Hull blocks are generated from parameters in code (`src/model/`), not drawn by hand
- Hosted on Azure Static Web Apps

## Run it

```bash
npm ci
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
```

## Note

This is the public, Learn-only edition of a personal learning app. A private edition also covers ship survey rules; that part is not in this repository.
