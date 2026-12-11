// Served at /.well-known/assetlinks.json (rewrite in next.config.ts).
// Digital Asset Links: proves to Android that this site and the Cursebreaker app belong
// together, so the app shows the site full screen with no browser bar.
// https://developer.android.com/training/app-links/verify-android-applinks
//
// Lists the upload key's fingerprint by default. After creating the app in Google Play
// Console, add the "App signing key certificate" SHA-256 fingerprint from
// Test and release > Setup > App signing to ANDROID_CERT_SHA256 (comma-separated) in Railway.

export const dynamic = "force-dynamic";

const PACKAGE_NAME = process.env.ANDROID_PACKAGE_NAME || "com.globalcursebreaker.app";
const UPLOAD_KEY_SHA256 = "0B:A2:4C:DA:3D:C3:30:47:AA:85:E1:E6:6B:6D:A5:94:F8:43:50:A9:6F:47:E0:53:DE:55:1A:2E:3F:C5:A1:00";

export function GET() {
  const fingerprints = [
    UPLOAD_KEY_SHA256,
    ...(process.env.ANDROID_CERT_SHA256 ?? "")
      .split(",")
      .map((f) => f.trim().toUpperCase())
      .filter((f) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(f)),
  ];
  const body = [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: PACKAGE_NAME, sha256_cert_fingerprints: [...new Set(fingerprints)] },
    },
  ];
  return Response.json(body, { headers: { "cache-control": "public, max-age=3600" } });
}
