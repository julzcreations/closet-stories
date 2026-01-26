# Closet Stories

Expo (React Native) + TypeScript app for your closet and outfits. Auth via Email OTP (6-digit code), Supabase (Auth + Postgres + Storage).

## Setup

### 1. Install deps

```bash
npm install
```

### 2. Env

Copy `.env.example` to `.env` and set:

- `EXPO_PUBLIC_SUPABASE_URL` – Supabase Project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` – Publishable/anon key (`sb_publishable_...` or JWT). **Never use the secret key in the app.**

`app.config.js` loads `.env` via dotenv. Restart `npx expo start` after changing `.env`.

### 3. Supabase

- **Auth**: Enable Email in Auth → Providers. For 6-digit OTP, set the **Email** template body to use `{{ .Token }}` (the OTP) instead of a magic link, or use the “Email OTP” preset if available.
- **DB**: Run the schema migrations so the app can load Closet and Outfits:
  1. In Supabase Dashboard → **SQL Editor**, run `supabase/migrations/00001_initial_schema.sql` (creates `clothing_items`, `outfits`, `outfit_items` and RLS).
  2. **Required for Add Item / Vibes:** Add the `mood_keys` column. In SQL Editor, run:
     ```sql
     ALTER TABLE public.clothing_items
       ADD COLUMN IF NOT EXISTS mood_keys text[] NOT NULL DEFAULT '{}';
     ```
     (Or run the full `supabase/migrations/00002_clothing_items_mood_keys.sql`.)
  3. In **Storage** create a private bucket named `closet`. Then in SQL Editor run:
     ```sql
     CREATE POLICY "Users can manage own closet objects"
       ON storage.objects FOR ALL TO authenticated
       USING (bucket_id = 'closet' AND (storage.foldername(name))[1] = (auth.uid())::text)
       WITH CHECK (bucket_id = 'closet' AND (storage.foldername(name))[1] = (auth.uid())::text);
     ```

### 4. Run

```bash
npx expo start
```

### 5. App icon and splash (for production / App Store)

The red square you may see when the app loads in Expo Go comes from the **splash screen image** (`assets/splash-icon.png`) or **app icon** (`assets/icon.png`). Those assets are placeholders.

**Before releasing to the App Store or Play Store**, replace them with your own designs:

- **`assets/icon.png`** – App icon (1024×1024 for iOS; used by Expo for other sizes).
- **`assets/splash-icon.png`** – Shown while the app loads (e.g. a centered logo; keep it simple so it works on light and dark).
- **`assets/adaptive-icon.png`** – Android adaptive icon foreground (1024×1024; the outer 25% can be masked).

Splash and icon are configured in `app.json` (`expo.icon`, `expo.splash`, `expo.android.adaptiveIcon`). After replacing the files, rebuild (e.g. `eas build` or `expo prebuild`). The red square will not appear in production if the assets are valid.

## Stack

- Expo Router, Supabase (`@supabase/supabase-js`), `expo-secure-store`, `expo-image-picker`, `expo-file-system`, `@tanstack/react-query`, `react-native-url-polyfill`

## Layout

- **Auth**: `app/(auth)/sign-in.tsx`, `app/(auth)/verify-code.tsx`
- **Tabs**: `app/(tabs)/closet.tsx`, `outfits.tsx`, `settings.tsx`
- **Screens**: `app/add-item.tsx`, `app/add-outfit.tsx`, `app/item/[id].tsx`
- **Data**: `src/features/auth/repo.ts`, `src/features/closet/repo.ts` + `hooks.ts`, `src/features/outfits/repo.ts` + `hooks.ts`
- **Shared**: `src/lib` (supabase, storage, errors, theme), `src/types`, `src/state/auth.tsx`, `src/ui/components`
