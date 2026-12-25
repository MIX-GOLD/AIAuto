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
    branches: [ main ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Unpack OfoqSmart-Android.zip if present
        run: |
          if [ -f "OfoqSmart-Android.zip" ] && [ ! -f "settings.gradle.kts" ]; then
            unzip -o OfoqSmart-Android.zip
          fi

      - name: Ensure Android SDK license accepted
        run: |
          if [ -n "$ANDROID_HOME" ]; then
            mkdir -p "$ANDROID_HOME/licenses"
            grep -q "24333f8a63b6825ea9c5514f83c2829b004d1fee" "$ANDROID_HOME/licenses/android-sdk-license" 2>/dev/null || printf "\\n24333f8a63b6825ea9c5514f83c2829b004d1fee\\n" >> "$ANDROID_HOME/licenses/android-sdk-license"
          fi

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
        run: |
          if [ -n "$OFOQ_KEYSTORE_BASE64" ]; then
            mkdir -p "$HOME/.android"
            echo "$OFOQ_KEYSTORE_BASE64" | base64 -d > "$HOME/.android/ofoq-stable.jks"
            echo "OFOQ_KEYSTORE_PATH=$HOME/.android/ofoq-stable.jks" >> "$GITHUB_ENV"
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
        run: gradle assembleDebug --no-daemon

      - name: Export Versioned APK Copy
        run: |
          cp app/build/outputs/apk/debug/app-debug.apk app/build/outputs/apk/debug/OfoqSmart-v3.0.0.apk

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: OfoqSmart-APK
          path: |
            app/build/outputs/apk/debug/app-debug.apk
            app/build/outputs/apk/debug/OfoqSmart-v3.0.0.apk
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
        android:label="أفق للصور"
        android:supportsRtl="true"
        android:theme="@style/Theme.Material3.DayNight.NoActionBar"
        android:usesCleartextTraffic="false">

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
    <string name="ofoq_keyboard_accessibility_name">Ofoq Keyboard Tapper</string>
    <string name="ofoq_keyboard_accessibility_description">Uses the visible on-screen keyboard only to tap the individual letters of a title that you asked Ofoq Images to type. It does not collect, store, or transmit screen content.</string>
</resources>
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
                storeFile = file(stableKeystorePath)
                storePassword = System.getenv("OFOQ_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("OFOQ_KEY_ALIAS")
                keyPassword = System.getenv("OFOQ_KEY_PASSWORD")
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
    code: `# OfoqSmart ProGuard rules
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
    id: 'ai-prompt',
    filename: 'AI_PROMPT.md',
    repoPath: 'AI_PROMPT.md',
    language: 'properties',
    code: AI_HANDOFF_PROMPT,
  },
];
