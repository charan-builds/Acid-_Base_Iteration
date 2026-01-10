# Virtual Chemistry Lab v4.0

Interactive titration simulator with reaction equations, data export, and educational features.

## Features

- **Interactive Titration Simulation**: Real-time pH calculations and visualization
- **Reaction Equations**: View molecular and net ionic equations
- **Data Export**: Export titration curves as CSV or JSON
- **Experiment Comparison**: Save and compare multiple experiments side-by-side
- **Quiz Mode**: Test your chemistry knowledge with auto-generated questions
- **1:1 Neutralization Visualization**: See ion pairing in real-time
- **AI Tutor Mode**: Context-aware chemistry explanations
- **Multiple Acid/Base Pairs**: HCl, CH₃COOH, H₂SO₄, HNO₃, H₂CO₃ + NaOH, KOH, NH₃, Ca(OH)₂
- **Multiple Indicators**: Phenolphthalein, Methyl Orange, Bromothymol Blue
- **Lab Presets**: Pre-configured experiments for different learning levels
- **Warning System**: Real-time validation and chemistry warnings
- **Accessibility**: Keyboard controls for full operation

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Opens at http://localhost:3000

## Build for Production

```bash
npm run build
```

## Deploy

The `dist/` folder contains the optimized production build ready for deployment to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting service

## Project Structure

```
src/
  ├── components/
  │   ├── TitrationVisualizer.jsx    # Main React component
  │   └── TitrationVisualizer.css    # Component styles
  ├── classes/
  │   ├── SimulationEngine.js        # pH calculation engine
  │   ├── VisualController.js        # Indicator color logic
  │   ├── PourController.js          # Pour state machine
  │   ├── WarningEngine.js           # Validation system
  │   ├── NeutralizationExplainer.js # Ion visualization
  │   └── AITutor.js                 # Context-aware explanations
  ├── constants/
  │   ├── CONSTANTS.js               # Magic numbers and states
  │   └── chemistryConfigs.js        # Acid/base/indicator data
  ├── App.jsx
  └── main.jsx
  pages
  ├── LabSetup.jsx
  └── Experiment.jsx
```

## Chemistry Notes

- **Strong Acid-Strong Base**: Sharp equivalence point at pH 7.0
- **Weak Acid-Strong Base**: Equivalence point above pH 7.0 (higher for weaker acids)
- **Buffer Region**: Visible before equivalence with weak acids
- **Indicator Selection**: Must transition near equivalence point for clear endpoint

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Educational Use Only
