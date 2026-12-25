# MistakeLab for Android

This is an Android Studio / Gradle project containing MistakeLab V52. It wraps the existing HTML, CSS and JavaScript in an Android WebView and keeps the existing Supabase public configuration. It includes a system file picker and a Save dialog for files made by the app. Android 7.0 or newer is required.

This source project was prepared without an Android SDK and its APK has not been built or tested on a phone yet. GitHub Actions can build a debug APK for personal testing; this is not a signed production release.

## Build the APK with GitHub Actions

1. Extract this ZIP on your computer.
2. Create a **new, private** GitHub repository for the Android project, so your existing website stays separate.
3. Upload the **contents** of the extracted `MistakeLab-Android` folder to the repository root. Include the `.github` folder: on macOS Finder, press Command + Shift + . to show hidden files. At the repository root you should see `settings.gradle`, `build.gradle`, `app`, and `.github`.
4. Open the repository's **Actions** tab. If prompted, enable Actions.
5. Select **Build Android APK** on the left, then **Run workflow** and **Run workflow** again.
6. Open the completed run. At the bottom under **Artifacts**, download **MistakeLab-Android-APK**. Extract it to get `app-debug.apk`.
7. Transfer the APK to your Android phone, open it in Files and install it. Android may ask you to allow installation from the app you used to open the file. Open MistakeLab after installation.

You must be signed in to GitHub to download the artifact. If the workflow fails, open the failed step's log and share it for diagnosis.

## Sync and data

- Sign in with the same Supabase account you use on the website. Follow the existing sync status and verify that records appear before relying on them.
- The Android app has separate local storage from your phone or laptop browser. Existing guest-only data does not automatically appear. Keep a backup on the original device before changing anything; use the website's existing sync or backup features to transfer data.
- Supabase authentication and sync need internet. PDF/OCR dependencies and some other libraries use CDNs, so PDF import may also need internet. The local interface is bundled, but offline behavior has not been fully verified.
- For new accounts, the confirmation email uses the Supabase project's configured Site URL. Confirm the email and then return to the Android app to sign in.
- Uninstalling the app removes its local data. Do not uninstall it until your data is synced and/or backed up.
- Android's Save dialog handles supported generated files up to 15 MB. PDFs opened from the source viewer are saved so they can be opened in a PDF app. Larger files should be exported using the browser version.

## Android Studio

Open the extracted project folder in Android Studio, allow Gradle to sync and install requested SDK packages, then choose **Build > Build APK(s)**. The generated debug APK is in `app/build/outputs/apk/debug/`.

The Android wrapper and cloud sync require real-device verification. The debug APK is intended for personal testing, not Play Store distribution.
