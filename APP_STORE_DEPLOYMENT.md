# Building and Deploying to App Store

This guide covers the process of building and submitting an Expo/React Native app to the Apple App Store using EAS (Expo Application Services).

## Quick Reference - Essential Commands

### Initial Setup (one time)
```bash
npx eas build:configure
```

### Build for App Store
```bash
npx eas build -p ios --profile production
```

### Submit to App Store Connect
```bash
npx eas submit -p ios --profile production --latest
```

### Check Project Health
```bash
npx expo doctor
```

### Fix Package Versions
```bash
npx expo install --check
```

---

## Prerequisites

1. **Apple Developer Account** ($99/year)
   - Sign up at [developer.apple.com](https://developer.apple.com)
   - Required for App Store distribution

2. **EAS Account**
   - Sign up at [expo.dev](https://expo.dev)
   - Link your Expo account to your Apple Developer account

3. **Project Setup**
   - Expo project with `eas.json` configured
   - `app.json` or `app.config.js` with proper iOS configuration

## Initial Setup

### 1. Configure EAS

```bash
npx eas build:configure
```

This will:
- Create an EAS project on expo.dev
- Generate `eas.json` if it doesn't exist
- Link your local project to EAS

**Note:** If you use `app.config.js` (dynamic config), EAS cannot automatically write the `projectId`. Add it manually:

```json
// app.json
{
  "expo": {
    "extra": {
      "eas": {
        "projectId": "your-project-id-here"
      }
    }
  }
}
```

### 2. Configure eas.json

Example `eas.json`:

```json
{
  "cli": {
    "version": ">= 5.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "production": {
      "distribution": "store",
      "autoIncrement": true
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "simulator": false
      }
    },
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    }
  },
  "submit": {
    "production": {}
  }
}
```

**Key settings:**
- `appVersionSource: "remote"` - EAS manages version/build numbers automatically
- `distribution: "store"` - For App Store/TestFlight (use `"internal"` for ad-hoc)
- `autoIncrement: true` - Automatically increment build numbers

### 3. Configure app.json

Required iOS settings:

```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.yourcompany.appname",
      "supportsTablet": true,
      "buildNumber": "1",
      "config": {
        "usesNonExemptEncryption": false
      },
      "infoPlist": {
        "ITSAppUsesNonExemptEncryption": false
      }
    }
  }
}
```

**Important:**
- `bundleIdentifier` must match your Apple Developer account
- `usesNonExemptEncryption: false` means your app only uses standard encryption (HTTPS, secure storage)
- Remove `buildNumber` from `ios` if using `appVersionSource: "remote"` (EAS manages it)

## Building the App

### Build Command

```bash
npx eas build -p ios --profile production
```

**Why `npx`?**
- `eas-cli` is installed locally in `node_modules`, not globally
- `npx` runs the local version from your project
- Alternatively, install globally: `npm install -g eas-cli`

### Build Process

1. **Credentials Setup** (first time only)
   - EAS will prompt for Apple Developer credentials
   - Choose to let EAS manage certificates/profiles automatically
   - EAS creates and stores:
     - Distribution Certificate
     - Provisioning Profile

2. **Project Upload**
   - EAS compresses and uploads your project
   - Computes project fingerprint (for caching)

3. **Build Execution**
   - EAS runs prebuild in the cloud
   - Installs dependencies
   - Builds native iOS app
   - Creates `.ipa` file

4. **Build Time**
   - First build: ~25-35 minutes
   - Subsequent builds: ~15-25 minutes (with caching)

### Build Profiles

- **`production`** - App Store/TestFlight builds (`distribution: "store"`)
- **`preview`** - Internal testing builds (`distribution: "internal"`)
- **`development`** - Dev client builds (includes `expo-dev-client`)

## Submitting to App Store Connect

### 1. Create App in App Store Connect

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Click **+** → **New App**
3. Fill in:
   - Platform: iOS
   - Name: Your App Name
   - Primary Language
   - Bundle ID: Must match `app.json` bundleIdentifier
   - SKU: Unique identifier (e.g., `app-name`)

### 2. Submit Build

```bash
npx eas submit -p ios --profile production --latest
```

**Flags:**
- `--latest` - Submit the most recent build
- Without `--latest`, EAS will prompt you to choose a build

### 3. Submission Process

1. **Authentication**
   - EAS prompts for Apple ID credentials
   - Can use App Store Connect API Key (recommended for CI/CD)

2. **Upload**
   - EAS uploads the `.ipa` to App Store Connect
   - Takes a few minutes

3. **Apple Processing**
   - Apple processes the build (5-15 minutes typically)
   - You'll receive an email when complete
   - Build appears in App Store Connect → Your App → TestFlight

### 4. TestFlight Setup

1. **Add Testers**
   - Go to TestFlight tab in App Store Connect
   - Add internal testers (up to 100)
   - Add external testers (up to 10,000)

2. **What to Test**
   - Add "What to Test" notes for testers
   - Required for external testers

3. **Distribute**
   - Internal testers get immediate access
   - External testers require Apple review (24-48 hours)

## Getting iPad Screenshots (BrowserStack)

If you're on Windows or don't have access to an iPad/Mac, use [BrowserStack App Live](https://www.browserstack.com/app-live) to capture iPad screenshots for App Store Connect.

### Prerequisites

- iOS build (`.ipa`) from EAS with env vars set (see [Environment Variables](#environment-variables))
- [BrowserStack](https://www.browserstack.com) account (free trial available)

### Step 1: Build the app

```bash
npx eas build -p ios --profile production
```

Ensure `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set in EAS Environment Variables (or in `eas.json` under your build profile's `env`). Without these, the app will crash on launch.

### Step 2: Download the .ipa

When the build finishes, download the `.ipa` from the EAS dashboard.

### Step 3: Upload to BrowserStack

1. Go to [App Live](https://www.browserstack.com/app-live) and sign in
2. Click **Uploaded Apps** → **Upload**
3. Select your `.ipa` (or drag & drop)
4. Wait for the upload to complete

### Step 4: Start an iPad session

1. Under **Select a device**, filter by **iOS** and **Tablet** (or search "iPad")
2. Choose an iPad model (e.g., iPad Pro 12.9", iPad Air, iPad 9th)
3. Select your uploaded app
4. Click **Start Session**

### Step 5: Capture screenshots

1. Navigate to the screens you want (closet, outfits, settings, etc.)
2. On the vertical toolbar (right side), click **Capture Screenshot**
3. Screenshots save as `.png` to your Downloads folder
4. Use **Rotate Device** for portrait/landscape as needed
5. Repeat for each screen and orientation

### App Store Connect sizes

- **12.9" iPad Pro:** 2048×2732 (portrait) or 2732×2048 (landscape)
- **11" iPad Pro:** 1668×2388 or 2388×1668
- **10.5" iPad Pro:** 1668×2224 or 2224×1668

Screenshots from the corresponding iPad model on BrowserStack will match these sizes.

### Console errors

You may see `animationDidStop without a matching animationStarted` in the BrowserStack logs. These come from the automation layer, not your app. They are safe to ignore and do not affect screenshots or real users.

## Common Issues and Solutions

### 1. "Invalid project root: .../eas"

**Problem:** Running `npx expo eas build` instead of `npx eas build`

**Solution:** Use `npx eas build` directly (not `npx expo eas build`)

### 2. "appVersionSource is not allowed" in eas.json

**Problem:** `appVersionSource` was placed in `build.production` instead of `cli`

**Solution:** Move to `cli` section:
```json
{
  "cli": {
    "appVersionSource": "remote"
  },
  "build": {
    "production": {
      "autoIncrement": true
      // NO appVersionSource here
    }
  }
}
```

### 3. "distribution must be one of [store, internal]"

**Problem:** Used `"app-store"` instead of `"store"`

**Solution:** Use `"store"` for App Store/TestFlight:
```json
{
  "build": {
    "production": {
      "distribution": "store"  // NOT "app-store"
    }
  }
}
```

### 4. App Crashes in TestFlight

**Common causes:**
- **Package version mismatches** - Run `npx expo doctor` to check
- **Missing environment variables** - Set production env vars in EAS dashboard
- **Dev client in production** - Ensure `developmentClient: false` in production profile
- **React version mismatch** - Ensure `react` matches `react-native-renderer` version

**Fix package versions:**
```bash
npx expo install react-native-get-random-values@~1.11.0
npx expo install @react-native-community/datetimepicker@8.4.4
```

### 5. "Cannot automatically write to dynamic config"

**Problem:** EAS can't write to `app.config.js` automatically

**Solution:** Manually add required values to `app.json`:
- `extra.eas.projectId`
- `ios.infoPlist.ITSAppUsesNonExemptEncryption`

### 6. Package Version Mismatches

**Check:**
```bash
npx expo doctor
```

**Fix:**
```bash
npx expo install --check
```

This updates all packages to Expo SDK-compatible versions.

## Environment Variables

For production builds, set environment variables in EAS:

1. Go to [expo.dev](https://expo.dev) → Your Project → Environment Variables
2. Add variables for `production` environment
3. Use `EXPO_PUBLIC_*` prefix for variables accessible in your app

Example:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_APPLE_REVIEWER_PASSWORD` (optional; for Apple reviewer test account)

### Apple reviewer test account

To let Apple reviewers log in without receiving an email:

1. **Create the test user in Supabase**
   - Supabase Dashboard → Authentication → Users → **Add user**
   - Email: `reviewer@closetstories.com`
   - Password: `Test1234!` (or match the value you set in env)

2. **Set the password in EAS**
   - Expo Dashboard → Your Project → Environment Variables → production
   - Add `EXPO_PUBLIC_APPLE_REVIEWER_PASSWORD` = `Test1234!` (same as the Supabase user password)

3. **Give Apple these credentials**
   - **Email:** `reviewer@closetstories.com`
   - **Code:** `123456`

Flow: tester enters the email, taps "Send login email" (no email is sent for this account), then enters the 6-digit code `123456` and signs in.

## Best Practices

1. **Version Management**
   - Use `appVersionSource: "remote"` for automatic versioning
   - EAS increments build numbers automatically

2. **Build Profiles**
   - Use `production` for App Store builds
   - Use `preview` for internal testing
   - Use `development` for dev client builds

3. **Credentials**
   - Let EAS manage certificates/profiles (easier)
   - Or provide your own if you have specific requirements

4. **Testing**
   - Always test in TestFlight before submitting for review
   - Use internal testers for quick iterations
   - Use external testers for broader testing

5. **Monitoring**
   - Check build logs on [expo.dev](https://expo.dev) if builds fail
   - Monitor TestFlight crash reports in App Store Connect

## Workflow Summary

1. **Initial Setup** (one time)
   ```bash
   npx eas build:configure
   # Add projectId to app.json if needed
   ```

2. **Build**
   ```bash
   npx eas build -p ios --profile production
   ```

3. **Submit**
   ```bash
   npx eas submit -p ios --profile production --latest
   ```

4. **Test in TestFlight**
   - Wait for Apple processing (5-15 min)
   - Add testers in App Store Connect
   - Test the build

5. **Submit for Review** (when ready)
   - Complete app metadata in App Store Connect
   - Submit for App Store review

## Useful Commands

```bash
# Check project health
npx expo doctor

# List builds
npx eas build:list

# View build details
npx eas build:view [build-id]

# Check EAS login
npx eas whoami

# Update packages to compatible versions
npx expo install --check
```

## Resources

- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [EAS Submit Documentation](https://docs.expo.dev/submit/introduction/)
- [App Store Connect](https://appstoreconnect.apple.com)
- [Expo Dashboard](https://expo.dev)
- [BrowserStack App Live](https://www.browserstack.com/app-live) – iPad screenshots on Windows
