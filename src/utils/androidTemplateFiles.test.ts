import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_HANDOFF_PROMPT,
  ANDROID_REPO_NAME,
  ANDROID_SOURCE_FILES,
  ANDROID_VERSION_NAME,
  ANDROID_ZIP_FILENAME,
  GITHUB_WORKFLOW_PATH,
  GITHUB_WORKFLOW_YAML,
  getAndroidProjectZipEntries,
} from './androidTemplateFiles';
import { buildZipArchive } from './zipBuilder';

test('Android project includes all required Gradle, Manifest, Kotlin, Layout, Drawable, and Workflow files', () => {
  const entries = getAndroidProjectZipEntries();
  const paths = new Set(entries.map((e) => e.path));

  const requiredPaths = [
    'settings.gradle.kts',
    'build.gradle.kts',
    'gradle.properties',
    'app/build.gradle.kts',
    'app/proguard-rules.pro',
    'app/src/main/AndroidManifest.xml',
    'app/src/main/java/com/ofoq/imagedownloader/AppStorage.kt',
    'app/src/main/java/com/ofoq/imagedownloader/HomeActivity.kt',
    'app/src/main/java/com/ofoq/imagedownloader/BrowserActivity.kt',
    'app/src/main/java/com/ofoq/imagedownloader/GalleryActivity.kt',
    'app/src/main/java/com/ofoq/imagedownloader/FilesActivity.kt',
    'app/src/main/java/com/ofoq/imagedownloader/HistoryActivity.kt',
    'app/src/main/java/com/ofoq/imagedownloader/SettingsActivity.kt',
    'app/src/main/java/com/ofoq/imagedownloader/KeyboardSetupActivity.kt',
    'app/src/main/java/com/ofoq/imagedownloader/KeyboardTapAccessibilityService.kt',
    'app/src/main/java/com/ofoq/imagedownloader/OfoqSmartBrain.kt',
    'app/src/main/java/com/ofoq/imagedownloader/PixivVisualAnalyzer.kt',
    'app/src/main/java/com/ofoq/imagedownloader/OpenRouterVisionAnalyzer.kt',
    'app/src/main/java/com/ofoq/imagedownloader/ImgBBUploader.kt',
    'app/src/main/java/com/ofoq/imagedownloader/TrainingDatasetStore.kt',
    'app/src/main/java/com/ofoq/imagedownloader/TrainingLabActivity.kt',
    'app/src/main/res/layout/activity_home.xml',
    'app/src/main/res/layout/activity_browser.xml',
    'app/src/main/res/layout/activity_gallery.xml',
    'app/src/main/res/layout/activity_files.xml',
    'app/src/main/res/layout/activity_history.xml',
    'app/src/main/res/layout/activity_settings.xml',
    'app/src/main/res/layout/item_gallery_image.xml',
    'app/src/main/res/layout/item_history_row.xml',
    'app/src/main/res/layout/item_bottom_tab.xml',
    'app/src/main/res/layout/dialog_lightbox.xml',
    'app/src/main/res/layout/dialog_keyword_search.xml',
    'app/src/main/res/layout/dialog_gallery_filter.xml',
    'app/src/main/res/layout/dialog_download_options.xml',
    'app/src/main/res/layout/popup_gallery_menu.xml',
    'app/src/main/res/layout/popup_ai_controls.xml',
    'app/src/main/res/xml/ofoq_keyboard_accessibility_service.xml',
    'app/src/main/res/drawable/ic_select_all_checks.xml',
    'app/src/main/res/drawable/ic_layers_range.xml',
    'app/src/main/res/drawable/ic_layout_staggered.xml',
    'app/src/main/res/drawable/ic_layout_grid.xml',
    'app/src/main/res/drawable/ic_column_size.xml',
    'app/src/main/res/drawable/ic_report_bubble.xml',
    'app/src/main/res/values/strings.xml',
    'app/src/main/res/values/colors.xml',
    'app/src/main/res/values/themes.xml',
    'app/src/main/res/xml/file_paths.xml',
    'README.md',
    'AI_PROMPT.md',
    GITHUB_WORKFLOW_PATH,
  ];

  for (const required of requiredPaths) {
    assert.equal(paths.has(required), true, `Missing required file: ${required}`);
  }
});

test('Every referenced R.drawable, R.layout, and R.id across Kotlin and XML exists in the bundle', () => {
  const entries = getAndroidProjectZipEntries();
  const drawableNames = new Set(
    entries
      .filter((e) => e.path.startsWith('app/src/main/res/drawable/'))
      .map((e) => e.path.split('/').pop()!.replace(/\.xml$/, '')),
  );
  const layoutNames = new Set(
    entries
      .filter((e) => e.path.startsWith('app/src/main/res/layout/'))
      .map((e) => e.path.split('/').pop()!.replace(/\.xml$/, '')),
  );
  const xmlConfigNames = new Set(
    entries
      .filter((e) => e.path.startsWith('app/src/main/res/xml/'))
      .map((e) => e.path.split('/').pop()!.replace(/\.xml$/, '')),
  );
  const allXmlIds = new Set<string>();
  for (const entry of entries) {
    if (!entry.path.endsWith('.xml')) continue;
    for (const match of entry.content.matchAll(/android:id="@\+id\/([A-Za-z0-9_]+)"/g)) {
      allXmlIds.add(match[1]);
    }
    for (const match of entry.content.matchAll(/@drawable\/([A-Za-z0-9_]+)/g)) {
      assert.equal(
        drawableNames.has(match[1]),
        true,
        `Missing @drawable/${match[1]} referenced in ${entry.path}`,
      );
    }
    for (const match of entry.content.matchAll(/@xml\/([A-Za-z0-9_]+)/g)) {
      assert.equal(
        xmlConfigNames.has(match[1]),
        true,
        `Missing @xml/${match[1]} referenced in ${entry.path}`,
      );
    }
  }

  for (const entry of entries) {
    if (!entry.path.endsWith('.kt')) continue;
    for (const match of entry.content.matchAll(/(?<![A-Za-z0-9_.])R\.layout\.([A-Za-z0-9_]+)/g)) {
      assert.equal(
        layoutNames.has(match[1]),
        true,
        `Missing R.layout.${match[1]} in ${entry.path}`,
      );
    }
    for (const match of entry.content.matchAll(/(?<![A-Za-z0-9_.])R\.id\.([A-Za-z0-9_]+)/g)) {
      assert.equal(
        allXmlIds.has(match[1]),
        true,
        `Missing R.id.${match[1]} in ${entry.path}`,
      );
    }
    for (const match of entry.content.matchAll(/(?<![A-Za-z0-9_.])R\.drawable\.([A-Za-z0-9_]+)/g)) {
      assert.equal(
        drawableNames.has(match[1]),
        true,
        `Missing R.drawable.${match[1]} in ${entry.path}`,
      );
    }
    assert.equal(
      /\bundefined\b/.test(entry.content),
      false,
      `Found stray JS undefined in ${entry.path}`,
    );
  }
});

test('GitHub workflow supports unzipping OfoqSmart-Android.zip and uploads APK artifact', () => {
  assert.equal(ANDROID_REPO_NAME, 'ofoq-smart-apk');
  assert.equal(ANDROID_VERSION_NAME, '3.22');
  assert.match(AI_HANDOFF_PROMPT, /ofoq-smart-apk/);
  assert.match(AI_HANDOFF_PROMPT, /3\.22/);
  assert.match(GITHUB_WORKFLOW_YAML, /run-name: Build OfoqSmart v3\.22/);
  assert.match(GITHUB_WORKFLOW_YAML, /permissions:\s*\n\s*contents: write/);
  assert.match(GITHUB_WORKFLOW_YAML, /actions:\s*write/);
  assert.match(GITHUB_WORKFLOW_YAML, /name: Remove previous failed runs after successful release/);
  assert.match(GITHUB_WORKFLOW_YAML, /actions\/workflows\/build-apk\.yml\/runs\?per_page=100/);
  assert.match(GITHUB_WORKFLOW_YAML, /\.status == "completed"/);
  assert.match(GITHUB_WORKFLOW_YAML, /\.conclusion == "failure"/);
  assert.match(GITHUB_WORKFLOW_YAML, /\.display_title == \$expected/);
  assert.match(GITHUB_WORKFLOW_YAML, /gh api --method DELETE/);
  assert.match(GITHUB_WORKFLOW_YAML, /\(\.id \| tostring\) != \$current/);
  const publishStepIndex = GITHUB_WORKFLOW_YAML.indexOf('- name: Publish direct APK download');
  const cleanupStepIndex = GITHUB_WORKFLOW_YAML.indexOf('- name: Remove previous failed runs after successful release');
  const failureSummaryStepIndex = GITHUB_WORKFLOW_YAML.indexOf('- name: Report build failure summary');
  assert.ok(
    publishStepIndex >= 0 && publishStepIndex < cleanupStepIndex && cleanupStepIndex < failureSummaryStepIndex,
    'Failed-run cleanup must run only after the APK Release publish step',
  );
  assert.match(GITHUB_WORKFLOW_YAML, /push:\s*\n\s*branches: \[ main, master \]/);
  assert.match(GITHUB_WORKFLOW_YAML, new RegExp(ANDROID_ZIP_FILENAME));
  assert.match(GITHUB_WORKFLOW_YAML, /unzip -o OfoqSmart-Android\.zip/);
  assert.match(GITHUB_WORKFLOW_YAML, /OfoqSmart-v\$\{APK_VERSION_NAME\}\.apk/);
  assert.match(GITHUB_WORKFLOW_YAML, /gradle assembleDebug --no-daemon --stacktrace/);
  assert.match(GITHUB_WORKFLOW_YAML, /app\/build\/outputs\/apk\/debug\/app-debug\.apk/);
  assert.match(GITHUB_WORKFLOW_YAML, /OFOQ_KEYSTORE_BASE64/);
  assert.match(GITHUB_WORKFLOW_YAML, /gh release create "\$OFOQ_RELEASE_TAG" "\$OFOQ_APK_PATH"/);
  assert.match(GITHUB_WORKFLOW_YAML, /GITHUB_STEP_SUMMARY/);
  assert.match(GITHUB_WORKFLOW_YAML, /workflow_dispatch/);
  assert.equal(
    GITHUB_WORKFLOW_YAML.includes('ANDROID_VERSION_NAME'),
    false,
    'Emitted workflow YAML must interpolate ANDROID_VERSION_NAME rather than leaving it literal',
  );
  for (const line of GITHUB_WORKFLOW_YAML.split('\n')) {
    assert.equal(
      /echo\s+"[^"]*`[^"]*"/.test(line),
      false,
      `Found unescaped backtick inside double-quoted Bash echo (command substitution bug): ${line}`,
    );
  }
  assert.match(GITHUB_WORKFLOW_YAML, /printf -- '- \*\*File:\*\* `%s` \(%s\)\\n'/);

  const entries = getAndroidProjectZipEntries();
  const seenPaths = new Set<string>();
  for (const entry of entries) {
    assert.equal(seenPaths.has(entry.path), false, `Duplicate ZIP entry path: ${entry.path}`);
    seenPaths.add(entry.path);
  }
  const workflowEntries = entries.filter((e) => e.path === '.github/workflows/build-apk.yml');
  assert.equal(workflowEntries.length, 1, 'Expected exactly one .github/workflows/build-apk.yml entry');
  assert.ok(workflowEntries[0].content.trim().length > 500, 'Workflow file must contain full build steps');
  assert.equal(
    workflowEntries[0].content,
    GITHUB_WORKFLOW_YAML,
    'ZIP workflow content must match GITHUB_WORKFLOW_YAML exactly',
  );
  assert.equal(seenPaths.has('settings.gradle.kts'), true);
  assert.equal(seenPaths.has('app/build.gradle.kts'), true);
});

test('Android ZIP archive includes OfoqSmart v3.22 features, Smart Brain, Training Lab, and fixes', () => {
  const buildGradle = ANDROID_SOURCE_FILES.find((f) => f.repoPath === 'app/build.gradle.kts');
  const manifest = ANDROID_SOURCE_FILES.find((f) => f.repoPath === 'app/src/main/AndroidManifest.xml');
  const proguard = ANDROID_SOURCE_FILES.find((f) => f.repoPath === 'app/proguard-rules.pro');
  const readme = ANDROID_SOURCE_FILES.find((f) => f.repoPath === 'README.md');
  assert.ok(buildGradle && manifest && proguard && readme);
  assert.match(buildGradle.code, /applicationId = "com\.ofoq\.imagedownloader"/);
  assert.match(buildGradle.code, /versionName = "3\.22"/);
  assert.match(buildGradle.code, /maxOf\(3020,/);
  assert.match(buildGradle.code, /GradleException/);
  assert.match(manifest.code, /android:label="@string\/app_name"/);
  assert.match(manifest.code, /android:theme="@style\/Theme\.OfoqSmart"/);
  assert.match(manifest.code, /android:roundIcon="@drawable\/ic_launcher"/);
  assert.match(manifest.code, /androidx\.core\.content\.FileProvider/);
  assert.match(manifest.code, /\$\{applicationId\}\.fileprovider/);
  assert.match(proguard.code, /JavascriptInterface/);
  assert.match(proguard.code, /com\.google\.mlkit/);
  assert.match(readme.code, /does NOT read or register/);

  const home = ANDROID_SOURCE_FILES.find((f) => f.id === 'home-activity');
  const browser = ANDROID_SOURCE_FILES.find((f) => f.id === 'main-activity');
  const settings = ANDROID_SOURCE_FILES.find((f) => f.id === 'settings-activity');
  const gallery = ANDROID_SOURCE_FILES.find((f) => f.id === 'gallery-activity');
  const filesKt = ANDROID_SOURCE_FILES.find((f) => f.filename === 'FilesActivity.kt');
  const appStorage = ANDROID_SOURCE_FILES.find((f) => f.id === 'app-storage');
  const smartBrain = ANDROID_SOURCE_FILES.find((f) => f.filename === 'OfoqSmartBrain.kt');
  const trainingLab = ANDROID_SOURCE_FILES.find((f) => f.filename === 'TrainingLabActivity.kt');
  const imgbbUploader = ANDROID_SOURCE_FILES.find((f) => f.filename === 'ImgBBUploader.kt');
  assert.ok(home && browser && settings && gallery && filesKt && appStorage && smartBrain && trainingLab && imgbbUploader);

  assert.match(home.code, /cardFiles/);
  assert.match(home.code, /cardDeep/);
  assert.match(home.code, /cardSearch/);
  assert.match(home.code, /cardFast/);
  assert.match(home.code, /cardDownloadHistory/);

  assert.match(browser.code, /OfoqBridge/);
  assert.match(browser.code, /pximg\.net|pixiv\.net/);
  assert.match(browser.code, /onShowFileChooser/);
  assert.match(browser.code, /btnWebBack/);
  assert.match(browser.code, /BrowserTabsStore/);
  assert.match(browser.code, /rvBottomTabs/);
  assert.match(browser.code, /btnNewTab/);
  assert.match(browser.code, /btnTabGroups/);
  assert.match(browser.code, /showTabGroupsManagerDialog/);
  assert.match(browser.code, /btnTabClose/);
  assert.match(browser.code, /onPageStarted/);
  assert.match(browser.code, /isWebPageLoading/);
  assert.match(browser.code, /scheduleAiCleanerAfterPageLoad/);
  assert.match(browser.code, /seekPopupDeleteSpeed/);
  assert.match(browser.code, /startOnDemandScanAndOpenGallery/);
  assert.match(browser.code, /addSrcsetUrls/);
  assert.match(browser.code, /p\.urls\.regular/);
  assert.match(browser.code, /p\.urls\.small/);

  // v2.43 ImgBB, Freeimage, and Smart Brain integration + baselineKeysSet fix
  assert.match(browser.code, /fun showAutoTypingPixivFolderDialog/);
  assert.match(browser.code, /fun onPixivPostExtracted/);
  assert.match(browser.code, /fun onImgbbAlbumCreated/);
  assert.match(browser.code, /fun onImgbbBatchProgress/);
  assert.match(browser.code, /fun onImgbbBaselineCaptured/);
  assert.match(browser.code, /fun onImgbbDirectAlbumCreated/);
  assert.match(browser.code, /fun askSmartBrainDecision/);
  assert.match(browser.code, /fun onFreeimageUploadStatus/);
  assert.match(browser.code, /fun injectImgbbAutoCreateAlbumScript/);
  assert.match(browser.code, /fun injectImgbbAutoUploadScript/);
  assert.match(browser.code, /var baselineKeysSet = new Set\(baselineKeys\)/);
  assert.match(browser.code, /pendingImgbbBatchUris/);
  assert.match(browser.code, /pendingFreeimageBatchUris/);

  assert.match(home.code, /TrainingLabActivity/);
  assert.match(settings.code, /GET_SIGNING_CERTIFICATES/);
  assert.match(settings.code, /SHA-256/);
  assert.match(settings.code, /swDeepScan/);
  assert.match(settings.code, /KeyboardSetupActivity/);
  assert.match(settings.code, /btnOpenRouterApiKey/);

  assert.match(gallery.code, /showDownloadDestinationDialog/);
  assert.match(gallery.code, /btnRangeSelect/);
  assert.match(gallery.code, /btnGalleryFilter/);
  assert.match(gallery.code, /btnGalleryMore/);
  assert.match(gallery.code, /dialog_gallery_filter/);
  assert.match(gallery.code, /dialog_download_options/);
  assert.match(gallery.code, /deepScanOverlay/);
  assert.match(gallery.code, /tvGalleryDeepPct/);
  assert.match(gallery.code, /loadBitmapWithMeta/);
  assert.match(gallery.code, /sizeBytesMap/);
  assert.match(gallery.code, /PopupWindow/);
  assert.match(gallery.code, /StaggeredGridLayoutManager/);
  assert.match(gallery.code, /popup_gallery_menu/);
  assert.match(gallery.code, /applyCardThumbSizing/);
  assert.match(gallery.code, /ic_layout_grid/);
  assert.match(gallery.code, /swGalleryDedupe/);
  assert.match(gallery.code, /swFilterDedupe/);
  assert.match(gallery.code, /deduplicateUrls/);
  assert.match(gallery.code, /showImgbbAlbumAndTitleDialog/);
  assert.match(gallery.code, /showImgbbAlbumsManagerDialog/);
  assert.match(gallery.code, /promptCreateImgbbAlbumDialog/);
  assert.match(gallery.code, /loadSavedGalleryPrefs/);
  assert.match(gallery.code, /saveImageToDownloadsWithUri/);
  assert.doesNotMatch(
    gallery.code,
    /val saved = ImageNetworkHelper\.saveImageToDownloads\([^)]*\)[\s\S]{0,120}saved\.second/,
  );

  assert.match(appStorage.code, /fun loadBitmapWithMeta/);
  assert.match(appStorage.code, /fullWidth/);
  assert.match(appStorage.code, /object ImgbbAlbumsStore/);
  assert.match(appStorage.code, /object FreeimageUploadStore/);
  assert.match(appStorage.code, /fun findOrCreateAlbum/);
  assert.match(appStorage.code, /fun filterNotYetUploadedUrls/);
  assert.match(appStorage.code, /fun renameAlbum/);
  assert.match(appStorage.code, /fun renameItemTitle/);
  assert.match(appStorage.code, /object PixivFoldersStore/);
  assert.match(appStorage.code, /fun extractEnglishOnlyTags/);
  assert.match(appStorage.code, /fun isAiAutoFolderEnabled/);
  assert.match(appStorage.code, /fun isAiAutoImgbbEnabled/);
  assert.match(appStorage.code, /fun getImgbbProfileUrl/);
  assert.match(appStorage.code, /fun saveTextFileToDownloads/);
  assert.match(appStorage.code, /fun getGalleryPrefs/);
  assert.match(appStorage.code, /fun saveGalleryPrefs/);
  assert.match(appStorage.code, /KEY_GAL_STAGGERED/);
  assert.match(appStorage.code, /KEY_GAL_SPAN_COLS/);

  const browserXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_browser.xml');
  const popupAiXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'popup_ai_controls.xml');
  const filesXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_files.xml');
  const history = ANDROID_SOURCE_FILES.find((f) => f.id === 'history-activity');
  assert.ok(browserXml && popupAiXml && filesXml && history);
  assert.match(browserXml.code, /llImgbbBatchProgress/);
  assert.match(browserXml.code, /pbImgbbBatch/);
  assert.match(browserXml.code, /btnImgbbBatchCancel/);
  assert.match(popupAiXml.code, /btnPopupAiToggle/);
  assert.match(popupAiXml.code, /btnPopupCreateFolderNow/);
  assert.match(popupAiXml.code, /btnPopupOpenFiles/);
  assert.match(popupAiXml.code, /btnPopupModeFolder/);
  assert.match(popupAiXml.code, /btnPopupModeClean/);
  assert.match(popupAiXml.code, /btnPopupAutoFolderToggle/);
  assert.match(popupAiXml.code, /btnPopupAutoImgbbToggle/);
  assert.match(filesXml.code, /etFilesSearch/);
  assert.match(filesXml.code, /llFilesFilterChips/);
  assert.match(filesXml.code, /btnCreateImgbbAlbum/);
  assert.match(filesXml.code, /llFilesFoldersBar/);
  assert.match(filesXml.code, /llFolderTagsPanel/);
  assert.match(filesKt.code, /PixivFoldersStore/);
  assert.match(filesKt.code, /etFilesSearch/);
  assert.match(filesKt.code, /btnCreateImgbbAlbum/);
  assert.match(history.code, /btnHistoryTabVisits/);
  assert.match(history.code, /btnHistoryTabDownloads/);
  assert.match(smartBrain.code, /fun decide\(/);
  assert.match(trainingLab.code, /TrainingDatasetStore/);
  assert.match(imgbbUploader.code, /fun uploadBytes/);

  for (const file of ANDROID_SOURCE_FILES) {
    if (!file.repoPath.startsWith('app/src/main/res/layout/')) continue;
    assert.equal(
      /<Button\b/.test(file.code),
      false,
      `Found raw <Button> in ${file.repoPath}; use androidx.appcompat.widget.AppCompatButton to avoid M3 lavender tint`,
    );
  }

  // Web-to-Android Gallery parity assertions
  const gradXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_gradient_download.xml');
  const galXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_gallery.xml');
  const itemGalXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'item_gallery_image.xml');
  assert.ok(gradXml && galXml && itemGalXml);
  assert.doesNotMatch(gradXml.code, /#6366F1/i);
  assert.match(gradXml.code, /#2563EB/i);
  assert.match(gradXml.code, /#0891B2/i);
  assert.match(galXml.code, /bg_dedupe_group/);
  assert.match(galXml.code, /bg_switch_track/);
  assert.match(galXml.code, /bg_gallery_footer_btn/);
  assert.match(galXml.code, /bg_ai_auto_pill/);
  assert.doesNotMatch(galXml.code, /bg_ai_tags_button/);
  assert.match(itemGalXml.code, /android:fontFamily="monospace"/);
  assert.match(itemGalXml.code, /android:gravity="center"/);
  assert.match(itemGalXml.code, /btnCheckOverlay[\s\S]*?top\|start/);
  assert.match(itemGalXml.code, /btnExpandOverlay[\s\S]*?top\|end/);
  assert.match(appStorage.code, /prefs\.getInt\(KEY_GAL_SPAN_COLS, 3\)/);
  assert.match(gallery.code, /private var spanColumns = 3/);
  assert.match(gallery.code, /bg_circle_check_selected/);
  assert.match(gallery.code, /ic_check_dark/);
  assert.match(gallery.code, /bg_dedupe_seg_best_active/);
  assert.match(gallery.code, /"إلغاء الكل"/);

  // Final 4 parity gaps: Smart cursor + AI task strip, ImgBB prep banner, offline banners & context menu, RTL & Browser pill polish
  assert.match(manifest.code, /android\.permission\.ACCESS_NETWORK_STATE/);
  assert.match(galXml.code, /tvGalleryOfflineBanner/);
  assert.match(galXml.code, /llGalleryImgbbBanner/);
  assert.match(galXml.code, /llGalleryAiTaskStrip/);
  assert.match(galXml.code, /viewGalleryAiCursor/);
  assert.match(galXml.code, /android:textDirection="rtl"/);
  assert.match(browserXml.code, /tvBrowserOfflineBanner/);
  assert.match(browserXml.code, /bg_browser_ai_pill/);
  assert.doesNotMatch(browserXml.code, /bg_ai_auto_fab/);
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'ic_smart_cursor.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'bg_offline_banner.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'bg_imgbb_banner.xml'));
  assert.match(gallery.code, /setupGalleryConnectivityMonitor/);
  assert.match(gallery.code, /showCardContextMenu/);
  assert.match(gallery.code, /showAiTaskStrip/);
  assert.match(gallery.code, /animateGalleryCursorTo/);
  assert.match(gallery.code, /showImgbbPrepBanner/);
  assert.match(gallery.code, /\\u202A/);
  assert.match(browser.code, /setupBrowserConnectivityMonitor/);
  assert.match(browser.code, /bg_browser_ai_pill/);

  // Smart cursor overlay, real AI runtime hooks & preview tour in Browser + upgraded Gallery capsule (v3.0.2)
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'ic_smart_cursor_active.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'bg_smart_reticle.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'bg_smart_reticle_active.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'bg_smart_cursor_label.xml'));
  assert.match(browserXml.code, /llBrowserAiCursorWrap/);
  assert.match(browserXml.code, /tvBrowserAiCursorLabel/);
  assert.match(popupAiXml.code, /btnPopupPreviewCursor/);
  assert.match(browser.code, /fun runSmartCursorPreviewTour/);
  assert.match(browser.code, /fun moveBrowserAiCursorTo/);
  assert.match(browser.code, /fun onAiCursorTarget/);
  assert.match(browser.code, /fun onAiCursorHide/);
  assert.match(galXml.code, /llGalleryAiCursorWrap/);
  assert.match(galXml.code, /tvGalleryAiCursorLabel/);
  assert.match(gallery.code, /llGalleryAiCursorWrap/);

  // Step 2: Unified ImgBB across Lightbox, Download Options, Context Menu, and FilesActivity (v3.0.3)
  const lightboxXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'dialog_lightbox.xml');
  const downloadOptsXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'dialog_download_options.xml');
  assert.ok(lightboxXml && downloadOptsXml);
  assert.match(lightboxXml.code, /btnLightboxImgbb/);
  assert.match(downloadOptsXml.code, /btnOptionsImgbb/);
  assert.match(filesXml.code, /btnUploadFolderImgbb/);
  assert.match(gallery.code, /fun runUnifiedImgbbUpload/);
  assert.match(gallery.code, /fun runDirectApiImgbbUpload/);
  assert.match(gallery.code, /R\.id\.btnLightboxImgbb/);
  assert.match(gallery.code, /R\.id\.btnOptionsImgbb/);
  assert.match(filesKt.code, /btnUploadFolderImgbb/);
  assert.match(filesKt.code, /fun uploadActiveViewBatchToImgBB/);
  assert.match(filesKt.code, /fun uploadBatchUrisToImgBB/);
  assert.match(imgbbUploader.code, /OfoqSmart\/3\.2\.0/);

  // Step 3: OpenRouter Vision AI key/model settings, analyzer Uri parity, and Folder AI Vision Tagging (v3.0.4)
  const settingsXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_settings.xml');
  const openRouterKt = ANDROID_SOURCE_FILES.find((f) => f.filename === 'OpenRouterVisionAnalyzer.kt');
  assert.ok(settingsXml && openRouterKt);
  assert.match(settingsXml.code, /tvOpenRouterStatus/);
  assert.match(settingsXml.code, /btnOpenRouterModel/);
  assert.match(settingsXml.code, /btnOpenRouterTest/);
  assert.match(filesXml.code, /btnGenerateFolderAiTags/);
  assert.match(openRouterKt.code, /fun testConnection/);
  assert.match(openRouterKt.code, /fun analyzeUris/);
  assert.match(openRouterKt.code, /fun getModel/);
  assert.match(openRouterKt.code, /fun saveModel/);
  assert.match(settings.code, /showOpenRouterModelDialog/);
  assert.match(settings.code, /runOpenRouterConnectionTest/);
  assert.match(filesKt.code, /btnGenerateFolderAiTags/);
  assert.match(filesKt.code, /fun promptGenerateFolderVisionTags/);
  assert.match(filesKt.code, /fun runFolderOpenRouterVisionTagging/);
  assert.match(gallery.code, /OpenRouterKeyStore\.getModel/);

  // Step 4: Files Manager ZIP export, manual tag editing, folder deletion, and ImgBB Multi-Format Album Export (v3.0.5)
  assert.match(filesXml.code, /btnManageImgbbAlbums/);
  assert.match(filesXml.code, /btnExportFolderZip/);
  assert.match(filesXml.code, /btnEditFolderTags/);
  assert.match(filesXml.code, /btnFolderMoreActions/);
  assert.match(appStorage.code, /fun saveLocalFolderZipToDownloads/);
  assert.match(appStorage.code, /fun formatAlbumLinks/);
  assert.match(filesKt.code, /fun exportSelectedFolderZip/);
  assert.match(filesKt.code, /fun promptEditFolderTags/);
  assert.match(filesKt.code, /fun showFolderMoreActionsDialog/);
  assert.match(filesKt.code, /fun confirmDeleteFolder/);
  assert.match(filesKt.code, /fun showImgbbAlbumsManagerDialog/);
  assert.match(filesKt.code, /fun showExportAlbumLinksDialog/);
  assert.match(gallery.code, /ImgbbAlbumsStore\.formatAlbumLinks/);

  // Step 5: History, Bookmarks, Recent Closed & Tab Switcher Parity (v3.0.6)
  const historyKt = ANDROID_SOURCE_FILES.find((f) => f.filename === 'HistoryActivity.kt');
  const historyXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_history.xml');
  const historyRowXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'item_history_row.xml');
  const switcherXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'dialog_tab_switcher.xml');
  const switcherCardXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'item_switcher_single_tab.xml');
  assert.ok(historyKt && historyXml && historyRowXml && switcherXml && switcherCardXml);
  assert.match(appStorage.code, /fun removeEntry\(context: Context, imageUrl: String, timestamp: String\)/);
  assert.match(appStorage.code, /fun removeByUrl\(context: Context, url: String\)/);
  assert.match(appStorage.code, /fun addOrUpdate\(context: Context, title: String, url: String\)/);
  assert.match(historyXml.code, /btnHistoryTabBookmarks/);
  assert.match(historyXml.code, /btnHistoryTabRecent/);
  assert.match(historyXml.code, /etHistorySearch/);
  assert.match(historyRowXml.code, /btnHistoryRowCopy/);
  assert.match(historyRowXml.code, /btnHistoryRowDelete/);
  assert.match(historyKt.code, /EXTRA_INITIAL_TAB/);
  assert.match(historyKt.code, /fun rebuildVisibleItems/);
  assert.match(historyKt.code, /fun showRowActionsDialog/);
  assert.match(switcherXml.code, /btnSwitcherFilterIncognito/);
  assert.match(switcherXml.code, /tvSwitcherEmpty/);
  assert.match(switcherXml.code, /btnDismissUndoTab/);
  assert.match(switcherCardXml.code, /tvCardImageCount/);
  assert.match(browser.code, /EXTRA_INITIAL_TAB/);
  assert.match(browser.code, /BookmarksStore\.removeByUrl/);

  // Step 6: AI Auto-Cleaner parity — bookmark scanner, cleaned log, OpenRouter shortcut & smart cursor preview (v3.0.7)
  const aiPopupXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'popup_ai_controls.xml');
  assert.ok(aiPopupXml);
  assert.match(appStorage.code, /data class AiCleanedRecord/);
  assert.match(appStorage.code, /object AiCleanedLogStore/);
  assert.match(aiPopupXml.code, /<ScrollView/);
  assert.match(aiPopupXml.code, /btnPopupScanBookmarks/);
  assert.match(aiPopupXml.code, /tvPopupAiScanResult/);
  assert.match(aiPopupXml.code, /btnPopupViewCleanedLog/);
  assert.match(aiPopupXml.code, /btnPopupAiOpenSettings/);
  assert.match(aiPopupXml.code, /btnPopupAiPreviewCursor/);
  assert.match(browser.code, /AiCleanedLogStore\.add/);
  assert.match(browser.code, /fun scanSavedBookmarksForDeleted/);
  assert.match(browser.code, /fun showAiCleanedLogDialog/);
  assert.match(browser.code, /OfoqSmart\/3\.2\.0/);

  // Step 7: Unified JSON Backup & Restore parity across Web & Android (v3.0.8)
  assert.match(appStorage.code, /fun replaceAll\(context: Context, items: List<PixivFolderRecord>\)/);
  assert.match(appStorage.code, /fun replaceAll\(\s*context: Context,\s*albums: List<ImgbbAlbumRecord>\? = null,\s*items: List<ImgbbItemRecord>\? = null/);
  assert.match(appStorage.code, /fun replaceAll\(context: Context, items: List<BookmarkEntry>\)/);
  assert.match(appStorage.code, /fun replaceAll\(context: Context, items: List<RecentClosedTabEntry>\)/);
  assert.match(settings.code, /ActivityResultContracts\.CreateDocument/);
  assert.match(settings.code, /ActivityResultContracts\.OpenDocument/);
  assert.match(settings.code, /put\("schemaVersion", 2\)/);
  assert.match(settings.code, /put\("folders", folders\)/);
  assert.match(settings.code, /put\("imgbbAlbums", imgbbAlbums\)/);
  assert.match(settings.code, /put\("bookmarks", bookmarks\)/);
  assert.match(settings.code, /put\("recentClosed", recentClosed\)/);
  assert.match(settings.code, /put\("aiCleanedLog", aiCleanedLog\)/);
  assert.match(settings.code, /fun restoreBackupFromJson/);
  assert.match(settingsXml.code, /تصدير نسخة كاملة \(JSON\)/);

  // Step 8: Gallery Filter / Sort / Download Options full parity (v3.0.9)
  const filterXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'dialog_gallery_filter.xml');
  assert.ok(filterXml);
  assert.match(filterXml.code, /android:text="العرض:"/);
  assert.match(filterXml.code, /android:text="الارتفاع:"/);
  assert.match(filterXml.code, /android:textDirection="ltr"/);
  assert.match(downloadOptsXml.code, /قالب \(&#x202A;\{site\}_\{date\}_\{n\}&#x202C;\)/);
  assert.match(downloadOptsXml.code, /android:textDirection="ltr"/);
  assert.match(gallery.code, /fun extractUrlTokenChips/);
  assert.match(gallery.code, /fun matchesUrlToken/);
  assert.match(gallery.code, /fun sanitizeFilePart/);
  assert.match(gallery.code, /fun renderTemplateBaseName/);
  assert.match(gallery.code, /replace\("\{time\}"/);
  assert.match(gallery.code, /replace\("\{num\}"/);
  assert.match(gallery.code, /replace\("\{title\}"/);
  assert.match(gallery.code, /googlesyndication/);
  assert.match(gallery.code, /btnApplyFilter\.text = "تطبيق التصفية \(\$finalMatchCount\)"/);
  assert.match(gallery.code, /android\.text\.TextWatcher/);

  // Video Fix Step 1: AI Auto clean artwork filtering & best-quality deduplication (v3.1.0)
  assert.match(gallery.code, /fun filterCleanTargetsForAiAuto/);
  assert.match(gallery.code, /hideAdsAndIcons = true\s*\n\s*removeDuplicates = true/);
  assert.match(gallery.code, /val targets = filterCleanTargetsForAiAuto\(mergedCandidates, preferredAiQuality\)/);
  assert.match(gallery.code, /val completeImageSet = filterCleanTargetsForAiAuto\(pixivPageImages \+ galleryImageUrls\)/);
  assert.match(gallery.code, /embed\\\\\.pixiv\\\\\.net/);
  assert.match(gallery.code, /s\\\\\.pximg\\\\\.net/);
  assert.doesNotMatch(gallery.code, /دون فلاتر العرض أو إزالة التكرار/);

  // Video Fix Step 2: Non-blocking top notices, compact header titles & inline deep scan pill (v3.1.1)
  const galleryXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_gallery.xml');
  assert.ok(galleryXml);
  assert.match(gallery.code, /private fun showGalleryNotice\(/);
  assert.match(gallery.code, /private lateinit var pbGalleryAiTask: ProgressBar/);
  assert.match(gallery.code, /val savedSamples = cloudResult\?\.savedTrainingSamples \?: 0/);
  assert.match(gallery.code, /tvTitle\.text = "AI Auto: فحص الصور\.\.\."/);
  assert.match(gallery.code, /tvTitle\.text = "تحليل محلي: \\u202A\$finished \/ \$total\\u202C"/);
  assert.match(gallery.code, /tvTitle\.text = "AI Auto: جاهز \(\$\{targets\.size\}\)"/);
  assert.doesNotMatch(gallery.code, /AI Auto: يفحص الصور الأصلية ويقترح عنواناً ووسوماً/);
  assert.doesNotMatch(galleryXml.code, /android:layout_width="112dp"/);
  assert.match(galleryXml.code, /android:id="@\+id\/deepScanOverlay"\s*\n\s*android:layout_width="96dp"\s*\n\s*android:layout_height="96dp"/);

  // Video Fix Step 3: Wait for batch image/dimension load before AI Auto & Pixiv WebView banner ad blocking (v3.1.2)
  assert.match(gallery.code, /private fun prefilterCandidatesForDimensionProbe\(/);
  assert.match(gallery.code, /private fun awaitBatchDimensionsThenProceed\(/);
  assert.match(gallery.code, /ImageNetworkHelper\.loadBitmapWithMeta\(url, pageUrl, 480\)/);
  assert.match(browser.code, /override fun shouldInterceptRequest\(/);
  assert.match(browser.code, /private fun isBlockedAdRequest\(/);
  assert.match(browser.code, /pixon\.ads-pixiv\.net/);
  assert.match(browser.code, /private fun injectPixivAdCosmeticHideScript\(/);
  assert.match(browser.code, /ofoq-pixiv-ad-hide/);

  // Video 2 Fixes (v3.1.3): Protect img-original priority during slow loads, BrowserActivity banner notices + Toast cancel on pause, dark AlertDialog contrast
  assert.match(gallery.code, /if \(tierA != tierB && \(areaA == 0L \|\| areaB == 0L\) && \(tierA >= 4 \|\| tierB >= 4\)\)/);
  assert.match(gallery.code, /val effectiveMaxWaitMs = if \(hasPendingOriginal\) maxOf\(maxWaitMs, 20000L\) else maxWaitMs/);
  assert.match(gallery.code, /private fun applyDarkDialogButtonContrast\(/);
  assert.doesNotMatch(gallery.code, /tryStartPendingKeyboardTypingContinued/);
  assert.match(gallery.code, /applyDarkDialogButtonContrast\(editor\)/);
  assert.match(browser.code, /private fun showBrowserStatusNotice\(/);
  assert.match(browser.code, /activeStatusToast\?\.cancel\(\)/);

  // Screenshot Fixes (v3.1.4): Single clean foreground selection ring, pixel-accurate RTL smart cursor, AI Auto quality data-saver setting
  assert.match(gallery.code, /holder\.viewSelectedBorder\.visibility = View\.GONE/);
  assert.match(gallery.code, /holder\.itemView\.foreground = if \(isSel\)/);
  assert.match(gallery.code, /val belowY = ty \+ cursorSize \+ gap/);
  assert.match(gallery.code, /rvGallery\.scrollState != RecyclerView\.SCROLL_STATE_IDLE/);
  assert.match(gallery.code, /val preferredAiQuality = AppSettingsStore\.getAiAutoQualityMode\(this\)/);
  assert.match(gallery.code, /val lighter = bucket\.filter \{ inferUrlQualityTier\(it\) < 4 \}/);
  assert.match(appStorage.code, /fun getAiAutoQualityMode\(/);
  assert.match(appStorage.code, /fun setAiAutoQualityMode\(/);
  assert.match(settingsXml.code, /btnAiQualityBest/);
  assert.match(settingsXml.code, /btnAiQualityLowest/);
  assert.match(settings.code, /refreshAiQualityButtons/);
  assert.match(settings.code, /put\("aiAutoQualityMode", aiAutoQualityMode\)/);

  // Side-by-Side Web vs Android Parity Fixes (v3.1.5):
  // 1) Pixiv active artwork ID scoping & Data-Saver square-thumb protection
  const downloadOptionsXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'dialog_download_options.xml');
  assert.ok(downloadOptionsXml);
  assert.match(gallery.code, /private fun extractPixivArtworkId\(/);
  assert.match(gallery.code, /private fun isPixivSquareThumb\(/);
  assert.match(gallery.code, /isPixivArtworkImageUrl\(it, activeArtworkId\)/);
  assert.match(browser.code, /var preferLowQuality = /);
  assert.match(browser.code, /urlsObj\.regular \|\| urlsObj\.small \|\| urlsObj\.original/);
  // 2) BiDi LTR isolates for mixed Arabic/English strings & clean notice hide before options sheet
  assert.match(downloadOptionsXml.code, /&#x202A;\{site\}_\{date\}_\{n\}&#x202C;/);
  assert.match(gallery.code, /\\u202AWebImage\\u202C مستقل داخل \\u202ADownloads\\u202C/);
  assert.match(gallery.code, /hideAiTaskStrip\(\)\s*\n\s*showDownloadOptionsDialog\(targets\)/);
  // 3) Inline non-overlapping custom filename fallback when KeyboardTapAccessibilityService is off
  assert.doesNotMatch(gallery.code, /applyDarkDialogButtonContrast\(accDialog\)/);
  assert.match(gallery.code, /val preparedPrefix = autoTypedPrefix\.replace/);
  assert.match(gallery.code, /تفعيل نقر الكيبورد الفعلي \(اختياري\)/);

  // Exact Web SaveFolderSheet Design & Functional Parity (v3.1.6)
  const colorsXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'colors.xml');
  const saveCardDefault = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_save_card_default.xml');
  const saveCardSelected = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_save_card_selected.xml');
  const saveCtaPill = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_save_cta_pill.xml');
  assert.ok(colorsXml && saveCardDefault && saveCardSelected && saveCtaPill);
  assert.match(colorsXml.code, /#181920/);
  assert.match(colorsXml.code, /#23252F/);
  assert.match(colorsXml.code, /#0891B2/);
  assert.match(colorsXml.code, /#2563EB/);
  assert.match(saveCardDefault.code, /#23252F/);
  assert.match(saveCardSelected.code, /#0EA5E9/);
  assert.match(saveCtaPill.code, /#0891B2/);
  assert.match(saveCtaPill.code, /#2563EB/);
  assert.match(gallery.code, /columnCount = 3/);
  assert.match(gallery.code, /R\.drawable\.ic_folder_open/);
  assert.match(gallery.code, /R\.drawable\.ic_sd_card/);
  assert.match(gallery.code, /R\.drawable\.ic_folder_plus/);
  assert.match(gallery.code, /R\.drawable\.ic_file_archive/);
  assert.match(gallery.code, /R\.drawable\.ic_upload_cloud/);
  assert.match(gallery.code, /R\.drawable\.ic_folder_ofoq/);
  assert.match(gallery.code, /R\.drawable\.ic_pin/);
  assert.match(gallery.code, /R\.drawable\.ic_eye_off/);
  assert.match(gallery.code, /R\.drawable\.ic_arrow_left/);
  assert.match(gallery.code, /Intent\.ACTION_OPEN_DOCUMENT_TREE/);
  assert.match(gallery.code, /ImageNetworkHelper\.DOWNLOADS_ROOT_FOLDER/);
  assert.match(gallery.code, /تنزيل وحفظ الصور/);
  assert.match(appStorage.code, /fun saveImageToTreeUri\(/);
  assert.match(appStorage.code, /const val DOWNLOADS_ROOT_FOLDER = "__DOWNLOADS_ROOT__"/);
  assert.match(appStorage.code, /skipHistory: Boolean = false/);

  // Step 1: Exact Web Gallery / Filter Screen Parity (v3.1.7)
  const actGalXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_gallery.xml');
  const itemGalCardXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'item_gallery_image.xml');
  const cursorLabelXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_smart_cursor_label.xml');
  const circleOverlayXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_circle_overlay.xml');
  assert.ok(actGalXml && itemGalCardXml && cursorLabelXml && circleOverlayXml);
  assert.match(actGalXml.code, /id="@\+id\/llGalleryStatsStrip"/);
  assert.match(actGalXml.code, /btnDownloadSelected[\s\S]*?@drawable\/bg_gallery_cta_rect/);
  assert.match(itemGalCardXml.code, /id="@\+id\/tvOrderNo"[\s\S]*?text="No\. 1"/);
  assert.match(circleOverlayXml.code, /#BF3F3F46/);
  assert.match(cursorLabelXml.code, /corners android:radius="12dp"/);
  assert.match(gallery.code, /val belowY = ty \+ cursorSize \+ gap/);
  assert.match(gallery.code, /llGalleryStatsStrip\.visibility = if \(showStrip\)/);
  assert.match(gallery.code, /holder\.tvTypeSize\.text = if \(sizeLabel\.isNotEmpty\(\)\) "\$fmtLabel - \$sizeLabel" else fmtLabel/);
  assert.match(gallery.code, /holder\.tvOrderNo\.text = "No\. \$\{origIdx \+ 1\}"/);
  assert.match(gallery.code, /holder\.tvOrderNo\.visibility = View\.VISIBLE/);

  // Step 2: Exact Web DownloadOptionsSheet Parity (v3.1.8)
  const optsXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'dialog_download_options.xml');
  const optsRowSel = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_options_row_selected.xml');
  const optsCtaPrimary = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_options_cta_primary.xml');
  const optsCtaZip = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_options_cta_zip.xml');
  const optsCtaImgbb = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_options_cta_imgbb.xml');
  const icListOrdered = ANDROID_SOURCE_FILES.find((f) => f.filename === 'ic_list_ordered.xml');
  const icGauge = ANDROID_SOURCE_FILES.find((f) => f.filename === 'ic_gauge.xml');
  const bgSheetHandle = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_sheet_handle.xml');
  const bgRadioSel = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_radio_selected.xml');
  const bgRadioUnsel = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_radio_unselected.xml');
  assert.ok(optsXml && optsRowSel && optsCtaPrimary && optsCtaZip && optsCtaImgbb);
  assert.ok(icListOrdered && icGauge && bgSheetHandle && bgRadioSel && bgRadioUnsel);
  assert.match(optsXml.code, /@drawable\/bg_save_sheet_surface/);
  assert.match(optsXml.code, /@drawable\/bg_sheet_handle/);
  assert.match(optsXml.code, /id="@\+id\/tvOptionsTargetCount"/);
  assert.match(optsXml.code, /@drawable\/ic_list_ordered/);
  assert.match(optsXml.code, /@drawable\/ic_gauge/);
  assert.match(optsXml.code, /@drawable\/bg_options_cta_primary/);
  assert.match(optsXml.code, /@drawable\/bg_options_cta_zip/);
  assert.match(optsXml.code, /@drawable\/bg_options_cta_imgbb/);
  assert.match(optsXml.code, /رفع إلى ImgBB والحصول على الروابط/);
  assert.match(optsRowSel.code, /#660B4F6C/);
  assert.match(optsRowSel.code, /#0EA5E9/);
  assert.match(optsCtaPrimary.code, /#4F46E5/);
  assert.match(optsCtaPrimary.code, /#2563EB/);
  assert.match(gallery.code, /setBackgroundDrawable\(ColorDrawable\(Color\.TRANSPARENT\)\)/);
  assert.match(gallery.code, /R\.drawable\.bg_options_row_selected/);
  assert.match(gallery.code, /R\.drawable\.bg_radio_selected/);
  assert.match(gallery.code, /rowCustom\.performClick\(\)/);

  // Step 3: Exact Web Custom Prefix Editor, ImgBB Batch Upload modal, and AI Full Automation Panel (v3.1.9)
  const menuSurfaceXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_menu_surface.xml');
  const imgbbSetupXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'dialog_imgbb_setup.xml');
  const modalSurfaceWeb = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_modal_surface_web.xml');
  const inputDarkWeb = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_input_dark_web.xml');
  const icCloseSm = ANDROID_SOURCE_FILES.find((f) => f.filename === 'ic_close_sm.xml');
  assert.ok(menuSurfaceXml && imgbbSetupXml && modalSurfaceWeb && inputDarkWeb && icCloseSm);
  assert.match(menuSurfaceXml.code, /#1B1E29/i);
  assert.match(popupAiXml.code, /الأتمتة الشاملة AI/);
  assert.match(popupAiXml.code, /@drawable\/bg_ai_cta_emerald/);
  assert.match(popupAiXml.code, /@drawable\/bg_ai_cursor_btn/);
  assert.match(popupAiXml.code, /@drawable\/bg_ai_info_box/);
  assert.match(imgbbSetupXml.code, /id="@\+id\/spImgbbAlbum"/);
  assert.match(imgbbSetupXml.code, /id="@\+id\/spImgbbExpiration"/);
  assert.match(imgbbSetupXml.code, /id="@\+id\/btnImgbbQuickNewAlbum"/);
  assert.match(imgbbSetupXml.code, /id="@\+id\/btnImgbbConfirmUpload"/);
  assert.match(imgbbSetupXml.code, /@drawable\/bg_modal_surface_web/);
  assert.match(modalSurfaceWeb.code, /#1B1C24/i);
  assert.match(inputDarkWeb.code, /#121318/i);
  assert.match(gallery.code, /R\.layout\.dialog_imgbb_setup/);
  assert.match(gallery.code, /expirationSeconds/);
  assert.match(gallery.code, /roundedBackground\("#1B1C24", 20, "#3F3F46", 1\)/);

  // Screenshot Side-by-Side Fixes: Browser Top/Bottom/Tab Bars + Gallery Center Ring, Back Arrow, Clean Footer, Visible Order No. (v3.2.0)
  const popupGalMenuXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'popup_gallery_menu.xml');
  assert.ok(popupGalMenuXml);
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'ic_arrow_right_web.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'ic_globe_sm.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'ic_smartphone_web.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'ic_sparkles_cyan.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'ic_chevron_down_sm.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'bg_url_go_btn.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'bg_download_square.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'bg_browser_ai_pill.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'bg_browser_ai_pill_active.xml'));
  assert.ok(ANDROID_SOURCE_FILES.some((f) => f.filename === 'bg_deep_scan_center_circle.xml'));
  assert.match(actGalXml.code, /@drawable\/ic_arrow_right_web/);
  assert.match(actGalXml.code, /@drawable\/bg_deep_circle_gray/);
  assert.match(actGalXml.code, /@drawable\/pb_deep_blue_arc/);
  assert.match(actGalXml.code, /id="@\+id\/llGalleryMicroUtilityStrip"[\s\S]*?android:visibility="gone"/);
  assert.match(popupGalMenuXml.code, /id="@\+id\/rowMenuAiAuto"/);
  assert.match(popupGalMenuXml.code, /id="@\+id\/rowMenuDownloadZip"/);
  assert.match(popupGalMenuXml.code, /id="@\+id\/rowMenuAiTags"/);
  assert.match(browserXml.code, /id="@\+id\/btnUrlGo"/);
  assert.match(browserXml.code, /id="@\+id\/btnWebViewMode"/);
  assert.match(browserXml.code, /id="@\+id\/btnBrowserSettings"/);
  assert.match(browserXml.code, /id="@\+id\/btnWebFiles"/);
  assert.match(browserXml.code, /id="@\+id\/btnTabFolderQuick"/);
  assert.match(browserXml.code, /@drawable\/bg_download_square/);
  assert.match(browserXml.code, /android:text="AI تلقائي"/);
  assert.match(browser.code, /findViewById<Button>\(R\.id\.btnUrlGo\)/);
  assert.match(browser.code, /findViewById<ImageButton>\(R\.id\.btnWebViewMode\)/);
  assert.match(browser.code, /findViewById<ImageButton>\(R\.id\.btnBrowserSettings\)/);
  assert.match(browser.code, /findViewById<ImageButton>\(R\.id\.btnWebFiles\)/);
  assert.match(browser.code, /findViewById<ImageButton>\(R\.id\.btnTabFolderQuick\)\.setOnClickListener \{\s*showTabGroupsManagerDialog\(getActiveTab\(\)\?\.id\)\s*\}/);
  assert.doesNotMatch(browser.code, /showTabGroupsManagerDialog\(\s*\)/);

  // Web ExtractedImagesView.tsx strict parity & tap-to-select regression checks
  const galCtaRectXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_gallery_cta_rect.xml');
  const pbDeepArcXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'pb_deep_blue_arc.xml');
  const deepCircleGrayXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_deep_circle_gray.xml');
  assert.ok(galCtaRectXml && pbDeepArcXml && deepCircleGrayXml);
  assert.match(galCtaRectXml.code, /corners android:radius="12dp"/);
  assert.match(pbDeepArcXml.code, /android:useLevel="true"/);
  assert.match(deepCircleGrayXml.code, /#D4D4D8/i);
  assert.match(actGalXml.code, /#121318/i);
  assert.match(actGalXml.code, /#15161D/i);
  assert.match(actGalXml.code, /#1B1C24/i);
  assert.match(actGalXml.code, /#111827/i);
  assert.match(actGalXml.code, /#1F2937/i);
  assert.match(actGalXml.code, /swGalleryDedupe[\s\S]*?android:layoutDirection="ltr"/);
  assert.match(actGalXml.code, /pbGalleryDeepRing[\s\S]*?android:indeterminate="false"/);
  assert.match(actGalXml.code, /pbGalleryDeepRing[\s\S]*?android:max="1000"/);
  assert.match(gallery.code, /pbGalleryDeepRing\.max = 1000/);
  assert.match(gallery.code, /ValueAnimator\.ofInt\(startUnits, clampedUnits\)/);
  assert.match(gallery.code, /DecelerateInterpolator\(\)/);
  assert.match(gallery.code, /fun startDeepRingSmoothTicker\(\)/);
  assert.match(gallery.code, /deepRingAnimator\?\.cancel\(\)/);
  assert.match(gallery.code, /holder\.btnCheck\.visibility = if \(isSel\) View\.VISIBLE else View\.GONE/);
  assert.match(gallery.code, /holder\.btnExpand\.setOnClickListener \{ openLightbox\(position\) \}/);
  assert.match(gallery.code, /holder\.itemView\.setOnClickListener \{ handleCardSelectOrRange\(position, url\) \}/);
  assert.doesNotMatch(gallery.code, /holder\.itemView\.setOnClickListener \{ openLightbox/);
  // Reset scan state and hide download badge after exiting GalleryActivity
  assert.match(appStorage.code, /var isGalleryOpen: Boolean = false/);
  assert.match(appStorage.code, /var clearScanStateOnBrowserResume: Boolean = false/);
  assert.match(appStorage.code, /fun clearLiveScanState\(\)/);
  assert.match(gallery.code, /override fun finish\(\) \{[\s\S]*?AppSessionData\.clearLiveScanState\(\)/);
  assert.match(gallery.code, /override fun onPause\(\) \{[\s\S]*?if \(isFinishing && !isChangingConfigurations\)/);
  assert.match(browser.code, /private fun resetCurrentTabScanState\(\)/);
  assert.match(browser.code, /if \(AppSessionData\.clearScanStateOnBrowserResume \|\| !AppSessionData\.isGalleryOpen\)/);
  assert.match(browser.code, /if \(scanned && count > 0 && AppSessionData\.isGalleryOpen\)/);

  // Smart AI Cursor parity with Web AiHumanCursorOverlay.tsx across Browser, Gallery & Download Options Sheet
  const smartRippleXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'bg_smart_ripple.xml');
  const smartCursorXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'ic_smart_cursor.xml');
  assert.ok(smartRippleXml && smartCursorXml);
  assert.match(smartCursorXml.code, /M4\.5 3\.5L21 12\.2L13\.4 14\.3L10\.1 21\.8L4\.5 3\.5Z/);
  assert.match(browserXml.code, /viewBrowserAiRipple/);
  assert.match(galXml.code, /viewGalleryAiRipple/);
  assert.match(optsXml.code, /llOptionsAiCursorWrap/);
  assert.match(optsXml.code, /viewOptionsAiRipple/);
  assert.match(optsXml.code, /tvOptionsAiCursorLabel/);
  assert.match(browser.code, /fun formatSmartCursorLabel\(/);
  assert.match(browser.code, /fun triggerBrowserCursorRipple\(/);
  assert.match(browser.code, /fun moveBrowserAiCursorToView\(/);
  assert.match(gallery.code, /fun formatSmartCursorLabel\(/);
  assert.match(gallery.code, /fun triggerCursorRipple\(/);
  assert.match(gallery.code, /fun animateDialogCursorTo\(/);
  assert.match(gallery.code, /animateGalleryCursorTo\(holder\.ivThumb,/);
  assert.doesNotMatch(gallery.code, /animateGalleryCursorTo\(holder\.btnCheck,/);

  // Tab-switch navigation lock & Ofoq Smart Brain wrong-site recovery via records + separate tab
  assert.match(smartBrain.code, /action == "recover_upload_host"/);
  assert.match(smartBrain.code, /recoveryAttempts >= 2/);
  assert.match(browser.code, /private var navigationSeq: Long = 0L/);
  assert.match(browser.code, /fun isStaleCrossSiteCallbackForPendingTabSwitch\(/);
  assert.match(browser.code, /"freeimage\.host"\s*\|\|.*->"freeimage\.host"|host == "freeimage\.host".*-> "freeimage\.host"/);
  assert.match(browser.code, /fun findExpectedUploadHostCandidate\(/);
  assert.match(browser.code, /BrowsingHistoryStore\.getAll\(this\)/);
  assert.match(browser.code, /BookmarksStore\.getAll\(this\)/);
  assert.match(browser.code, /RecentClosedStore\.getAll\(this\)/);
  assert.match(browser.code, /fun openRecoveryTabWithoutOverwritingCurrent\(/);
  assert.match(browser.code, /fun handleUnexpectedSiteDuringUploadAutomation\(/);
  assert.match(browser.code, /OfoqSmartBrain\.decide\("recover_upload_host"/);
  assert.match(browser.code, /pendingTabNavigationRunnable\?\.let \{ webView\.removeCallbacks\(it\) \}/);
  assert.match(browser.code, /loadSeq == navigationSeq/);

  // Freeimage.host auto album creation (Steps 0-7: Profile Home -> Create Album -> Title -> Tags -> Private only -> Save -> Menu ☰)
  assert.match(appStorage.code, /var pendingFreeimageCreateAlbumFirst: Boolean = false/);
  assert.match(appStorage.code, /var pendingFreeimageAlbumMenuOpened: Boolean = false/);
  assert.match(appStorage.code, /fun getFreeimageProfileUrl\(/);
  assert.match(appStorage.code, /fun setFreeimageProfileUrl\(/);
  assert.match(gallery.code, /AppSessionData\.pendingFreeimageCreateAlbumFirst = true/);
  assert.match(gallery.code, /AppSettingsStore\.getFreeimageProfileUrl\(this\)/);
  assert.doesNotMatch(gallery.code, /putExtra\(BrowserActivity\.EXTRA_INITIAL_URL,\s*"https:\/\/freeimage\.host\/upload"\)/);
  assert.match(browser.code, /fun onFreeimageProfileDiscovered\(/);
  assert.match(browser.code, /fun onFreeimageNativeTap\(/);
  assert.match(browser.code, /fun onFreeimageAlbumStage\(/);
  assert.match(browser.code, /fun installFreeimageAutoCreateAlbumScript\(/);
  assert.match(browser.code, /إنشاء\\s\*ألبوم\\s\*جديد/);
  assert.match(browser.code, /أنا\\s\*فقط/);
  assert.match(browser.code, /حفظ\\s\*التغييرات/);
  assert.match(browser.code, /runStep7OnAlbumPage/);

  // Freeimage Step 7 #top-bar hamburger detection, Back Flow (S -> My profile -> Profile Home), Duplicate Guard, Fail-Fast Stop, and AI Auto Stop Sync
  assert.match(appStorage.code, /var pendingFreeimageAlbumSubmitted: Boolean = false/);
  assert.match(appStorage.code, /fun hasCreatedAlbumTitle\(/);
  assert.match(appStorage.code, /fun recordCreatedAlbumTitle\(/);
  assert.match(gallery.code, /FreeimageUploadStore\.hasCreatedAlbumTitle\(this,\s*resolvedAlbumTitle\)/);
  assert.match(browser.code, /#top-bar \[data-action="top-bar-menu-full"\]/);
  assert.match(browser.code, /function findAccountBadgeBtn\(/);
  assert.match(browser.code, /function findMyProfileMenuItem\(/);
  assert.match(browser.code, /ملفي\\s\*الشخصي/);
  assert.match(browser.code, /function runBackToProfileFlow\(/);
  assert.match(browser.code, /function hasDuplicateAlbumInDom\(/);
  assert.match(browser.code, /if \(isAlbumPageUrl\(\) && albumSubmitted\)/);
  assert.match(browser.code, /fun stopAllAiAutoAndSmartBrainAutomations\(/);
  assert.match(browser.code, /window\.__ofoqFreeimageAlbumAborted = true/);
  assert.match(browser.code, /"awaiting_login", "duplicate_album", "failed" ->/);

  for (const file of ANDROID_SOURCE_FILES) {
    assert.doesNotMatch(file.code, /manus/i, `Unexpected Manus reference in ${file.repoPath}`);
  }

  const archive = buildZipArchive(getAndroidProjectZipEntries());
  assert.ok(archive.byteLength > 20000);
});

test('v3.30 NewFolder default (no forced WebImage), no tags sidecar download, and keyboard typing lock/enable toggle', () => {
  const appStorage = ANDROID_SOURCE_FILES.find((f) => f.filename === 'AppStorage.kt');
  const gallery = ANDROID_SOURCE_FILES.find((f) => f.filename === 'GalleryActivity.kt');
  const browser = ANDROID_SOURCE_FILES.find((f) => f.filename === 'BrowserActivity.kt');
  const settings = ANDROID_SOURCE_FILES.find((f) => f.filename === 'SettingsActivity.kt');
  const keyboardSetup = ANDROID_SOURCE_FILES.find((f) => f.filename === 'KeyboardSetupActivity.kt');
  const settingsXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_settings.xml');
  const popupGalMenuXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'popup_gallery_menu.xml');

  assert.ok(
    appStorage && gallery && browser && settings && keyboardSetup && settingsXml && popupGalMenuXml,
  );

  // 1) NewFolder default instead of forced WebImage
  assert.match(gallery.code, /private var lastSelectedSaveTarget = "NewFolder"/);
  assert.match(gallery.code, /var activeTargetId = if \(autoChooseNewFolder\) "NewFolder" else lastSelectedSaveTarget/);
  assert.match(gallery.code, /"NewFolder" -> \{[\s\S]*?runSaveToDevice\(targets,\s*safeBatchName\)/);
  assert.match(appStorage.code, /fun ensureDownloadsFolderReady\(/);
  assert.match(browser.code, /fun isPendingFreeimageLocalBatchReady\(\): Boolean[\s\S]*?val folderPrefix = "Downloads\/"/);
  assert.doesNotMatch(browser.code, /val folderPrefix = "Downloads\/\$\{ImageNetworkHelper\.WEB_IMAGE_FOLDER\}\/"/);

  // 2) No tags.txt sidecar file downloaded during image, ZIP, ImgBB, or Pixiv folder saves
  assert.doesNotMatch(gallery.code, /savePixivTagsSidecar/);
  assert.doesNotMatch(gallery.code, /ملف الوسوم: تعذر حفظه/);
  assert.doesNotMatch(browser.code, /ImageNetworkHelper\.saveTextFileToDownloads\(this,\s*"tags\.txt"/);

  // 3) Keyboard typing lock/enable toggle (default enabled = open keyboard typing)
  assert.match(appStorage.code, /private const val KEY_KEYBOARD_TYPING_ENABLED = "keyboard_typing_enabled"/);
  assert.match(appStorage.code, /fun isKeyboardTypingEnabled\(context: Context\): Boolean =\s*context\.getSharedPreferences\(PREFS, Context\.MODE_PRIVATE\)\s*\.getBoolean\(KEY_KEYBOARD_TYPING_ENABLED, true\)/);
  assert.match(appStorage.code, /fun setKeyboardTypingEnabled\(context: Context, enabled: Boolean\)/);
  assert.match(settingsXml.code, /id="@\+id\/swKeyboardTyping"/);
  assert.match(popupGalMenuXml.code, /id="@\+id\/rowMenuKeyboardTyping"/);
  assert.match(settings.code, /R\.id\.swKeyboardTyping/);
  assert.match(settings.code, /put\("keyboardTypingEnabled",\s*keyboardTypingEnabled\)/);
  assert.match(keyboardSetup.code, /AppSettingsStore\.setKeyboardTypingEnabled\(/);
  assert.match(gallery.code, /btnKeyboardLockToggle/);
  assert.match(gallery.code, /rowMenuKeyboardTyping/);
  assert.match(gallery.code, /private fun tryStartPendingKeyboardTyping\(\) \{[\s\S]*?if \(!AppSettingsStore\.isKeyboardTypingEnabled\(this\)\)/);
  assert.match(browser.code, /val keyboardTypingEnabled = AppSettingsStore\.isKeyboardTypingEnabled\(this\)/);
});

test('Top green auto-page bar removed, folder & filename inputs default empty with locked keyboard, and first-load WebView visibility/navigation fixed', () => {
  const activityBrowserXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_browser.xml');
  const popupAiControlsXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'popup_ai_controls.xml');
  const browser = ANDROID_SOURCE_FILES.find((f) => f.filename === 'BrowserActivity.kt');
  const gallery = ANDROID_SOURCE_FILES.find((f) => f.filename === 'GalleryActivity.kt');
  const appStorage = ANDROID_SOURCE_FILES.find((f) => f.filename === 'AppStorage.kt');

  assert.ok(activityBrowserXml && popupAiControlsXml && browser && gallery && appStorage);

  // 1) Green top bar and auto-page timers removed while bottom AI تلقائي pill remains intact
  for (const forbidden of [
    'aiStatusBar',
    'tvAiStatusBanner',
    'tvAiTimerBadge',
    'pbAiTimer',
    'btnAiPagePrev',
    'btnAiPageOff',
    'btnAiPageNext',
    'seekPopupPageSpeed',
    'tvPopupAiTimer',
    'pbPopupAiTimer',
    'btnPopupAiPrev',
    'btnPopupAiOff',
    'btnPopupAiNext',
  ]) {
    const idRe = new RegExp(`\\b${forbidden}\\b`);
    assert.ok(!idRe.test(activityBrowserXml.code), `activity_browser.xml must not include ${forbidden}`);
    assert.ok(!idRe.test(popupAiControlsXml.code), `popup_ai_controls.xml must not include ${forbidden}`);
  }
  for (const forbiddenKotlin of [
    'aiStatusBar',
    'aiCountdownRunnable',
    'aiPollRunnable',
    'aiPopupTimerUpdater',
    'updateAiCountdownUi',
    'updateAiPageDirection',
    'updateAiPageDelayMs',
    'scheduleAiAutoPollIfNeeded',
    'stepPixivPage',
    'onAiAutoNavigate',
  ]) {
    assert.ok(!browser.code.includes(forbiddenKotlin), `BrowserActivity.kt must not include ${forbiddenKotlin}`);
  }
  assert.match(activityBrowserXml.code, /id="@\+id\/btnAiAutoToggle"/);
  assert.match(browser.code, /btnAiAutoToggle\.setOnClickListener \{ showAiControlDialog\(\) \}/);
  assert.match(browser.code, /private fun startBrowserAiFabAnimation\(\)/);

  // 2) "اسم المجلد الجديد" defaults empty (not "MyCollection") and keeps keyboard locked unless enabled
  assert.match(gallery.code, /var customFolderDraft = ""/);
  assert.match(gallery.code, /val etNewFolder = EditText\(this\)\.apply \{[\s\S]*?hint = "اسم المجلد الجديد"[\s\S]*?setText\(""\)/);
  assert.match(gallery.code, /etNewFolder[\s\S]*?showSoftInputOnFocus = AppSettingsStore\.isKeyboardTypingEnabled/);

  // 3) "اسم الملف" defaults empty (no "prefix" or "hair eyelash flesh" on manual open) and locks keyboard
  assert.match(gallery.code, /private var customPrefix = ""/);
  assert.match(appStorage.code, /customPrefix = \(prefs\.getString\(KEY_GAL_CUSTOM_PREFIX, ""\)/);
  assert.match(gallery.code, /val generatedPrefix = if \(autoSelectAndOpenOptionsStarted && aiAutoFilenameEditorPending\)/);
  assert.match(gallery.code, /val etPrefix = EditText\(this\)\.apply \{[\s\S]*?hint = "اسم الملف"[\s\S]*?setText\(if \(customPrefix == "prefix"\) "" else customPrefix\)/);
  assert.match(gallery.code, /etPrefix\.showSoftInputOnFocus = keyboardTypingEnabled/);
  assert.match(gallery.code, /if \(autoSelectAndOpenOptionsStarted && !autoTypedPrefix\.isNullOrBlank\(\)\)/);

  // 4) First-load / first-tab-switch WebView fixes (no about:blank deferral, no premature cancellation in onResume)
  assert.doesNotMatch(browser.code, /webView\.loadUrl\("about:blank"\)/);
  assert.match(browser.code, /webView\.setBackgroundColor\(Color\.parseColor\("#0F1117"\)\)/);
  assert.match(browser.code, /webView\.visibility = View\.VISIBLE[\s\S]*?webView\.onResume\(\)[\s\S]*?webView\.resumeTimers\(\)/);
  assert.match(browser.code, /override fun onResume\(\)[\s\S]*?!isWebPageLoading &&[\s\S]*?\(webView\.url\.isNullOrBlank\(\) \|\| webView\.url == "about:blank"\)/);
  assert.match(browser.code, /private fun switchToTab\([\s\S]*?webView\.loadUrl\(target\.url\)/);
});

test('Exported Android project has valid Kotlin escapes and no illegal Regex escapes in AppStorage.kt or any .kt/.kts file', () => {
  const entries = getAndroidProjectZipEntries();
  const appStorageEntry = entries.find((e) => e.path.endsWith('/AppStorage.kt'));
  assert.ok(appStorageEntry, 'AppStorage.kt must exist in exported Android project');

  // Verify the two Freeimage album title normalizers emit valid Kotlin Regex("\\s+") and never Regex("\s+")
  assert.match(
    appStorageEntry.content,
    /fun normalizeFreeimageAlbumTitleKey\(rawTitle: String\): String =\s*rawTitle\.trim\(\)\.replace\(Regex\("\\\\s\+"\), " "\)\.lowercase\(Locale\.ROOT\)/,
  );
  assert.match(
    appStorageEntry.content,
    /fun normalizeTitleKey\(rawTitle: String\): String =\s*rawTitle\.trim\(\)\.replace\(Regex\("\\\\s\+"\), " "\)\.lowercase\(Locale\.ROOT\)/,
  );
  assert.doesNotMatch(appStorageEntry.content, /Regex\("(?<!\\)\\s\+"\)/);

  // Full-project Kotlin & Gradle script string/char-literal escape validator
  const validKotlinEscapes = new Set(['t', 'b', 'n', 'r', "'", '"', '\\', '$', 'u']);
  const violations: string[] = [];

  for (const entry of entries) {
    if (!entry.path.endsWith('.kt') && !entry.path.endsWith('.kts')) continue;
    const code = entry.content;
    const lines = code.split('\n');
    let i = 0;
    let line = 1;
    let col = 1;
    let mode: 'code' | 'str' | 'raw' | 'linecmt' | 'blkcmt' = 'code';

    while (i < code.length) {
      const ch = code[i];
      const nxt = code[i + 1] ?? '';

      if (mode === 'linecmt') {
        if (ch === '\n') mode = 'code';
      } else if (mode === 'blkcmt') {
        if (ch === '*' && nxt === '/') {
          mode = 'code';
          i += 1;
          col += 1;
        }
      } else if (mode === 'raw') {
        if (code.slice(i, i + 3) === '"""') {
          mode = 'code';
          i += 2;
          col += 2;
        }
      } else if (mode === 'str') {
        if (ch === '\\') {
          if (!validKotlinEscapes.has(nxt)) {
            violations.push(`${entry.path}:${line}:${col} Illegal escape '\\${nxt}' -> ${lines[line - 1].trim()}`);
          } else if (nxt === 'u' && !/^[0-9a-fA-F]{4}$/.test(code.slice(i + 2, i + 6))) {
            violations.push(`${entry.path}:${line}:${col} Invalid \\uXXXX escape -> ${lines[line - 1].trim()}`);
          }
          i += 1;
          col += 1;
        } else if (ch === '"') {
          mode = 'code';
        } else if (ch === '\n') {
          violations.push(`${entry.path}:${line}:${col} Unterminated Kotlin string literal -> ${lines[line - 1].trim()}`);
          mode = 'code';
        }
      } else {
        if (ch === '/' && nxt === '/') {
          mode = 'linecmt';
          i += 1;
          col += 1;
        } else if (ch === '/' && nxt === '*') {
          mode = 'blkcmt';
          i += 1;
          col += 1;
        } else if (code.slice(i, i + 3) === '"""') {
          mode = 'raw';
          i += 2;
          col += 2;
        } else if (ch === '"') {
          mode = 'str';
        }
      }

      if (ch === '\n') {
        line += 1;
        col = 1;
      } else {
        col += 1;
      }
      i += 1;
    }

    // Also guard against unescaped Regex("\...") patterns in any line
    lines.forEach((ln, idx) => {
      if (ln.includes('Regex(') && /Regex\("([^"\n]*?)(?<!\\)\\([^\\tbnr'"$u])/.test(ln)) {
        violations.push(`${entry.path}:${idx + 1} Invalid Regex escape -> ${ln.trim()}`);
      }
    });
  }

  assert.deepEqual(violations, []);
});

test('smart cursor enforces exact arrow-tip alignment, visualViewport mapping, arrival-gated clicks, and continuous AI Auto overlay visibility', () => {
  const browserXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_browser.xml');
  const galleryXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'activity_gallery.xml');
  const optionsXml = ANDROID_SOURCE_FILES.find((f) => f.filename === 'dialog_download_options.xml');
  const browserKt = ANDROID_SOURCE_FILES.find((f) => f.filename === 'BrowserActivity.kt');
  const galleryKt = ANDROID_SOURCE_FILES.find((f) => f.filename === 'GalleryActivity.kt');
  assert.ok(browserXml && galleryXml && optionsXml && browserKt && galleryKt);

  // 1) Root FrameLayout hosts decoupled LTR cursor wrap & sibling label above all bars/tabs
  assert.match(browserXml.code, /android:id="@\+\id\/browserRootFrame"/);
  assert.match(galleryXml.code, /android:id="@\+\id\/galleryRootFrame"/);
  for (const xml of [browserXml.code, galleryXml.code, optionsXml.code]) {
    assert.match(xml, /android:layoutDirection="ltr"/);
    assert.match(xml, /android:elevation="64dp"/);
    assert.match(xml, /android:layout_marginLeft="21\.5dp"/);
    assert.match(xml, /android:layout_marginTop="22\.5dp"/);
  }

  // 2) Arrow-tip pivot locked at SVG tip (4.5dp, 3.5dp) so click scale never shifts tip
  assert.match(browserKt.code, /viewBrowserAiCursor\.pivotX\s*=\s*4\.5f\s*\*\s*cursorDensity/);
  assert.match(browserKt.code, /viewBrowserAiCursor\.pivotY\s*=\s*3\.5f\s*\*\s*cursorDensity/);
  assert.match(galleryKt.code, /viewGalleryAiCursor\.pivotX\s*=\s*4\.5f\s*\*\s*cursorDensity/);
  assert.match(galleryKt.code, /viewGalleryAiCursor\.pivotY\s*=\s*3\.5f\s*\*\s*cursorDensity/);

  // 3) Unified visualViewport coordinate mapping & arrival-gated web taps (no simultaneous clicks)
  assert.match(browserKt.code, /fun smartCursorJsPrelude\(\)/);
  assert.match(browserKt.code, /window\.visualViewport/);
  assert.match(browserKt.code, /fun webNormalizedToRootPoint\(/);
  assert.match(browserKt.code, /fun onAiCursorTapWeb\(/);
  assert.match(browserKt.code, /window\.__ofoqOnNativeCursorArrived/);
  assert.match(browserKt.code, /withEndAction\s*\{\s*performArrival\(\)\s*\}/);
  assert.doesNotMatch(browserKt.code, /__ofoq_human_cursor/);
  assert.doesNotMatch(browserKt.code, /function dispatchRealTap\(/);

  // 4) Continuous visibility while AI Auto is active (hide only on force/off)
  assert.match(browserKt.code, /fun isBrowserAiAutoActiveForCursor\(/);
  assert.match(browserKt.code, /fun ensureBrowserAiCursorVisible\(/);
  assert.match(browserKt.code, /fun hideBrowserAiCursor\(force: Boolean = false\)/);
  assert.match(galleryKt.code, /fun ensureGalleryAiCursorVisible\(/);
  assert.match(galleryKt.code, /fun hideGalleryAiCursor\(force: Boolean = false\)/);
  assert.match(galleryKt.code, /if \(!isGalleryAiAutoFlowActive\(\)\) \{\s*hideGalleryAiCursor\(force = true\)/);

  // 5) Dialog/AlertDialog window overlay cursor + arrival-gated selection in Gallery
  assert.match(browserKt.code, /fun clickViewWithWindowCursor\(/);
  assert.match(galleryKt.code, /fun clickViewWithWindowCursor\(/);
  assert.match(galleryKt.code, /withEndAction\s*\{\s*performArrival\(\)\s*\}/);
  assert.match(galleryKt.code, /onArrived\s*=\s*\{/);
  assert.doesNotMatch(galleryKt.code, /editor\.getButton\(AlertDialog\.BUTTON_POSITIVE\)\?\.performClick\(\)/);
  assert.doesNotMatch(galleryKt.code, /titleDialog\.getButton\(AlertDialog\.BUTTON_POSITIVE\)\.performClick\(\)/);
});

test('Exported project prevents Kotlin val-shadowing inside .apply{} blocks and uses overlayTag + this.tag in clickViewWithWindowCursor', () => {
  const entries = getAndroidProjectZipEntries();
  const browserEntry = entries.find((e) => e.path.endsWith('/BrowserActivity.kt'));
  const galleryEntry = entries.find((e) => e.path.endsWith('/GalleryActivity.kt'));
  assert.ok(browserEntry && galleryEntry, 'BrowserActivity.kt and GalleryActivity.kt must exist in exported project');

  for (const activityEntry of [browserEntry, galleryEntry]) {
    const fnStart = activityEntry.content.indexOf('private fun clickViewWithWindowCursor(');
    assert.ok(fnStart >= 0, `${activityEntry.path} must define clickViewWithWindowCursor`);
    const fnEnd = activityEntry.content.indexOf('\n    private fun ', fnStart + 10);
    const fnBody = fnEnd > fnStart ? activityEntry.content.slice(fnStart, fnEnd) : activityEntry.content.slice(fnStart);

    assert.match(fnBody, /val overlayTag = "ofoq_dialog_smart_cursor"/);
    assert.match(fnBody, /decor\.findViewWithTag<FrameLayout>\(overlayTag\)/);
    assert.match(fnBody, /this\.tag = overlayTag/);
    assert.match(fnBody, /this\.tag = "arrow"/);
    assert.match(fnBody, /this\.tag = "reticle"/);
    assert.doesNotMatch(fnBody, /\bval tag\b/);
    assert.doesNotMatch(fnBody, /^\s+tag\s*=/m);
  }

  // Project-wide Kotlin val-shadowing check inside .apply { ... } blocks across all exported .kt files
  const shadowViolations: string[] = [];
  for (const entry of entries) {
    if (!entry.path.endsWith('.kt')) continue;
    const lines = entry.content.split('\n');
    const funScopes: Array<{ startLine: number; vals: Set<string>; depth: number }> = [];
    let braceDepth = 0;

    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      const trimmed = line.trim();

      if (/^(?:private\s+|override\s+|suspend\s+|internal\s+|public\s+|protected\s+)?fun\s+\w+/.test(trimmed)) {
        const vals = new Set<string>();
        const paramMatch = trimmed.match(/\(([^)]*)\)/);
        if (paramMatch) {
          for (const p of paramMatch[1].split(',')) {
            const m = p.trim().match(/^(\w+)\s*:/);
            if (m) vals.add(m[1]);
          }
        }
        funScopes.push({ startLine: idx + 1, vals, depth: braceDepth });
      }

      const valDecl = trimmed.match(/^val\s+(\w+)\b/);
      if (valDecl && funScopes.length > 0) {
        funScopes[funScopes.length - 1].vals.add(valDecl[1]);
      }

      if (/\.apply\s*\{/.test(trimmed) && funScopes.length > 0) {
        const currentVals = funScopes[funScopes.length - 1].vals;
        let applyDepth = 0;
        for (let j = idx; j < lines.length; j++) {
          const l = lines[j];
          for (const ch of l) {
            if (ch === '{') applyDepth++;
            else if (ch === '}') applyDepth--;
          }
          if (j > idx) {
            const assign = l.trim().match(/^([a-zA-Z_]\w*)\s*=/);
            if (assign && currentVals.has(assign[1])) {
              shadowViolations.push(
                `${entry.path}:${j + 1} assigns "${assign[1]}" inside .apply{} while local val "${assign[1]}" exists in fun starting at line ${funScopes[funScopes.length - 1].startLine}`,
              );
            }
          }
          if (applyDepth <= 0) break;
        }
      }

      for (const ch of line) {
        if (ch === '{') braceDepth++;
        else if (ch === '}') {
          braceDepth--;
          while (funScopes.length > 0 && braceDepth <= funScopes[funScopes.length - 1].depth) {
            funScopes.pop();
          }
        }
      }
    }
  }

  assert.deepEqual(shadowViolations, []);
});

test('AI Auto uses keyboard-default char-by-char typing (no smart-cursor EditText click) for filename and new folder, and completes Freeimage upload + album image verification after menu opens', () => {
  const entries = getAndroidProjectZipEntries();
  const appStorageEntry = entries.find((e) => e.path.endsWith('/AppStorage.kt'));
  const galleryEntry = entries.find((e) => e.path.endsWith('/GalleryActivity.kt'));
  const browserEntry = entries.find((e) => e.path.endsWith('/BrowserActivity.kt'));
  assert.ok(appStorageEntry && galleryEntry && browserEntry);

  const appStorage = appStorageEntry.content;
  const gallery = galleryEntry.content;
  const browser = browserEntry.content;

  // 1 & 2) Keyboard typing defaults ON; filename customizer & New Folder support both real keyboard (default) and direct no-keyboard char-by-char typing (when locked), never smart-cursor clicking EditText
  assert.match(appStorage, /\.getBoolean\(KEY_KEYBOARD_TYPING_ENABLED,\s*true\)/);
  assert.match(gallery, /private fun startKeyboardFieldTyping\(/);
  assert.match(gallery, /private fun startDirectNoKeyboardCharTyping\(/);
  assert.doesNotMatch(
    gallery.slice(gallery.indexOf('private fun startKeyboardFieldTyping('), gallery.indexOf('private fun tryStartPendingKeyboardTyping(')),
    /clickViewWithWindowCursor\([^)]*targetEditText/,
  );
  assert.match(gallery, /targetEditText\.showSoftInputOnFocus = true/);
  assert.match(gallery, /targetEditText\.showSoftInputOnFocus = false/);
  assert.match(gallery, /SOFT_INPUT_STATE_ALWAYS_VISIBLE/);
  assert.match(gallery, /SOFT_INPUT_STATE_ALWAYS_HIDDEN/);
  assert.match(gallery, /KeyboardTapAccessibilityService\.startTyping\(keyboardTapText\)/);
  assert.match(gallery, /KeyCharacterMap\.load\(KeyCharacterMap\.VIRTUAL_KEYBOARD\)/);
  assert.match(gallery, /if \(keyboardTypingEnabled\) \{[\s\S]*?startKeyboardFieldTyping\([\s\S]*?targetEditText = etPrefix[\s\S]*?\} else \{[\s\S]*?startDirectNoKeyboardCharTyping\([\s\S]*?targetEditText = etPrefix/);
  assert.match(gallery, /if \(keyboardTypingEnabled\) \{[\s\S]*?startKeyboardFieldTyping\([\s\S]*?targetEditText = etNewFolder[\s\S]*?\} else \{[\s\S]*?startDirectNoKeyboardCharTyping\([\s\S]*?targetEditText = etNewFolder/);
  assert.match(gallery, /normalizedTyped\.equals\(normalizedExpected, ignoreCase = caseInsensitive\)/);
  assert.match(gallery, /if \(typedValue == targetText\)/);
  assert.match(gallery, /clickViewWithWindowCursor\(targetWindow,\s*confirmButton,\s*confirmClickLabel\)/);
  assert.doesNotMatch(gallery, /تم إدخال الاسم مباشرة تلقائياً/);

  // 3) Freeimage continues from hamburger menu -> رفع -> استعرض من جهازك -> verified inside album
  assert.doesNotMatch(browser, /تم إنشاء الألبوم الخاص وفتح القائمة ☰ على Freeimage بنجاح/);
  assert.doesNotMatch(browser, /"menu_opened"\s*->\s*\{[\s\S]*?pendingFreeimageAutoUpload\s*=\s*false/);
  assert.match(browser, /fun onFreeimagePrepareUploadMonitor\(\)/);
  assert.match(browser, /function findUploadMenuItem\(\)/);
  assert.match(browser, /function findBrowseDeviceTrigger\(\)/);
  assert.match(browser, /function runStep8ClickUploadInMenu\(/);
  assert.match(browser, /function runStep9BrowseDevice\(/);
  assert.match(browser, /sendStage\('step_8_upload_menu'/);
  assert.match(browser, /sendStage\('step_9_browse_device'/);
  assert.match(browser, /function collectAlbumListingLinks\(\)/);
  assert.match(browser, /function isUploadModalStillOpen\(\)/);
  assert.match(browser, /albumImagesVerified:\s*true/);
  assert.match(browser, /val albumImagesVerified = payload\.optBoolean\("albumImagesVerified", false\)/);
  assert.match(browser, /expected > 0 && albumVerified && albumImagesVerified && albumLinks\.size >= expected/);
});

test('Freeimage Case 1/Case 2 routing, repeat download toggle, duplicate album/image protection, and strict smart cursor visibility check', () => {
  const entries = getAndroidProjectZipEntries();
  const settingsXml = entries.find((e) => e.path.endsWith('/activity_settings.xml'));
  const appStorageEntry = entries.find((e) => e.path.endsWith('/AppStorage.kt'));
  const settingsEntry = entries.find((e) => e.path.endsWith('/SettingsActivity.kt'));
  const galleryEntry = entries.find((e) => e.path.endsWith('/GalleryActivity.kt'));
  const browserEntry = entries.find((e) => e.path.endsWith('/BrowserActivity.kt'));
  assert.ok(settingsXml && appStorageEntry && settingsEntry && galleryEntry && browserEntry);

  const xml = settingsXml.content;
  const appStorage = appStorageEntry.content;
  const settings = settingsEntry.content;
  const gallery = galleryEntry.content;
  const browser = browserEntry.content;

  // 1) Repeat download toggle in Settings + backup/restore + storage
  assert.match(xml, /id="@\+id\/swRepeatDownload"/);
  assert.match(xml, /تفعيل \/ إيقاف التحميل المتكرر/);
  assert.match(appStorage, /private const val KEY_REPEAT_DOWNLOAD_ENABLED = "repeat_download_enabled"/);
  assert.match(appStorage, /fun isRepeatDownloadEnabled\(/);
  assert.match(appStorage, /fun setRepeatDownloadEnabled\(/);
  assert.match(settings, /R\.id\.swRepeatDownload/);
  assert.match(settings, /put\("repeatDownloadEnabled",\s*repeatDownloadEnabled\)/);
  assert.match(browser, /val repeatActive = recordStatus == "verified" &&\s*AppSettingsStore\.isRepeatDownloadEnabled\(this@BrowserActivity\) &&\s*!aiAutoStopRequested/);
  assert.match(browser, /pendingRepeatCycleRunnable/);

  // 2) Duplicate image/album guards respecting repeat toggle
  assert.match(appStorage, /fun filterTargetsRespectingRepeat\(/);
  assert.match(appStorage, /fun recordUploadedSourceUrls\(/);
  assert.match(appStorage, /fun getCreatedAlbumUrl\(/);
  assert.match(appStorage, /fun recordCreatedAlbum\(/);
  assert.match(gallery, /FreeimageUploadStore\.filterTargetsRespectingRepeat\(this,\s*targets\)/);
  assert.match(gallery, /FreeimageUploadStore\.getCreatedAlbumUrl\(this,\s*resolvedAlbumTitle\)/);

  // 3) Freeimage home Case 1 (uploaded_unlinked -> S -> My profile -> album -> Actions -> Move to album -> verify)
  assert.match(appStorage, /var pendingFreeimageMoveToAlbumMode: Boolean = false/);
  assert.match(appStorage, /var pendingFreeimageUnlinkedUploadedUrls: List<String> = emptyList\(\)/);
  assert.match(browser, /event == "uploaded_unlinked"/);
  assert.match(browser, /AppSessionData\.pendingFreeimageMoveToAlbumMode = true/);
  assert.match(browser, /function runSelectAndMoveUnlinkedImagesOnProfile\(/);
  assert.match(browser, /function findActionsMenuBtn\(/);
  assert.match(browser, /function findMoveToAlbumMenuItem\(/);
  assert.match(browser, /function confirmMoveIntoTargetAlbum\(/);
  assert.match(browser, /function verifyUploadedImagesInsideAlbum\(/);

  // 4) Freeimage Case 2 (album ready -> ☰ -> upload -> verify right album)
  assert.match(browser, /function selectAlbumInUploadBoxOrNeedNavigation\(/);
  assert.match(browser, /function ensureTargetAlbumSelectedInUploadBox\(/);
  assert.match(browser, /if \(!createAlbumFirst && albumSubmitted\)/);

  // 5) Smart cursor strict visibility & logo occlusion block + immediate stop
  assert.match(browser, /window\.__ofoqDescribeElementPoint = function\(el\)/);
  assert.match(browser, /document\.elementFromPoint/);
  assert.match(browser, /onAiCursorBlockedReason/);
  assert.match(browser, /function isUploadModalActuallyOpen\(/);
  assert.match(browser, /function isInsideTopBarOrLogo\(/);
  assert.match(browser, /aiAutoStopRequested = true/);
});

test('Freeimage upload step blocks close/reset, scrolls to full DOM submit button, verifies arrow-tip elementFromPoint, defers uploading until progress, stops on 15s 0% or missing image, and verifies right album', () => {
  const entries = getAndroidProjectZipEntries();
  const browserEntry = entries.find((e) => e.path.endsWith('/BrowserActivity.kt'));
  assert.ok(browserEntry, 'BrowserActivity.kt must exist');
  const browser = browserEntry.content;

  // 1) Forbid close/reset ("إغلاق" / "إعادة تعيين") in both upload monitor and smart cursor prelude
  assert.match(browser, /window\.__ofoqIsForbiddenCloseOrReset = function\(el\)/);
  assert.match(browser, /function isForbiddenUploadControl\(el\)/);
  assert.match(browser, /إغلاق\|اغلاق\|إعادة\\s\*تعيين\|اعادة\\s\*تعيين/);
  assert.match(browser, /\.upload-box-heading/);

  // 2 & 3) Locate submit button from #anywhere-upload DOM (never #top-bar menu) and scroll into full viewport after preview + album
  assert.match(browser, /function findSubmitUploadButton\(\)/);
  assert.match(browser, /function hasQueuedUploadPreviewVisible\(\)/);
  assert.match(browser, /function isButtonFullyVisibleInViewport\(el\)/);
  assert.match(browser, /function scrollUploadButtonIntoFullView\(button, pass, onReady\)/);
  assert.match(browser, /#anywhere-upload-submit button\[data-action="upload"\]/);
  assert.match(browser, /isInsideHeaderOrMenu\(el\) \|\| isForbiddenUploadControl\(el\)/);

  // 4) Arrow-tip elementFromPoint verification before native OS tap
  assert.match(browser, /window\.__ofoqConfirmArrowTipTarget = function\(reqId, nx, ny\)/);
  assert.match(browser, /window\.__ofoqConfirmArrowTipTarget \? window\.__ofoqConfirmArrowTipTarget\('/);
  assert.match(browser, /if \(cleanHit == "OK"\) \{\s*val tapped = dispatchWebViewTapAtNormalized\(safeNx, safeNy\)/);
  assert.match(browser, /window\.__ofoqCursorTapElement\(button, 'نقر · رفع', doClickUpload, \{ noFallbackClick: true \}\)/);

  // 5) Defer "جاري الرفع" until real progress, stop on 15s 0% stall or disappeared queued image
  assert.match(browser, /var uploadTrulyStarted = \(percent > 0\) \|\| activeText \|\| \(newLinks\.length > 0\) \|\| uploadCompleteVisible;/);
  assert.match(browser, /function isUploadActuallyInProgressText\(txt\)/);
  assert.match(browser, /function getUploadProgressBarPercent\(\)/);
  assert.match(browser, /if \(now - state\.zeroProgressSince >= 15000\)/);
  assert.match(browser, /!hasQueuedUploadPreviewVisible\(\) && selectedFileCount\(\) === 0/);
  assert.match(browser, /"failed" -> \{[\s\S]*?stopAllAiAutoAndSmartBrainAutomations/);

  // 6) Confirm uploaded images inside the right album before completed
  assert.match(browser, /function isOnRightAlbumForVerify\(\)/);
  assert.match(browser, /function verifyNewLinksInsideAlbumListing\(albumLinks, newLinks\)/);
  assert.match(browser, /var imagesVerifiedInRightAlbum = rightAlbumOk && !uploadModalOpen && enoughAlbumListingLinks &&\s*verifyNewLinksInsideAlbumListing\(albumListingLinks, newLinks\) && !errorText;/);
});
