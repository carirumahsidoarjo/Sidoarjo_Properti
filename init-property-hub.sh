#!/usr/bin/env bash

# ==========================================
# PROPERTY HUB - PROJECT INITIALIZER
# Next.js + TypeScript + Supabase
# ==========================================

set -e

echo "=== PROPERTY HUB INSTALLER ==="

# 1. Buat aplikasi Next.js
npx create-next-app@latest . \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --use-npm \
  --import-alias "@/*"

# 2. Install dependencies
npm install \
  @supabase/supabase-js \
  @supabase/ssr \
  zod \
  react-hook-form \
  @hookform/resolvers \
  lucide-react \
  recharts \
  date-fns \
  clsx \
  tailwind-merge

npm install -D supabase

# 3. Buat struktur folder
mkdir -p src/app/'(auth)'/login
mkdir -p src/app/'(dashboard)'/dashboard
mkdir -p src/app/'(dashboard)'/projects
mkdir -p src/app/'(dashboard)'/units
mkdir -p src/app/'(dashboard)'/customers
mkdir -p src/app/'(dashboard)'/bookings
mkdir -p src/app/'(dashboard)'/sales
mkdir -p src/app/'(dashboard)'/payments
mkdir -p src/app/'(dashboard)'/finance
mkdir -p src/app/'(dashboard)'/commissions
mkdir -p src/app/'(dashboard)'/reports
mkdir -p src/app/'(dashboard)'/settings

mkdir -p src/components/{ui,dashboard,projects,units,customers,payments}
mkdir -p src/lib/supabase
mkdir -p src/lib
mkdir -p src/services
mkdir -p src/types

mkdir -p supabase/migrations
mkdir -p supabase/functions/payment-reminder
mkdir -p supabase/functions/receipt-generator
mkdir -p tests

echo "=== PROJECT STRUCTURE CREATED ==="
