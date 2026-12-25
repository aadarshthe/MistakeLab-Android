# MistakeLab 57 — Native Android foundation

**Development milestone, not a production release.** Read this document before the historical README files. This source is based on MistakeLab 56. Echo Music is a design and architecture reference, not a music feature dependency.

## What changed

- Kotlin, Jetpack Compose, Material 3, a read-only workspace snapshot model and a ViewModel.
- A native home dashboard with exam countdown, 11-hour study target, weekly progress, quick actions, reflection, daily execution, backlog and workload.
- Light and pitch-black glass-inspired themes, Manrope typography, the supplied smiling green mascot as application and workspace icon.
- Native buttons delegate to the existing workspace; the original app remains available for all other features, including login, planner, revisions, tests, PDF and text import, analytics, backups and account.
- The legacy Java Activity remains the host for file selection, saving and notifications. Its existing workspace origin is unchanged.
- The native UI does not maintain a second database. The versioned JS adapter provides a read-only projection and allowlists actions. It suppresses the native overlay during login, active quizzes, dialogs and non-dashboard navigation.

## Files

| Path (relative to root) | Purpose |
|---|---|
| app/src/main/kotlin/com/mistakelab/upsc/MainActivity.kt | Activity and Compose lifecycle |
| app/src/main/kotlin/com/mistakelab/upsc/data/WorkspaceSnapshot.kt | JSON snapshot contract |
| app/src/main/kotlin/com/mistakelab/upsc/ui/HomeViewModel.kt | UI state |
| app/src/main/kotlin/com/mistakelab/upsc/ui/HomeScreen.kt | Native dashboard |
| app/src/main/kotlin/com/mistakelab/upsc/designsystem/Theme.kt | Colours and typography |
| app/src/main/kotlin/com/mistakelab/upsc/designsystem/Glass.kt | Reusable tinted glass surfaces |
| app/src/main/java/com/mistakelab/upsc/LegacyWorkspaceActivity.java | Existing Android bridge and workspace |
| app/src/main/assets/js/43-native-workspace.js | Snapshot and action adapter |
| app/src/main/assets/tests/native-workspace.test.cjs | Adapter regression tests |
| app/src/test/ | Kotlin unit test source |
| app/src/main/res/ | Launcher icon, font and theme assets |
| gradle/libs.versions.toml | Version catalogue |
| .github/workflows/android-apk.yml | CI test/build/artifact pipeline |

## Dependencies and Android Studio

AGP 8.7.3; Kotlin 2.0.21; Compose BOM 2024.10.01; Activity 1.9.3; Lifecycle 2.8.7; JDK 17; Gradle 8.9; Android compile/target SDK 35; min SDK 24.

1. Extract the archive. In Android Studio open the extracted MistakeLab-57-Native folder (the folder with settings.gradle).
2. Install SDK Platform 35 and Build Tools 35.0.0 via SDK Manager. Set Gradle JDK to 17. Use a local Gradle 8.9 distribution; the source does not contain a Gradle wrapper binary.
3. Sync Gradle. Run the debug app on an emulator or Android phone. Or invoke `gradle --no-daemon :app:testDebugUnitTest :app:lintDebug :app:assembleDebug`.
4. APK output: app/build/outputs/apk/debug/app-debug.apk.
5. Alternatively commit the extracted source to your existing Android repository on a development branch, preserving your working app and signing setup. Run the GitHub workflow via Actions > Build and test Android APK > Run workflow (once present on the default branch). On success, download the MistakeLab-57-Development-APK artifact.

Debug uses the application ID com.mistakelab.upsc.mobile.dev, separate from existing production data. Guest data is not automatically imported into this separate app. Export a backup before migration; test restore in development. Do not overwrite the existing APK or production signing key. Release signing is intentionally not included.

## Verification record

- Bundled source references, JS syntax, and asset hashes: passed.
- JavaScript tests: 16 passed, including three adapter cases.
- Kotlin unit test source added, not executed in this environment.
- Android compilation, lint, emulator/device tests, visual verification, live Supabase authentication/sync, and performance profiling: pending. The execution environment lacked Android/Gradle/Kotlin tooling; Gradle distribution could not be fetched. Browser smoke test could not launch because the Chromium executable was absent.
- No new APK is included. CI workflow is provided, not verified on GitHub.
- Glass styling is a tinted gradient/highlight treatment, not actual backdrop refraction or blur. No rendering-speed claims are made.

## Phase tracking

| Phase | Status |
|---|---|
| 1 Reference analysis | Prior audit delivered |
| 2 Android architecture | Incremental hybrid architecture implemented; native database migration deferred |
| 3 Design system | Initial Compose surfaces, theme, typography and home implemented; visual QA pending |
| 4 Core development | Home projection and delegation only; other features retain working legacy UI |
| 5 Backend integration | Legacy integration preserved; live sync and migration verification pending |
| 6 Testing | JS tests passed; Android build/device QA pending |
| 7 Production readiness | Pending signing, release security review, accessibility, performance and Play requirements |

Next gate: successfully compile and test the development APK, then migrate the planner and backlog, revision checkpoint screens, tests and analytics, account, and finally persistence/sync after verifying the current data schema and import/export compatibility. Avoid replacing the working backend or introducing unnecessary media dependencies.
