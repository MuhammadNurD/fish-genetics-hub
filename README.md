# Fish Genetics Hub

An all-in-one React app for betta fish breeding — genetics prediction and spawn/clutch tracking with milestone reminders. Built with scalability in mind so additional fish species can be added later.

## Features

### Genetics Predictor
- Input two parent genotypes across 12 betta loci (iridescent blue, spread, marble, extended red, melano, cambodian, and more)
- Instant Punnett square breakdown per locus
- Combined multi-locus offspring probability profiles
- Toggle active loci to focus on relevant traits

### Spawn & Clutch Tracker
- Log spawns with pair names, dates, clutch size, and notes
- Auto-calculated milestones: hatch, free-swimming, first feeding, labyrinth development, juvenile transition, sexing age, breeding age
- Mark milestones complete as you go
- Browser notification reminders on milestone dates (opt-in)
- All data persisted in localStorage

## Branch Workflow

This repo uses three branches — see [BRANCHES.md](./BRANCHES.md):

| Branch | Role |
|--------|------|
| `dev/feature` | Active development (default) |
| `dev/merge` | Integration / staging |
| `main` | Production releases |

## Connect to GitHub

```bash
gh auth login
./scripts/push-to-github.sh fish-genetics-hub
```

Or create the repo manually on GitHub, then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/fish-genetics-hub.git
git push -u origin main dev/merge dev/feature
```

Set **main** as the default branch in GitHub repo settings after the first push.

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build for Production

```bash
npm run build
npm run preview
```

## Adding New Species

1. Create a new file in `src/data/species/` (e.g. `guppy.ts`)
2. Define loci and milestone templates using the `SpeciesDefinition` type
3. Register it in `src/data/species/index.ts`

The genetics engine and UI will automatically pick up the new species.

## Disclaimer

Results are Mendelian probability estimates. Real betta color involves polygenic effects, marble transposons, red loss, and line-specific modifiers. Always prioritize fish health over color outcomes.
