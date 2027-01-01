import type { AndroidSourceFile } from '../androidTemplateFiles';

export const ANDROID_REPO_NAME = 'ofoq-smart-apk';
export const ANDROID_APP_RELEASE_NAME = 'OfoqSmart';
export const ANDROID_VERSION_NAME = '3.22';
export const ANDROID_VERSION_CODE_BASE = 3000;
export const ANDROID_ZIP_FILENAME = 'OfoqSmart-Android.zip';
export const GITHUB_WORKFLOW_PATH = '.github/workflows/build-apk.yml';

export const AI_HANDOFF_PROMPT = `# OfoqSmart (أفق الذكي) — Android APK v${ANDROID_VERSION_NAME} Handoff Prompt
أنت مطوّر أندرويد خبير (Kotlin + Gradle + WebView + GitHub Actions) ومصمم واجهات محمول داكنة.
المشروع الحالي هو **OfoqSmart (أفق الذكي)** — الإصدار **v${ANDROID_VERSION_NAME} (versionCode ${ANDROID_VERSION_CODE_BASE}+)** لمستودع GitHub جديد باسم \`${ANDROID_REPO_NAME}\`.

## الهدف
استلام مشروع الأندرويد داخل ملف \`${ANDROID_ZIP_FILENAME}\` (أو داخل المستودع مباشرة)، وفهم بنيته بالكامل دون حذف أي ميزة موجودة، ثم تطويره أو إصلاحه وبناء ملف APK حقيقي عبر GitHub Actions.

## معلومات المشروع الأساسية (لا تغيّرها عشوائياً)
- **اسم التطبيق الظاهر:** أفق للصور / OfoqSmart
- **اسم المستودع الجديد على GitHub:** \`${ANDROID_REPO_NAME}\`
- **الإصدار الحالي:** \`versionName = System.getenv("OFOQ_VERSION_NAME")?.takeIf { it.isNotBlank() } ?: "${ANDROID_VERSION_NAME}"\` | \`versionCode = ${ANDROID_VERSION_CODE_BASE} + GITHUB_RUN_NUMBER\`
- **معرف الحزمة (applicationId / namespace):** \`com.ofoq.imagedownloader\`
  - ملاحظة: حافظ عليه كما هو إن كنت تريد التحديث فوق النسخة السابقة دون فقدان البيانات والكوكيز، أو أضف \`applicationIdSuffix = ".v3"\` في \`build.gradle.kts\` فقط إذا طلب المستخدم تثبيته كتطبيق منفصل بجانب النسخة القديمة.
- **مفتاح التوقيع:** يجب استخدام مفاتيح Repository Secrets الأربعة الدائمة فقط (\`OFOQ_KEYSTORE_BASE64\`, \`OFOQ_KEYSTORE_PASSWORD\`, \`OFOQ_KEY_ALIAS\`, \`OFOQ_KEY_PASSWORD\`). يفشل البناء إذا كان أي منها مفقودًا؛ لا تستخدم debug keystore أو cache كبديل.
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
run-name: Build OfoqSmart v${ANDROID_VERSION_NAME}

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

permissions:
  contents: write
  actions: write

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
            echo "::error::Missing Gradle project files (settings.gradle.kts / app/build.gradle.kts)."
            exit 1
          fi

      - name: Verify Android SDK and accept licenses
        shell: bash
        run: |
          set -euo pipefail
          SDK_DIR="\${ANDROID_HOME:-\${ANDROID_SDK_ROOT:-}}"
          if [ -z "$SDK_DIR" ] || [ ! -d "$SDK_DIR" ]; then
            echo "::error::Android SDK directory not found."
            exit 1
          fi
          echo "ANDROID_HOME=$SDK_DIR" >> "$GITHUB_ENV"
          mkdir -p "$SDK_DIR/licenses"
          grep -q "24333f8a63b6825ea9c5514f83c2829b004d1fee" "$SDK_DIR/licenses/android-sdk-license" 2>/dev/null || printf "\\n24333f8a63b6825ea9c5514f83c2829b004d1fee\\n" >> "$SDK_DIR/licenses/android-sdk-license"
          echo "Using Android SDK: $SDK_DIR"

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.7'

      - name: Decode and validate permanent signing keystore
        shell: bash
        env:
          OFOQ_KEYSTORE_BASE64: \${{ secrets.OFOQ_KEYSTORE_BASE64 }}
          OFOQ_KEYSTORE_PASSWORD: \${{ secrets.OFOQ_KEYSTORE_PASSWORD }}
          OFOQ_KEY_ALIAS: \${{ secrets.OFOQ_KEY_ALIAS }}
          OFOQ_KEY_PASSWORD: \${{ secrets.OFOQ_KEY_PASSWORD }}
        run: |
          set -euo pipefail
          for secret_name in OFOQ_KEYSTORE_BASE64 OFOQ_KEYSTORE_PASSWORD OFOQ_KEY_ALIAS OFOQ_KEY_PASSWORD; do
            if [ -z "\${!secret_name:-}" ]; then
              echo "::error::Required repository secret $secret_name is missing."
              exit 1
            fi
          done
          mkdir -p "$HOME/.android"
          printf '%s' "$OFOQ_KEYSTORE_BASE64" | base64 --decode > "$HOME/.android/ofoq-stable.jks"
          if [ ! -s "$HOME/.android/ofoq-stable.jks" ]; then
            echo "::error::The decoded keystore is empty or invalid."
            exit 1
          fi
          KEYSTORE_INFO="$(keytool -list -v -keystore "$HOME/.android/ofoq-stable.jks" -storepass "$OFOQ_KEYSTORE_PASSWORD" -alias "$OFOQ_KEY_ALIAS" -keypass "$OFOQ_KEY_PASSWORD")"
          KEYSTORE_CERT_SHA256="$(printf '%s\\n' "$KEYSTORE_INFO" | awk -F'SHA256: ' '/SHA256: / { print toupper($2); exit }' | tr -d ':[:space:]')"
          EXPECTED_SIGNING_CERT_SHA256="AEF33C2EDE85067FEB9F0ADAD7A1B16C6FF4F7CEA684EABCF11D9D3E68F8D4C7"
          echo "Decoded keystore certificate SHA-256: \${KEYSTORE_CERT_SHA256:-NOT_FOUND}"
          if [ "$KEYSTORE_CERT_SHA256" != "$EXPECTED_SIGNING_CERT_SHA256" ]; then
            echo "::error::OFOQ_KEYSTORE_BASE64 does not match the OfoqSmart signing key generated for this setup. Check the Base64 Secret value."
            exit 1
          fi
          echo "OFOQ_EXPECTED_CERT_SHA256=$KEYSTORE_CERT_SHA256" >> "$GITHUB_ENV"
          echo "OFOQ_KEYSTORE_PATH=$HOME/.android/ofoq-stable.jks" >> "$GITHUB_ENV"
          echo "Permanent signing keystore validated against its expected certificate."

      - name: Build Debug APK with permanent signing key
        env:
          OFOQ_KEYSTORE_PASSWORD: \${{ secrets.OFOQ_KEYSTORE_PASSWORD }}
          OFOQ_KEY_ALIAS: \${{ secrets.OFOQ_KEY_ALIAS }}
          OFOQ_KEY_PASSWORD: \${{ secrets.OFOQ_KEY_PASSWORD }}
        run: gradle assembleDebug --no-daemon --stacktrace

      - name: Verify APK, version and signing certificate
        shell: bash
        run: |
          set -euo pipefail
          APK_SRC="app/build/outputs/apk/debug/app-debug.apk"
          if [ ! -s "$APK_SRC" ]; then
            echo "::error::Expected APK not found or empty at $APK_SRC"
            exit 1
          fi
          AAPT2=$(find "$ANDROID_HOME/build-tools" -name aapt2 2>/dev/null | sort -V | tail -n1 || true)
          APKSIGNER=$(find "$ANDROID_HOME/build-tools" -name apksigner 2>/dev/null | sort -V | tail -n1 || true)
          if [ -z "$AAPT2" ] || [ -z "$APKSIGNER" ]; then
            echo "::error::aapt2 or apksigner was not found in Android Build Tools."
            exit 1
          fi
          BADGING_LINE="$("$AAPT2" dump badging "$APK_SRC" | sed -n '1p')"
          APK_VERSION_CODE="$(printf '%s\\n' "$BADGING_LINE" | sed -n "s/.*versionCode='\\([^']*\\)'.*/\\1/p")"
          APK_VERSION_NAME="$(printf '%s\\n' "$BADGING_LINE" | sed -n "s/.*versionName='\\([^']*\\)'.*/\\1/p")"
          if [ -z "$APK_VERSION_CODE" ] || [ -z "$APK_VERSION_NAME" ]; then
            echo "::error::Could not read versionCode/versionName from the APK."
            exit 1
          fi
          if [ "$APK_VERSION_CODE" -le 3000 ]; then
            echo "::error::versionCode must be greater than the currently installed 3000; got $APK_VERSION_CODE."
            exit 1
          fi
          CERT_INFO="$("$APKSIGNER" verify --print-certs "$APK_SRC")"
          SIGNING_CERT_SHA256="$(printf '%s\\n' "$CERT_INFO" | awk -F': ' '/certificate SHA-256 digest:/ { print toupper($NF); exit }' | tr -d ':[:space:]')"
          echo "APK signer certificate SHA-256: \${SIGNING_CERT_SHA256:-NOT_FOUND}"
          if [ -z "$SIGNING_CERT_SHA256" ]; then
            printf '%s\\n' "$CERT_INFO"
            echo "::error::Could not extract the APK signer certificate SHA-256 digest."
            exit 1
          fi
          if [ "$SIGNING_CERT_SHA256" != "$OFOQ_EXPECTED_CERT_SHA256" ]; then
            echo "::error::APK signing certificate differs from the verified permanent keystore certificate."
            exit 1
          fi
          SIGNING_CERT_SHA256_FORMATTED="$(printf '%s' "$SIGNING_CERT_SHA256" | sed 's/../&:/g; s/:$//')"
          APK_VER="app/build/outputs/apk/debug/OfoqSmart-v\${APK_VERSION_NAME}.apk"
          cp "$APK_SRC" "$APK_VER"
          APK_SIZE_BYTES=$(stat -c '%s' "$APK_VER")
          APK_SIZE_MIB=$(awk -v bytes="$APK_SIZE_BYTES" 'BEGIN { printf "%.2f", bytes / 1048576 }')
          APK_SIZE="\${APK_SIZE_MIB} MiB (\${APK_SIZE_BYTES} bytes)"
          APK_SHA=$(sha256sum "$APK_VER" | awk '{print $1}')
          echo "OFOQ_RELEASE_TAG=v$APK_VERSION_NAME" >> "$GITHUB_ENV"
          echo "OFOQ_APK_PATH=$APK_VER" >> "$GITHUB_ENV"
          echo "OFOQ_APK_SIZE_BYTES=$APK_SIZE_BYTES" >> "$GITHUB_ENV"
          echo "OFOQ_APK_SIZE_MIB=$APK_SIZE_MIB" >> "$GITHUB_ENV"
          echo "OFOQ_APK_SHA256=$APK_SHA" >> "$GITHUB_ENV"
          echo "OFOQ_APK_VERSION_CODE=$APK_VERSION_CODE" >> "$GITHUB_ENV"
          echo "OFOQ_SIGNING_CERT_SHA256=$SIGNING_CERT_SHA256_FORMATTED" >> "$GITHUB_ENV"
          {
            echo "### OfoqSmart APK Build Succeeded"
            printf -- '- **File:** \`%s\` (%s)\\n' "$(basename "$APK_VER")" "$APK_SIZE"
            printf -- '- **Package:** \`com.ofoq.imagedownloader\`\\n'
            printf -- '- **Version:** \`%s\` (versionCode \`%s\`, workflow run #%s)\\n' "$APK_VERSION_NAME" "$APK_VERSION_CODE" "\${GITHUB_RUN_NUMBER:-local}"
            printf -- '- **Signing SHA-256:** \`%s\`\\n' "$SIGNING_CERT_SHA256_FORMATTED"
            printf -- '- **APK SHA-256:** \`%s\`\\n' "$APK_SHA"
          } >> "$GITHUB_STEP_SUMMARY"

      - name: Publish direct APK download with measured file details
        env:
          GH_TOKEN: \${{ github.token }}
        shell: bash
        run: |
          set -euo pipefail
          APK_FILENAME="$(basename "$OFOQ_APK_PATH")"
          APK_DOWNLOAD_URL="https://github.com/\${GITHUB_REPOSITORY}/releases/download/\${OFOQ_RELEASE_TAG}/\${APK_FILENAME}"
          cat > release-notes.md <<EOF
          ## OfoqSmart \${OFOQ_RELEASE_TAG}

          ### Direct download
          [Download \${APK_FILENAME}](\${APK_DOWNLOAD_URL})

          ### Actual APK details
          - **File name:** \${APK_FILENAME}
          - **Actual file size:** \${OFOQ_APK_SIZE_MIB} MiB (\${OFOQ_APK_SIZE_BYTES} bytes)
          - **Version:** \${OFOQ_RELEASE_TAG}
          - **Android versionCode:** \${OFOQ_APK_VERSION_CODE}
          - **Package ID:** com.ofoq.imagedownloader
          - **APK SHA-256:** \${OFOQ_APK_SHA256}
          - **Signing certificate SHA-256:** \${OFOQ_SIGNING_CERT_SHA256}

          The APK size above is measured from the generated APK file during this build, not a preset value.
          EOF
          gh release create "$OFOQ_RELEASE_TAG" "$OFOQ_APK_PATH" \
            --title "OfoqSmart $OFOQ_RELEASE_TAG" \
            --notes-file release-notes.md
          echo "- **Direct APK download:** \${APK_DOWNLOAD_URL}" >> "$GITHUB_STEP_SUMMARY"

      - name: Remove previous failed runs after successful release
        env:
          GH_TOKEN: \${{ github.token }}
        shell: bash
        run: |
          set -uo pipefail
          expected_display_title="Build OfoqSmart $OFOQ_RELEASE_TAG"

          # Read every page, matching only older failed runs from this workflow and exact version.
          if ! failed_run_ids="$( 
            gh api --paginate --slurp \
              "repos/$GITHUB_REPOSITORY/actions/workflows/build-apk.yml/runs?per_page=100" \
              | jq -r --arg current "$GITHUB_RUN_ID" --arg expected "$expected_display_title" '
                  [ .[] | .workflow_runs[]?
                    | select(
                      (.id | tostring) != $current
                      and .status == "completed"
                      and .conclusion == "failure"
                      and .display_title == $expected
                    )
                    | .id
                  ] | .[]?
                '
          )"; then
            echo "::warning::Could not list previous runs; keeping the existing Actions history."
            echo "- **Failed-run cleanup:** skipped because GitHub could not list previous runs." >> "$GITHUB_STEP_SUMMARY"
            exit 0
          fi

          deleted_count=0
          retained_count=0
          if [ -z "$failed_run_ids" ]; then
            echo "No older failed runs found for $expected_display_title."
            echo "- **Failed-run cleanup:** no older failed runs found for $OFOQ_RELEASE_TAG." >> "$GITHUB_STEP_SUMMARY"
            exit 0
          fi

          while IFS= read -r old_run_id; do
            [ -n "$old_run_id" ] || continue
            if gh api --method DELETE "repos/$GITHUB_REPOSITORY/actions/runs/$old_run_id" >/dev/null; then
              echo "Deleted previous failed run #$old_run_id ($expected_display_title)."
              echo "- Deleted failed Actions run: #$old_run_id" >> "$GITHUB_STEP_SUMMARY"
              deleted_count=$((deleted_count + 1))
            else
              echo "::warning::Could not delete previous failed run #$old_run_id; keeping it."
              retained_count=$((retained_count + 1))
            fi
          done <<< "$failed_run_ids"

          echo "Older failed runs deleted: $deleted_count; retained after API errors: $retained_count."
          echo "- **Failed-run cleanup:** deleted $deleted_count older failed run(s); retained $retained_count because of API errors." >> "$GITHUB_STEP_SUMMARY"

      - name: Report build failure summary
        if: failure()
        shell: bash
        run: |
          echo "### OfoqSmart APK Build Failed" >> "$GITHUB_STEP_SUMMARY"
          echo "Check the failed step above. Signing secrets are required; debug signing/cache fallback is disabled." >> "$GITHUB_STEP_SUMMARY"
`;

export const ANDROID_README_MD = `# OfoqSmart Android (أفق الذكي) — v${ANDROID_VERSION_NAME}

Independent Android project exported from **AIAuto** for building the **OfoqSmart** APK automatically using **GitHub Actions** (free).

## Identity & Baseline
- **App Name:** أفق للصور / OfoqSmart
- **Suggested GitHub Repo:** \`${ANDROID_REPO_NAME}\`
- **Package ID / Namespace:** \`com.ofoq.imagedownloader\`
- **Version:** \`${ANDROID_VERSION_NAME}\` (\`versionCode = ${ANDROID_VERSION_CODE_BASE} + GITHUB_RUN_NUMBER\`)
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
- A permanent signing keystore is mandatory. The workflow has no debug-keystore or cache fallback. Add all four **Repository Secrets** in GitHub (**Settings → Secrets and variables → Actions**):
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
    <color name="ofoq_surface">#181920</color>
    <color name="ofoq_footer">#14151B</color>
    <color name="ofoq_card">#23252F</color>
    <color name="ofoq_card_selected">#660B4F6C</color>
    <color name="ofoq_input">#121318</color>
    <color name="ofoq_border">#27272A</color>
    <color name="ofoq_border_subtle">#3F3F46</color>
    <color name="ofoq_primary">#2563EB</color>
    <color name="ofoq_cyan">#0891B2</color>
    <color name="ofoq_accent">#0EA5E9</color>
    <color name="ofoq_sky">#38BDF8</color>
    <color name="ofoq_purple">#C084FC</color>
    <color name="ofoq_text">#F4F4F5</color>
    <color name="ofoq_muted">#A1A1AA</color>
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

val githubRunNumber = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull() ?: 1
val generatedVersionCode = maxOf(3020, 3000 + githubRunNumber)
val stableKeystorePath = System.getenv("OFOQ_KEYSTORE_PATH")
    ?.takeIf { it.isNotBlank() }
    ?: throw GradleException("OFOQ_KEYSTORE_PATH is required. Build with the permanent OfoqSmart signing keystore.")
val stableKeystorePassword = System.getenv("OFOQ_KEYSTORE_PASSWORD")
    ?.takeIf { it.isNotBlank() }
    ?: throw GradleException("OFOQ_KEYSTORE_PASSWORD is required.")
val stableKeyAlias = System.getenv("OFOQ_KEY_ALIAS")
    ?.takeIf { it.isNotBlank() }
    ?: throw GradleException("OFOQ_KEY_ALIAS is required.")
val stableKeyPassword = System.getenv("OFOQ_KEY_PASSWORD")
    ?.takeIf { it.isNotBlank() }
    ?: throw GradleException("OFOQ_KEY_PASSWORD is required.")

android {
    namespace = "com.ofoq.imagedownloader"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.ofoq.imagedownloader"
        minSdk = 24
        targetSdk = 34
        versionCode = generatedVersionCode
        versionName = "${ANDROID_VERSION_NAME}"
    }

    buildFeatures {
        buildConfig = true
    }

    signingConfigs {
        create("stableDebug") {
            val ksFile = file(stableKeystorePath)
            if (!ksFile.isFile || ksFile.length() == 0L) {
                throw GradleException("OFOQ_KEYSTORE_PATH does not point to a valid non-empty keystore file.")
            }
            storeFile = ksFile
            storePassword = stableKeystorePassword
            keyAlias = stableKeyAlias
            keyPassword = stableKeyPassword
        }
    }

    buildTypes {
        debug {
            signingConfig = signingConfigs.getByName("stableDebug")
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
