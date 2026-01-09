@echo off
REM Build for production
echo 📦 Building for production...
cd /d "%~dp0"
call npm run build
echo.
echo ✅ Build complete! The 'dist' folder is ready to deploy.
echo.
echo Deploy options:
echo   1. Vercel: https://vercel.com (drag dist folder)
echo   2. Netlify: https://netlify.com (drag dist folder)
echo   3. GitHub Pages: Upload dist folder to gh-pages branch
echo.
pause
