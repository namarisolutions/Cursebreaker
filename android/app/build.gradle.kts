// Cursebreaker for Android: a Trusted Web Activity that opens the website full screen.
// The site itself must serve /.well-known/assetlinks.json listing this app's signing key,
// or Android shows a browser address bar at the top (see android/README.md).

// Override the site with: ./gradlew bundleRelease -PtwaHost=example.com
val twaHost = (project.findProperty("twaHost") as String?) ?: "globalcursebreaker.com"

plugins {
    id("com.android.application")
}

android {
    namespace = "com.globalcursebreaker.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.globalcursebreaker.app"
        minSdk = 23
        targetSdk = 36
        // Raise versionCode by 1 for every upload to Google Play.
        versionCode = 1
        versionName = "1.0.0"

        manifestPlaceholders["hostName"] = twaHost
        resValue("string", "launch_url", "https://$twaHost/")
        resValue(
            "string",
            "asset_statements",
            "[{\\\"relation\\\": [\\\"delegate_permission/common.handle_all_urls\\\"], " +
                "\\\"target\\\": {\\\"namespace\\\": \\\"web\\\", \\\"site\\\": \\\"https://$twaHost\\\"}}]",
        )
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("com.google.androidbrowserhelper:androidbrowserhelper:2.6.2")
}
