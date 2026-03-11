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
  4. **Delete account (Settings):** The app’s “Delete account” button calls a Supabase Edge Function. Deploy it so the feature works (required for App Store). See [Delete account Edge Function](#delete-account-edge-function) below for deploy and delete steps.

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

## Delete account Edge Function

The **delete-account** Edge Function powers the “Delete account” option in Settings. It deletes the signed-in user’s storage objects and auth account (DB rows are removed by CASCADE).

### Deploy the function

1. Install the [Supabase CLI](https://supabase.com/docs/guides/cli) if needed (`npm install -g supabase` or use npx).
2. Log in and link your project (one-time):
   ```bash
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   ```
   Use your project ref from the Supabase dashboard URL: `https://supabase.com/dashboard/project/YOUR_PROJECT_REF`.
3. Deploy from the project root:

   ```bash
   supabase functions deploy delete-account
   ```

   The function uses `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`; these are set automatically in the Supabase Edge Runtime.

   **Why you see no logs:** The gateway verifies the JWT before forwarding. If it rejects the token, the function never runs (0 worker logs). The repo’s `supabase/config.toml` sets `verify_jwt = false` for `delete-account` so the request always reaches the function; we validate the JWT inside the function with `getUser(token)`. Redeploy after changing config so it takes effect.

### Delete the function from Supabase

If you want to remove the **delete-account** function from your hosted project (e.g. to disable account deletion or replace it later):

**Option A – Supabase CLI (recommended)**

1. From the project root, with the project linked (`supabase link`):
   ```bash
   supabase functions delete delete-account
   ```
2. Confirm when prompted. The function is removed from the project; the code in `supabase/functions/delete-account/` stays in your repo.

**Option B – Supabase Dashboard**

1. Open [Supabase Dashboard](https://supabase.com/dashboard) → your project.
2. In the left sidebar, go to **Edge Functions**.
3. Find **delete-account** in the list.
4. Open the function (click the name).
5. Use the **Delete** (or trash) action for that function and confirm.

**After deleting the function**

- The “Delete account” button in the app will still be visible, but the request will fail (e.g. 404 or function error). Users will see the error in the alert. To fully remove the feature from the app, you’d also need to remove or hide the button and any related UI/code.

## Stack

- Expo Router, Supabase (`@supabase/supabase-js`), `expo-secure-store`, `expo-image-picker`, `expo-file-system`, `@tanstack/react-query`, `react-native-url-polyfill`

## Layout

- **Auth**: `app/(auth)/sign-in.tsx`, `app/(auth)/verify-code.tsx`
- **Tabs**: `app/(tabs)/closet.tsx`, `outfits.tsx`, `settings.tsx`
- **Screens**: `app/add-item.tsx`, `app/add-outfit.tsx`, `app/item/[id].tsx`
- **Data**: `src/features/auth/repo.ts`, `src/features/closet/repo.ts` + `hooks.ts`, `src/features/outfits/repo.ts` + `hooks.ts`
- **Shared**: `src/lib` (supabase, storage, errors, theme), `src/types`, `src/state/auth.tsx`, `src/ui/components`

## AI Automation

- https://www.notion.so/Closet-Stories-AI-Automation-Workflow-Setup-32052fb331e4808089acc7c0cb06bbb2?source=copy_link
