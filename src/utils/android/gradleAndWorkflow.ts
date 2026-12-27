import type { AndroidSourceFile } from '../androidTemplateFiles';

export const ANDROID_REPO_NAME = 'ofoq-smart-apk';
export const ANDROID_APP_RELEASE_NAME = 'OfoqSmart';
export const ANDROID_VERSION_NAME = '3.0.0';
export const ANDROID_VERSION_CODE_BASE = 3000;
export const ANDROID_ZIP_FILENAME = 'OfoqSmart-Android.zip';
export const GITHUB_WORKFLOW_PATH = '.github/workflows/build-apk.yml';

export const AI_HANDOFF_PROMPT = `# OfoqSmart (أفق الذكي) — Android APK v3.0.0 Handoff Prompt
أنت مطوّر أندرويد خبير (Kotlin + Gradle + WebView + GitHub Actions) ومصمم واجهات محمول داكنة.
المشروع الحالي هو **OfoqSmart (أفق الذكي)** — الإصدار **v3.0.0 (versionCode ${ANDROID_VERSION_CODE_BASE}+)** لمستودع GitHub جديد باسم \`${ANDROID_REPO_NAME}\`.

## الهدف
استلام مشروع الأندرويد داخل ملف \`${ANDROID_ZIP_FILENAME}\` (أو داخل المستودع مباشرة)، وفهم بنيته بالكامل دون حذف أي ميزة موجودة، ثم تطويره أو إصلاحه وبناء ملف APK حقيقي عبر GitHub Actions.

## معلومات المشروع الأساسية (لا تغيّرها عشوائياً)
- **اسم التطبيق الظاهر:** أفق للصور / OfoqSmart
- **اسم المستودع الجديد على GitHub:** \`${ANDROID_REPO_NAME}\`
- **الإصدار الحالي:** \`versionName = "${ANDROID_VERSION_NAME}"\` | \`versionCode = maxOf(${ANDROID_VERSION_CODE_BASE}, 2990 + GITHUB_RUN_NUMBER)\`
- **معرف الحزمة (applicationId / namespace):** \`com.ofoq.imagedownloader\`
  - ملاحظة: حافظ عليه كما هو إن كنت تريد التحديث فوق النسخة السابقة دون فقدان البيانات والكوكيز، أو أضف \`applicationIdSuffix = ".v3"\` في \`build.gradle.kts\` فقط إذا طلب المستخدم تثبيته كتطبيق منفصل بجانب النسخة القديمة.
- **مفتاح التوقيع:** استخدم نفس Secret \`OFOQ_KEYSTORE_BASE64\` إن وُجد، وإلا يتم استخدام كاش \`~/.android/debug.keystore\` داخل GitHub Actions.
- **SDK / Build:** \`compileSdk = 34\`, \`targetSdk = 34\`, \`minSdk = 24\`, JDK 17, Gradle 8.7.
- **ملف البناء التلقائي:** \`.github/workflows/build-apk.yml\` (يُنتج \`OfoqSmart-v${ANDROID_VERSION_NAME}.apk\` داخل Artifact باسم \`OfoqSmart-APK\`).

## أهم المكونات الموجودة حالياً (ممنوع حذفها أو تبسيطها)
1. **BrowserActivity.kt** — متصفح WebView داكن متكامل (شريط عنوان كبسولي علوي، شريط سفلي يضم زر التحميل الأزرق، تلقائي AI، مجلد الصور، ImgBB، الحماية، الرئيسية، أمام/رجوع، شريط تبويبات دائرية ومجموعات عبر \`BrowserTabsStore\`).
2. **GalleryActivity.kt** — معرض استخراج الصور المتقدم (تحديد الكل، نطاق، تصفية، إزالة المتكررات، شبكة/متدرج، خيارات تحميل إلى \`Downloads/OfoqImages\` أو \`Downloads/WebImage\` أو ZIP أو ImgBB).
3. **FilesActivity.kt** — إدارة المجلدات الذكية ووسوم Pixiv والبحث والتصفية وإنشاء ألبوم ImgBB.
4. **OfoqSmartBrain.kt / PixivVisualAnalyzer.kt / OpenRouterVisionAnalyzer.kt** — التحليل البصري الذكي وتوليد الوسوم الإنجليزية واتخاذ قرارات الأتمتة.
5. **ImgBBUploader.kt + حقن ImgBB في BrowserActivity** — الرفع المباشر والتلقائي إلى ImgBB مع:
   - \`baselineKeysSet\` لعدم خلط الصور القديمة بالجديدة.
   - انتظار توقف مؤشر التحميل وإيقاف النقر التلقائي عند تعليق الرفع.
   - تحديد الصور الجديدة فقط ثم فتح زر «إجراءات» لإنشاء الألبوم.
6. **KeyboardSetupActivity.kt & KeyboardTapAccessibilityService.kt** — خدمة الكتابة التلقائية على الكيبورد.
7. **TrainingLabActivity.kt & TrainingDatasetStore.kt** — مختبر التدريب وتصدير بيانات التقييم.
8. **SettingsActivity.kt & HistoryActivity.kt & HomeActivity.kt** — الإعدادات، بصمة SHA-256 لمفتاح التوقيع، السجل، والشاشة الرئيسية.

## قواعد صارمة قبل أي تعديل
1. **اقرأ أولاً** الملفات المطلوبة فقط ولا تعِد كتابة المشروع من الصفر.
2. **حافظ على الثيم الداكن الموحد** (\`#0B0D13\` / \`#12141C\` / \`#1B1F2C\` / \`#2563EB\`) واستخدم \`androidx.appcompat.widget.AppCompatButton\` بدل \`<Button>\` لتجنّب اللون البنفسجي الافتراضي من Material 3.
3. **تأكد أن كل مورد يُشار إليه موجود فعلاً** (\`R.layout.*\`, \`R.id.*\`, \`R.drawable.*\`, \`@xml/*\`) ولا تترك أي كلمة \`undefined\` من JavaScript داخل ملفات Kotlin.
4. **ممنوع حذف أي وظيفة قائمة** أو كسر \`OfoqBridge\` أو أسماء التبويبات ومخازن \`ofoq_prefs\` / \`ofoq_history\`.
5. **عند طلب ميزة أو إصلاح جديد:**
   - اشرح الخطة باختصار بالعربية قبل التعديل.
   - طبّق التعديل بدقة على الملفات المعنية فقط.
   - ارفع \`versionName\` / \`versionCode\` عند الحاجة لإصدار APK جديد.
   - شغّل / تحقق من GitHub Actions وتأكد أن \`gradle assembleDebug\` يمر بلا أخطاء.

## المطلوب الآن
(اكتب هنا التعديل أو الميزة الجديدة التي تريدها بعد رفع ملف \`${ANDROID_ZIP_FILENAME}\` أو ربط المستودع \`${ANDROID_REPO_NAME}\`.)
`;

export const GITHUB_WORKFLOW_YAML = `name: Build OfoqSmart APK

on:
  push:
    branches: [ main, master ]
  pull_request:
    branches: [ main, master ]
  workflow_dispatch:

permissions:
  contents: read

jobs:
  build-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Unpack OfoqSmart-Android.zip if present
        shell: bash
        run: |
          set -euo pipefail
          if [ -f "OfoqSmart-Android.zip" ] && [ ! -f "settings.gradle.kts" ]; then
            echo "Extracting OfoqSmart-Android.zip..."
            unzip -o OfoqSmart-Android.zip
          fi
          if [ ! -f "settings.gradle.kts" ] || [ ! -f "app/build.gradle.kts" ]; then
            echo "::error::Missing Gradle project files (settings.gradle.kts / app/build.gradle.kts). Upload OfoqSmart-Android.zip or extract the project files to the repository root."
            exit 1
          fi

      - name: Verify Android SDK and accept licenses
        shell: bash
        run: |
          set -euo pipefail
          SDK_DIR="\${ANDROID_HOME:-\${ANDROID_SDK_ROOT:-}}"
          if [ -z "$SDK_DIR" ] || [ ! -d "$SDK_DIR" ]; then
            echo "::error::Android SDK directory not found in ANDROID_HOME or ANDROID_SDK_ROOT."
            exit 1
          fi
          echo "ANDROID_HOME=$SDK_DIR" >> "$GITHUB_ENV"
          mkdir -p "$SDK_DIR/licenses"
          grep -q "24333f8a63b6825ea9c5514f83c2829b004d1fee" "$SDK_DIR/licenses/android-sdk-license" 2>/dev/null || printf "\\n24333f8a63b6825ea9c5514f83c2829b004d1fee\\n" >> "$SDK_DIR/licenses/android-sdk-license"
          echo "Using Android SDK: $SDK_DIR"

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.7'

      - name: Restore debug keystore or decode stable keystore secret
        shell: bash
        env:
          OFOQ_KEYSTORE_BASE64: \${{ secrets.OFOQ_KEYSTORE_BASE64 }}
          OFOQ_KEYSTORE_PASSWORD: \${{ secrets.OFOQ_KEYSTORE_PASSWORD }}
          OFOQ_KEY_ALIAS: \${{ secrets.OFOQ_KEY_ALIAS }}
          OFOQ_KEY_PASSWORD: \${{ secrets.OFOQ_KEY_PASSWORD }}
        run: |
          set -euo pipefail
          if [ -n "$OFOQ_KEYSTORE_BASE64" ]; then
            if [ -z "$OFOQ_KEYSTORE_PASSWORD" ] || [ -z "$OFOQ_KEY_ALIAS" ] || [ -z "$OFOQ_KEY_PASSWORD" ]; then
              echo "::error::OFOQ_KEYSTORE_BASE64 is set, but one or more signing secrets (OFOQ_KEYSTORE_PASSWORD, OFOQ_KEY_ALIAS, OFOQ_KEY_PASSWORD) are missing."
              exit 1
            fi
            mkdir -p "$HOME/.android"
            echo "$OFOQ_KEYSTORE_BASE64" | base64 -d > "$HOME/.android/ofoq-stable.jks"
            if [ ! -s "$HOME/.android/ofoq-stable.jks" ]; then
              echo "::error::Decoded keystore file is empty. Check OFOQ_KEYSTORE_BASE64."
              exit 1
            fi
            echo "OFOQ_KEYSTORE_PATH=$HOME/.android/ofoq-stable.jks" >> "$GITHUB_ENV"
            echo "Configured stable signing keystore."
          else
            echo "No OFOQ_KEYSTORE_BASE64 secret set; using cached debug keystore."
          fi

      - name: Cache Android Debug Keystore for Consistent Updates
        if: env.OFOQ_KEYSTORE_PATH == ''
        uses: actions/cache@v4
        with:
          path: ~/.android/debug.keystore
          key: ofoq-smart-debug-keystore-v1

      - name: Build Debug APK
        env:
          OFOQ_KEYSTORE_PASSWORD: \${{ secrets.OFOQ_KEYSTORE_PASSWORD }}
          OFOQ_KEY_ALIAS: \${{ secrets.OFOQ_KEY_ALIAS }}
          OFOQ_KEY_PASSWORD: \${{ secrets.OFOQ_KEY_PASSWORD }}
        run: gradle assembleDebug --no-daemon --stacktrace

      - name: Verify APK and export versioned copy
        id: verify_apk
        shell: bash
        run: |
          set -euo pipefail
          APK_SRC="app/build/outputs/apk/debug/app-debug.apk"
          APK_VER="app/build/outputs/apk/debug/OfoqSmart-v${ANDROID_VERSION_NAME}.apk"
          if [ ! -s "$APK_SRC" ]; then
            echo "::error::Expected APK not found or empty at $APK_SRC"
            exit 1
          fi
          cp "$APK_SRC" "$APK_VER"
          APK_SIZE=$(du -h "$APK_VER" | awk '{print $1}')
          APK_SHA=$(sha256sum "$APK_VER" | awk '{print $1}')
          {
            echo "### OfoqSmart APK Build Succeeded"
            printf -- '- **Artifact:** \`OfoqSmart-APK\`\\n'
            printf -- '- **File:** \`OfoqSmart-v${ANDROID_VERSION_NAME}.apk\` (%s)\\n' "$APK_SIZE"
            printf -- '- **Package:** \`com.ofoq.imagedownloader\`\\n'
            printf -- '- **Version:** \`${ANDROID_VERSION_NAME}\` (run #\`%s\`)\\n' "\${GITHUB_RUN_NUMBER:-local}"
            printf -- '- **SHA-256:** \`%s\`\\n' "$APK_SHA"
          } >> "$GITHUB_STEP_SUMMARY"
          AAPT2=$(find "$ANDROID_HOME/build-tools" -name aapt2 2>/dev/null | sort -V | tail -n1 || true)
          if [ -n "$AAPT2" ]; then
            BADGING=$("$AAPT2" dump badging "$APK_VER" | head -n 3 || true)
            {
              printf -- '\`\`\`\\n'
              printf -- '%s\\n' "$BADGING"
              printf -- '\`\`\`\\n'
            } >> "$GITHUB_STEP_SUMMARY"
          fi

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: OfoqSmart-APK
          if-no-files-found: error
          path: |
            app/build/outputs/apk/debug/app-debug.apk
            app/build/outputs/apk/debug/OfoqSmart-v${ANDROID_VERSION_NAME}.apk

      - name: Report build failure summary
        if: failure()
        shell: bash
        run: |
          echo "### OfoqSmart APK Build Failed" >> "$GITHUB_STEP_SUMMARY"
          echo "Check the **Build Debug APK** or **Verify** step logs above for the exact Gradle/Kotlin/SDK error." >> "$GITHUB_STEP_SUMMARY"
`;

export const ANDROID_README_MD = `# OfoqSmart Android (أفق الذكي) — v${ANDROID_VERSION_NAME}

Independent Android project exported from **AIAuto** for building the **OfoqSmart** APK automatically using **GitHub Actions** (free).

## Identity & Baseline
- **App Name:** أفق للصور / OfoqSmart
- **Suggested GitHub Repo:** \`${ANDROID_REPO_NAME}\`
- **Package ID / Namespace:** \`com.ofoq.imagedownloader\`
- **Version:** \`${ANDROID_VERSION_NAME}\` (\`versionCode = maxOf(${ANDROID_VERSION_CODE_BASE}, 2990 + GITHUB_RUN_NUMBER)\`)
- **SDK:** \`minSdk 24\` / \`targetSdk 34\` / \`compileSdk 34\`
- **Toolchain:** JDK 17, Gradle 8.7, Android Gradle Plugin 8.5.2, Kotlin 1.9.24

## First-Time GitHub Actions Setup (Important)
GitHub Actions **does NOT read or register** \`.github/workflows/build-apk.yml\` while it remains compressed inside \`${ANDROID_ZIP_FILENAME}\`.

Choose **one** of these two methods:

### Method A — Easiest from Phone Browser
1. Create a new GitHub repository named \`${ANDROID_REPO_NAME}\`.
2. Upload \`${ANDROID_ZIP_FILENAME}\` to the repository root and click **Commit changes**.
3. Click **Add file → Create new file**, enter the path \`.github/workflows/build-apk.yml\`, paste the workflow YAML from this project (or copy it from the app's APK tab), and click **Commit changes**.
4. Open the **Actions** tab → wait ~2 minutes for **Build OfoqSmart APK** to finish → download the **OfoqSmart-APK** artifact containing \`OfoqSmart-v${ANDROID_VERSION_NAME}.apk\`.

### Method B — Upload Extracted Folders
1. Extract \`${ANDROID_ZIP_FILENAME}\` on your computer or phone.
2. Push/upload all extracted files and folders — making sure \`.github/workflows/build-apk.yml\` is present at the repository root — to \`${ANDROID_REPO_NAME}\`.
3. Open the **Actions** tab and download **OfoqSmart-APK** when finished.

## Signing Strategy (No Secrets in Source Code)
- By default, GitHub Actions caches \`~/.android/debug.keystore\` so future builds keep the same update signature.
- For a permanent custom signing keystore, add these **Repository Secrets** in GitHub (**Settings → Secrets and variables → Actions**):
  - \`OFOQ_KEYSTORE_BASE64\`
  - \`OFOQ_KEYSTORE_PASSWORD\`
  - \`OFOQ_KEY_ALIAS\`
  - \`OFOQ_KEY_PASSWORD\`

## Local Build Note
This export intentionally omits a binary \`gradle-wrapper.jar\` so it stays pure text templates. Open the extracted folder in **Android Studio** (JDK 17) or run \`gradle assembleDebug\` with Gradle 8.7 installed locally.
`;

export const GRADLE_AND_MANIFEST_FILES: AndroidSourceFile[] = [
  {
    id: 'manifest',
    filename: 'AndroidManifest.xml',
    repoPath: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission
        android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="28" />
    <uses-permission
        android:name="android.permission.READ_EXTERNAL_STORAGE"
        android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher"
        android:roundIcon="@drawable/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.OfoqSmart"
        android:usesCleartextTraffic="false">

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>

        <activity
            android:name=".HomeActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".KeyboardSetupActivity"
            android:exported="false" />

        <activity
            android:name=".BrowserActivity"
            android:exported="false" />

        <activity
            android:name=".GalleryActivity"
            android:exported="false" />

        <activity
            android:name=".FilesActivity"
            android:exported="false" />

        <activity
            android:name=".HistoryActivity"
            android:exported="false" />

        <activity
            android:name=".SettingsActivity"
            android:exported="false" />

        <activity
            android:name=".TrainingLabActivity"
            android:exported="false" />

        <service
            android:name=".KeyboardTapAccessibilityService"
            android:label="@string/ofoq_keyboard_accessibility_name"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"
            android:exported="true">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/ofoq_keyboard_accessibility_service" />
        </service>

    </application>
</manifest>
`,
  },
  {
    id: 'strings-xml',
    filename: 'strings.xml',
    repoPath: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">أفق للصور</string>
    <string name="ofoq_keyboard_accessibility_name">Ofoq Keyboard Tapper</string>
    <string name="ofoq_keyboard_accessibility_description">Uses the visible on-screen keyboard only to tap the individual letters of a title that you asked OfoqSmart to type. It does not collect, store, or transmit screen content.</string>
</resources>
`,
  },
  {
    id: 'colors-xml',
    filename: 'colors.xml',
    repoPath: 'app/src/main/res/values/colors.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ofoq_bg">#0B0D13</color>
    <color name="ofoq_surface">#12141C</color>
    <color name="ofoq_card">#1B1F2C</color>
    <color name="ofoq_primary">#2563EB</color>
    <color name="ofoq_accent">#38BDF8</color>
    <color name="ofoq_text">#F4F4F5</color>
    <color name="ofoq_muted">#94A3B8</color>
</resources>
`,
  },
  {
    id: 'themes-xml',
    filename: 'themes.xml',
    repoPath: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.OfoqSmart" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="colorPrimary">@color/ofoq_primary</item>
        <item name="colorSecondary">@color/ofoq_accent</item>
        <item name="android:windowBackground">@color/ofoq_bg</item>
        <item name="android:statusBarColor">@color/ofoq_surface</item>
        <item name="android:navigationBarColor">@color/ofoq_surface</item>
    </style>
</resources>
`,
  },
  {
    id: 'file-paths-xml',
    filename: 'file_paths.xml',
    repoPath: 'app/src/main/res/xml/file_paths.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <external-path
        name="downloads"
        path="Download/" />
    <cache-path
        name="cache"
        path="." />
</paths>
`,
  },
  {
    id: 'accessibility-xml',
    filename: 'ofoq_keyboard_accessibility_service.xml',
    repoPath: 'app/src/main/res/xml/ofoq_keyboard_accessibility_service.xml',
    language: 'xml',
    code: `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged|typeWindowContentChanged|typeViewFocused"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:notificationTimeout="80"
    android:accessibilityFlags="flagRetrieveInteractiveWindows|flagIncludeNotImportantViews"
    android:canRetrieveWindowContent="true"
    android:canPerformGestures="true"
    android:description="@string/ofoq_keyboard_accessibility_description" />
`,
  },
  {
    id: 'app-gradle',
    filename: 'app/build.gradle.kts',
    repoPath: 'app/build.gradle.kts',
    language: 'kotlin',
    code: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val githubRunNumber = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull() ?: 10
val generatedVersionCode = maxOf(3000, 2990 + githubRunNumber)
val stableKeystorePath = System.getenv("OFOQ_KEYSTORE_PATH")

android {
    namespace = "com.ofoq.imagedownloader"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.ofoq.imagedownloader"
        minSdk = 24
        targetSdk = 34
        versionCode = generatedVersionCode
        versionName = "3.0.0"
    }

    buildFeatures {
        buildConfig = true
    }

    signingConfigs {
        create("stableDebug") {
            if (!stableKeystorePath.isNullOrBlank()) {
                val ksFile = file(stableKeystorePath)
                if (!ksFile.isFile || ksFile.length() == 0L) {
                    throw GradleException("OFOQ_KEYSTORE_PATH does not point to a valid non-empty keystore file: $stableKeystorePath")
                }
                val ksPass = System.getenv("OFOQ_KEYSTORE_PASSWORD")
                val kAlias = System.getenv("OFOQ_KEY_ALIAS")
                val kPass = System.getenv("OFOQ_KEY_PASSWORD")
                if (ksPass.isNullOrBlank() || kAlias.isNullOrBlank() || kPass.isNullOrBlank()) {
                    throw GradleException("OFOQ_KEYSTORE_PATH is set, but OFOQ_KEYSTORE_PASSWORD, OFOQ_KEY_ALIAS, or OFOQ_KEY_PASSWORD is missing.")
                }
                storeFile = ksFile
                storePassword = ksPass
                keyAlias = kAlias
                keyPassword = kPass
            }
        }
    }

    buildTypes {
        debug {
            if (!stableKeystorePath.isNullOrBlank()) {
                signingConfig = signingConfigs.getByName("stableDebug")
            }
        }
        release {
            isMinifyEnabled = false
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

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.coordinatorlayout:coordinatorlayout:1.2.0")
    implementation("androidx.recyclerview:recyclerview:1.3.2")
    implementation("com.google.mlkit:image-labeling:17.0.9")
}
`,
  },
  {
    id: 'root-gradle',
    filename: 'build.gradle.kts',
    repoPath: 'build.gradle.kts',
    language: 'kotlin',
    code: `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
`,
  },
  {
    id: 'settings-gradle',
    filename: 'settings.gradle.kts',
    repoPath: 'settings.gradle.kts',
    language: 'kotlin',
    code: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "OfoqSmart"
include(":app")
`,
  },
  {
    id: 'gradle-properties',
    filename: 'gradle.properties',
    repoPath: 'gradle.properties',
    language: 'properties',
    code: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    id: 'proguard',
    filename: 'proguard-rules.pro',
    repoPath: 'app/proguard-rules.pro',
    language: 'properties',
    code: `# OfoqSmart ProGuard / R8 rules
-keepattributes *Annotation*
-keepattributes JavascriptInterface

# Keep WebView JavaScript bridge methods (OfoqBridge)
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Keep AccessibilityService & Activity entry points
-keep public class com.ofoq.imagedownloader.KeyboardTapAccessibilityService { *; }
-keep public class * extends androidx.appcompat.app.AppCompatActivity { *; }

# Keep ML Kit Image Labeling classes if minification is enabled
-keep class com.google.mlkit.** { *; }
-dontwarn com.google.mlkit.**
`,
  },
  {
    id: 'gitignore',
    filename: '.gitignore',
    repoPath: '.gitignore',
    language: 'properties',
    code: `.gradle/
build/
app/build/
.idea/
*.iml
local.properties
.DS_Store
*.jks
*.keystore
`,
  },
  {
    id: 'workflow',
    filename: 'build-apk.yml',
    repoPath: GITHUB_WORKFLOW_PATH,
    language: 'yaml',
    code: GITHUB_WORKFLOW_YAML,
  },
  {
    id: 'readme-md',
    filename: 'README.md',
    repoPath: 'README.md',
    language: 'properties',
    code: ANDROID_README_MD,
  },
  {
    id: 'ai-prompt',
    filename: 'AI_PROMPT.md',
    repoPath: 'AI_PROMPT.md',
    language: 'properties',
    code: AI_HANDOFF_PROMPT,
  },
];
