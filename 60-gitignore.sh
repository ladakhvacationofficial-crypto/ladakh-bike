#!/bin/bash
set -e
echo "=================================================="
echo "  [60] .gitignore — protect secrets & bloat"
echo "=================================================="

PROJ="$USERPROFILE/Desktop/ladakh-bike"
cd "$PROJ" || { echo "❌ project folder not found"; exit 1; }

if [ -f .gitignore ]; then
  cp .gitignore .gitignore.bak
  echo "⚠  Existing .gitignore backed up to .gitignore.bak"
fi

cat > .gitignore << 'ENDOFFILE'
# ── Dependencies ──
node_modules/
**/node_modules/
.pnp
.pnp.js

# ── Secrets — NEVER commit these ──
.env
.env.local
.env.production
.env*.local
**/.env
**/.env.production

# ── Next.js build output ──
.next/
out/
build/
**/.next/
dist/

# ── NestJS build output ──
backend/dist/

# ── Prisma local database ──
*.db
*.db-journal
*.sqlite

# ── Uploaded media (user content, not code) ──
backend/uploads/*
!backend/uploads/.gitkeep
frontend/public/images/hero.jpg
frontend/public/audio/*.mp3

# ── Logs ──
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# ── OS / editor cruft ──
.DS_Store
Thumbs.db
*.swp
.vscode/*
!.vscode/extensions.json
.idea/

# ── Backups from the .sh scripts ──
*.bak
*.bak-*
*.bak-skin
ENDOFFILE

# keep the uploads folder in git but not its contents
mkdir -p "$PROJ/backend/uploads"
touch "$PROJ/backend/uploads/.gitkeep"

echo "✅ .gitignore written"
echo ""
echo "  Ignored: node_modules, .env secrets, build output,"
echo "  the local database, uploaded media, and .bak files."
echo ""
echo "  SAFETY CHECK — run this to confirm no .env is staged:"
echo "    cd ~/Desktop/ladakh-bike"
echo "    git init"
echo "    git add -A"
echo "    git status | grep -i env"
echo ""
echo "  If that prints NOTHING, your secrets are safe. Good."
echo "  If it lists a .env file, STOP and tell me before pushing."
echo "=================================================="
