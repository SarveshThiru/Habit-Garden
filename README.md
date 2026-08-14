# 🌿 Habit Garden — Botanical Habit Tracker & Mindfulness Sanctuary

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

**Habit Garden** is an interactive, gamified habit tracker and mindfulness sanctuary. Each daily habit you commit to takes root as a living plant in a shared ecosystem. As you complete habits, your flora flourish across 5 botanical stages, unlock rare mythical species, build streaks, and receive poetic guidance from the **AI Master Botanist**.

---

## ✨ Features

- 🌸 **Unified Living Botanical Sanctuary**: Choose from 4 unique garden environments:
  - *Lush Meadow & Rolling Hills*
  - *Cedar Raised Planters & Brick Terraces*
  - *Zen Sanctuary & Shishi-Odoshi Water Spout*
  - *Victorian Glass Conservatory & Pavers*
- 🌦️ **Interactive Atmosphere & Weather System**:
  - *Sunny Day*: Rotating volumetric sunbeams, drifting golden pollen motes, and interactive solar flare bursts.
  - *Gentle Rain*: Multilayer slanted raindrops, soil splash impacts, low-lying mist, and clickable puddle ripples.
  - *Golden Hour*: Amber horizon glow, evening embers, and drifting dandelion tufts.
  - *Starlit Night*: Twinkling cosmic constellations, aurora borealis curtains, and clickable shooting stars / meteors.
- 🧙‍♂️ **AI Master Botanist (Powered by Gemini API)**:
  - Personalized botanical affirmations, habit vitality tips, and growth insights tailored to your active streaks.
  - Custom Seed Generator: Generates unique botanical species, lore, and bloom descriptions for your custom habits.
  - Graceful built-in offline botanical wisdom when no API key is provided.
- 🪴 **12+ Distinct Plant Species**:
  - *Monstera Deliciosa, Japanese Bonsai, Golden Sunflower, Lavender of Serenity, Silver Sage, Dragon Bamboo, Starry Orchid, and more*.
- 💧 **Interactive Garden Care**:
  - Clickable watering can with audio chimes.
  - *Spring Cloudburst (Water All)*: Garden-wide rainstorm with celebratory rainbow.
  - Fertile soil plots for planting new habits.
- 🎵 **Web Audio Synthesis**: Procedural chime synthesizer for water droplets, leaf rustling, and botanical level-ups without heavy external audio files.
- 🏆 **Achievements, Streaks, & Stats**: Track garden level, sunlight currency, total waterings, completion histories, and botanical badges.
- 💾 **Durable Persistence**: All progress and customizations automatically persist to your browser's local storage.

---

## 🚀 One-Click Deployment to Vercel

### Step 1: Export or Push to GitHub
1. Open the project in your terminal or use your Git client.
2. Initialize git and commit:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Habit Garden"
   ```
3. Create a new repository on [GitHub](https://github.com/new) and push your code:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/habit-garden.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Import into Vercel
1. Log in to [Vercel](https://vercel.com) and click **"Add New..." > "Project"**.
2. Select your `habit-garden` GitHub repository.
3. Vercel will automatically detect the settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `vite build` (or `npm run build`)
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. *(Optional)* In the **Environment Variables** section, add:
   - `GEMINI_API_KEY`: Your Google Gemini API Key (Get one free at [Google AI Studio](https://aistudio.google.com/app/apikey)).
5. Click **"Deploy"**.

Your Habit Garden will be live on your custom `.vercel.app` domain in seconds!

---

## 💻 Local Development Setup

### Prerequisites
- Node.js 18+ or 20+
- npm, pnpm, or bun

### Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/habit-garden.git
   cd habit-garden
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and add your Gemini API Key:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```

4. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Build for production:**
   ```bash
   npm run build
   ```

---

## 📁 Project Structure

```
├── api/
│   └── index.ts               # Vercel Serverless Function & Express API handler
├── src/
│   ├── components/
│   │   ├── BotanistAdvisor.tsx    # AI Master Botanist consultation modal
│   │   ├── GardenCanvas.tsx       # Living interconnected sanctuary canvas
│   │   ├── GardenDecorations.tsx  # Interactive wildlife, lanterns, fountain
│   │   ├── HabitCard.tsx          # Botanical habit card & tracker controls
│   │   ├── HabitModal.tsx         # New habit creation with AI custom seed generator
│   │   ├── PlantIllustration.tsx  # Dynamic SVG botanical renderers for 12+ species
│   │   ├── StatsModal.tsx         # Comprehensive garden statistics & charts
│   │   └── WeatherAtmosphere.tsx  # Interactive weather particles & animations
│   ├── data/
│   │   ├── initialHabits.ts       # Default starter habits & achievements
│   │   └── plants.ts              # Plant species definitions & growth metadata
│   ├── utils/
│   │   ├── audio.ts               # Web Audio API sound synthesizer
│   │   └── date.ts                # Streak calculations & date helpers
│   ├── App.tsx                    # Main sanctuary state manager & header
│   ├── main.tsx                   # React 19 entry point
│   ├── index.css                  # Tailwind CSS setup
│   └── types.ts                   # TypeScript interfaces
├── vercel.json                    # Vercel deployment configuration & API rewrites
├── vite.config.ts                 # Vite bundler configuration
├── package.json                   # Dependencies & scripts
└── .env.example                   # Environment variable template
```

---

## 🔑 Environment Variables

| Variable | Description | Required |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Google Gemini API key for AI Botanist consultations & custom seed generation | Optional (Built-in offline wisdom is provided if omitted) |

---

## 🛡️ License

MIT License — Feel free to use, modify, and distribute this project for your personal and mindfulness pursuits.
