# Deployment Guide

## Quick Deploy to Vercel (Recommended)

1. Push to GitHub:
```bash
git init
git add .
git commit -m "Initial commit: Virtual Chemistry Lab"
git remote add origin https://github.com/YOUR_USERNAME/chemistry-lab.git
git branch -M main
git push -u origin main
```

2. Visit https://vercel.com and:
   - Click "New Project"
   - Import your GitHub repository
   - Click Deploy
   - Your app will be live in ~1 minute

## Deploy to Netlify

```bash
npm run build
# Drag and drop the 'dist' folder to Netlify.com
```

## Deploy to GitHub Pages

1. Edit `package.json`:
```json
"homepage": "https://YOUR_USERNAME.github.io/chemistry-lab"
```

2. Install gh-pages:
```bash
npm install --save-dev gh-pages
```

3. Add to scripts in package.json:
```json
"deploy": "npm run build && gh-pages -d dist"
```

4. Deploy:
```bash
npm run deploy
```

## Environment Setup

No environment variables needed. The app works completely client-side.

## Production Optimizations

The build is already optimized with:
- Code splitting
- Tree shaking
- Minification
- Source map excluded

Just deploy the `dist/` folder!
