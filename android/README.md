# Cursebreaker for Android

The Android app is a [Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity):
it opens the Cursebreaker website full screen, using the phone's Chrome, with no address bar.
Everything the site does (chat, privacy, reporting) works the same in the app, and site updates
reach the app right away with no new app release.

- **Package name:** `com.globalcursebreaker.app` (permanent once published on Google Play)
- **Opens:** `https://globalcursebreaker.com/` (change with `-PtwaHost=...`)
- **Targets:** Android 16 (API 36), runs on Android 6.0 (API 23) and up

## How the app and site prove they belong together

The site serves `/.well-known/assetlinks.json` (from `src/app/api/assetlinks/route.ts`) listing the
SHA-256 fingerprints of the keys that sign the app. If the fingerprint on the phone's copy of the
app isn't listed, Android still opens the app but shows a browser address bar at the top.

Google Play re-signs apps with its own "app signing key", so after creating the app in Play Console,
copy **Test and release > Setup > App signing > App signing key certificate > SHA-256** into the
`ANDROID_CERT_SHA256` variable in Railway (comma-separated if more than one). The upload key's
fingerprint is already built in.

## Building

GitHub Actions (`.github/workflows/android.yml`) builds an unsigned bundle whenever `android/`
changes, and keeps it as the `cursebreaker-unsigned-aab` artifact. To build locally instead, install
Android Studio or the Android SDK with JDK 17, then:

```bash
cd android
./gradlew bundleRelease          # -> app/build/outputs/bundle/release/app-release.aab
```

## Signing

If the repository's Actions secrets hold the upload key (`ANDROID_UPLOAD_KEYSTORE_B64`, the keystore
file in base64, and `ANDROID_UPLOAD_KEYSTORE_PASSWORD`), the workflow signs the bundle itself on
pushes and manual runs, and keeps it as the `cursebreaker-signed-aab` artifact. Otherwise, sign the bundle with the upload key before uploading it to Google Play. The key is **not** in this
repository. Keep it and its password backed up somewhere safe: if the upload key is lost, Google
Play support has to reset it before you can publish updates.

```bash
jarsigner -keystore cursebreaker-upload.jks -signedjar cursebreaker-1.0.0.aab app-release.aab upload
```

## Releasing an update

Only needed when the app itself changes (icon, name, Android settings). Raise `versionCode` by 1
in `app/build.gradle.kts`, build, sign, and upload the new bundle in Play Console.
