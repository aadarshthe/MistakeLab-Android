# MistakeLab 53 for Android

Install MistakeLab-53.apk on an Android 7 or newer phone with an up-to-date Android System WebView. If the system WebView is outdated, modern JavaScript features may be unavailable. This is an independently signed app. Its package is com.mistakelab.upsc.mobile. Your earlier app has its own storage and stays installed.

## Bring over your work

1. Keep the previous app installed. For local data, go to Uploads & backup in that app, choose Export full backup and save the JSON privately.
2. Open MistakeLab 53 and choose Continue on this device. In More → Uploads & backup choose Import backup and select that file. Importing replaces records in the selected workspace. Check your test count, topics, and study hours before removing an older installation.
3. If you already use cloud sync, sign in to the same account and check the records before importing anything. The app inherits the existing Supabase project URL and public browser key. Keep service keys out of the client. Review database and storage access policies before public distribution.

## Using the mobile layout

- Home shows your countdown, daily study goal, weekly progress and planner. Tap Log time for a manual session. Tap the target to change your goal.
- Open Plan to see scheduled work. Add topic creates spaced reviews. Home → Show full dashboard opens the detailed reports.
- Tests offers My tests, Import PDF and Paste text. Check extracted questions and answers before saving. You can rate confidence with a single tap.
- Stats opens performance analysis. More opens a searchable list including backlog, subject trends, preparation tools and backups. The account icon opens sync and theme controls.
- Core scripts, PDF.js and the Supabase client are bundled. Cloud features and scanned-page OCR need an internet connection. Android exports have a 15 MB per-file limit. Large scans can exceed phone memory.

## Source and builds

The Android project uses JDK 17, Android SDK 35, Gradle 8.9 and Android Gradle Plugin 8.7.3. The app is a local HTML, CSS and JavaScript workspace inside Android WebView. Start in app/src/main/assets/index.html. Mobile styles live in css/android-mobile.css and navigation in js/42-mobile.js. Native code handles insets, Android Back, open and save dialogs.

Run from the project root with Gradle installed.

```sh
gradle --no-daemon assembleDebug
```

Debug builds use com.mistakelab.upsc.mobile.dev and their own signing key. The included GitHub Actions workflow creates a debug artifact. The delivered installation APK was compiled directly with the Android SDK platform 35, AAPT2, Java, D8, zipalign and apksigner. It passed signature and alignment verification. The debug workflow was not run here.

## Future updates

Save the private signing backup separately from this repository. To install an update over this APK, keep the release application ID, increment versionCode, and use the same signing key. Build with `gradle assembleRelease` and sign the unsigned release APK with the Android SDK apksigner command. Enter the password at the prompt. Keep the keystore, signing backup and password out of version control.

```sh
apksigner sign --ks /private/path/mobile.p12 --ks-key-alias mistakelab --out MistakeLab-update.apk app/build/outputs/apk/release/app-release-unsigned.apk
apksigner verify --verbose MistakeLab-update.apk
```

## Checks

```sh
cd app/src/main/assets
python3 verify.py
node --test tests/*.test.cjs
```

The manifest matches this delivery. Refresh its checksums after intended code changes. The legacy web documentation in this directory describes earlier builds. Use this file for Android.

Browser layout checks covered all fifteen sections at 320, 360, 390, 430 and 760 CSS pixels wide. Other browser checks covered topic creation, study log persistence, PDF text reading, text quiz import, answer confidence, submission and reload. Live account sync, OCR downloads, the device file picker, and installation on a physical phone remain untested.
