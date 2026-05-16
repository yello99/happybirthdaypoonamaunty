# Build MathPop as an Android APK

This project is configured with [Capacitor](https://capacitorjs.com/) to wrap the web app into a native Android APK.

## Quick Option: PWABuilder (Easiest, 5 minutes)

If you just want an APK **without installing anything** on your computer:

1. **Publish your app** in Lovable to get a live URL.
2. Go to [pwabuilder.com](https://www.pwabuilder.com/).
3. Enter your published app URL.
4. Click **Package** → **Android** → Download the `.apk` or `.aab`.
5. Transfer the APK to an Android phone and install it.

> **Note:** PWABuilder creates a lightweight "Trusted Web Activity" APK that opens your live website. It requires an internet connection to work.

---

## Full Native Option: Capacitor + Android Studio (Best)

This produces a **real native Android app** that works offline and feels like a proper app. Requires Android Studio on your computer.

### Prerequisites

1. **Node.js** (v20 or later) — [Download here](https://nodejs.org/)
2. **Android Studio** — [Download here](https://developer.android.com/studio)
3. **Java JDK 17 or 21** — Android Studio usually bundles this
4. **Android SDK** — Installed automatically when you first open Android Studio

### Step-by-Step Build Instructions

#### 1. Clone or download your project

From Lovable:
- Desktop: Open the Code Editor → click **Download codebase** at the bottom of the file tree.
- Or: Connect to GitHub and clone the repo.

Extract the ZIP to a folder on your computer.

#### 2. Install dependencies

Open a terminal in the project folder and run:

```bash
npm install
```

#### 3. Build the web app

```bash
npm run build
```

This creates static files in the `dist/` folder.

#### 4. Sync Capacitor with Android

```bash
npx cap sync android
```

This copies your web build into the Android project and installs native plugins.

#### 5. Open in Android Studio

```bash
npx cap open android
```

This launches Android Studio with the native Android project.

#### 6. Build the APK in Android Studio

1. In Android Studio, wait for Gradle to sync (you'll see a progress bar).
2. Click **Build** in the top menu → **Build Bundle(s) / APK(s)** → **Build APK(s)**.
3. Android Studio will build the APK. When done, a notification appears in the bottom-right — click it to find the file.

The APK will be located at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

#### 7. Install on your phone

- **Option A:** Connect your Android phone via USB with USB debugging enabled → Click the green **Run** play button in Android Studio.
- **Option B:** Transfer the APK file to your phone (email, Google Drive, USB) → Open it on the phone to install.

> **Note:** You may need to enable "Install from unknown sources" in your phone's security settings.

#### 8. Create a signed release APK (for Google Play Store)

If you want to publish on the Play Store, you need a signed release build:

1. In Android Studio: **Build** → **Generate Signed Bundle/APK**.
2. Choose **APK**.
3. Create a new keystore (or use an existing one). **Keep this keystore safe** — you cannot update your app without it.
4. Select the keystore, enter passwords, and click **Next**.
5. Choose **release** as the build variant.
6. Click **Create** to generate `app-release.apk`.

---

## Updating the App Later

When you make changes in Lovable and want to update the APK:

1. Download the updated codebase (or pull from GitHub).
2. Run `npm install` (if dependencies changed).
3. Run `npm run build`.
4. Run `npx cap sync android`.
5. Open Android Studio (`npx cap open android`) and build again.

---

## Project Structure

```
MathPop/
├── src/                  # Your React/TanStack web app
├── public/               # Static assets (icons, etc.)
├── android/              # Generated native Android project
│   └── app/src/main/     # Android manifest, resources, etc.
├── dist/                 # Web build output (auto-generated)
├── capacitor.config.ts   # Capacitor configuration
└── BUILD_APK.md          # This file
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `JAVA_HOME not set` | Set environment variable `JAVA_HOME` to your JDK path (e.g., `/Applications/Android Studio.app/Contents/jbr/Contents/Home` on Mac) |
| Gradle sync fails | In Android Studio, click **File** → **Sync Project with Gradle Files** |
| App shows blank screen | Make sure `npm run build` completed without errors and `npx cap sync` was run after |
| Icons look wrong | The app icon is at `public/icon-192.png`. Android Studio will copy this into the Android resources. For production, generate a proper adaptive icon set |
| "Parse Error" on install | The APK might be corrupted. Rebuild and transfer again |

## Capacitor Resources

- [Capacitor Docs](https://capacitorjs.com/docs)
- [Android Setup Guide](https://capacitorjs.com/docs/getting-started/environment-setup)
- [Building for Android](https://capacitorjs.com/docs/android)

## Need Help?

If you get stuck, the **PWABuilder** route above is the fastest way to get an APK. The Capacitor route gives you a better, offline-capable app but requires more setup.
