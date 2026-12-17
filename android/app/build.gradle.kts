import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
}

// package.json is the single public semantic-version source. The release
// workflow overrides VERSION_NAME with the verified tag version; a local debug
// build uses the same public version by default.
val packageVersion = Regex("\"version\"\\s*:\\s*\"([0-9]+\\.[0-9]+\\.[0-9]+(?:-rc\\.[1-9][0-9]*)?)\"")
    .find(rootProject.file("../package.json").readText())
    ?.groupValues?.get(1)
    ?: error("package.json must declare a MAJOR.MINOR.PATCH or MAJOR.MINOR.PATCH-rc.N public version")

// Local hardware-test packaging only. A debug APK shares the production
// applicationId but is debug-signed, so it cannot replace a release-signed
// install. With -PopenhybridHardwareTest=true (or OPENHYBRID_HARDWARE_TEST=1)
// the test build installs beside production under a separate applicationId,
// never touching the athlete's existing OpenHybrid data.
val hardwareTestPackage = (providers.gradleProperty("openhybridHardwareTest").orNull
    ?: System.getenv("OPENHYBRID_HARDWARE_TEST"))?.lowercase() in setOf("1", "true", "yes")

android {
    namespace = "com.mjb96.openhybrid"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.mjb96.openhybrid"
        minSdk = 26
        targetSdk = 36
        // Bump via CI: export VERSION_CODE=$(git rev-list --count HEAD) before the build.
        versionCode = System.getenv("VERSION_CODE")?.toIntOrNull() ?: 1
        versionName = System.getenv("VERSION_NAME") ?: packageVersion

        if (hardwareTestPackage) {
            applicationIdSuffix = ".hardwaretest"
            versionNameSuffix = "-hardwaretest"
        }

        buildConfigField("String", "APP_URL", "\"https://appassets.androidplatform.net/assets/www/index.html\"")
    }

    signingConfigs {
        // Release key supplied via CI environment variables or local.properties.
        // Keys: KEYSTORE_PATH, KEYSTORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD
        // For local overrides add them to android/local.properties (never commit that file).
        create("release") {
            val propFile = rootProject.file("local.properties")
            val props = Properties()
            if (propFile.exists()) props.load(propFile.inputStream())
            fun env(key: String): String? = System.getenv(key) ?: props.getProperty(key)
            storeFile   = env("KEYSTORE_PATH")?.let { file(it) }
            storePassword = env("KEYSTORE_PASSWORD").orEmpty()
            keyAlias    = env("KEY_ALIAS").orEmpty()
            keyPassword = env("KEY_PASSWORD").orEmpty()
        }
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        debug {
            isDebuggable = true
            // Uncomment to use a local dev server instead of bundled assets:
            // buildConfigField("String", "APP_URL", "\"http://10.0.2.2:8080/index.html\"")
        }
        release {
            isMinifyEnabled = true
            signingConfig = signingConfigs.getByName("release")
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

// Copy the web app into the bundled assets folder before each build.
tasks.register<Copy>("copyWebAssets") {
    from(rootProject.projectDir.parentFile) {
        include("index.html", "sw.js", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-512.png")
        // Tab icons declared by index.html. The WebView renders no browser chrome,
        // so they are only here to keep the packaged web root identical to the
        // staged one (scripts/stage-web-root.mjs) — a difference between the two
        // is how a 404 reaches production while a local run looks fine.
        include("favicon.ico", "favicon.svg", "favicon-32.png", "apple-touch-icon.png", "robots.txt")
        include("css/**")
        include("js/**")
        // The exercise stills and brand assets are precached REQUIRED_ASSETS; a
        // local assembleDebug without them rejects the whole service-worker
        // install (cache.addAll) and ships 404 demos.
        include("assets/**")
        // Settings → About → Licences reads these from the bundled assets.
        include("NOTICE.md")
        include("LICENSES/**")
    }
    into(layout.projectDirectory.dir("src/main/assets/www"))
}

tasks.named("preBuild") {
    dependsOn("copyWebAssets")
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.androidx.webkit)
    implementation(libs.androidx.core.splashscreen)
    implementation(libs.androidx.work.runtime.ktx)
    implementation(libs.health.connect)
    implementation(libs.kotlinx.coroutines.android)
    // Official Garmin Connect IQ Companion App SDK (Maven Central, AAR). The
    // SDK is the only phone↔watch transport; it owns no OpenHybrid workout data.
    implementation("${libs.garmin.companion.get()}@aar")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
}
