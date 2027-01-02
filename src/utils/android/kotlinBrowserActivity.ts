import type { AndroidSourceFile } from '../androidTemplateFiles';

export const ANDROID_BROWSER_ACTIVITY_FILE: AndroidSourceFile = {
  id: 'main-activity',
  filename: 'BrowserActivity.kt',
  repoPath: 'app/src/main/java/com/ofoq/imagedownloader/BrowserActivity.kt',
  language: 'kotlin',
  code: `package com.ofoq.imagedownloader

import android.annotation.SuppressLint
import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.app.Activity
import android.app.Dialog
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.res.ColorStateList
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.GradientDrawable
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.Message
import android.os.SystemClock
import android.provider.OpenableColumns
import android.text.Editable
import android.text.SpannableStringBuilder
import android.text.Spanned
import android.text.TextWatcher
import android.text.style.ForegroundColorSpan
import android.text.style.StyleSpan
import android.util.Patterns
import android.view.Gravity
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.Window
import android.view.WindowManager
import android.view.animation.AccelerateDecelerateInterpolator
import android.view.animation.DecelerateInterpolator
import android.view.animation.OvershootInterpolator
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebStorage
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.SeekBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.GridLayoutManager
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.Locale
import java.util.concurrent.Executors

class BrowserActivity : AppCompatActivity() {

    companion object {
        const val EXTRA_INITIAL_URL = "extra_initial_url"
        const val EXTRA_AUTO_GALLERY = "extra_auto_gallery"
        const val EXTRA_CREATE_IMGBB_ALBUM_DIRECT = "extra_create_imgbb_album_direct"
        const val EXTRA_IMGBB_ALBUM_TITLE = "extra_imgbb_album_title"
        const val EXTRA_IMGBB_ALBUM_DESCRIPTION = "extra_imgbb_album_description"
    }

    private lateinit var webView: WebView
    private lateinit var urlInput: EditText
    private lateinit var progressBar: ProgressBar
    private lateinit var fabContainer: View
    private lateinit var fabDownload: ImageButton
    private lateinit var tvFabBadge: TextView
    private lateinit var btnWebBack: ImageButton
    private lateinit var btnWebForward: ImageButton
    private lateinit var rvBottomTabs: RecyclerView
    private lateinit var btnNewTab: ImageButton
    private lateinit var btnTabGroups: View
    private lateinit var btnBrowserMenu: ImageButton
    private lateinit var tvTabCountBadge: TextView
    private var activeStatusToast: Toast? = null
    private lateinit var llImgbbBatchProgress: View
    private lateinit var tvImgbbBatchStatus: TextView
    private lateinit var pbImgbbBatch: ProgressBar
    private lateinit var btnImgbbBatchCancel: Button
    private lateinit var btnAiAutoToggle: TextView
    private lateinit var tvBrowserOfflineBanner: TextView
    private lateinit var browserRootFrame: FrameLayout
    private lateinit var llBrowserAiCursorWrap: View
    private lateinit var viewBrowserAiRipple: View
    private lateinit var viewBrowserAiReticle: View
    private lateinit var viewBrowserAiCursor: ImageView
    private lateinit var tvBrowserAiCursorLabel: TextView
    private val browserCursorHandler = Handler(Looper.getMainLooper())
    private var pendingBrowserCursorArrival: Runnable? = null
    private var currentBrowserCursorTipX: Float = -1f
    private var currentBrowserCursorTipY: Float = -1f
    private var isCursorPreviewRunning = false
    private var browserConnectivityManager: ConnectivityManager? = null
    private var browserNetworkCallback: ConnectivityManager.NetworkCallback? = null
    private val browserAiFabAnimators = mutableListOf<ObjectAnimator>()
    private lateinit var tabAdapter: BottomTabAdapter
    private lateinit var tabsState: BrowserTabsWorkspaceState
    private val perTabImages = hashMapOf<String, List<String>>()
    private val perTabWebViewStates = hashMapOf<String, Bundle>()
    private var webViewOwnerTabId: String? = null
    private var activeScanTabId: String? = null
    private var pendingClearHistoryTabId: String? = null
    private val hasUserScannedTab = hashMapOf<String, Boolean>()
    private val contextWorker = Executors.newSingleThreadExecutor()
    private val aiPollHandler = Handler(Looper.getMainLooper())
    private var aiCleanedSessionCount = 0
    private var aiLastFoundOnPage = 0
    private var aiLastToastMs = 0L
    private var isWebPageLoading = false
    private var webLoadProgress = 100
    private var aiPendingDelayedScan: Runnable? = null
    private var desktopUserAgentMode = false
    private var switcherRefreshCallback: (() -> Unit)? = null
    private var detectedImages: List<String> = emptyList()
    private var autoOpenRunnable: Runnable? = null
    private var isUpdatingInputFromWebView = false
    private var autoOpenGalleryOnFirstScan = false
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var isFreeimageUploadTracking = false
    @Volatile private var smartBrainNativePageUrl = ""
    private var lastAutoFolderUrl = ""
    private var pendingPixivAutoStartUrl = ""
    private var pendingPixivAutoStartRunnable: Runnable? = null
    private var navigationSeq: Long = 0L
    private var expectedNavTabId: String? = null
    private var expectedNavSiteKey: String = ""
    private var pendingTabNavigationRunnable: Runnable? = null
    private var hostRecoveryAttempts: Int = 0
    private var lastHostRecoveryBatchKey: String = ""
    @Volatile private var aiAutoStopRequested = false
    private var pendingRepeatCycleRunnable: Runnable? = null
    private val autoTypeHandler = Handler(Looper.getMainLooper())

    private fun cancelPendingAiCleanerAfterLoad() {
        aiPendingDelayedScan?.let { aiPollHandler.removeCallbacks(it) }
        aiPendingDelayedScan = null
    }

    private fun scheduleAiCleanerAfterPageLoad(settleDelayMs: Long = 2200L) {
        cancelPendingAiCleanerAfterLoad()
        if (!AppSettingsStore.isAiAutoCleanEnabled(this)) return
        val task = object : Runnable {
            override fun run() {
                if (!AppSettingsStore.isAiAutoCleanEnabled(this@BrowserActivity)) return
                if (isWebPageLoading || webLoadProgress < 100) {
                    aiPendingDelayedScan = this
                    aiPollHandler.postDelayed(this, 350L)
                    return
                }
                aiPendingDelayedScan = null
                runAiAutoBookmarkCleanerOnPage()
            }
        }
        aiPendingDelayedScan = task
        aiPollHandler.postDelayed(task, settleDelayMs)
    }

    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val callback = filePathCallback ?: return@registerForActivityResult
        val selectedUris = resolveImgBbFileChooserUris(result.resultCode, result.data)
        filePathCallback = null
        callback.onReceiveValue(selectedUris)

        val imageCount = selectedUris?.size ?: 0
        if (imageCount > 0) {
            val provider = currentUploadProviderLabel()
            val message = when (provider) {
                "Freeimage" -> {
                    isFreeimageUploadTracking = true
                    refreshImgbbBatchBar(
                        0, imageCount,
                        "تم تسليم \$imageCount صورة إلى Freeimage. اختر الألبوم ثم اضغط «رفع»؛ سنراقب اكتمال كل صورة.",
                        true
                    )
                    "تم تسليم \$imageCount صورة إلى Freeimage. راقب معاينة الصور ثم اضغط رفع."
                }
                "ImgBB" -> "تم تسليم \$imageCount صورة إلى ImgBB. راقب معاينة الصور قبل بدء الرفع."
                else -> "تم تسليم \$imageCount صورة إلى صفحة الرفع."
            }
            Toast.makeText(this, message, Toast.LENGTH_LONG).show()
        } else if (result.resultCode == Activity.RESULT_OK) {
            Toast.makeText(
                this,
                "لم يستطع أفق قراءة الصور المختارة. أعد اختيار الصور من مجلد الحفظ داخل Downloads.",
                Toast.LENGTH_LONG
            ).show()
        }
    }

    private fun resolveImgBbFileChooserUris(
        resultCode: Int,
        data: Intent?
    ): Array<Uri>? {
        if (resultCode != Activity.RESULT_OK || data == null) return null

        val candidates = linkedSetOf<Uri>()
        data.clipData?.let { clip ->
            for (index in 0 until clip.itemCount) {
                clip.getItemAt(index).uri?.let(candidates::add)
            }
        }
        data.data?.let(candidates::add)
        try {
            @Suppress("DEPRECATION")
            data.getParcelableArrayListExtra<Uri>(Intent.EXTRA_STREAM)?.forEach(candidates::add)
        } catch (_: Exception) {
        }
        try {
            @Suppress("DEPRECATION")
            data.getParcelableExtra<Uri>(Intent.EXTRA_STREAM)?.let(candidates::add)
        } catch (_: Exception) {
        }
        try {
            WebChromeClient.FileChooserParams.parseResult(resultCode, data)
                ?.forEach(candidates::add)
        } catch (_: Exception) {
        }

        if (candidates.isEmpty()) return null

        val readableImages = candidates.filter { uri ->
            val scheme = uri.scheme.orEmpty().lowercase()
            if (scheme != "content" && scheme != "file") return@filter false

            val mime = try { contentResolver.getType(uri) } catch (_: Exception) { null }
            val displayName = try {
                contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
                    if (cursor.moveToFirst()) cursor.getString(0).orEmpty() else ""
                }.orEmpty()
            } catch (_: Exception) {
                uri.lastPathSegment.orEmpty()
            }
            val extension = displayName.substringAfterLast('.', "").lowercase()
            val looksLikeImage = extension in setOf(
                "jpg", "jpeg", "png", "webp", "gif", "bmp", "avif", "heic", "heif"
            )
            if (!mime.isNullOrBlank() &&
                !mime.startsWith("image/", ignoreCase = true) &&
                !looksLikeImage
            ) {
                return@filter false
            }

            try {
                contentResolver.openFileDescriptor(uri, "r")?.use { true } ?: false
            } catch (_: SecurityException) {
                false
            } catch (_: Exception) {
                false
            }
        }

        if (readableImages.isEmpty()) return null

        val persistableGrant = (data.flags and Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION) != 0
        val readGrant = (data.flags and Intent.FLAG_GRANT_READ_URI_PERMISSION) != 0
        if (persistableGrant && readGrant) {
            readableImages.forEach { uri ->
                try {
                    contentResolver.takePersistableUriPermission(
                        uri,
                        Intent.FLAG_GRANT_READ_URI_PERMISSION
                    )
                } catch (_: Exception) {
                }
            }
        }
        return readableImages.toTypedArray()
    }

    private inner class ImageBridge {
        @JavascriptInterface
        fun onLiveScanBatch(jsonUrls: String, pct: Int, done: Boolean, scanOwnerId: String) {
            val found = mutableListOf<String>()
            try {
                val arr = JSONArray(jsonUrls)
                for (i in 0 until arr.length()) {
                    val u = arr.optString(i)
                    if (u.startsWith("http://") || u.startsWith("https://")) {
                        found.add(u)
                    }
                }
            } catch (_: Exception) {
            }
            val unique = found.distinct()
            runOnUiThread {
                // Ignore stale/late scan batches after GalleryActivity has been closed
                if (AppSessionData.clearScanStateOnBrowserResume || !AppSessionData.isGalleryOpen || activeScanTabId == null) {
                    if (done && activeScanTabId != null) {
                        activeScanTabId = null
                    }
                    return@runOnUiThread
                }
                val requestedOwnerId = scanOwnerId.ifBlank {
                    activeScanTabId ?: webViewOwnerTabId ?: tabsState.activeTabId
                }
                val ownerId = requestedOwnerId.takeIf { id ->
                    id.isNotBlank() && tabsState.tabs.any { it.id == id }
                } ?: return@runOnUiThread

                val merged = ((perTabImages[ownerId] ?: emptyList()) + unique).distinct()
                perTabImages[ownerId] = merged
                hasUserScannedTab[ownerId] = true

                if (ownerId == tabsState.activeTabId && ownerId == webViewOwnerTabId) {
                    val prevCount = detectedImages.size
                    detectedImages = merged
                    AppSessionData.appendLiveImages(unique, pct, done)
                    updateFabCountUi(merged.size, merged.size != prevCount)
                }

                if (done && activeScanTabId == ownerId) {
                    activeScanTabId = null
                }
            }
        }

        @JavascriptInterface
        fun onImagesFound(jsonUrls: String) {
            onLiveScanBatch(
                jsonUrls,
                100,
                true,
                activeScanTabId ?: webViewOwnerTabId ?: tabsState.activeTabId
            )
        }

        @JavascriptInterface
        fun onAiScanStatus(foundCount: Int, cleanedCount: Int) {
            runOnUiThread {
                aiLastFoundOnPage = foundCount.coerceAtLeast(0)
                refreshAiAutoUi()
            }
        }

        @JavascriptInterface
        fun onAiDeletedCleaned(count: Int, label: String) {
            if (count <= 0) return
            runOnUiThread {
                aiCleanedSessionCount += count
                AppSettingsStore.addAiCleanedCount(this@BrowserActivity, count)
                AiCleanedLogStore.add(
                    this@BrowserActivity,
                    label.ifBlank { "عمل محذوف على Pixiv" },
                    webView.url.orEmpty(),
                    "تمت إزالة القلب عن عمل محذوف أو خاص",
                    "pixiv_auto_clean"
                )
                refreshAiAutoUi()
                val now = System.currentTimeMillis()
                if (now - aiLastToastMs >= 2800L) {
                    aiLastToastMs = now
                    Toast.makeText(
                        this@BrowserActivity,
                        "AI التلقائي: أزال القلب عن عمل محذوف (\$aiCleanedSessionCount)",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        }

        @JavascriptInterface
        fun onAiCursorTarget(nx: Float, ny: Float, label: String, clicking: Boolean) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                isCursorPreviewRunning = false
                if (!isBrowserAiAutoActiveForCursor()) {
                    hideBrowserAiCursor(force = true)
                    return@runOnUiThread
                }
                moveBrowserAiCursorTo(
                    nx.coerceIn(0.005f, 0.995f),
                    ny.coerceIn(0.005f, 0.995f),
                    label.ifBlank { "AI Auto" },
                    clicking
                )
            }
        }

        @JavascriptInterface
        fun onAiCursorTapWeb(requestId: String, nx: Float, ny: Float, label: String) {
            runOnUiThread {
                if (isFinishing || isDestroyed || !::webView.isInitialized) return@runOnUiThread
                isCursorPreviewRunning = false
                val safeId = requestId.replace("'", "").replace("\\\\", "")
                if (aiAutoStopRequested || !isBrowserAiAutoActiveForCursor()) {
                    if (safeId.isNotBlank()) {
                        webView.evaluateJavascript(
                            "window.__ofoqOnNativeCursorArrived && window.__ofoqOnNativeCursorArrived('\$safeId', false, 'تم إيقاف الماوس الذكي.');",
                            null
                        )
                    }
                    hideBrowserAiCursor(force = true)
                    return@runOnUiThread
                }
                val safeNx = nx.coerceIn(0.005f, 0.995f)
                val safeNy = ny.coerceIn(0.005f, 0.995f)
                val safeLabel = label.ifBlank { "نقر · AI Auto" }
                val expectedTip = webNormalizedToRootPoint(safeNx, safeNy)
                moveBrowserAiCursorTo(
                    safeNx,
                    safeNy,
                    safeLabel,
                    clicking = true,
                    onArrived = {
                        if (isFinishing || isDestroyed || !::webView.isInitialized) return@moveBrowserAiCursorTo
                        val tipAligned = !aiAutoStopRequested &&
                            currentBrowserCursorTipX >= 0f &&
                            Math.hypot(
                                (currentBrowserCursorTipX - expectedTip.first).toDouble(),
                                (currentBrowserCursorTipY - expectedTip.second).toDouble()
                            ) <= 6.0
                        if (!tipAligned) {
                            if (safeId.isNotBlank()) {
                                webView.evaluateJavascript(
                                    "window.__ofoqOnNativeCursorArrived && window.__ofoqOnNativeCursorArrived('\$safeId', false, 'لم يصل رأس السهم إلى موضع العنصر.');",
                                    null
                                )
                            }
                            return@moveBrowserAiCursorTo
                        }
                        if (safeId.isBlank()) {
                            dispatchWebViewTapAtNormalized(safeNx, safeNy)
                            return@moveBrowserAiCursorTo
                        }
                        webView.evaluateJavascript(
                            "(function(){return window.__ofoqConfirmArrowTipTarget ? window.__ofoqConfirmArrowTipTarget('\$safeId', \$safeNx, \$safeNy) : 'OK';})();"
                        ) { rawHit ->
                            if (isFinishing || isDestroyed || !::webView.isInitialized) return@evaluateJavascript
                            val cleanHit = rawHit?.trim()?.removeSurrounding("\\\"") ?: ""
                            if (aiAutoStopRequested) {
                                webView.evaluateJavascript(
                                    "window.__ofoqOnNativeCursorArrived && window.__ofoqOnNativeCursorArrived('\$safeId', false, 'تم إيقاف الأتمتة.');",
                                    null
                                )
                                return@evaluateJavascript
                            }
                            if (cleanHit == "OK") {
                                val tapped = dispatchWebViewTapAtNormalized(safeNx, safeNy)
                                webView.evaluateJavascript(
                                    "window.__ofoqOnNativeCursorArrived && window.__ofoqOnNativeCursorArrived('\$safeId', " + (if (tapped) "true" else "false") + ");",
                                    null
                                )
                            } else {
                                val reason = cleanHit.removePrefix("BLOCKED:")
                                    .ifBlank { "العنصر الموجود تحت رأس السهم ليس العنصر المطلوب — تم إلغاء النقر." }
                                val quotedReason = JSONObject.quote(reason)
                                webView.evaluateJavascript(
                                    "window.__ofoqOnNativeCursorArrived && window.__ofoqOnNativeCursorArrived('\$safeId', false, \$quotedReason);",
                                    null
                                )
                            }
                        }
                    }
                )
            }
        }

        @JavascriptInterface
        fun onAiCursorBlockedReason(label: String, reason: String) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                isCursorPreviewRunning = false
                val targetName = label.trim().ifBlank { "العنصر المطلوب" }
                val finalReason = reason.trim().ifBlank {
                    "العنصر المطلوب غير ظاهر على الشاشة ولا يمكن للماوس الذكي النقر عليه: \$targetName"
                }
                stopAllAiAutoAndSmartBrainAutomations(
                    disableAllModes = false,
                    reasonMessage = null,
                    keepTopBarError = true
                )
                refreshImgbbBatchBar(0, 10, finalReason, true)
                Toast.makeText(this@BrowserActivity, finalReason, Toast.LENGTH_LONG).show()
            }
        }

        @JavascriptInterface
        fun onFreeimageAlbumDiscovered(title: String, albumUrl: String) {
            runOnUiThread {
                val cleanUrl = albumUrl.trim()
                if (isFreeimageAlbumUrl(cleanUrl)) {
                    AppSessionData.pendingFreeimageAlbumCreatedUrl = cleanUrl
                    AppSessionData.pendingFreeimageExistingAlbumUrl = cleanUrl
                    val effectiveTitle = title.trim().ifBlank { AppSessionData.pendingFreeimageAlbumTitle.trim() }
                    if (effectiveTitle.isNotBlank()) {
                        FreeimageUploadStore.recordCreatedAlbum(this@BrowserActivity, effectiveTitle, cleanUrl)
                    }
                }
            }
        }

        @JavascriptInterface
        fun onAiCursorHide() {
            runOnUiThread {
                isCursorPreviewRunning = false
                hideBrowserAiCursor(force = false)
            }
        }

        @JavascriptInterface
        fun onAiTimerTick(phase: String, remainingMs: Int, totalMs: Int) {
            runOnUiThread {
                if (phase == "idle" && !isCursorPreviewRunning) {
                    hideBrowserAiCursor(force = false)
                }
            }
        }

        @JavascriptInterface
        fun onPixivPostExtracted(jsonPayload: String, autoSubmit: Boolean) {
            runOnUiThread {
                try {
                    val obj = JSONObject(jsonPayload)
                    val title = obj.optString("title").trim()
                    val sourceUrl = obj.optString("sourceUrl").ifBlank { webView.url ?: "" }
                    val tagsArr = obj.optJSONArray("tags") ?: JSONArray()
                    val tags = mutableListOf<String>()
                    for (i in 0 until tagsArr.length()) {
                        val t = tagsArr.optString(i).trim().removePrefix("#")
                        if (t.isNotEmpty()) tags.add(t)
                    }
                    val imgsArr = obj.optJSONArray("images") ?: JSONArray()
                    val images = mutableListOf<String>()
                    for (i in 0 until imgsArr.length()) {
                        val u = imgsArr.optString(i).trim()
                        if (u.startsWith("http://") || u.startsWith("https://")) {
                            images.add(u)
                        }
                    }
                    val author = obj.optString("author").trim()
                    val resolvedTitle = title.ifBlank { webView.title ?: "Pixiv artwork" }
                    val uniqueTags = tags.distinct().take(40)
                    val uniqueImages = images.distinct()

                    if (autoSubmit) {
                        AppSessionData.pendingPixivOriginalTitle = resolvedTitle
                        AppSessionData.pendingPixivAuthor = author
                        AppSessionData.pendingPixivSourceUrl = sourceUrl
                        AppSessionData.pendingPixivOriginalTags = uniqueTags
                        AppSessionData.pendingPixivArtworkImageUrls = uniqueImages
                        AppSessionData.pendingPixivAnalyzedTitle = ""
                        AppSessionData.pendingPixivAnalyzedTags = emptyList()

                        showBrowserStatusNotice(
                            "تم استخراج بيانات Pixiv — جاري فتح المعرض..."
                        )
                        moveBrowserAiCursorToView(
                            fabDownload,
                            "نقر · فتح المعرض وتحديد الصور",
                            clicking = true,
                            onArrived = {
                                if (!isFinishing && !isDestroyed) {
                                    startOnDemandScanAndOpenGallery(
                                        forceRescan = true,
                                        autoSelectAndOpenOptions = true
                                    )
                                }
                            }
                        )
                    } else {
                        hideBrowserAiCursor()
                        showAutoTypingPixivFolderDialog(
                            extractedTitle = resolvedTitle,
                            tags = uniqueTags,
                            imageUrls = uniqueImages,
                            sourceUrl = sourceUrl,
                            author = author,
                            autoSubmit = false
                        )
                    }
                } catch (_: Exception) {
                    Toast.makeText(
                        this@BrowserActivity,
                        "تعذر استخراج بيانات منشور Pixiv حالياً",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        }

        @JavascriptInterface
        fun onImgbbRequestEnglishTags(albumTitle: String, imageUrlsJson: String) {
            contextWorker.execute {
                val urlList = mutableListOf<String>()
                try {
                    val arr = JSONArray(imageUrlsJson)
                    for (i in 0 until arr.length()) {
                        val u = arr.optString(i).trim()
                        if (u.startsWith("http://") || u.startsWith("https://")) urlList.add(u)
                    }
                } catch (_: Exception) {}
                if (urlList.isEmpty()) {
                    urlList.addAll(AppSessionData.pendingImgbbImageUrls.take(4))
                }

                var generatedCsv = ""
                val apiBase = AppSettingsStore.getAiTagsApiUrl(this@BrowserActivity)
                if (apiBase.startsWith("http://") || apiBase.startsWith("https://")) {
                    var conn: HttpURLConnection? = null
                    try {
                        val endpoint = URL("\$apiBase/api/ai/generate-image-tags")
                        conn = endpoint.openConnection() as HttpURLConnection
                        conn.requestMethod = "POST"
                        conn.connectTimeout = 5000
                        conn.readTimeout = 6000
                        conn.doOutput = true
                        conn.setRequestProperty("Content-Type", "application/json")
                        val body = JSONObject().apply {
                            put("imageUrls", JSONArray(urlList.take(4)))
                            put("folderTitle", albumTitle)
                            put("maxTags", 16)
                        }.toString()
                        conn.outputStream.use { os -> os.write(body.toByteArray(Charsets.UTF_8)) }
                        if (conn.responseCode in 200..299) {
                            val respText = conn.inputStream.bufferedReader().use { it.readText() }
                            val respObj = JSONObject(respText)
                            val tagsArr = respObj.optJSONArray("tags") ?: JSONArray()
                            val rawList = mutableListOf<String>()
                            for (i in 0 until tagsArr.length()) {
                                rawList.add(tagsArr.optString(i))
                            }
                            generatedCsv = ImgbbAlbumsStore.filterEnglishTagsCsv(rawList, albumTitle, 18)
                        }
                    } catch (_: Exception) {
                    } finally {
                        conn?.disconnect()
                    }
                }

                if (generatedCsv.isBlank()) {
                    val existingParts = (AppSessionData.pendingImgbbAlbumDesc ?: "")
                        .split(Regex("[,\\n]+"))
                        .map { it.trim() }
                    generatedCsv = ImgbbAlbumsStore.filterEnglishTagsCsv(existingParts, albumTitle, 18)
                }

                val jsArg = JSONObject.quote(generatedCsv)
                runOnUiThread {
                    if (!isFinishing) {
                        webView.evaluateJavascript(
                            "if (typeof window.__ofoqResolveImgbbTags === 'function') { window.__ofoqResolveImgbbTags(\$jsArg); }",
                            null
                        )
                    }
                }
            }
        }

        @JavascriptInterface
        fun onImgbbBaselineCaptured(imageKeysJson: String, baselineComplete: Boolean) {
            runOnUiThread {
                val keys = mutableListOf<String>()
                try {
                    val array = JSONArray(imageKeysJson)
                    for (index in 0 until array.length()) {
                        val key = array.optString(index).trim()
                        if (key.isNotBlank()) keys.add(key)
                    }
                } catch (_: Exception) {}
                AppSessionData.pendingImgbbExistingImageKeys = keys.distinct()
                AppSessionData.pendingImgbbBaselineCaptured = baselineComplete
                if (AppSessionData.pendingImgbbBatchTotal > 0) {
                    val status = if (baselineComplete) {
                        "تم حصر \${keys.size} صورة قديمة قبل الرفع؛ سيتم استبعادها من الألبوم الجديد."
                    } else {
                        "تم رصد \${keys.size} صورة قديمة فقط، لكن القائمة قد تكون غير مكتملة. سيتم رفع الصور، وسنمنع إنشاء ألبوم تلقائي غير آمن."
                    }
                    refreshImgbbBatchBar(0, AppSessionData.pendingImgbbBatchTotal, status, true)
                }
            }
        }

        @JavascriptInterface
        fun onImgbbDirectAlbumCreated(title: String, desc: String, pageUrl: String) {
            runOnUiThread {
                if (!AppSessionData.pendingAiAutoCreateImgBBAlbum) return@runOnUiThread
                val albumUri = try { Uri.parse(pageUrl) } catch (_: Exception) { null }
                val host = albumUri?.host?.lowercase().orEmpty()
                val verifiedAlbumUrl =
                    (host == "imgbb.com" || host.endsWith(".imgbb.com")) &&
                        albumUri?.path.orEmpty().contains("/album/", ignoreCase = true) &&
                        albumUri?.path.orEmpty().trim('/').substringAfterLast('/').isNotBlank()
                if (!verifiedAlbumUrl) {
                    Toast.makeText(
                        this@BrowserActivity,
                        "لم يؤكد ImgBB رابط الألبوم بعد. لم نبدأ حفظ الصور.",
                        Toast.LENGTH_LONG
                    ).show()
                    AppSessionData.pendingAiAutoAlbumAutomationStarted = false
                    return@runOnUiThread
                }

                val profileRoot = "https://\$host/"
                AppSettingsStore.setImgbbProfileUrl(this@BrowserActivity, profileRoot)
                ImgbbAlbumsStore.findOrCreateAlbum(
                    context = this@BrowserActivity,
                    title = title.ifBlank { AppSessionData.pendingAiAutoAlbumName },
                    description = desc.ifBlank { AppSessionData.pendingAiAutoAlbumDescription },
                    privacy = "public",
                    albumUrl = pageUrl,
                    sourceKey = AppSessionData.pendingAiAutoAlbumSourcePage
                )

                AppSessionData.pendingAiAutoCreateImgBBAlbum = false
                AppSessionData.pendingAiAutoAlbumAutomationStarted = false
                AppSessionData.pendingAiAutoSaveToWebImage =
                    AppSessionData.pendingAiAutoImageUrls.isNotEmpty()

                Toast.makeText(
                    this@BrowserActivity,
                    "تم إنشاء ألبوم ImgBB بنجاح. سيتم الرجوع إلى أفق لحفظ الصور داخل Downloads دون رفعها.",
                    Toast.LENGTH_LONG
                ).show()

                autoTypeHandler.postDelayed({
                    if (!isFinishing) finish()
                }, 700L)
            }
        }

        @JavascriptInterface
        fun onImgbbDirectAlbumStatus(status: String, message: String) {
            runOnUiThread {
                if (message.isNotBlank()) {
                    Toast.makeText(this@BrowserActivity, message, Toast.LENGTH_LONG).show()
                }
                if (status == "failed") {
                    AppSessionData.pendingAiAutoAlbumAutomationStarted = false
                }
            }
        }

        @JavascriptInterface
        fun onImgbbAlbumCreated(title: String, desc: String, pageUrl: String) {
            runOnUiThread {
                if (!AppSessionData.pendingImgbbUploadFinished ||
                    !AppSessionData.pendingImgbbCreateAlbumAfterUpload ||
                    AppSessionData.pendingImgbbBatchTotal <= 0
                ) return@runOnUiThread

                val verifiedAlbumUrl = try {
                    val parsed = URL(pageUrl)
                    parsed.host.endsWith("imgbb.com", ignoreCase = true) &&
                        parsed.path.contains("/album/", ignoreCase = true) &&
                        parsed.path.trim('/').substringAfterLast('/').isNotBlank()
                } catch (_: Exception) { false }
                if (!verifiedAlbumUrl) {
                    refreshImgbbBatchBar(
                        AppSessionData.pendingImgbbBatchTotal,
                        AppSessionData.pendingImgbbBatchTotal.coerceAtLeast(1),
                        "تم إرسال طلب إنشاء الألبوم؛ ننتظر تأكيد رابط الألبوم من ImgBB...",
                        true
                    )
                    return@runOnUiThread
                }
                if (pageUrl.contains(".imgbb.com", ignoreCase = true)) {
                    AppSettingsStore.setImgbbProfileUrl(this@BrowserActivity, pageUrl)
                }
                if (title.isNotBlank()) {
                    ImgbbAlbumsStore.findOrCreateAlbum(
                        context = this@BrowserActivity,
                        title = title,
                        description = desc,
                        privacy = AppSessionData.pendingImgbbAlbumPrivacy,
                        albumUrl = pageUrl,
                        sourceKey = AppSessionData.pendingReturnPixivUrl
                    )
                }
                if (AppSessionData.pendingImgbbUploadFinished &&
                    AppSessionData.pendingImgbbCreateAlbumAfterUpload &&
                    AppSessionData.pendingImgbbBatchTotal > 0
                ) {
                    completeImgbbBatchAfterUpload(
                        AppSessionData.pendingImgbbBatchTotal,
                        AppSessionData.pendingImgbbBatchTotal,
                        "اكتمل رفع الصور وإنشاء ألبوم «\$title» بنجاح."
                    )
                } else {
                    AppSessionData.pendingImgbbAlbumTitle = null
                    AppSessionData.pendingImgbbAlbumDesc = null
                    AppSessionData.pendingImgbbImageUrls = emptyList()
                    Toast.makeText(this@BrowserActivity, "تم إنشاء ألبوم ImgBB: \$title", Toast.LENGTH_LONG).show()
                }
            }
        }

        @JavascriptInterface
        fun onImgbbBatchProgress(done: Int, total: Int, statusText: String, finished: Boolean) {
            runOnUiThread {
                val safeTotal = total.coerceAtLeast(1)
                refreshImgbbBatchBar(done.coerceIn(0, safeTotal), safeTotal, statusText, true)
                if (!finished) {
                    isCursorPreviewRunning = false
                    moveBrowserAiCursorTo(
                        0.50f,
                        0.18f,
                        "رفع ImgBB · \$done / \$safeTotal",
                        false
                    )
                    return@runOnUiThread
                }

                if (done < total) {
                    hideBrowserAiCursor()
                    val message = "توقف الرفع عند \$done من \$total صورة. لم ننشئ الألبوم ولم نضغط أي أزرار إضافية حتى لا تختلط الصور القديمة بالجديدة."
                    AppSessionData.resetPendingImgbbAutomation()
                    refreshImgbbBatchBar(done, total, message, true)
                    Toast.makeText(this@BrowserActivity, message, Toast.LENGTH_LONG).show()
                    autoTypeHandler.postDelayed({ if (!isFinishing) llImgbbBatchProgress.visibility = View.GONE }, 9000L)
                    return@runOnUiThread
                }

                AppSessionData.pendingImgbbUploadFinished = true
                if (AppSessionData.pendingImgbbCreateAlbumAfterUpload &&
                    !AppSessionData.pendingImgbbAlbumTitle.isNullOrBlank()
                ) {
                    if (!AppSessionData.pendingImgbbBaselineCaptured) {
                        val message = "اكتمل رفع الصور، لكن لم نستطع تسجيل الصور القديمة قبل الرفع. أوقفنا إنشاء الألبوم لتجنب إضافة صور غير مطلوبة."
                        AppSessionData.resetPendingImgbbAutomation()
                        refreshImgbbBatchBar(done, total, message, true)
                        Toast.makeText(this@BrowserActivity, message, Toast.LENGTH_LONG).show()
                        autoTypeHandler.postDelayed({ if (!isFinishing) llImgbbBatchProgress.visibility = View.GONE }, 9000L)
                        return@runOnUiThread
                    }
                    AppSessionData.pendingImgbbAlbumCreateStarted = true
                    refreshImgbbBatchBar(
                        total, total,
                        "اكتمل رفع الصور (\$total / \$total). جاري تمييز صور هذه الدفعة فقط ثم إنشاء الألبوم من «إجراءات»...",
                        true
                    )
                    val title = AppSessionData.pendingImgbbAlbumTitle ?: ""
                    val desc = AppSessionData.pendingImgbbAlbumDesc ?: ""
                    val privacy = AppSessionData.pendingImgbbAlbumPrivacy
                    autoTypeHandler.postDelayed({
                        if (!isFinishing && AppSessionData.pendingImgbbUploadFinished &&
                            AppSessionData.pendingImgbbCreateAlbumAfterUpload
                        ) injectImgbbAutoCreateAlbumScript(title, desc, privacy, total)
                    }, 1200L)
                    return@runOnUiThread
                }

                completeImgbbBatchAfterUpload(
                    done, total, "اكتمل رفع جميع الصور إلى ImgBB (\$done / \$total)."
                )
            }
        }

        @JavascriptInterface
        fun onImgbbAlbumStatus(status: String, message: String) {
            runOnUiThread {
                when (status) {
                    "awaiting_login" -> Toast.makeText(
                        this@BrowserActivity,
                        "سجّل الدخول إلى حساب ImgBB أولاً؛ لن يبدأ إنشاء الألبوم قبل اكتمال رفع الصور.",
                        Toast.LENGTH_LONG
                    ).show()
                    "waiting_new_images" -> refreshImgbbBatchBar(
                        AppSessionData.pendingImgbbBatchTotal,
                        AppSessionData.pendingImgbbBatchTotal.coerceAtLeast(1),
                        message, true
                    )
                    "selection_failed" -> {
                        val safeMessage = message.ifBlank {
                            "تعذر تمييز صور الدفعة الجديدة بدقة. لم ننشئ الألبوم ولم نخلطها بالصور القديمة."
                        }
                        val total = AppSessionData.pendingImgbbBatchTotal
                        AppSessionData.resetPendingImgbbAutomation()
                        refreshImgbbBatchBar(total, total.coerceAtLeast(1), safeMessage, true)
                        Toast.makeText(this@BrowserActivity, safeMessage, Toast.LENGTH_LONG).show()
                        autoTypeHandler.postDelayed({ if (!isFinishing) llImgbbBatchProgress.visibility = View.GONE }, 12000L)
                    }
                    else -> if (message.isNotBlank()) {
                        Toast.makeText(this@BrowserActivity, message, Toast.LENGTH_LONG).show()
                    }
                }
            }
        }

        @JavascriptInterface
        fun onFreeimageProfileDiscovered(profileUrl: String) {
            runOnUiThread {
                AppSettingsStore.setFreeimageProfileUrl(this@BrowserActivity, profileUrl)
            }
        }

        @JavascriptInterface
        fun onFreeimageNativeTap(nx: Float, ny: Float) {
            runOnUiThread {
                if (isFinishing || isDestroyed || !::webView.isInitialized) return@runOnUiThread
                val safeNx = nx.coerceIn(0.005f, 0.995f)
                val safeNy = ny.coerceIn(0.005f, 0.995f)
                moveBrowserAiCursorTo(
                    safeNx,
                    safeNy,
                    "نقر · عنصر الصفحة",
                    clicking = true,
                    onArrived = {
                        dispatchWebViewTapAtNormalized(safeNx, safeNy)
                    }
                )
            }
        }

        @JavascriptInterface
        fun onFreeimagePrepareUploadMonitor() {
            runOnUiThread {
                if (isFinishing || isDestroyed || !::webView.isInitialized) return@runOnUiThread
                if (isFreeimageHost(webView.url) && isPendingFreeimageLocalBatchReady()) {
                    installFreeimageUploadMonitorScript(autoRequestPicker = false)
                }
            }
        }

        @JavascriptInterface
        fun onFreeimageAlbumStage(stage: String, albumUrl: String, message: String) {
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                if (stage != "failed" &&
                    stage != "duplicate_album" &&
                    stage != "awaiting_login" &&
                    (aiAutoStopRequested || !AppSessionData.pendingFreeimageAutoUpload)
                ) {
                    return@runOnUiThread
                }
                val stepDone = when (stage) {
                    "back_1_account_icon", "back_2_my_profile", "step_0_navigating_profile" -> 0
                    "step_1_create_album" -> 1
                    "step_2_title" -> 2
                    "step_3_tags" -> 3
                    "step_4_privacy" -> 4
                    "step_5_private_only" -> 5
                    "step_6_save" -> 6
                    "step_7_menu", "menu_opened" -> 7
                    "step_8_upload_menu", "move_1_select_images" -> 8
                    "step_9_browse_device", "move_2_actions", "move_3_move_album", "move_4_confirm" -> 9
                    "upload_monitor_ready", "move_5_verify" -> 10
                    else -> 0
                }
                val cleanMessage = message.trim().ifBlank { "Ofoq Smart Brain: متابعة إنشاء الألبوم والرفع التلقائي..." }
                if (albumUrl.startsWith("http") && isFreeimageAlbumUrl(albumUrl)) {
                    AppSessionData.pendingFreeimageAlbumCreatedUrl = albumUrl
                    AppSessionData.pendingFreeimageExistingAlbumUrl = albumUrl
                    val createdTitle = AppSessionData.pendingFreeimageAlbumTitle.trim()
                    if (createdTitle.isNotBlank()) {
                        FreeimageUploadStore.recordCreatedAlbum(this@BrowserActivity, createdTitle, albumUrl)
                    }
                }
                when (stage) {
                    "step_6_save" -> {
                        AppSessionData.pendingFreeimageAlbumSubmitted = true
                        val createdTitle = AppSessionData.pendingFreeimageAlbumTitle.trim()
                        if (createdTitle.isNotBlank()) {
                            FreeimageUploadStore.recordCreatedAlbum(
                                this@BrowserActivity,
                                createdTitle,
                                AppSessionData.pendingFreeimageAlbumCreatedUrl
                            )
                        }
                        refreshImgbbBatchBar(stepDone, 10, "Ofoq Smart Brain: \$cleanMessage", true)
                    }
                    "menu_opened" -> {
                        AppSessionData.pendingFreeimageAlbumMenuOpened = true
                        refreshImgbbBatchBar(
                            7,
                            10,
                            "Ofoq Smart Brain: تم فتح القائمة ☰؛ جاري النقر على «رفع»...",
                            true
                        )
                    }
                    "step_8_upload_menu" -> {
                        AppSessionData.pendingFreeimageAlbumMenuOpened = true
                        refreshImgbbBatchBar(8, 10, "Ofoq Smart Brain: \$cleanMessage", true)
                    }
                    "step_9_browse_device" -> {
                        AppSessionData.pendingFreeimageAlbumMenuOpened = true
                        if (isFreeimageHost(webView.url) && isPendingFreeimageLocalBatchReady()) {
                            installFreeimageUploadMonitorScript(autoRequestPicker = false)
                        }
                        refreshImgbbBatchBar(9, 10, "Ofoq Smart Brain: \$cleanMessage", true)
                    }
                    "awaiting_login", "duplicate_album", "failed" -> {
                        stopAllAiAutoAndSmartBrainAutomations(
                            disableAllModes = false,
                            reasonMessage = null,
                            keepTopBarError = true
                        )
                        val errorPrefix = if (stage == "duplicate_album") "" else "توقف عند الخطأ (لن يعاد التشغيل من البداية): "
                        val finalMsg = errorPrefix + cleanMessage
                        refreshImgbbBatchBar(0, 10, finalMsg, true)
                        Toast.makeText(this@BrowserActivity, finalMsg, Toast.LENGTH_LONG).show()
                    }
                    else -> {
                        refreshImgbbBatchBar(stepDone, 10, "Ofoq Smart Brain: \$cleanMessage", true)
                    }
                }
            }
        }

        @JavascriptInterface
        fun askSmartBrainDecision(action: String, factsJson: String): String {
            val trustedFacts = try {
                JSONObject(factsJson).apply {
                    put("pageUrl", smartBrainNativePageUrl)
                    put("autoUpload", isPendingFreeimageLocalBatchReady())
                }
            } catch (_: Exception) {
                JSONObject().apply {
                    put("pageUrl", smartBrainNativePageUrl)
                    put("autoUpload", isPendingFreeimageLocalBatchReady())
                }
            }
            return OfoqSmartBrain.decide(action, trustedFacts.toString())
        }

        @JavascriptInterface
        fun onFreeimageUploadStatus(payloadJson: String) {
            val payload = try { JSONObject(payloadJson) } catch (_: Exception) { return }
            val event = payload.optString("event", "")
            if (!isPendingFreeimageLocalBatchReady()) return
            val batchId = payload.optString("batchId").ifBlank { "freeimage_" + System.currentTimeMillis() }
            val expected = payload.optInt("expectedCount", 0).coerceAtLeast(0)
            val percent = payload.optInt("percent", 0).coerceIn(0, 100)
            val albumUrl = payload.optString("albumUrl").trim()
            val albumTitle = payload.optString("albumTitle").trim().ifBlank { "ألبوم Freeimage" }

            fun readAllowedUrls(key: String): List<String> {
                val out = mutableListOf<String>()
                val array = payload.optJSONArray(key) ?: JSONArray()
                for (i in 0 until array.length()) {
                    val raw = array.optString(i).trim()
                    if (isAllowedFreeimageImageUrl(raw) && !out.contains(raw)) out.add(raw)
                }
                return out
            }

            val uploadLinks = readAllowedUrls("imageUrls")
            val albumLinks = readAllowedUrls("albumImageUrls")
            val baselineLinks = readAllowedUrls("baselineImageUrls")
            val selectedNames = mutableListOf<String>()
            val selectedArray = payload.optJSONArray("fileNames") ?: JSONArray()
            for (i in 0 until selectedArray.length()) {
                val name = selectedArray.optString(i).trim()
                if (name.isNotBlank()) selectedNames.add(name)
            }
            val failedNames = mutableListOf<String>()
            val failedArray = payload.optJSONArray("failedFileNames") ?: JSONArray()
            for (i in 0 until failedArray.length()) {
                val name = failedArray.optString(i).trim()
                if (name.isNotBlank()) {
                    val selectedIndex = selectedNames.indexOfFirst { it.equals(name, ignoreCase = true) }
                    val numberedName = if (selectedIndex >= 0) "#" + (selectedIndex + 1) + " " + name else name
                    if (!failedNames.contains(numberedName)) failedNames.add(numberedName)
                }
            }

            val albumImagesVerified = payload.optBoolean("albumImagesVerified", false)
            val albumVerified = isFreeimageAlbumUrl(albumUrl)
            val exactAlbumImageCount = expected > 0 && albumVerified && albumImagesVerified && albumLinks.size >= expected
            val recordLinks = if (exactAlbumImageCount) albumLinks else uploadLinks
            val exactImageCount = expected > 0 && recordLinks.size == expected
            val recordStatus = when {
                event == "completed" && exactAlbumImageCount -> "verified"
                event == "uploaded_unlinked" && exactImageCount && !albumVerified -> "uploaded_unlinked"
                event == "partial" || recordLinks.isNotEmpty() || albumVerified -> "partial"
                else -> "unverified"
            }
            val record = FreeimageUploadRecord(
                id = batchId,
                albumTitle = albumTitle,
                albumUrl = if (albumVerified) albumUrl else "",
                expectedCount = expected,
                uploadedCount = recordLinks.size,
                unconfirmedCount = when {
                    exactAlbumImageCount -> 0
                    albumVerified && albumLinks.size > expected -> expected
                    albumVerified -> (expected - albumLinks.size).coerceAtLeast(0)
                    else -> (expected - uploadLinks.size).coerceAtLeast(0)
                },
                imageUrls = recordLinks,
                failedFileNames = failedNames,
                status = recordStatus,
                sourceUrls = AppSessionData.pendingFreeimageSourceUrls.toList()
            )

            runOnUiThread {
                when (event) {
                    "brain_status" -> {
                        val message = payload.optString("message").ifBlank {
                            "العقل الذكي يراجع حالة أتمتة Freeimage..."
                        }
                        refreshImgbbBatchBar(
                            uploadLinks.size,
                            expected.coerceAtLeast(1),
                            message,
                            true
                        )
                    }
                    "selected" -> {
                        AppSessionData.pendingFreeimageBatchId = batchId
                        AppSessionData.pendingFreeimageExpectedCount = expected
                        AppSessionData.pendingFreeimageFileNames = selectedNames
                        AppSessionData.pendingFreeimageBaselineImageUrls = baselineLinks
                        AppSessionData.pendingFreeimageImageUrls = emptyList()
                        AppSessionData.pendingFreeimageStartedAt = 0L
                        AppSessionData.pendingFreeimageUploadCompleteAt = 0L
                        AppSessionData.pendingFreeimageUploadStarted = false
                        isFreeimageUploadTracking = true
                        refreshImgbbBatchBar(
                            0, expected.coerceAtLeast(1),
                            if (AppSessionData.pendingFreeimageAutoUpload)
                                "AI Auto: تم اختيار \$expected صورة — جاري التحقق من الصورة والألبوم والضغط على زر «رفع»..."
                            else
                                "تم اختيار \$expected صورة من Freeimage. اضغط «رفع»؛ وسنتابع العملية حتى تأكيد الألبوم.",
                            true
                        )
                    }
                    "uploading", "progress", "uploaded_waiting_album", "album_creating" -> {
                        if (AppSessionData.pendingFreeimageBatchId != batchId) {
                            AppSessionData.pendingFreeimageBatchId = batchId
                            AppSessionData.pendingFreeimageImageUrls = emptyList()
                            AppSessionData.pendingFreeimageStartedAt = 0L
                            AppSessionData.pendingFreeimageUploadCompleteAt = 0L
                        }
                        AppSessionData.pendingFreeimageExpectedCount = expected
                        if (selectedNames.isNotEmpty()) AppSessionData.pendingFreeimageFileNames = selectedNames
                        if (baselineLinks.isNotEmpty() || AppSessionData.pendingFreeimageBaselineImageUrls.isEmpty()) {
                            AppSessionData.pendingFreeimageBaselineImageUrls = baselineLinks
                        }
                        if (albumVerified && AppSessionData.pendingFreeimageAlbumCreatedUrl.isBlank()) {
                            AppSessionData.pendingFreeimageAlbumCreatedUrl = albumUrl
                        }
                        AppSessionData.pendingFreeimageImageUrls =
                            (AppSessionData.pendingFreeimageImageUrls + uploadLinks).distinct()
                        if (event == "uploading" && AppSessionData.pendingFreeimageStartedAt == 0L) {
                            AppSessionData.pendingFreeimageStartedAt = System.currentTimeMillis()
                            AppSessionData.pendingFreeimageUploadStarted = true
                        }
                        if (event == "uploaded_waiting_album" &&
                            AppSessionData.pendingFreeimageUploadCompleteAt == 0L
                        ) {
                            AppSessionData.pendingFreeimageUploadCompleteAt = System.currentTimeMillis()
                        }
                        isFreeimageUploadTracking = true
                        val status = when (event) {
                            "album_creating" -> payload.optString("message").ifBlank { "اكتمل رفع الصور؛ جارٍ إنشاء الألبوم..." }
                            "uploaded_waiting_album" -> payload.optString("message").ifBlank {
                                "اكتمل رفع الملفات؛ ننتظر فتح الألبوم وظهور كل الصور داخله..."
                            }
                            else -> {
                                val label = if (expected > 0) "جارٍ رفع \$expected صورة على Freeimage" else "جارٍ رفع الصور على Freeimage"
                                "\$label — \$percent%. لن تظهر رسالة النجاح قبل ظهور الصور فعلاً داخل الألبوم."
                            }
                        }
                        refreshImgbbBatchBar(percent, 100, status, true)
                    }
                    "completed", "uploaded_unlinked", "partial", "unverified" -> {
                        val uploadedCandidateLinks = (uploadLinks + AppSessionData.pendingFreeimageImageUrls).distinct()
                        if (event == "uploaded_unlinked" &&
                            uploadedCandidateLinks.isNotEmpty() &&
                            !aiAutoStopRequested &&
                            AppSessionData.pendingFreeimageAlbumCreatedUrl.isBlank()
                        ) {
                            isFreeimageUploadTracking = false
                            AppSessionData.pendingFreeimageMoveToAlbumMode = true
                            AppSessionData.pendingFreeimageUnlinkedUploadedUrls =
                                (AppSessionData.pendingFreeimageUnlinkedUploadedUrls + uploadedCandidateLinks).distinct()
                            AppSessionData.pendingFreeimageImageUrls = AppSessionData.pendingFreeimageUnlinkedUploadedUrls
                            AppSessionData.pendingFreeimageFilesDelivered = true
                            AppSessionData.pendingFreeimageUploadStarted = false
                            AppSessionData.pendingFreeimageCreateAlbumFirst = true
                            AppSessionData.pendingFreeimageAlbumSubmitted = false
                            AppSessionData.pendingFreeimageAlbumMenuOpened = false
                            val moveMsg = "تم رفع \${AppSessionData.pendingFreeimageUnlinkedUploadedUrls.size} صورة؛ جاري الانتقال عبر أيقونة الحساب (S) ثم «ملفي الشخصي» لإنشاء الألبوم ونقلها إليه دون إعادة الرفع."
                            refreshImgbbBatchBar(1, 10, moveMsg, true)
                            Toast.makeText(this@BrowserActivity, moveMsg, Toast.LENGTH_LONG).show()
                            val profileTarget = AppSettingsStore.getFreeimageProfileUrl(this@BrowserActivity)
                                .ifBlank { "https://freeimage.host/" }
                            if (::webView.isInitialized && isFreeimageHost(webView.url)) {
                                autoTypeHandler.postDelayed({
                                    if (!isFinishing && !aiAutoStopRequested && AppSessionData.pendingFreeimageMoveToAlbumMode) {
                                        installFreeimageAutoCreateAlbumScript()
                                    }
                                }, 450L)
                            } else {
                                openUrlInSiteTab(profileTarget)
                            }
                            return@runOnUiThread
                        }

                        val returnPixivUrl = AppSessionData.pendingFreeimageSourcePageUrl.trim()
                        val sourceBatchUrls = AppSessionData.pendingFreeimageSourceUrls.toList()
                        isFreeimageUploadTracking = false
                        FreeimageUploadStore.save(this@BrowserActivity, record)
                        if (recordStatus == "verified" && sourceBatchUrls.isNotEmpty()) {
                            FreeimageUploadStore.recordUploadedSourceUrls(this@BrowserActivity, sourceBatchUrls)
                        }
                        AppSessionData.resetPendingFreeimageUpload()

                        val repeatActive = recordStatus == "verified" &&
                            AppSettingsStore.isRepeatDownloadEnabled(this@BrowserActivity) &&
                            !aiAutoStopRequested

                        if (repeatActive) {
                            lastAutoFolderUrl = ""
                            AppSessionData.aiAutoTaskRunning = true
                            AppSessionData.galleryAiAutoActive = false
                            AppSettingsStore.setAiAutoFolderEnabled(this@BrowserActivity, true)
                            refreshAiAutoUi()
                            ensureBrowserAiCursorVisible("دورة جديدة · التحميل المتكرر مفعّل")
                            val repeatMsg = "اكتملت الدورة (\${record.uploadedCount}/\${record.expectedCount}). التحميل المتكرر مفعّل — جاري بدء الدورة التالية..."
                            refreshImgbbBatchBar(record.uploadedCount, record.expectedCount.coerceAtLeast(1), repeatMsg, true)
                            Toast.makeText(this@BrowserActivity, repeatMsg, Toast.LENGTH_LONG).show()
                            pendingRepeatCycleRunnable?.let { autoTypeHandler.removeCallbacks(it) }
                            val nextCycleTask = Runnable {
                                pendingRepeatCycleRunnable = null
                                if (isFinishing || isDestroyed || aiAutoStopRequested ||
                                    !AppSettingsStore.isRepeatDownloadEnabled(this@BrowserActivity)
                                ) {
                                    return@Runnable
                                }
                                lastAutoFolderUrl = ""
                                val nextPixivTab = tabsState.tabs.firstOrNull {
                                    it.url.contains("pixiv.net", ignoreCase = true) &&
                                        it.url.contains("/artworks/", ignoreCase = true)
                                } ?: tabsState.tabs.firstOrNull { tabSiteKey(it.url) == "pixiv.net" }
                                val targetPixivUrl = when {
                                    returnPixivUrl.contains("pixiv.net", ignoreCase = true) -> returnPixivUrl
                                    nextPixivTab != null -> nextPixivTab.url
                                    else -> ""
                                }
                                if (targetPixivUrl.isNotBlank()) {
                                    if (nextPixivTab != null) {
                                        switchToTab(nextPixivTab.id, targetPixivUrl)
                                    } else {
                                        openUrlInSiteTab(targetPixivUrl)
                                    }
                                    autoTypeHandler.postDelayed({
                                        if (!isFinishing && !aiAutoStopRequested &&
                                            AppSettingsStore.isRepeatDownloadEnabled(this@BrowserActivity)
                                        ) {
                                            val currentActiveUrl = webView.url.orEmpty()
                                            if (currentActiveUrl.contains("pixiv.net", ignoreCase = true) &&
                                                currentActiveUrl.contains("/artworks/", ignoreCase = true)
                                            ) {
                                                schedulePixivAutoGalleryDownload(currentActiveUrl, 1200L)
                                            }
                                        }
                                    }, 1400L)
                                }
                            }
                            pendingRepeatCycleRunnable = nextCycleTask
                            autoTypeHandler.postDelayed(nextCycleTask, 1800L)
                        } else {
                            AppSessionData.aiAutoTaskRunning = false
                            AppSessionData.galleryAiAutoActive = false
                            if (!AppSettingsStore.isRepeatDownloadEnabled(this@BrowserActivity)) {
                                AppSettingsStore.setAiAutoFolderEnabled(this@BrowserActivity, false)
                                AppSettingsStore.setAiAutoImgbbEnabled(this@BrowserActivity, false)
                            }
                            AppSessionData.browserAiAutoActive = AppSettingsStore.isAiAutoCleanEnabled(this@BrowserActivity)
                            refreshAiAutoUi()
                            if (!isCursorPreviewRunning) hideBrowserAiCursor(force = false)
                            val message = when (recordStatus) {
                                "verified" -> "تم رفع الصور والتأكد من ظهور " + record.uploadedCount + " من " + record.expectedCount + " صورة داخل الألبوم بنجاح (توقف بعد دورة واحدة)."
                                "uploaded_unlinked" -> "تم العثور على " + record.uploadedCount + " رابط صورة، لكن لم نستطع تأكيد رابط الألبوم."
                                "partial" -> "تم العثور على " + record.uploadedCount + " رابطًا من أصل " + record.expectedCount + "، لكن لم نؤكد ظهور كل صور الدفعة داخل الألبوم."
                                else -> "وصلنا إلى نهاية مراقبة الرفع، لكن لم يظهر تأكيد فعلي للصور داخل الألبوم."
                            }
                            refreshImgbbBatchBar(
                                record.uploadedCount,
                                record.expectedCount.coerceAtLeast(1),
                                message,
                                true
                            )
                            Toast.makeText(this@BrowserActivity, message, Toast.LENGTH_LONG).show()
                            showFreeimageUploadRecordDialog(record)
                        }
                    }
                    "failed" -> {
                        val failMsg = payload.optString("message").ifBlank { "تعذر تأكيد نتيجة رفع Freeimage." }
                        stopAllAiAutoAndSmartBrainAutomations(
                            disableAllModes = false,
                            reasonMessage = null,
                            keepTopBarError = true
                        )
                        refreshImgbbBatchBar(
                            uploadLinks.size, expected.coerceAtLeast(1),
                            failMsg,
                            true
                        )
                        Toast.makeText(this@BrowserActivity, failMsg, Toast.LENGTH_LONG).show()
                    }
                }
            }
        }
    }

    private fun isPendingFreeimageLocalBatchReady(): Boolean {
        val expected = AppSessionData.pendingFreeimageExpectedCount
        val folderPrefix = "Downloads/"
        val relativeFolder = AppSessionData.pendingFreeimageLocalFolderPath
            .removePrefix(folderPrefix)
            .trim('/')
        return AppSessionData.pendingFreeimageAutoUpload &&
            AppSessionData.pendingFreeimageLocalFolderReady &&
            AppSessionData.pendingFreeimageLocalFolderPath.startsWith(folderPrefix) &&
            relativeFolder.isNotBlank() &&
            relativeFolder != ImageNetworkHelper.DOWNLOADS_ROOT_FOLDER &&
            expected > 0 &&
            AppSessionData.pendingFreeimageSavedCount == expected
    }

    private fun isFreeimageHost(rawUrl: String?): Boolean {
        val host = try { Uri.parse(rawUrl.orEmpty()).host?.lowercase().orEmpty() } catch (_: Exception) { "" }
        return host == "freeimage.host" || host.endsWith(".freeimage.host")
    }

    private fun isImgbbHost(rawUrl: String?): Boolean {
        val host = try { Uri.parse(rawUrl.orEmpty()).host?.lowercase().orEmpty() } catch (_: Exception) { "" }
        return host == "imgbb.com" || host.endsWith(".imgbb.com")
    }

    private fun isAuthGatewayUrl(rawUrl: String?): Boolean {
        val lower = rawUrl.orEmpty().lowercase(Locale.ROOT)
        val host = try { Uri.parse(rawUrl.orEmpty()).host?.lowercase(Locale.ROOT).orEmpty() } catch (_: Exception) { "" }
        return host == "accounts.google.com" ||
            host.endsWith(".accounts.google.com") ||
            host == "accounts.pixiv.net" ||
            host == "oauth.secure.pixiv.net" ||
            lower.contains("/login") ||
            lower.contains("/signup") ||
            lower.contains("/oauth")
    }

    private fun clearExpectedNavigationLock() {
        expectedNavTabId = null
        expectedNavSiteKey = ""
    }

    private fun isStaleCrossSiteCallbackForPendingTabSwitch(url: String?): Boolean {
        val targetTabId = expectedNavTabId ?: return false
        val targetSiteKey = expectedNavSiteKey
        if (targetSiteKey.isBlank()) return false
        if (webViewOwnerTabId != targetTabId || tabsState.activeTabId != targetTabId) return false
        if (url.isNullOrBlank() || url == "about:blank") return false
        if (isAuthGatewayUrl(url)) return false
        val incomingSiteKey = tabSiteKey(url)
        return incomingSiteKey.isNotBlank() && incomingSiteKey != targetSiteKey
    }

    private data class UploadHostLookupResult(
        val url: String,
        val sourceLabel: String
    )

    private fun isFreeimageProfilePath(rawUrl: String?): Boolean {
        val parsed = try { Uri.parse(rawUrl.orEmpty()) } catch (_: Exception) { null } ?: return false
        val host = parsed.host?.lowercase(Locale.ROOT).orEmpty()
        if (host != "freeimage.host" && !host.endsWith(".freeimage.host")) return false
        val path = parsed.path?.trim('/').orEmpty()
        if (path.isBlank() || path.contains('/')) return false
        val seg = path.lowercase(Locale.ROOT)
        val reserved = setOf(
            "", "upload", "explore", "search", "login", "signup", "logout",
            "about", "tos", "privacy", "contact", "page", "settings", "dashboard",
            "account", "api", "plugin", "a", "i", "image", "images", "album", "albums"
        )
        return !reserved.contains(seg)
    }

    private fun maybeSaveFreeimageProfileUrl(rawUrl: String?) {
        if (isFreeimageProfilePath(rawUrl)) {
            AppSettingsStore.setFreeimageProfileUrl(this, rawUrl.orEmpty())
        }
    }

    private fun findExpectedUploadHostCandidate(
        expectedKind: String,
        excludeTabId: String?
    ): UploadHostLookupResult {
        val createAlbumFirst = expectedKind == "freeimage" &&
            (AppSessionData.pendingFreeimageMoveToAlbumMode ||
                (AppSessionData.pendingFreeimageCreateAlbumFirst && !AppSessionData.pendingFreeimageFilesDelivered))
        val isTarget: (String?) -> Boolean = { candidate ->
            when (expectedKind) {
                "imgbb" -> isImgbbHost(candidate) && !isAuthGatewayUrl(candidate)
                else -> isFreeimageHost(candidate) && !isAuthGatewayUrl(candidate)
            }
        }
        val normalizeFreeimageUrl: (String) -> String = { raw ->
            val existingAlbum = AppSessionData.pendingFreeimageExistingAlbumUrl
                .ifBlank { AppSessionData.pendingFreeimageAlbumCreatedUrl }
                .trim()
            if (createAlbumFirst) {
                val savedProfile = AppSettingsStore.getFreeimageProfileUrl(this).trim()
                when {
                    isFreeimageProfilePath(raw) -> raw
                    isFreeimageAlbumUrl(raw) -> raw
                    savedProfile.isNotBlank() -> savedProfile
                    else -> "https://freeimage.host/"
                }
            } else if (isFreeimageAlbumUrl(existingAlbum)) {
                existingAlbum
            } else if (!raw.contains("/upload", ignoreCase = true)) {
                "https://freeimage.host/"
            } else {
                raw
            }
        }
        val preferUrl: (List<String>) -> String? = { urls ->
            if (createAlbumFirst && AppSessionData.pendingFreeimageAlbumSubmitted) {
                urls.firstOrNull { isFreeimageAlbumUrl(it) }
                    ?: urls.firstOrNull { isFreeimageProfilePath(it) }
                    ?: urls.firstOrNull { isTarget(it) && !it.contains("/upload", ignoreCase = true) }
                    ?: urls.firstOrNull { isTarget(it) }
            } else if (createAlbumFirst) {
                urls.firstOrNull { isFreeimageProfilePath(it) }
                    ?: urls.firstOrNull { isTarget(it) && !it.contains("/upload", ignoreCase = true) && !isFreeimageAlbumUrl(it) }
                    ?: urls.firstOrNull { isFreeimageAlbumUrl(it) }
                    ?: urls.firstOrNull { isTarget(it) }
            } else {
                urls.firstOrNull { isFreeimageAlbumUrl(it) }
                    ?: urls.firstOrNull { isTarget(it) && !it.contains("/upload", ignoreCase = true) }
                    ?: urls.firstOrNull { isTarget(it) }
            }
        }

        if (expectedKind == "freeimage" && !createAlbumFirst) {
            val readyAlbum = AppSessionData.pendingFreeimageExistingAlbumUrl
                .ifBlank { AppSessionData.pendingFreeimageAlbumCreatedUrl }
                .trim()
            if (isFreeimageAlbumUrl(readyAlbum)) {
                return UploadHostLookupResult(readyAlbum, "الألبوم الموجود على Freeimage")
            }
        }
        if (createAlbumFirst) {
            val savedProfile = AppSettingsStore.getFreeimageProfileUrl(this).trim()
            if (isFreeimageProfilePath(savedProfile)) {
                return UploadHostLookupResult(savedProfile, "سجل حساب Freeimage")
            }
        }

        // 1. Open tabs other than the hijacked/current tab
        val otherTabUrls = tabsState.tabs
            .filter { it.id != excludeTabId && isTarget(it.url) }
            .map { it.url }
        preferUrl(otherTabUrls)?.let { found ->
            val normalized = if (expectedKind == "freeimage") normalizeFreeimageUrl(found) else found
            return UploadHostLookupResult(normalized, "التبويبات المفتوحة")
        }

        // 2. Browsing history store
        val historyUrls = BrowsingHistoryStore.getAll(this)
            .map { it.url }
            .filter { isTarget(it) }
        preferUrl(historyUrls)?.let { found ->
            val normalized = if (expectedKind == "freeimage") normalizeFreeimageUrl(found) else found
            return UploadHostLookupResult(normalized, "سجل التصفح")
        }

        // 3. Bookmarks store
        val bookmarkUrls = BookmarksStore.getAll(this)
            .map { it.url }
            .filter { isTarget(it) }
        preferUrl(bookmarkUrls)?.let { found ->
            val normalized = if (expectedKind == "freeimage") normalizeFreeimageUrl(found) else found
            return UploadHostLookupResult(normalized, "العلامات المرجعية")
        }

        // 4. Recently closed tabs
        val closedUrls = RecentClosedStore.getAll(this)
            .map { it.url }
            .filter { isTarget(it) }
        preferUrl(closedUrls)?.let { found ->
            val normalized = if (expectedKind == "freeimage") normalizeFreeimageUrl(found) else found
            return UploadHostLookupResult(normalized, "التبويبات المغلقة")
        }

        // 5. Saved provider history / settings
        if (expectedKind == "freeimage") {
            if (createAlbumFirst) {
                return UploadHostLookupResult("https://freeimage.host/", "الصفحة الرئيسية لحساب Freeimage")
            }
            if (FreeimageUploadStore.getAll(this).isNotEmpty()) {
                return UploadHostLookupResult("https://freeimage.host/upload", "سجل رفع Freeimage")
            }
            return UploadHostLookupResult("https://freeimage.host/upload", "البحث المباشر عن Freeimage")
        }
        val savedProfile = AppSettingsStore.getImgbbProfileUrl(this).trim()
        if (isImgbbHost(savedProfile)) {
            return UploadHostLookupResult(savedProfile, "سجل إعدادات ImgBB")
        }
        return UploadHostLookupResult("https://imgbb.com/upload", "البحث المباشر عن ImgBB")
    }

    private fun openRecoveryTabWithoutOverwritingCurrent(
        candidateUrl: String,
        targetSiteKey: String,
        currentHijackedTabId: String
    ) {
        val reusableOtherTab = tabsState.tabs.firstOrNull {
            it.id != currentHijackedTabId && tabSiteKey(it.url) == targetSiteKey
        }
        if (reusableOtherTab != null) {
            switchToTab(reusableOtherTab.id, candidateUrl)
        } else {
            createNewTab(groupId = null, initialUrl = candidateUrl)
        }
    }

    private fun handleUnexpectedSiteDuringUploadAutomation(currentUrl: String?): Boolean {
        val expectsFreeimage = AppSessionData.pendingFreeimageAutoUpload &&
            isPendingFreeimageLocalBatchReady() &&
            !isFreeimageHost(currentUrl)
        val expectsImgbb = !expectsFreeimage &&
            !isImgbbHost(currentUrl) &&
            !isAuthGatewayUrl(currentUrl) &&
            (
                (AppSessionData.pendingImgbbBatchTotal > 0 &&
                    !AppSessionData.pendingImgbbUploadFinished &&
                    (AppSessionData.pendingImgbbBatchUris.isNotEmpty() || AppSessionData.pendingImgbbUploadStarted)) ||
                    AppSessionData.pendingAiAutoCreateImgBBAlbum
                )
        if (!expectsFreeimage && !expectsImgbb) return false

        val expectedKind = if (expectsFreeimage) "freeimage" else "imgbb"
        val expectedHost = if (expectsFreeimage) "freeimage.host" else "imgbb.com"
        val batchKey = if (expectsFreeimage) {
            "fi:" + AppSessionData.pendingFreeimageBatchId
        } else {
            "ib:" + AppSessionData.pendingImgbbBatchFolderTitle + ":" + AppSessionData.pendingImgbbAlbumTitle
        }
        if (batchKey != lastHostRecoveryBatchKey) {
            lastHostRecoveryBatchKey = batchKey
            hostRecoveryAttempts = 0
        }

        val currentTabId = tabsState.activeTabId
        val candidate = findExpectedUploadHostCandidate(expectedKind, currentTabId)
        val facts = JSONObject().apply {
            put("pageUrl", currentUrl.orEmpty())
            put("expectedHost", expectedHost)
            put("autoUpload", true)
            put("recoveryAttempts", hostRecoveryAttempts)
            put("candidateSource", candidate.sourceLabel)
            put("candidateUrl", candidate.url)
        }.toString()
        val decision = try {
            JSONObject(OfoqSmartBrain.decide("recover_upload_host", facts))
        } catch (_: Exception) {
            JSONObject().put("allow", false).put("message", "")
        }

        val doneCount = if (expectsFreeimage) AppSessionData.pendingFreeimageImageUrls.size else 0
        val totalCount = if (expectsFreeimage) {
            AppSessionData.pendingFreeimageExpectedCount.coerceAtLeast(1)
        } else {
            AppSessionData.pendingImgbbBatchTotal.coerceAtLeast(1)
        }

        if (decision.optBoolean("allow", false)) {
            hostRecoveryAttempts++
            val statusMsg = decision.optString("message").ifBlank {
                "Ofoq Smart Brain: تم اكتشاف استبدال موقع الصور؛ جاري فتح تبويب آخر من \${candidate.sourceLabel} لاستكمال الرفع."
            }
            refreshImgbbBatchBar(doneCount, totalCount, statusMsg, true)
            Toast.makeText(this, statusMsg, Toast.LENGTH_LONG).show()
            openRecoveryTabWithoutOverwritingCurrent(
                candidateUrl = candidate.url,
                targetSiteKey = expectedHost,
                currentHijackedTabId = currentTabId
            )
            return true
        }

        val fallbackNotice = if (expectsFreeimage) {
            "Ofoq Smart Brain: لاحظنا أنك انتقلت خارج Freeimage. أوقفنا أي ضغطات تلقائية مؤقتًا؛ ارجع إلى صفحة Freeimage لاستكمال نفس الدفعة."
        } else {
            "Ofoq Smart Brain: لاحظنا أنك انتقلت خارج ImgBB أثناء الأتمتة؛ ارجع إلى صفحة ImgBB أو اضغط إيقاف."
        }
        refreshImgbbBatchBar(doneCount, totalCount, fallbackNotice, true)
        return false
    }

    private fun isFreeimageAlbumUrl(rawUrl: String): Boolean {
        return try {
            val uri = Uri.parse(rawUrl)
            val host = uri.host?.lowercase().orEmpty()
            (host == "freeimage.host" || host.endsWith(".freeimage.host")) &&
                uri.path.orEmpty().startsWith("/a/") &&
                uri.path.orEmpty().trim('/').substringAfterLast('/').isNotBlank()
        } catch (_: Exception) { false }
    }

    private fun isBlockedAdRequest(rawUrl: String): Boolean {
        if (rawUrl.isBlank()) return false
        val uri = try { Uri.parse(rawUrl) } catch (_: Exception) { return false }
        val host = uri.host?.lowercase(Locale.US).orEmpty()
        if (host.isEmpty()) return false
        // Never interfere with artwork CDNs, authentication, or upload targets
        if (host == "i.pximg.net" || host == "accounts.pixiv.net" || host == "oauth.secure.pixiv.net" ||
            host == "imgbb.com" || host.endsWith(".imgbb.com") ||
            host == "freeimage.host" || host.endsWith(".freeimage.host")
        ) return false

        val blockedHosts = listOf(
            "doubleclick.net", "googlesyndication.com", "googleadservices.com", "googletagservices.com",
            "adservice.google.com", "ads.pixiv.net", "pixon.ads-pixiv.net", "imp.pixiv.net", "ads-pixiv.net",
            "taboola.com", "outbrain.com", "criteo.com", "criteo.net", "rubiconproject.com",
            "pubmatic.com", "adnxs.com", "amazon-adsystem.com", "moatads.com", "yieldmo.com",
            "openx.net", "casalemedia.com", "popads.net", "propellerads.com", "adsterra.com",
            "mgid.com", "revcontent.com", "adform.net", "smartadserver.com", "fluct.jp",
            "microad.jp", "geniee.jp", "im-apps.net", "socdm.com", "gssprt.jp", "adingo.jp",
            "yjtag.yahoo.co.jp", "yads.c.yimg.jp", "b92.yahoo.co.jp", "b97.yahoo.co.jp",
            "sp.gmossp-sp.jp", "i-mobile.co.jp", "nend.net", "mediab.jp", "ad-stir.com", "ad-v.jp"
        )
        if (blockedHosts.any { host == it || host.endsWith("." + it) }) return true

        val path = uri.path.orEmpty().lowercase(Locale.US)
        if (host == "pixiv.net" || host.endsWith(".pixiv.net")) {
            if (path.startsWith("/ad/") || path.startsWith("/ads/") || path.contains("/ads-pixiv") ||
                path.contains("/pixon/") || path.contains("/adserver") || path.contains("/banner_ad")
            ) return true
        }
        return false
    }

    private fun injectPixivAdCosmeticHideScript(view: WebView?, pageUrl: String?) {
        if (view == null || pageUrl.isNullOrBlank()) return
        val host = try { Uri.parse(pageUrl).host?.lowercase(Locale.US).orEmpty() } catch (_: Exception) { "" }
        if (host != "pixiv.net" && !host.endsWith(".pixiv.net")) return
        val js = "(function(){try{if(document.getElementById('ofoq-pixiv-ad-hide'))return;var s=document.createElement('style');s.id='ofoq-pixiv-ad-hide';s.textContent='ins.adsbygoogle,[id^=\\\"div-gpt-ad\\\"],[id*=\\\"google_ads\\\"],[id^=\\\"pixon\\\"],iframe[src*=\\\"ads-pixiv\\\"],iframe[src*=\\\"doubleclick\\\"],iframe[src*=\\\"googlesyndication\\\"],iframe[src*=\\\"yads.c.yimg\\\"],iframe[src*=\\\"microad\\\"],iframe[src*=\\\"fluct\\\"],a[href*=\\\"ads-pixiv\\\"],a[href*=\\\"pixon.ads-pixiv\\\"],[data-testid=\\\"ad\\\"],[data-testid=\\\"ad-slot\\\"],[data-ga4-label*=\\\"_ad\\\"]{display:none!important;visibility:hidden!important;height:0!important;max-height:0!important;overflow:hidden!important;}';(document.head||document.documentElement).appendChild(s);}catch(e){}})();"
        view.evaluateJavascript(js, null)
    }

    private fun isAllowedFreeimageImageUrl(rawUrl: String): Boolean {
        return try {
            val uri = Uri.parse(rawUrl)
            val host = uri.host?.lowercase().orEmpty()
            val path = uri.path.orEmpty()
            (uri.scheme == "https" || uri.scheme == "http") &&
                (((host == "freeimage.host" || host.endsWith(".freeimage.host")) &&
                    (path.startsWith("/i/") || path.startsWith("/image/") || path.startsWith("/images/"))) ||
                    (host == "iili.io" && path.length > 1))
        } catch (_: Exception) { false }
    }

    private fun currentUploadProviderLabel(): String {
        val host = try { Uri.parse(webView.url.orEmpty()).host?.lowercase().orEmpty() } catch (_: Exception) { "" }
        return when {
            host == "freeimage.host" || host.endsWith(".freeimage.host") -> "Freeimage"
            host == "imgbb.com" || host.endsWith(".imgbb.com") -> "ImgBB"
            else -> "صفحة الرفع"
        }
    }

    private fun installFreeimageUploadMonitorScript(autoRequestPicker: Boolean = true) {
        if (!isFreeimageHost(webView.url) || !isPendingFreeimageLocalBatchReady()) return
        val resumeState = JSONObject().apply {
            put("batchId", AppSessionData.pendingFreeimageBatchId)
            put("expectedCount", AppSessionData.pendingFreeimageExpectedCount)
            put("fileNames", JSONArray(AppSessionData.pendingFreeimageFileNames))
            put("baselineImageUrls", JSONArray(AppSessionData.pendingFreeimageBaselineImageUrls))
            put("imageUrls", JSONArray(AppSessionData.pendingFreeimageImageUrls))
            put("startedAt", AppSessionData.pendingFreeimageStartedAt)
            put("uploadCompleteAt", AppSessionData.pendingFreeimageUploadCompleteAt)
            put("started", AppSessionData.pendingFreeimageUploadStarted)
            put("autoUpload", AppSessionData.pendingFreeimageAutoUpload)
            put("filesDelivered", AppSessionData.pendingFreeimageFilesDelivered)
            put("albumTitle", AppSessionData.pendingFreeimageAlbumTitle)
            put("albumDescription", AppSessionData.pendingFreeimageAlbumDescription)
            put("albumCreatedUrl", AppSessionData.pendingFreeimageAlbumCreatedUrl.ifBlank { AppSessionData.pendingFreeimageExistingAlbumUrl })
            put("autoRequestPicker", autoRequestPicker)
        }
        val script = "window.__ofoqFreeimageResume = \$resumeState;\\n" + smartCursorJsPrelude() + "\\n" + """
(function() {
  try {
    var host = (location.hostname || '').toLowerCase();
    if (host !== 'freeimage.host' && host.indexOf('.freeimage.host') === -1) return;
    if (window.__ofoqFreeimageMonitorInstalled) {
      if (window.__ofoqFreeimageUploadState && window.__ofoqFreeimageResume) {
        var rUpd = window.__ofoqFreeimageResume;
        if (rUpd.albumCreatedUrl) window.__ofoqFreeimageUploadState.expectedAlbumUrl = String(rUpd.albumCreatedUrl);
        if (rUpd.filesDelivered) window.__ofoqFreeimageUploadState.filesDelivered = true;
      }
      return;
    }
    window.__ofoqFreeimageMonitorInstalled = true;
    window.__ofoqFreeimageMonitorStop = false;
    var resume = window.__ofoqFreeimageResume || {};
    var state = {
      batchId: resume.batchId || ('freeimage_' + Date.now() + '_' + Math.floor(Math.random() * 100000)),
      expected: Number(resume.expectedCount || 0),
      requiredExpected: Number(resume.expectedCount || 0),
      fileNames: Array.isArray(resume.fileNames) ? resume.fileNames : [],
      baseline: Array.isArray(resume.baselineImageUrls) ? resume.baselineImageUrls : [],
      discoveredLinks: Array.isArray(resume.imageUrls) ? resume.imageUrls : [],
      started: !!resume.started,
      autoUpload: !!resume.autoUpload,
      filesDelivered: !!resume.filesDelivered,
      autoRequestPicker: resume.autoRequestPicker !== false,
      albumTitle: String(resume.albumTitle || ''),
      albumDescription: String(resume.albumDescription || ''),
      expectedAlbumUrl: String(resume.albumCreatedUrl || ''),
      fileChooserRequested: false,
      autoUploadButtonClicked: false,
      albumCreateClicked: false,
      albumViewClicked: false,
      startedAt: Number(resume.startedAt || 0),
      uploadTriggeredAt: 0,
      zeroProgressSince: 0,
      lastPercent: -1, lastProgressAt: 0, completionAt: 0, finalized: false,
      uploadCompleteAt: Number(resume.uploadCompleteAt || 0),
      albumObservedAt: 0, waitingAlbumNotifiedAt: 0, errorObservedAt: 0,
      pollScheduled: false,
      uploadClickAttempts: 0, uploadClickObserved: false,
      albumCreateClickAttempts: 0, albumCreateClickObserved: false,
      lastSmartStage: ''
    };
    window.__ofoqFreeimageUploadState = state;

    function schedulePoll(delay) {
      if (state.pollScheduled || (!state.started && !state.uploadTriggeredAt) || state.finalized || window.__ofoqFreeimageMonitorStop) return;
      state.pollScheduled = true;
      setTimeout(function() {
        state.pollScheduled = false;
        pollUploadState();
      }, delay);
    }

    function pageText() {
      return (document.body && (document.body.innerText || document.body.textContent) || '')
        .replace(/\\s+/g, ' ').trim();
    }
    function currentAlbumUrl() {
      try {
        var u = new URL(location.href);
        return /^\\/a\\/[^/]+/i.test(u.pathname) ? u.href.split('#')[0] : '';
      } catch (e) { return ''; }
    }
    function albumTitle() {
      var h = document.querySelector('h1');
      var pageTitle = h && (h.innerText || h.textContent) || document.title || '';
      var t = currentAlbumUrl() ? pageTitle : (state.albumTitle || pageTitle);
      return String(t).replace(/\\s+/g, ' ').trim().slice(0, 120);
    }
    function normalizeImgUrl(raw) {
      try {
        var u = new URL(String(raw), location.href);
        var h = u.hostname.toLowerCase();
        var p = u.pathname || '';
        if ((h === 'freeimage.host' || h.endsWith('.freeimage.host')) &&
            (/^\\/i\\/[^/]+/i.test(p) || /^\\/image\\/[^/]+/i.test(p))) {
          u.hash = '';
          return { kind: 'viewer', url: u.href };
        }
        if (((h === 'freeimage.host' || h.endsWith('.freeimage.host')) && /^\\/images\\/.+/i.test(p)) ||
            (h === 'iili.io' && p.length > 1)) {
          u.hash = '';
          return { kind: 'direct', url: u.href };
        }
      } catch (e) {}
      return null;
    }
    function isInsideUploadBoxOrChrome(el) {
      return !!(el && el.closest && el.closest(
        '#anywhere-upload,.anywhere-upload,.upload-box,[data-content="anywhere-upload"],' +
        '#top-bar,.top-bar,#top-bar-menu-full,.top-bar-menu-full,[data-content="top-bar-menu-full"],header,nav'
      ));
    }
    function isUploadModalStillOpen() {
      var modal = document.querySelector('#anywhere-upload,.anywhere-upload,[data-content="anywhere-upload"]');
      if (!modal) return false;
      var style = window.getComputedStyle ? window.getComputedStyle(modal) : null;
      if (!style || style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
      var rect = modal.getBoundingClientRect();
      return rect.width > 40 && rect.height > 40;
    }
    function collectImageLinks() {
      var viewerLinks = [];
      var directLinks = [];
      Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function(a) {
        var item = normalizeImgUrl(a.href);
        if (item && item.kind === 'viewer') viewerLinks.push(item.url);
        else if (item && item.kind === 'direct') directLinks.push(item.url);
      });
      if (viewerLinks.length) return Array.from(new Set(viewerLinks));
      Array.prototype.forEach.call(document.querySelectorAll('img[src],img[data-src],img[data-original]'), function(img) {
        var item = normalizeImgUrl(img.getAttribute('data-original') || img.getAttribute('data-src') || img.currentSrc || img.src);
        if (item && item.kind === 'direct') directLinks.push(item.url);
      });
      return Array.from(new Set(directLinks));
    }
    function collectAlbumListingLinks() {
      if (!currentAlbumUrl()) return [];
      var albumContainer = document.querySelector(
        '#content-listing-tabs,.content-listing,[data-content="list-items"],#list-items,main'
      ) || document.body || document.documentElement;
      if (!albumContainer) return [];
      var viewerLinks = [];
      var directLinks = [];
      var itemCards = Array.prototype.slice.call(albumContainer.querySelectorAll('.list-item,[data-type="image"]'));
      var scopeNodes = itemCards.length ? itemCards : [albumContainer];
      scopeNodes.forEach(function(scope) {
        if (isInsideUploadBoxOrChrome(scope)) return;
        Array.prototype.forEach.call(scope.querySelectorAll('a[href]'), function(a) {
          if (isInsideUploadBoxOrChrome(a)) return;
          var rect = a.getBoundingClientRect();
          if (rect.width <= 4 || rect.height <= 4) return;
          var img = a.querySelector('img') || (scope !== albumContainer ? scope.querySelector('img') : null);
          if (img) {
            var style = window.getComputedStyle ? window.getComputedStyle(img) : null;
            if (style && (style.display === 'none' || style.visibility === 'hidden')) return;
          }
          var item = normalizeImgUrl(a.href);
          if (item && item.kind === 'viewer') viewerLinks.push(item.url);
          else if (item && item.kind === 'direct') directLinks.push(item.url);
        });
      });
      if (viewerLinks.length) return Array.from(new Set(viewerLinks));
      scopeNodes.forEach(function(scope) {
        if (isInsideUploadBoxOrChrome(scope)) return;
        Array.prototype.forEach.call(scope.querySelectorAll('img[src],img[data-src],img[data-original]'), function(img) {
          if (isInsideUploadBoxOrChrome(img)) return;
          var rect = img.getBoundingClientRect();
          if (rect.width <= 12 || rect.height <= 12) return;
          if (img.complete && img.naturalWidth === 0) return;
          var item = normalizeImgUrl(img.getAttribute('data-original') || img.getAttribute('data-src') || img.currentSrc || img.src);
          if (item && item.kind === 'direct') directLinks.push(item.url);
        });
      });
      return Array.from(new Set(directLinks));
    }
    function failedFileNames() {
      var names = state.fileNames || [];
      if (!names.length) return [];
      var nodes = Array.prototype.slice.call(document.querySelectorAll(
        '[class*="error"],[class*="fail"],[data-status="error"],[aria-invalid="true"]'
      ));
      return names.filter(function(name) {
        return nodes.some(function(node) {
          var nodeText = (node.innerText || node.textContent || '') + ' ' + (node.className || '');
          return nodeText.toLowerCase().indexOf(String(name).toLowerCase()) !== -1;
        });
      });
    }
    function send(event, extra) {
      var payload = Object.assign({
        event: event,
        batchId: state.batchId,
        expectedCount: state.expected,
        fileNames: state.fileNames || [],
        baselineImageUrls: state.baseline || [],
        imageUrls: state.discoveredLinks || [],
        albumUrl: currentAlbumUrl(),
        albumTitle: albumTitle(),
        albumDescription: state.albumDescription
      }, extra || {});
      try {
        if (window.OfoqBridge && window.OfoqBridge.onFreeimageUploadStatus) {
          window.OfoqBridge.onFreeimageUploadStatus(JSON.stringify(payload));
        }
      } catch (e) {}
    }
    function selectedFileCount() {
      var total = 0;
      Array.prototype.forEach.call(document.querySelectorAll('input[type="file"]'), function(input) {
        total += (input.files || []).length;
      });
      return total;
    }
    function askSmartBrainDecision(action, extraFacts) {
      var facts = Object.assign({
        pageUrl: location.href,
        autoUpload: !!state.autoUpload,
        uploadStarted: !!state.started,
        expectedCount: Number(state.expected || 0),
        selectedCount: selectedFileCount(),
        uploadedCount: (state.discoveredLinks || []).length,
        retryCount: 0,
        albumDetected: !!currentAlbumUrl(),
        clickObserved: false,
        buttonVisible: false,
        buttonEnabled: false,
        nameFieldReady: false
      }, extraFacts || {});
      try {
        if (!window.OfoqBridge || typeof window.OfoqBridge.askSmartBrainDecision !== 'function') {
          return { allow: false, message: 'العقل الذكي غير متاح حاليًا؛ أوقفنا المحاولة بدل التخمين.' };
        }
        return JSON.parse(window.OfoqBridge.askSmartBrainDecision(action, JSON.stringify(facts)) || '{}');
      } catch (e) {
        return { allow: false, message: 'تعذر التحقق من أمان إعادة المحاولة؛ أوقفنا التنفيذ.' };
      }
    }
    function smartStatus(stage, message) {
      if (state.lastSmartStage === stage) return;
      state.lastSmartStage = stage;
      send('brain_status', {
        brainStage: stage,
        message: 'Ofoq Smart Brain: ' + message
      });
    }
    smartStatus('observing', 'يفحص صفحة Freeimage ويحدد الخطوة الآمنة التالية.');
    function captureSelectedFiles(input) {
      var files = Array.prototype.slice.call((input && input.files) || []);
      if (!files.length) return;
      if (state.autoUpload && state.requiredExpected > 0 && files.length !== state.requiredExpected) {
        removeFileChooserFallback();
        state.expected = files.length;
        state.fileNames = files.map(function(file) { return file.name || ''; });
        state.finalized = true;
        send('failed', {
          message: 'Freeimage استقبل ' + files.length + ' ملفًا فقط من أصل ' +
            state.requiredExpected + '. أوقفنا الرفع حتى لا تُرسل دفعة ناقصة.'
        });
        return;
      }
      removeFileChooserFallback();
      state.fileChooserRequested = true;
      state.expected = files.length;
      state.fileNames = files.map(function(file) { return file.name || ''; });
      state.filesDelivered = true;
      smartStatus('files_selected', 'تأكد من اختيار ' + files.length + ' ملفًا، وسيقارن العدد قبل الرفع.');
      if (!/^ofoq_ai_auto_/.test(state.batchId || '')) {
        state.batchId = 'freeimage_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
      }
      state.started = false;
      state.finalized = false;
      state.discoveredLinks = [];
      state.startedAt = 0;
      state.completionAt = 0;
      state.pollScheduled = false;
      window.__ofoqFreeimageMonitorStop = false;
      state.uploadCompleteAt = 0;
      state.albumObservedAt = 0;
      state.waitingAlbumNotifiedAt = 0;
      state.errorObservedAt = 0;
      state.baseline = collectImageLinks();
      send('selected', { fileNames: state.fileNames });
      if (state.autoUpload) {
        setTimeout(function() { tryClickUploadButton(0); }, 750);
      }
    }
    document.addEventListener('change', function(event) {
      var target = event.target;
      if (target && target.tagName === 'INPUT' && String(target.type).toLowerCase() === 'file') {
        captureSelectedFiles(target);
      }
    }, true);
    function isInsideHeaderOrMenu(el) {
      return !!(el && el.closest && el.closest(
        '#top-bar,.top-bar,#top-bar-menu-full,.top-bar-menu-full,[data-content="top-bar-menu-full"],header,nav,.menu-box'
      ));
    }
    function isForbiddenUploadControl(el) {
      if (!el) return true;
      if (window.__ofoqIsForbiddenCloseOrReset && window.__ofoqIsForbiddenCloseOrReset(el)) return true;
      if (el.closest && el.closest('.upload-box-heading,[data-action*="close"],[data-action*="reset"],[data-action*="cancel"],[data-action*="clear"]')) {
        return true;
      }
      var selfMeta = [
        el.innerText || el.textContent || '', el.value || '',
        el.getAttribute ? (el.getAttribute('aria-label') || '') : '',
        el.getAttribute ? (el.getAttribute('title') || '') : '',
        el.getAttribute ? (el.getAttribute('data-action') || '') : '',
        el.className || '', el.id || ''
      ].join(' ').toLowerCase().replace(/\\s+/g, ' ').trim();
      if (/(close|reset|cancel|clear|browse|select|delete|remove|edit|إغلاق|اغلاق|إعادة\\s*تعيين|اعادة\\s*تعيين|إلغاء|الغاء|تفريغ|مسح|استعرض|اختر|حذف|تحرير)/i.test(selfMeta)) {
        return true;
      }
      var cur = el.parentElement;
      for (var i = 1; cur && i < 3; i++) {
        var ancestorAction = String((cur.getAttribute && cur.getAttribute('data-action')) || '').toLowerCase();
        var ancestorMeta = [ancestorAction, cur.className || '', cur.id || ''].join(' ').toLowerCase();
        if (/(close-upload|reset-upload|cancel-upload|clear-upload|upload-box-close|upload-box-reset|upload-box-heading)/i.test(ancestorMeta)) {
          return true;
        }
        cur = cur.parentElement;
      }
      return false;
    }
    function isUploadButton(el) {
      if (!el || isInsideHeaderOrMenu(el) || isForbiddenUploadControl(el)) return false;
      var inUploadBox = !!(el.closest && el.closest('#anywhere-upload,.anywhere-upload,.upload-box,[data-content="anywhere-upload"]'));
      if (!inUploadBox) return false;
      var act = String((el.getAttribute && el.getAttribute('data-action')) || '').trim().toLowerCase();
      if (act && act !== 'upload' && act !== 'start-upload' && act !== 'anywhere-upload-submit') return false;
      var textOnly = String(el.innerText || el.textContent || el.value || '').replace(/\\s+/g, ' ').trim();
      var titleMeta = String((el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title'))) || '').replace(/\\s+/g, ' ').trim();
      var lbl = (textOnly || titleMeta).toLowerCase();
      return /^(upload|upload\\s*files|upload\\s*images|start\\s*upload|رفع|رفع\\s*الصور|رفع\\s*الملفات|بدء\\s*الرفع)$/i.test(lbl) ||
        (act === 'upload' && /(upload|رفع)/i.test(lbl || act));
    }
    function hasLayoutBoxForUpload(el) {
      if (!el || !el.getBoundingClientRect || !document.body || !document.body.contains(el)) return false;
      var cur = el;
      while (cur && cur.nodeType === 1) {
        var st = window.getComputedStyle ? window.getComputedStyle(cur) : null;
        if (st && (st.display === 'none' || st.visibility === 'hidden' || st.visibility === 'collapse' || parseFloat(st.opacity || '1') <= 0.02)) {
          return false;
        }
        cur = cur.parentElement;
      }
      var r = el.getBoundingClientRect();
      return r.width >= 20 && r.height >= 20;
    }
    function findSubmitUploadButton() {
      var uploadRoot = document.querySelector('#anywhere-upload,.anywhere-upload,.upload-box,[data-content="anywhere-upload"]');
      if (!uploadRoot) return null;
      var explicitSelectors = [
        '#anywhere-upload-submit button[data-action="upload"]',
        '#anywhere-upload-submit button',
        '#anywhere-upload-submit input[type="submit"]',
        '.anywhere-upload-submit',
        'button[data-action="upload"]'
      ];
      for (var s = 0; s < explicitSelectors.length; s++) {
        var nodes = Array.prototype.slice.call(uploadRoot.querySelectorAll(explicitSelectors[s]));
        var foundExplicit = nodes.find(function(el) {
          return hasLayoutBoxForUpload(el) && !el.disabled &&
            el.getAttribute('aria-disabled') !== 'true' && isUploadButton(el);
        });
        if (foundExplicit) return foundExplicit;
      }
      var allBtns = Array.prototype.slice.call(uploadRoot.querySelectorAll('button,input[type="submit"],input[type="button"],a,[role="button"]'));
      return allBtns.find(function(el) {
        return hasLayoutBoxForUpload(el) && !el.disabled &&
          el.getAttribute('aria-disabled') !== 'true' && isUploadButton(el);
      }) || null;
    }
    function hasQueuedUploadPreviewVisible() {
      var uploadRoot = document.querySelector('#anywhere-upload,.anywhere-upload,.upload-box,[data-content="anywhere-upload"]');
      if (!uploadRoot) return false;
      var queueItems = Array.prototype.slice.call(uploadRoot.querySelectorAll(
        '#anywhere-upload-queue li,.queue-item,.upload-queue-item,[data-type="image"],#anywhere-upload-queue .image-preview,#anywhere-upload-queue img'
      ));
      var visibleQueue = queueItems.some(function(el) { return hasLayoutBoxForUpload(el); });
      if (visibleQueue) return true;
      var inputs = Array.prototype.slice.call(uploadRoot.querySelectorAll('input[type="file"]'));
      var fileCount = 0;
      inputs.forEach(function(inp) { fileCount += (inp.files || []).length; });
      if (fileCount <= 0) return false;
      var thumbs = Array.prototype.slice.call(uploadRoot.querySelectorAll('img,canvas')).filter(function(el) {
        if (!hasLayoutBoxForUpload(el)) return false;
        var r = el.getBoundingClientRect();
        return r.width >= 32 && r.height >= 32;
      });
      return thumbs.length > 0;
    }
    function ensureTargetAlbumSelectedInUploadBox() {
      var uploadRoot = document.querySelector('#anywhere-upload,.anywhere-upload,.upload-box,[data-content="anywhere-upload"]') || document;
      var albumSelect = uploadRoot.querySelector('select[name*="album"],select[id*="album"],select[name*="upload-album"]');
      var refAlbumUrl = currentAlbumUrl() || state.expectedAlbumUrl || '';
      var targetId = '';
      var match = refAlbumUrl.match(/\\/a\\/([^/?#]+)/i);
      if (match && match[1]) targetId = match[1].toLowerCase();
      var targetTitle = String(state.albumTitle || '').trim().toLowerCase();
      if (!albumSelect) {
        return !!(targetId && currentAlbumUrl() && currentAlbumUrl().toLowerCase().indexOf(targetId) !== -1) || !state.expectedAlbumUrl;
      }
      var options = Array.prototype.slice.call(albumSelect.options || []);
      var chosen = options.find(function(opt) {
        var val = String(opt.value || '').toLowerCase();
        var txt = String(opt.text || '').trim().toLowerCase();
        if (targetId && val && val.indexOf(targetId) !== -1) return true;
        return !!(targetTitle && txt && txt.indexOf(targetTitle) !== -1);
      });
      if (chosen) {
        if (albumSelect.selectedIndex !== chosen.index) {
          albumSelect.value = chosen.value;
          albumSelect.selectedIndex = chosen.index;
          albumSelect.dispatchEvent(new Event('input', { bubbles: true }));
          albumSelect.dispatchEvent(new Event('change', { bubbles: true }));
          try { if (window.jQuery) window.jQuery(albumSelect).trigger('change'); } catch (e) {}
        }
        return true;
      }
      return !!(targetId && currentAlbumUrl() && currentAlbumUrl().toLowerCase().indexOf(targetId) !== -1);
    }
    function isButtonFullyVisibleInViewport(el) {
      if (!el || !el.getBoundingClientRect) return false;
      var r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 20) return false;
      var vv = window.visualViewport;
      var vLeft = vv ? (vv.offsetLeft || 0) : 0;
      var vTop = vv ? (vv.offsetTop || 0) : 0;
      var vw = Math.max(1, vv && vv.width ? vv.width : (window.innerWidth || 360));
      var vh = Math.max(1, vv && vv.height ? vv.height : (window.innerHeight || 640));
      return r.top >= vTop + 68 && r.bottom <= vTop + vh - 16 && r.left >= vLeft + 4 && r.right <= vLeft + vw - 4;
    }
    function scrollUploadButtonIntoFullView(button, pass, onReady) {
      if (window.__ofoqFreeimageMonitorStop || state.finalized) return;
      if (!button || !document.body.contains(button)) {
        onReady(false, 'اختفى زر «رفع» قبل إتمام التمرير إليه.');
        return;
      }
      if (isButtonFullyVisibleInViewport(button)) {
        var descOk = window.__ofoqDescribeElementPoint ? window.__ofoqDescribeElementPoint(button) : { visible: true };
        if (descOk && descOk.visible) {
          onReady(true, '');
          return;
        }
      }
      if (pass >= 6) {
        var finalDesc = window.__ofoqDescribeElementPoint ? window.__ofoqDescribeElementPoint(button) : { visible: false, reason: 'زر «رفع» غير ظاهر بالكامل بعد التمرير لأسفل.' };
        onReady(!!(finalDesc && finalDesc.visible), (finalDesc && finalDesc.reason) || 'زر «رفع» غير ظاهر بالكامل بعد التمرير لأسفل.');
        return;
      }
      try {
        var cur = button.parentElement;
        while (cur && cur !== document.body) {
          if (cur.scrollHeight > cur.clientHeight + 8) {
            var cr = cur.getBoundingClientRect();
            var br = button.getBoundingClientRect();
            if (br.bottom > cr.bottom - 12 || br.top < cr.top + 12) {
              cur.scrollTop += (br.top - cr.top) - Math.max(40, (cr.height - br.height) / 2);
            }
          }
          cur = cur.parentElement;
        }
        button.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
        var vv = window.visualViewport;
        var vTop = vv ? (vv.offsetTop || 0) : 0;
        var vh = Math.max(1, vv && vv.height ? vv.height : (window.innerHeight || 640));
        var rAfter = button.getBoundingClientRect();
        if (rAfter.bottom > vTop + vh - 16) {
          window.scrollBy(0, (rAfter.bottom - (vTop + vh - 24)));
        } else if (rAfter.top < vTop + 68) {
          window.scrollBy(0, (rAfter.top - (vTop + 76)));
        }
      } catch (e) {}
      setTimeout(function() {
        scrollUploadButtonIntoFullView(button, pass + 1, onReady);
      }, 240);
    }
    function isVisible(el) {
      if (!el) return false;
      if (window.__ofoqDescribeElementPoint) {
        return !!window.__ofoqDescribeElementPoint(el).visible;
      }
      var style = window.getComputedStyle ? window.getComputedStyle(el) : null;
      return !!(el.getClientRects().length && (!style || (style.display !== 'none' && style.visibility !== 'hidden')));
    }
    function isUploadActuallyInProgressText(txt) {
      return /(uploading\\s+\\d+\\s+images?|يتم رفع\\s*\\d+|جار[ٍي]? رفع)/i.test(txt);
    }
    function getUploadProgressBarPercent() {
      var uploadRoot = document.querySelector('#anywhere-upload,.anywhere-upload,.upload-box,[data-content="anywhere-upload"]');
      if (!uploadRoot) return 0;
      var bars = Array.prototype.slice.call(uploadRoot.querySelectorAll('[role="progressbar"],.progress-bar,[data-percent]'));
      var best = 0;
      bars.forEach(function(b) {
        var av = Number(b.getAttribute('aria-valuenow') || b.getAttribute('data-percent') || 0);
        if (!isNaN(av) && av > best) best = av;
        if (b.style && b.style.width && b.style.width.indexOf('%') !== -1) {
          var w = parseFloat(b.style.width);
          if (!isNaN(w) && w > best) best = w;
        }
      });
      return Math.min(100, Math.round(best));
    }
    function tryClickUploadButton(attempt) {
      if (!state.autoUpload || state.autoUploadButtonClicked || state.started ||
          state.finalized || window.__ofoqFreeimageMonitorStop) return;
      if (selectedFileCount() === 0 && attempt >= 4) {
        state.finalized = true;
        window.__ofoqFreeimageMonitorStop = true;
        send('failed', {
          message: 'اختفت الصور المحددة من نموذج الرفع قبل الضغط على «رفع» — تم إيقاف الأتمتة.'
        });
        return;
      }
      var previewReady = hasQueuedUploadPreviewVisible();
      var albumReady = ensureTargetAlbumSelectedInUploadBox();
      if ((!previewReady || !albumReady) && attempt < 22) {
        setTimeout(function() { tryClickUploadButton(attempt + 1); }, 550);
        return;
      }
      if (!previewReady) {
        state.finalized = true;
        window.__ofoqFreeimageMonitorStop = true;
        send('failed', {
          message: 'لم تظهر معاينة الصورة في قائمة الرفع على Freeimage — تم إيقاف الأتمتة.'
        });
        return;
      }
      if (!albumReady) {
        state.finalized = true;
        window.__ofoqFreeimageMonitorStop = true;
        send('failed', {
          message: 'تعذر تحديد الألبوم الصحيح داخل نموذج الرفع قبل الضغط على «رفع».'
        });
        return;
      }
      var txtNow = pageText();
      var activeCheck = isUploadActuallyInProgressText(txtNow) || getUploadProgressBarPercent() > 0;
      if (activeCheck) {
        state.started = true;
        if (!state.startedAt) state.startedAt = Date.now();
        if (!state.uploadTriggeredAt) state.uploadTriggeredAt = state.startedAt;
        send('uploading', { percent: getUploadProgressBarPercent(), message: 'بدأ رفع الصور على Freeimage.' });
        schedulePoll(400);
        return;
      }
      var button = findSubmitUploadButton();
      if (button) {
        state.autoUploadButtonClicked = true;
        smartStatus('scrolling_upload_button', 'ظهرت الصورة وتحدد الألبوم؛ جاري التمرير لأسفل حتى يظهر زر «رفع» بالكامل.');
        scrollUploadButtonIntoFullView(button, 0, function(scrollOk, scrollReason) {
          if (state.finalized || window.__ofoqFreeimageMonitorStop) return;
          if (!scrollOk) {
            state.finalized = true;
            window.__ofoqFreeimageMonitorStop = true;
            send('failed', {
              message: scrollReason || 'تعذر إظهار زر «رفع» بالكامل تحت رأس السهم بعد التمرير لأسفل.'
            });
            return;
          }
          if (isForbiddenUploadControl(button)) {
            state.finalized = true;
            window.__ofoqFreeimageMonitorStop = true;
            send('failed', {
              message: 'تم حظر النقر لأن العنصر يخص «إغلاق» أو «إعادة تعيين» وليس زر «رفع».'
            });
            return;
          }
          var uploadRetryCount = state.uploadClickAttempts;
          state.uploadClickObserved = false;
          smartStatus('checking_upload_button', 'تم التمرير لزر «رفع» وتأكيده تحت رأس السهم؛ جاري النقر.');
          var doClickUpload = function(tapped, tapReason) {
            if (!tapped) {
              state.finalized = true;
              window.__ofoqFreeimageMonitorStop = true;
              send('failed', {
                message: tapReason || 'لم يتم النقر لأن العنصر تحت رأس السهم لم يكن زر «رفع» المطلوب.'
              });
              return;
            }
            if (!state.uploadTriggeredAt) state.uploadTriggeredAt = Date.now();
            if (!state.zeroProgressSince) state.zeroProgressSince = state.uploadTriggeredAt;
            schedulePoll(600);
            setTimeout(function() {
              if (state.started || state.finalized || !state.autoUpload || window.__ofoqFreeimageMonitorStop) return;
              if (!state.uploadClickObserved) {
                var decision = askSmartBrainDecision('retry_upload_click', {
                  retryCount: uploadRetryCount,
                  selectedCount: selectedFileCount(),
                  buttonVisible: isVisible(button),
                  buttonEnabled: !button.disabled && button.getAttribute('aria-disabled') !== 'true'
                });
                if (decision.allow) {
                  state.autoUploadButtonClicked = false;
                  state.uploadClickAttempts += 1;
                  smartStatus('recover_upload_click', decision.message || 'يعيد التحقق من زر الرفع مرة واحدة.');
                  tryClickUploadButton(attempt);
                } else {
                  state.finalized = true;
                  window.__ofoqFreeimageMonitorStop = true;
                  send('failed', {
                    message: decision.message || 'لم يبدأ الرفع بعد النقر على زر «رفع»؛ تم إيقاف الأتمتة.'
                  });
                }
              }
            }, 1800);
          };
          if (window.__ofoqCursorTapElement) {
            window.__ofoqCursorTapElement(button, 'نقر · رفع', doClickUpload, { noFallbackClick: true });
          } else {
            doClickUpload(false, 'الماوس الذكي غير متاح لتنفيذ النقرة.');
          }
        });
        return;
      }
      if (attempt < 20) setTimeout(function() { tryClickUploadButton(attempt + 1); }, 650);
      else {
        state.finalized = true;
        window.__ofoqFreeimageMonitorStop = true;
        send('failed', {
          message: 'تم تسليم الصور وتحديد الألبوم، لكن لم يظهر زر «رفع» في النموذج.'
        });
      }
    }
    function findAlbumField(kind) {
      var candidates = Array.prototype.slice.call(document.querySelectorAll('input:not([type="hidden"]),textarea'));
      return candidates.find(function(el) {
        var parts = [
          el.getAttribute('name') || '', el.id || '', el.getAttribute('placeholder') || '',
          el.getAttribute('aria-label') || '',
          Array.prototype.map.call(el.labels || [], function(label) { return label.innerText || label.textContent || ''; }).join(' '),
          el.previousElementSibling ? (el.previousElementSibling.innerText || el.previousElementSibling.textContent || '') : ''
        ].join(' ').toLowerCase();
        if (kind === 'name') return /album[ _-]*(name|title)|name[ _-]*album|اسم الألبوم/i.test(parts);
        return /album[ _-]*(description|desc)|description[ _-]*album|وصف الألبوم/i.test(parts);
      });
    }
    function setNativeFieldValue(el, value) {
      if (!el) return;
      var proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      var setter = Object.getOwnPropertyDescriptor(proto, 'value');
      if (setter && setter.set) setter.set.call(el, value);
      else el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function tryCreateAlbum() {
      if (!state.autoUpload || state.albumCreateClicked || !state.albumTitle) return false;
      var nameField = findAlbumField('name');
      if (!nameField || !isVisible(nameField)) return false;
      setNativeFieldValue(nameField, state.albumTitle);
      var descriptionField = findAlbumField('description');
      if (descriptionField && isVisible(descriptionField) && state.albumDescription) {
        setNativeFieldValue(descriptionField, state.albumDescription);
      }
      var buttons = Array.prototype.slice.call(document.querySelectorAll(
        'button,input[type="submit"],input[type="button"],a,[role="button"]'
      ));
      var createButton = buttons.find(function(el) {
        if (!isVisible(el)) return false;
        var label = [el.innerText || el.textContent || '', el.value || '',
          el.getAttribute('aria-label') || '', el.getAttribute('title') || ''
        ].join(' ').replace(/\\s+/g, ' ').trim();
        return /create album|إنشاء ألبوم/i.test(label);
      });
      if (!createButton && nameField.form) {
        createButton = nameField.form.querySelector('button[type="submit"],input[type="submit"]');
      }
      if (!createButton || !isVisible(createButton) || createButton.disabled ||
          createButton.getAttribute('aria-disabled') === 'true') return false;
      createButton.setAttribute('data-ofoq-smart-brain-create', 'true');
      state.albumCreateClicked = true;
      state.albumCreateClickObserved = false;
      var albumRetryCount = state.albumCreateClickAttempts;
      state.albumCreateClickAttempts += 1;
      smartStatus('creating_album', 'تأكد من اكتمال الصور واسم الألبوم؛ يحاول إرسال أمر الإنشاء.');
      send('album_creating', {
        message: 'اكتمل رفع كل الصور. AI Auto يملأ اسم الألبوم ويحاول إنشاءه الآن.'
      });
      setTimeout(function() {
        var afterCreateClick = function() {
          setTimeout(function() {
            if (state.albumCreateClickObserved || currentAlbumUrl() || state.finalized) return;
            var decision = askSmartBrainDecision('retry_album_click', {
              retryCount: albumRetryCount,
              uploadedCount: (state.discoveredLinks || []).length,
              selectedCount: state.expected,
              albumDetected: !!currentAlbumUrl(),
              clickObserved: state.albumCreateClickObserved,
              nameFieldReady: !!(nameField && isVisible(nameField)),
              buttonVisible: isVisible(createButton),
              buttonEnabled: !createButton.disabled && createButton.getAttribute('aria-disabled') !== 'true'
            });
            if (decision.allow) {
              state.albumCreateClicked = false;
              smartStatus('recover_album_click', decision.message || 'يعيد فحص زر إنشاء الألبوم مرة واحدة.');
              tryCreateAlbum();
            } else {
              smartStatus('album_click_paused', decision.message || 'لم يتم تأكيد إرسال أمر إنشاء الألبوم؛ لن يكرر الضغط.');
            }
          }, 900);
        };
        if (window.__ofoqCursorTapElement) {
          window.__ofoqCursorTapElement(createButton, 'نقر · إنشاء الألبوم', afterCreateClick);
        } else {
          afterCreateClick();
        }
      }, 300);
      return true;
    }
    function removeFileChooserFallback() {
      var existing = document.getElementById('__ofoq_smart_brain_file_picker');
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    }
    function findFreeimageFileInput() {
      var inputs = Array.prototype.slice.call(document.querySelectorAll('input[type="file"]'));
      return inputs.find(function(el) { return !!el.multiple; }) || inputs[0] || null;
    }
    function showFileChooserFallback() {
      if (!state.autoUpload || state.filesDelivered || state.started || state.finalized ||
          window.__ofoqFreeimageMonitorStop ||
          document.getElementById('__ofoq_smart_brain_file_picker')) return;

      var panel = document.createElement('div');
      panel.id = '__ofoq_smart_brain_file_picker';
      panel.style.cssText = [
        'position:fixed',
        'left:16px',
        'right:16px',
        'bottom:calc(env(safe-area-inset-bottom, 0px) + 154px)',
        'z-index:2147483647',
        'direction:rtl',
        'text-align:center',
        'font-family:Arial,sans-serif',
        'padding:0',
        'margin:0',
        'pointer-events:auto'
      ].join(';');

      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'اضغط هنا لاستكمال AI Auto وإرسال الدفعة المحفوظة';
      button.style.cssText = [
        'display:block',
        'width:100%',
        'min-height:58px',
        'border:2px solid #8be9ff',
        'border-radius:16px',
        'background:linear-gradient(135deg,#087f8c,#075985)',
        'color:#ffffff',
        'font-size:16px',
        'font-weight:700',
        'line-height:1.35',
        'padding:12px 14px',
        'box-shadow:0 5px 22px rgba(0,0,0,.55)',
        'white-space:normal'
      ].join(';');

      button.addEventListener('click', function(event) {
        event.preventDefault();
        event.stopPropagation();
        if (state.filesDelivered || state.started || state.finalized) {
          removeFileChooserFallback();
          return;
        }

        var input = findFreeimageFileInput();
        if (input) {
          state.fileChooserRequested = false;
          try {
            input.click();
            state.fileChooserRequested = true;
            button.textContent = 'تم طلب نافذة الملفات — جارٍ تمرير نفس الدفعة المحفوظة...';
          } catch (e) {
            state.fileChooserRequested = false;
            button.textContent = 'لم تفتح نافذة الملفات — اضغط هنا للمحاولة مرة أخرى';
          }
        } else {
          var candidates = Array.prototype.slice.call(document.querySelectorAll(
            'label,button,a,[role="button"],[class*="drop"],[class*="upload"]'
          ));
          var dropZone = candidates.find(function(el) {
            if (!isVisible(el) || isForbiddenUploadControl(el)) return false;
            var label = (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim();
            return /select images|choose images|اختر الصور|اختيار الصور/i.test(label);
          });
          if (dropZone) {
            try {
              dropZone.click();
              button.textContent = 'تم فتح منطقة اختيار الصور — جارٍ انتظار الدفعة المحفوظة...';
            } catch (e) {
              button.textContent = 'تعذر فتح المنطقة — اضغط هنا للمحاولة مرة أخرى';
            }
          } else {
            button.textContent = 'لم تظهر خانة الصور بعد — اضغط هنا للمحاولة مرة أخرى';
          }
        }

        setTimeout(function() {
          if (!state.filesDelivered && !state.started && !state.finalized &&
              document.getElementById('__ofoq_smart_brain_file_picker')) {
            state.fileChooserRequested = false;
            button.textContent = 'لم تفتح نافذة الملفات — اضغط هنا للمحاولة مرة أخرى';
          }
        }, 1800);
      }, true);

      panel.appendChild(button);
      (document.body || document.documentElement).appendChild(panel);
      smartStatus(
        'file_picker_needs_gesture',
        'أندرويد لم يسمح بفتح نافذة الملفات تلقائيًا. اضغط الزر الظاهر أسفل الصفحة مرة واحدة؛ التطبيق سيمرر نفس صور المجلد المحفوظ دون أن تختارها يدويًا.'
      );
    }
    function requestAutoFileSelection(attempt) {
      if (!state.autoUpload || state.filesDelivered || state.fileChooserRequested ||
          state.started || state.finalized || window.__ofoqFreeimageMonitorStop) return;
      var input = findFreeimageFileInput();
      if (input) {
        state.fileChooserRequested = true;
        setTimeout(function() {
          if (state.filesDelivered || state.started || state.finalized) return;
          try { input.click(); }
          catch (e) { state.fileChooserRequested = false; }
          setTimeout(function() {
            if (!state.filesDelivered && !state.started && !state.finalized) {
              state.fileChooserRequested = false;
              showFileChooserFallback();
            }
          }, 1250);
        }, 550);
      } else if (attempt < 22) {
        setTimeout(function() { requestAutoFileSelection(attempt + 1); }, 500);
      } else {
        showFileChooserFallback();
        send('brain_status', {
          message: 'لم تظهر خانة الملفات تلقائيًا. اضغط زر استكمال AI Auto الظاهر أسفل الصفحة لمحاولة فتح منطقة اختيار الصور.'
        });
      }
    }
    document.addEventListener('click', function(event) {
      var target = event.target;
      var button = target && target.closest
        ? target.closest('button,input[type="submit"],input[type="button"],a,[role="button"]') : null;
      if (!button) return;
      var clickLabel = [button.innerText || button.textContent || '', button.value || '',
        button.getAttribute('aria-label') || '', button.getAttribute('title') || ''
      ].join(' ').replace(/\\s+/g, ' ').trim();
      if (/create album|إنشاء ألبوم/i.test(clickLabel) ||
          button.getAttribute('data-ofoq-smart-brain-create') === 'true') {
        state.albumCreateClickObserved = true;
        state.albumCreateClicked = true;
      }
      if (!isUploadButton(button)) return;
      state.uploadClickObserved = true;
      var inputs = Array.prototype.slice.call(document.querySelectorAll('input[type="file"]'));
      var files = [];
      inputs.forEach(function(input) {
        Array.prototype.push.apply(files, Array.prototype.slice.call(input.files || []));
      });
      if (files.length) {
        state.expected = files.length;
        state.fileNames = files.map(function(file) { return file.name || ''; });
      }
      if (state.expected <= 0 || state.finalized) return;
      state.baseline = collectImageLinks();
      if (!state.uploadTriggeredAt) state.uploadTriggeredAt = Date.now();
      if (!state.zeroProgressSince) state.zeroProgressSince = state.uploadTriggeredAt;
      state.completionAt = 0;
      state.uploadCompleteAt = 0;
      state.albumObservedAt = 0;
      state.waitingAlbumNotifiedAt = 0;
      state.errorObservedAt = 0;
      smartStatus('upload_click_observed', 'تم النقر على زر «رفع»؛ ننتظر بدء التقدم الفعلي قبل إظهار جاري الرفع.');
      schedulePoll(450);
    }, true);
    function extractAlbumIdFromUrl(u) {
      var m = String(u || '').match(/\\/a\\/([^/?#]+)/i);
      return m && m[1] ? m[1].toLowerCase() : '';
    }
    function isOnRightAlbumForVerify() {
      var cur = currentAlbumUrl();
      if (!cur) return false;
      var expId = extractAlbumIdFromUrl(state.expectedAlbumUrl);
      if (expId) return extractAlbumIdFromUrl(cur) === expId;
      if (state.albumTitle) {
        var h = document.querySelector('h1,.header-content h1');
        var pageT = String((h && (h.innerText || h.textContent)) || '').replace(/\\s+/g, ' ').trim().toLowerCase();
        var expT = String(state.albumTitle || '').replace(/\\s+/g, ' ').trim().toLowerCase();
        if (pageT && expT && pageT.indexOf(expT) === -1 && expT.indexOf(pageT) === -1) return false;
      }
      return true;
    }
    function verifyNewLinksInsideAlbumListing(albumLinks, newLinks) {
      if (!albumLinks || albumLinks.length < state.expected) return false;
      var tokens = [];
      (newLinks || []).forEach(function(u) {
        var m = String(u || '').match(/\\/i\\/([a-zA-Z0-9_-]+)/i) || String(u || '').match(/\\/([a-zA-Z0-9_-]+)\\.(?:jpe?g|png|webp|gif)/i);
        if (m && m[1]) {
          var tok = m[1].replace(/\\.(md|th)$/i, '').toLowerCase();
          if (tok && tokens.indexOf(tok) === -1) tokens.push(tok);
        }
      });
      if (!tokens.length) return true;
      var matchedTokens = tokens.filter(function(tok) {
        return albumLinks.some(function(al) { return al.toLowerCase().indexOf(tok) !== -1; });
      });
      return matchedTokens.length >= Math.min(tokens.length, state.expected);
    }
    function pollUploadState() {
      if ((!state.started && !state.uploadTriggeredAt) || state.finalized || window.__ofoqFreeimageMonitorStop) return;
      var text = pageText();
      var percentMatches = Array.from(text.matchAll(/([0-9]{1,3})\\s*%/g));
      var textPercent = percentMatches.length
        ? Math.min(100, Number(percentMatches[percentMatches.length - 1][1]))
        : 0;
      var barPercent = getUploadProgressBarPercent();
      var percent = Math.max(textPercent, barPercent);
      var activeText = isUploadActuallyInProgressText(text);
      var successText = /(upload complete|uploaded content added|تم رفع الصور|اكتمل الرفع|اكتملت عملية الرفع|تم الرفع بنجاح)/i.test(text);
      var errorText = /(no image have been uploaded|some errors have occured|some errors have occurred|some images couldn.t be uploaded|لم يتم رفع أي صورة|لم يتم رفع اي صورة|حدثت بعض الأخطاء|تعذر رفع بعض الصور)/i.test(text);
      var allLinks = collectImageLinks();
      var baseline = state.baseline || [];
      var newlyVisibleLinks = allLinks.filter(function(link) { return baseline.indexOf(link) === -1; });
      state.discoveredLinks = Array.from(new Set((state.discoveredLinks || []).concat(newlyVisibleLinks)));
      var newLinks = state.discoveredLinks;
      var albumUrl = currentAlbumUrl();
      var uploadModalOpen = isUploadModalStillOpen();
      var albumListingLinks = albumUrl
        ? collectAlbumListingLinks().filter(function(link) { return baseline.indexOf(link) === -1; })
        : [];
      var now = Date.now();
      var enoughLinks = state.expected > 0 && newLinks.length >= state.expected;
      var enoughAlbumListingLinks = state.expected > 0 && albumListingLinks.length >= state.expected;
      var uploadCompleteVisible = (successText && (enoughLinks || errorText)) ||
        (percent >= 100 && enoughLinks && !activeText) ||
        (albumUrl && !uploadModalOpen && enoughAlbumListingLinks && !activeText);

      // Requirement 5: only show "جاري الرفع" once real upload activity actually starts
      var uploadTrulyStarted = (percent > 0) || activeText || (newLinks.length > 0) || uploadCompleteVisible;
      if (!state.started) {
        if (uploadTrulyStarted) {
          state.started = true;
          if (!state.startedAt) state.startedAt = now;
          state.lastPercent = percent;
          state.lastProgressAt = now;
          send('uploading', {
            percent: percent,
            imageUrls: newLinks,
            albumImageUrls: albumListingLinks,
            message: 'بدأ رفع الصور على Freeimage.'
          });
        }
      }

      // Requirement 5: stop immediately if queued images disappeared before completion
      if (!uploadCompleteVisible && !errorText && newLinks.length === 0 && albumListingLinks.length === 0 &&
          !hasQueuedUploadPreviewVisible() && selectedFileCount() === 0 &&
          state.uploadTriggeredAt && (now - state.uploadTriggeredAt >= 1500)) {
        state.finalized = true;
        window.__ofoqFreeimageMonitorStop = true;
        send('failed', {
          percent: percent,
          imageUrls: newLinks,
          albumImageUrls: albumListingLinks,
          message: 'اختفت الصورة من قائمة الرفع قبل بدء أو إتمام الرفع — تم إيقاف الأتمتة لحماية الدفعة.'
        });
        return;
      }

      // Requirement 5: stop if upload stays stuck at 0% for 15 seconds
      if (percent > 0 || newLinks.length > 0 || uploadCompleteVisible) {
        state.zeroProgressSince = 0;
      } else {
        if (!state.zeroProgressSince) state.zeroProgressSince = state.uploadTriggeredAt || state.startedAt || now;
        if (now - state.zeroProgressSince >= 15000) {
          state.finalized = true;
          window.__ofoqFreeimageMonitorStop = true;
          send('failed', {
            percent: 0,
            imageUrls: newLinks,
            albumImageUrls: albumListingLinks,
            message: 'توقف الرفع عند 0% لمدة 15 ثانية دون أي تقدم فعلي — تم إيقاف الأتمتة.'
          });
          return;
        }
      }

      if (state.started && (percent !== state.lastPercent || now - state.lastProgressAt > 2500)) {
        state.lastPercent = percent;
        state.lastProgressAt = now;
        send('progress', {
          percent: percent,
          imageUrls: newLinks,
          albumImageUrls: albumListingLinks,
          message: 'جارٍ رفع الصور على Freeimage: ' + percent + '%'
        });
      }

      if (uploadCompleteVisible && !activeText) {
        if (!state.uploadCompleteAt) state.uploadCompleteAt = now;
        var rightAlbumOk = isOnRightAlbumForVerify();
        var imagesVerifiedInRightAlbum = rightAlbumOk && !uploadModalOpen && enoughAlbumListingLinks &&
          verifyNewLinksInsideAlbumListing(albumListingLinks, newLinks) && !errorText;
        if (imagesVerifiedInRightAlbum) {
          if (!state.albumObservedAt) state.albumObservedAt = now;
          if (now - state.albumObservedAt >= 1800) {
            state.finalized = true;
            send('completed', {
              percent: 100,
              imageUrls: Array.from(new Set(newLinks.concat(albumListingLinks))),
              albumImageUrls: albumListingLinks,
              albumImagesVerified: true,
              failedFileNames: failedFileNames(),
              uploadedCount: albumListingLinks.length,
              unconfirmedCount: Math.max(0, state.expected - albumListingLinks.length),
              errorDetected: false
            });
            return;
          }
        } else {
          state.albumObservedAt = 0;
          var albumViewLink = null;
          var uploadBox = document.querySelector('#anywhere-upload,.anywhere-upload,.upload-box,[data-content="anywhere-upload"]');
          if (uploadBox) {
            albumViewLink = Array.prototype.slice.call(uploadBox.querySelectorAll('a[href*="/a/"],a,button')).find(function(el) {
              if (!isVisible(el) || isForbiddenUploadControl(el)) return false;
              var href = el.getAttribute('href') || '';
              var lbl = (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim();
              var matchExp = !state.expectedAlbumUrl || !extractAlbumIdFromUrl(href) ||
                extractAlbumIdFromUrl(href) === extractAlbumIdFromUrl(state.expectedAlbumUrl);
              return matchExp && (/\\/a\\/[^/]+/i.test(href) || /عرض\\s*الألبوم|view\\s*album/i.test(lbl));
            }) || null;
          }
          var reloadKey = 'ofoq_fi_album_verify_' + state.batchId;
          var alreadyNavigatedToAlbum = false;
          try { alreadyNavigatedToAlbum = !!sessionStorage.getItem(reloadKey); } catch (e) {}
          var targetAlbumUrl = (rightAlbumOk ? albumUrl : '') || state.expectedAlbumUrl || albumUrl || '';
          if (now - state.uploadCompleteAt >= 1800 && !state.albumViewClicked && !errorText && !alreadyNavigatedToAlbum) {
            if (targetAlbumUrl && /^https?:\\/\\/[^/]*freeimage\\.host\\/a\\/[^/]+/i.test(targetAlbumUrl) &&
                (!rightAlbumOk || albumViewLink === null)) {
              state.albumViewClicked = true;
              try { sessionStorage.setItem(reloadKey, '1'); } catch (e) {}
              send('uploaded_waiting_album', {
                percent: percent,
                imageUrls: newLinks,
                albumImageUrls: albumListingLinks,
                uploadedCount: newLinks.length,
                unconfirmedCount: Math.max(0, state.expected - newLinks.length),
                message: 'اكتمل الرفع؛ جاري فتح الألبوم الصح للتأكد من ظهور الصور داخله...'
              });
              setTimeout(function() {
                if (currentAlbumUrl() === targetAlbumUrl) {
                  location.reload();
                } else {
                  location.href = targetAlbumUrl;
                }
              }, 300);
              return;
            } else if (albumViewLink && albumViewLink.href) {
              state.albumViewClicked = true;
              try { sessionStorage.setItem(reloadKey, '1'); } catch (e) {}
              send('uploaded_waiting_album', {
                percent: percent,
                imageUrls: newLinks,
                albumImageUrls: albumListingLinks,
                uploadedCount: newLinks.length,
                unconfirmedCount: Math.max(0, state.expected - newLinks.length),
                message: 'اكتمل الرفع؛ جاري فتح الألبوم للتأكد من ظهور الصور داخله...'
              });
              if (window.__ofoqCursorTapElement) {
                window.__ofoqCursorTapElement(albumViewLink, 'نقر · فتح الألبوم للتحقق', function() {});
              } else {
                location.href = albumViewLink.href;
              }
            }
          }
          if (!albumUrl && !state.expectedAlbumUrl && state.autoUpload &&
              state.discoveredLinks.length >= state.expected && !errorText && !state.albumCreateClicked) {
            if (!tryCreateAlbum() && now - state.uploadCompleteAt >= 3500) {
              state.finalized = true;
              send('uploaded_unlinked', {
                percent: percent,
                imageUrls: newLinks,
                albumImageUrls: albumListingLinks,
                albumImagesVerified: false,
                failedFileNames: failedFileNames(),
                uploadedCount: newLinks.length,
                unconfirmedCount: 0,
                errorDetected: false,
                message: 'تم رفع الصور بدون ألبوم؛ ننتقل الآن لإنشاء الألبوم ونقل الصور إليه.'
              });
              return;
            }
          }
          if (!state.waitingAlbumNotifiedAt || now - state.waitingAlbumNotifiedAt >= 3500) {
            state.waitingAlbumNotifiedAt = now;
            send('uploaded_waiting_album', {
              percent: percent,
              imageUrls: newLinks,
              albumImageUrls: albumListingLinks,
              uploadedCount: newLinks.length,
              unconfirmedCount: Math.max(0, state.expected - newLinks.length),
              message: 'اكتمل رفع الملفات؛ ننتظر ظهور الصور فعلاً داخل الألبوم الصح قبل التأكيد.'
            });
          }
          if (now - state.uploadCompleteAt >= 120000) {
            var unlinkedFinalStatus = enoughLinks && !errorText ? 'uploaded_unlinked' :
              (newLinks.length > 0 ? 'partial' : 'unverified');
            state.finalized = true;
            send(unlinkedFinalStatus, {
              percent: percent,
              imageUrls: newLinks,
              albumImageUrls: albumListingLinks,
              albumImagesVerified: false,
              failedFileNames: failedFileNames(),
              uploadedCount: albumListingLinks.length > 0 ? albumListingLinks.length : newLinks.length,
              unconfirmedCount: Math.max(0, state.expected - (albumListingLinks.length > 0 ? albumListingLinks.length : newLinks.length)),
              errorDetected: errorText,
              message: 'تمت مراقبة الرفع، لكن لم يظهر تأكيد فعلي للصور داخل الألبوم الصح.'
            });
            return;
          }
        }
      } else {
        state.albumObservedAt = 0;
        if (errorText && !activeText && !state.errorObservedAt) state.errorObservedAt = now;
        if (!errorText) state.errorObservedAt = 0;
        if (state.errorObservedAt && now - state.errorObservedAt >= 15000) {
          state.finalized = true;
          send(newLinks.length > 0 ? 'partial' : 'unverified', {
            percent: percent,
            imageUrls: newLinks,
            albumImageUrls: albumListingLinks,
            albumImagesVerified: false,
            failedFileNames: failedFileNames(),
            uploadedCount: newLinks.length,
            unconfirmedCount: Math.max(0, state.expected - newLinks.length),
            errorDetected: true
          });
          return;
        }
      }

      if (state.startedAt && (now - state.startedAt > 180000)) {
        state.finalized = true;
        send('unverified', {
          percent: percent,
          imageUrls: newLinks,
          albumImageUrls: albumListingLinks,
          albumImagesVerified: false,
          failedFileNames: failedFileNames(),
          uploadedCount: albumUrl ? albumListingLinks.length : newLinks.length,
          unconfirmedCount: Math.max(0, state.expected - (albumUrl ? albumListingLinks.length : newLinks.length)),
          message: 'انتهت مهلة مراقبة Freeimage دون ظهور الصور فعلاً داخل الألبوم.'
        });
        return;
      }
      schedulePoll(800);
    }
    var observer = new MutationObserver(function() {
      schedulePoll(180);
    });
    observer.observe(document.documentElement || document.body, {
      subtree: true, childList: true, attributes: true, characterData: true
    });
    if (state.started || state.uploadTriggeredAt) schedulePoll(250);
    if (state.autoUpload && state.autoRequestPicker && !state.filesDelivered && !state.started) {
      requestAutoFileSelection(0);
    }
  } catch (error) {
    try {
      if (window.OfoqBridge && window.OfoqBridge.onFreeimageUploadStatus) {
        window.OfoqBridge.onFreeimageUploadStatus(JSON.stringify({
          event: 'failed', expectedCount: 0, message: 'تعذر تشغيل مراقبة Freeimage.'
        }));
      }
    } catch (e) {}
  }
})();
        """.trimIndent()
        webView.evaluateJavascript(script, null)
    }

    private fun installFreeimageAutoCreateAlbumScript() {
        if (!isFreeimageHost(webView.url) ||
            aiAutoStopRequested ||
            !AppSessionData.pendingFreeimageAutoUpload ||
            AppSessionData.pendingFreeimageUploadStarted ||
            (AppSessionData.pendingFreeimageFilesDelivered && !AppSessionData.pendingFreeimageMoveToAlbumMode)
        ) return
        val targetAlbumTitle = AppSessionData.pendingFreeimageAlbumTitle.ifBlank { "OfoqImages" }
        val existingAlbumUrl = FreeimageUploadStore.getCreatedAlbumUrl(this, targetAlbumTitle)
        if (existingAlbumUrl.isNotBlank() && AppSessionData.pendingFreeimageExistingAlbumUrl.isBlank()) {
            AppSessionData.pendingFreeimageExistingAlbumUrl = existingAlbumUrl
        }
        if (FreeimageUploadStore.hasCreatedAlbumTitle(this, targetAlbumTitle) &&
            !AppSessionData.pendingFreeimageAlbumSubmitted
        ) {
            if (!AppSessionData.pendingFreeimageMoveToAlbumMode) {
                AppSessionData.pendingFreeimageCreateAlbumFirst = false
            }
            AppSessionData.pendingFreeimageAlbumSubmitted = true
            if (existingAlbumUrl.isNotBlank()) {
                AppSessionData.pendingFreeimageAlbumCreatedUrl = existingAlbumUrl
            }
        }
        val taskJson = JSONObject().apply {
            put("title", targetAlbumTitle)
            put("description", AppSessionData.pendingFreeimageAlbumDescription)
            put("privacy", "private")
            put("createAlbumFirst", AppSessionData.pendingFreeimageCreateAlbumFirst)
            put("moveToAlbumMode", AppSessionData.pendingFreeimageMoveToAlbumMode)
            put("albumSubmitted", AppSessionData.pendingFreeimageAlbumSubmitted)
            put("menuOpened", AppSessionData.pendingFreeimageAlbumMenuOpened)
            put("albumCreatedUrl", AppSessionData.pendingFreeimageAlbumCreatedUrl)
            put("existingAlbumUrl", AppSessionData.pendingFreeimageExistingAlbumUrl)
            put("unlinkedUploadedUrls", JSONArray(AppSessionData.pendingFreeimageUnlinkedUploadedUrls))
            put("uploadedUrls", JSONArray(AppSessionData.pendingFreeimageImageUrls))
            put("expectedCount", AppSessionData.pendingFreeimageExpectedCount)
        }.toString()
        val script = "window.__ofoqFreeimageAlbumTask = \$taskJson;\\n" + smartCursorJsPrelude() + "\\n" + """
(function() {
  try {
    var host = (location.hostname || '').toLowerCase();
    if (host !== 'freeimage.host' && host.indexOf('.freeimage.host') === -1) return;
    var task = window.__ofoqFreeimageAlbumTask || {};
    var albumTitle = String(task.title || 'OfoqImages').trim() || 'OfoqImages';
    var albumTags = String(task.description || '').trim();
    var createAlbumFirst = !!task.createAlbumFirst;
    var moveToAlbumMode = !!task.moveToAlbumMode;
    var albumSubmitted = !!task.albumSubmitted;
    var menuAlreadyOpened = !!task.menuOpened;
    var targetAlbumUrl = String(task.albumCreatedUrl || task.existingAlbumUrl || '').trim();
    var unlinkedUploadedUrls = Array.isArray(task.unlinkedUploadedUrls) ? task.unlinkedUploadedUrls : [];
    if (!unlinkedUploadedUrls.length && Array.isArray(task.uploadedUrls)) {
      unlinkedUploadedUrls = task.uploadedUrls;
    }
    var expectedUploadCount = Math.max(1, Number(task.expectedCount || unlinkedUploadedUrls.length || 1));
    window.__ofoqFreeimageAlbumAborted = false;
    window.__ofoqFreeimageAlbumTimers = window.__ofoqFreeimageAlbumTimers || [];
    if (window.__ofoqFreeimageAlbumFlowRunning) return;
    window.__ofoqFreeimageAlbumFlowRunning = true;

    function isAborted() {
      return !!window.__ofoqFreeimageAlbumAborted;
    }
    function trackTimer(fn, ms) {
      if (isAborted()) return 0;
      var id = setTimeout(function() {
        if (isAborted()) {
          window.__ofoqFreeimageAlbumFlowRunning = false;
          return;
        }
        fn();
      }, ms);
      window.__ofoqFreeimageAlbumTimers.push(id);
      return id;
    }
    function trackInterval(fn, ms) {
      if (isAborted()) return 0;
      var id = setInterval(function() {
        if (isAborted()) {
          clearInterval(id);
          window.__ofoqFreeimageAlbumFlowRunning = false;
          return;
        }
        fn(id);
      }, ms);
      window.__ofoqFreeimageAlbumTimers.push(id);
      return id;
    }
    function norm(s) {
      return String(s || '').replace(/\\s+/g, ' ').trim();
    }
    function normTitle(s) {
      return norm(s).toLowerCase();
    }
    function isVis(el) {
      if (!el) return false;
      if (window.__ofoqDescribeElementPoint) {
        return !!window.__ofoqDescribeElementPoint(el).visible;
      }
      var st = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (!st || st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity || '1') <= 0.02) return false;
      var r = el.getBoundingClientRect();
      return r.width > 4 && r.height > 4;
    }
    function isInsideTopBarOrLogo(el) {
      return !!(el && el.closest && el.closest('#top-bar,.top-bar,header,nav,#logo,.logo,.top-bar-logo'));
    }
    function isUploadModalActuallyOpen() {
      var box = document.querySelector('#anywhere-upload,.anywhere-upload,[data-content="anywhere-upload"]');
      if (box && isVis(box)) {
        var br = box.getBoundingClientRect();
        if (br.width >= 180 && br.height >= 120) return true;
      }
      return /^\\/upload(\\/|$)/i.test(location.pathname || '');
    }
    function sendStage(stage, msg) {
      try {
        if (window.OfoqBridge && typeof window.OfoqBridge.onFreeimageAlbumStage === 'function') {
          window.OfoqBridge.onFreeimageAlbumStage(stage, location.href || '', msg || '');
        }
      } catch (e) {}
    }
    function notifyAlbumDiscovered(foundUrl) {
      if (!foundUrl) return;
      targetAlbumUrl = foundUrl;
      try {
        if (window.OfoqBridge && typeof window.OfoqBridge.onFreeimageAlbumDiscovered === 'function') {
          window.OfoqBridge.onFreeimageAlbumDiscovered(albumTitle, foundUrl);
        }
      } catch (e) {}
    }
    function failOnce(stage, msg) {
      window.__ofoqFreeimageAlbumAborted = true;
      window.__ofoqFreeimageAlbumFlowRunning = false;
      hideCursor();
      sendStage(stage || 'failed', msg);
    }
    function cursorTo(el, label, clicking) {
      try {
        if (isAborted() || !el) return { nx: 0.5, ny: 0.5 };
        if (window.__ofoqElementNormPoint) {
          var pt = window.__ofoqElementNormPoint(el);
          if (window.OfoqBridge && typeof window.OfoqBridge.onAiCursorTarget === 'function') {
            window.OfoqBridge.onAiCursorTarget(pt.nx, pt.ny, label, !!clicking);
          }
          return pt;
        }
        return { nx: 0.5, ny: 0.5 };
      } catch (e) {
        return { nx: 0.5, ny: 0.5 };
      }
    }
    function hideCursor() {
      try {
        if (window.OfoqBridge && typeof window.OfoqBridge.onAiCursorHide === 'function') {
          window.OfoqBridge.onAiCursorHide();
        }
      } catch (e) {}
    }
    function tapEl(el, label, afterCb) {
      if (!el || isAborted()) return;
      if (window.__ofoqCursorTapElement) {
        window.__ofoqCursorTapElement(el, 'نقر · ' + label, function(tapped, blockedReason) {
          if (isAborted()) return;
          if (!tapped) {
            failOnce('failed', blockedReason || ('العنصر «' + label + '» غير ظاهر أو غير قابل للنقر حالياً.'));
            return;
          }
          if (typeof afterCb === 'function') trackTimer(afterCb, 340);
        });
        return;
      }
      if (!isVis(el)) {
        failOnce('failed', 'العنصر «' + label + '» غير ظاهر على الشاشة.');
        return;
      }
      cursorTo(el, 'نقر · ' + label, true);
      if (typeof afterCb === 'function') trackTimer(afterCb, 380);
    }
    function setNativeVal(el, val) {
      if (!el) return;
      var proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      var desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(el, val);
      else el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      try { if (window.jQuery) window.jQuery(el).trigger('input').trigger('change'); } catch (e) {}
    }
    function isReservedSegment(seg) {
      var s = String(seg || '').toLowerCase();
      return !s || [
        'upload', 'explore', 'search', 'login', 'signup', 'logout',
        'about', 'tos', 'privacy', 'contact', 'page', 'settings', 'dashboard',
        'account', 'api', 'plugin', 'a', 'i', 'image', 'images', 'album', 'albums'
      ].indexOf(s) !== -1;
    }
    function isAlbumPageUrl(rawUrl) {
      try {
        var u = new URL(rawUrl || location.href);
        return /^\\/a\\/[^/]+/i.test(u.pathname || '');
      } catch (e) { return false; }
    }
    function extractAlbumId(rawUrl) {
      try {
        var m = String(rawUrl || '').match(/\\/a\\/([^/?#]+)/i);
        return m && m[1] ? m[1].toLowerCase() : '';
      } catch (e) { return ''; }
    }
    function isProfileHomePage() {
      try {
        var u = new URL(location.href);
        var parts = (u.pathname || '').replace(/^\\/+|\\/+$/g, '').split('/');
        return parts.length >= 1 && parts[0] && !isReservedSegment(parts[0]);
      } catch (e) { return false; }
    }
    function findCreateAlbumBtn() {
      var explicit = document.querySelector(
        'a[data-modal*="create-album"],button[data-modal*="create-album"],[data-action*="create-album"],[data-target*="create-album"]'
      );
      if (explicit && isVis(explicit)) return explicit;
      var list = Array.prototype.slice.call(document.querySelectorAll('a,button,[role="button"]'));
      return list.find(function(el) {
        if (!isVis(el)) return false;
        var t = norm(el.innerText || el.textContent || el.getAttribute('aria-label') || '');
        return /إنشاء\\s*ألبوم\\s*جديد|create\\s*new\\s*album/i.test(t);
      }) || null;
    }
    function findExistingAlbumUrlInDom(title) {
      var key = normTitle(title);
      if (!key) return '';
      var links = Array.prototype.slice.call(document.querySelectorAll('a[href*="/a/"]'));
      for (var i = 0; i < links.length; i++) {
        var a = links[i];
        var txt = normTitle(a.innerText || a.textContent || a.getAttribute('title') || '');
        if (!txt && a.closest) {
          var card = a.closest('.list-item,[data-type="album"]');
          var titleNode = card ? card.querySelector('.list-item-desc-title,.list-item-title,[title]') : null;
          if (titleNode) txt = normTitle(titleNode.innerText || titleNode.textContent || titleNode.getAttribute('title') || '');
        }
        if (txt === key && a.href) {
          try { return new URL(a.href, location.origin).href.split('#')[0]; } catch (e) {}
        }
      }
      return '';
    }
    function hasDuplicateAlbumInDom(title) {
      var key = normTitle(title);
      if (!key) return false;
      var albumTitleNodes = Array.prototype.slice.call(document.querySelectorAll(
        '.list-item-desc-title a,.list-item-title a,[data-type="album"] .list-item-desc-title,[data-type="album"] a[href*="/a/"],a[href*="/a/"]'
      ));
      return albumTitleNodes.some(function(el) {
        if (!isVis(el)) return false;
        var txt = normTitle(el.innerText || el.textContent || el.getAttribute('title') || '');
        return txt === key;
      });
    }
    function findAccountBadgeBtn() {
      var explicit = document.querySelector(
        '#top-bar-user,#top-bar [data-nav="user"],.top-bar [data-nav="user"],header [data-nav="user"],[data-action="top-bar-user"],[data-action*="user-menu"],.top-btn-user,#top-bar .pop-btn[data-nav*="user"]'
      );
      if (explicit && isVis(explicit)) {
        return (explicit.closest && explicit.closest('a,button,li,[role="button"],[data-action],.pop-btn')) || explicit;
      }
      var vw = Math.max(1, window.innerWidth || 360);
      var pool = Array.prototype.slice.call(document.querySelectorAll(
        '#top-bar a,#top-bar button,#top-bar li,#top-bar [role="button"],#top-bar [data-action],#top-bar .pop-btn,' +
        '.top-bar a,.top-bar button,.top-bar li,.top-bar [role="button"],.top-bar [data-action],.top-bar .pop-btn,' +
        'header a,header button,header li,header [role="button"],header [data-action]'
      ));
      var candidates = pool.filter(function(el) {
        if (!isVis(el)) return false;
        var r = el.getBoundingClientRect();
        if (r.top < -10 || r.top > 150) return false;
        if (r.width < 20 || r.height < 20 || r.width > 120 || r.height > 96) return false;
        if (r.right < vw * 0.72) return false;
        var hint = [
          el.className || '', el.id || '', el.getAttribute('aria-label') || '',
          el.getAttribute('title') || '', el.getAttribute('data-action') || '',
          el.getAttribute('data-nav') || '', el.innerHTML || ''
        ].join(' ').toLowerCase();
        if (/(bell|notif|notification|alert|menu|bars|hamburger|top-bar-menu|logo)/i.test(hint)) return false;
        return true;
      });
      candidates.sort(function(a, b) {
        return b.getBoundingClientRect().right - a.getBoundingClientRect().right;
      });
      return candidates[0] || null;
    }
    function findMyProfileMenuItem() {
      var items = Array.prototype.slice.call(document.querySelectorAll('a,button,li,[role="menuitem"],div,span'));
      var exact = items.find(function(el) {
        if (!isVis(el)) return false;
        var r = el.getBoundingClientRect();
        if (r.height < 20 || r.height > 110 || r.width < 80) return false;
        var t = norm(el.innerText || el.textContent || '');
        return /^(ملفي\\s*الشخصي|my\\s*profile|profile)$/i.test(t);
      });
      if (exact) {
        return (exact.closest && exact.closest('a,button,li,[role="menuitem"]')) || exact;
      }
      var loose = items.find(function(el) {
        if (!isVis(el)) return false;
        var r = el.getBoundingClientRect();
        if (r.height < 20 || r.height > 110 || r.width < 80) return false;
        var t = norm(el.innerText || el.textContent || '');
        return /ملفي\\s*الشخصي|my\\s*profile/i.test(t) && t.length <= 40;
      });
      if (loose) {
        return (loose.closest && loose.closest('a,button,li,[role="menuitem"]')) || loose;
      }
      return null;
    }
    function findProfileUrlInDom() {
      var links = Array.prototype.slice.call(document.querySelectorAll('a[href]'));
      var preferred = links.find(function(a) {
        try {
          var u = new URL(a.href, location.origin);
          if (u.hostname.toLowerCase().indexOf('freeimage.host') === -1) return false;
          var parts = (u.pathname || '').replace(/^\\/+|\\/+$/g, '').split('/');
          if (parts.length !== 1 || isReservedSegment(parts[0])) return false;
          var txt = norm(a.innerText || a.textContent || a.getAttribute('title') || '');
          return /ملفي|الملف الشخصي|profile|my profile|ألبوماتي|albums/i.test(txt) ||
            !!a.closest('#top-bar,.top-bar,header,[data-nav="user"],.user-menu,.pop-box');
        } catch (e) { return false; }
      });
      if (preferred) {
        try { return new URL(preferred.href, location.origin).href.split('#')[0]; } catch (e) {}
      }
      return '';
    }
    function findHamburgerMenuBtn() {
      var selectors = [
        '#top-bar [data-action="top-bar-menu-full"]',
        '#top-bar [data-action="top-bar-menu"]',
        '#top-bar [data-action*="menu"]',
        '.top-bar [data-action="top-bar-menu-full"]',
        '.top-bar [data-action="top-bar-menu"]',
        '.top-bar [data-action*="menu"]',
        'header [data-action*="menu"]',
        '[data-action="top-bar-menu-full"]',
        '[data-action="top-bar-menu"]',
        '[data-nav="menu"]',
        '[data-nav*="menu"]',
        '.pop-btn-menu',
        '.header-icon-menu',
        '#top-bar .fa-bars',
        '#top-bar .icon-menu',
        '#top-bar .icon-bars',
        '.top-bar .fa-bars',
        '.top-bar .icon-menu',
        '.top-bar .icon-bars',
        'header .fa-bars',
        'header .icon-menu',
        'header .icon-bars'
      ];
      for (var i = 0; i < selectors.length; i++) {
        var matched = document.querySelectorAll(selectors[i]);
        for (var j = 0; j < matched.length; j++) {
          var node = matched[j];
          var clickable = (node.closest && node.closest('a,button,li,[role="button"],[data-action]')) || node;
          if (clickable && isVis(clickable)) {
            var r0 = clickable.getBoundingClientRect();
            if (r0.width <= 130 && r0.height <= 110) return clickable;
          }
        }
      }
      var headerRoots = document.querySelectorAll('#top-bar,.top-bar,header,nav,[id*="top-bar"]');
      var candidates = [];
      for (var h = 0; h < headerRoots.length; h++) {
        var inner = headerRoots[h].querySelectorAll('a,button,li,[role="button"],[data-action],span,div,i,svg');
        for (var k = 0; k < inner.length; k++) candidates.push(inner[k]);
      }
      var vw = Math.max(1, window.innerWidth || 360);
      var byHint = candidates.find(function(el) {
        if (!isVis(el)) return false;
        var r = el.getBoundingClientRect();
        if (r.top < -10 || r.top > 160 || r.width > 130 || r.height > 110) return false;
        var hint = [
          el.className || '', el.id || '', el.getAttribute('aria-label') || '',
          el.getAttribute('title') || '', el.getAttribute('data-action') || '',
          el.getAttribute('data-nav') || '', el.innerHTML || ''
        ].join(' ').toLowerCase();
        if (/(bell|notif|user|avatar|account|logo|search|close)/i.test(hint)) return false;
        return /(menu|bars|hamburger|sidebar|drawer|top-bar-menu|القائمة|تصفح|≡|☰)/i.test(hint);
      });
      if (byHint) {
        return (byHint.closest && byHint.closest('a,button,li,[role="button"],[data-action]')) || byHint;
      }
      var topLeftPool = Array.prototype.slice.call(
        document.querySelectorAll(
          '#top-bar a,#top-bar button,#top-bar li,#top-bar [data-action],#top-bar span,#top-bar div,#top-bar svg,#top-bar i,' +
          '.top-bar a,.top-bar button,.top-bar li,.top-bar [data-action],.top-bar span,.top-bar div,.top-bar svg,.top-bar i,' +
          'header a,header button,header li,header [data-action],header span,header div,header svg,header i'
        )
      ).filter(function(el) {
        if (!isVis(el)) return false;
        var r = el.getBoundingClientRect();
        if (r.top < -4 || r.top > 150) return false;
        if (r.width < 14 || r.height < 14 || r.width > 110 || r.height > 96) return false;
        if (r.left > vw * 0.25) return false;
        var cls = String(el.className || '').toLowerCase();
        var href = String((el.getAttribute && el.getAttribute('href')) || '').trim();
        if (cls.indexOf('logo') !== -1 || (el.querySelector && el.querySelector('img[alt*="logo" i]'))) return false;
        if (href && href !== '#' && href.indexOf('javascript:') !== 0 && !/menu|nav/i.test(cls)) return false;
        return true;
      });
      topLeftPool.sort(function(a, b) {
        var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        if (Math.abs(ra.left - rb.left) > 6) return ra.left - rb.left;
        return (ra.width * ra.height) - (rb.width * rb.height);
      });
      if (topLeftPool[0]) {
        var picked = topLeftPool[0];
        return (picked.closest && picked.closest('a,button,li,[role="button"],[data-action]')) || picked;
      }
      return null;
    }
    function isHamburgerMenuOpen() {
      var fullMenu = document.querySelector('#top-bar-menu-full,.top-bar-menu-full,[data-content="top-bar-menu-full"],.menu-box,.off-canvas.is-open');
      if (fullMenu && isVis(fullMenu)) return true;
      var items = Array.prototype.slice.call(document.querySelectorAll('a,button,li,div'));
      return items.some(function(el) {
        if (!isVis(el)) return false;
        var r = el.getBoundingClientRect();
        if (r.top < 55 || r.height > 120 || r.width < 100) return false;
        var t = norm(el.innerText || el.textContent || '');
        return /^(رفع|Upload|استكشف|تصفح|Explore|القائمة|Menu|إغلاق|Close)$/i.test(t);
      });
    }

    function findUploadMenuItem() {
      var menuContainer = document.querySelector(
        '#top-bar-menu-full,.top-bar-menu-full,[data-content="top-bar-menu-full"],.menu-box,.off-canvas.is-open'
      );
      var roots = menuContainer && isVis(menuContainer) ? [menuContainer, document] : [document];
      for (var rIdx = 0; rIdx < roots.length; rIdx++) {
        var root = roots[rIdx];
        var explicit = Array.prototype.slice.call(root.querySelectorAll(
          '[data-action="top-bar-upload"],[data-nav="upload"],[data-target*="anywhere-upload"],a[href*="/upload"]'
        )).find(function(el) {
          if (!isVis(el)) return false;
          var rect = el.getBoundingClientRect();
          return rect.top >= 40 && rect.height <= 130;
        });
        if (explicit) {
          return (explicit.closest && explicit.closest('a,button,li,[role="menuitem"],[data-action]')) || explicit;
        }
        var items = Array.prototype.slice.call(root.querySelectorAll('a,button,li,[role="menuitem"],[data-action],span,div'));
        var exact = items.find(function(el) {
          if (!isVis(el)) return false;
          var rect = el.getBoundingClientRect();
          if (rect.top < 45 || rect.height < 18 || rect.height > 125 || rect.width < 40) return false;
          var t = norm(el.innerText || el.textContent || el.getAttribute('aria-label') || '');
          return /^(رفع|upload|رفع\\s*الصور|upload\\s*images)$/i.test(t);
        });
        if (exact) {
          return (exact.closest && exact.closest('a,button,li,[role="menuitem"],[data-action]')) || exact;
        }
      }
      return null;
    }

    function findBrowseDeviceTrigger() {
      if (!isUploadModalActuallyOpen()) return null;
      var uploadRoot = document.querySelector('#anywhere-upload,.anywhere-upload,.upload-box,[data-content="anywhere-upload"]');
      if (!uploadRoot || !isVis(uploadRoot)) uploadRoot = document;
      var explicit = Array.prototype.slice.call(uploadRoot.querySelectorAll(
        '[data-trigger="anywhere-upload-input"],[data-action="anywhere-upload-input"],a[data-trigger*="upload"],label[for="anywhere-upload-input"],.upload-box-heading a'
      )).find(function(el) {
        return !isInsideTopBarOrLogo(el) && isVis(el);
      });
      if (explicit) return explicit;
      var items = Array.prototype.slice.call(uploadRoot.querySelectorAll('a,button,label,span,div,[role="button"]'));
      var exact = items.find(function(el) {
        if (isInsideTopBarOrLogo(el) || !isVis(el)) return false;
        var rect = el.getBoundingClientRect();
        if (rect.height < 14 || rect.height > 140 || rect.width < 40) return false;
        var t = norm(el.innerText || el.textContent || '');
        return /^(استعرض\\s*من\\s*جهازك|browse\\s*from\\s*(your\\s*)?device|select\\s*the\\s*files|اختر\\s*الملفات)$/i.test(t);
      });
      if (exact) {
        var wrappedExact = (exact.closest && exact.closest('a,button,label,[role="button"]')) || exact;
        if (!isInsideTopBarOrLogo(wrappedExact) && isVis(wrappedExact)) return wrappedExact;
      }
      var loose = items.find(function(el) {
        if (isInsideTopBarOrLogo(el) || !isVis(el)) return false;
        var rect = el.getBoundingClientRect();
        if (rect.height < 14 || rect.height > 140 || rect.width < 40) return false;
        var t = norm(el.innerText || el.textContent || '');
        return /استعرض\\s*من\\s*جهازك|browse\\s*from\\s*(your\\s*)?device/i.test(t) && t.length <= 60;
      });
      if (loose) {
        var wrappedLoose = (loose.closest && loose.closest('a,button,label,[role="button"]')) || loose;
        if (!isInsideTopBarOrLogo(wrappedLoose) && isVis(wrappedLoose)) return wrappedLoose;
      }
      return null;
    }

    function selectAlbumInUploadBoxOrNeedNavigation() {
      var uploadRoot = document.querySelector('#anywhere-upload,.anywhere-upload,.upload-box,[data-content="anywhere-upload"]') || document;
      var targetId = extractAlbumId(targetAlbumUrl);
      var curId = extractAlbumId(location.href);
      if (targetId && curId && targetId === curId) return 'ok';
      var albumSelect = uploadRoot.querySelector('select[name*="album"],select[id*="album"],select[name*="upload-album"]');
      if (albumSelect) {
        var opts = Array.prototype.slice.call(albumSelect.options || []);
        var chosen = opts.find(function(o) {
          var v = String(o.value || '').toLowerCase();
          var t = normTitle(o.text || '');
          if (targetId && v && v.indexOf(targetId) !== -1) return true;
          return !!(normTitle(albumTitle) && t === normTitle(albumTitle));
        });
        if (chosen) {
          albumSelect.value = chosen.value;
          albumSelect.selectedIndex = chosen.index;
          albumSelect.dispatchEvent(new Event('input', { bubbles: true }));
          albumSelect.dispatchEvent(new Event('change', { bubbles: true }));
          try { if (window.jQuery) window.jQuery(albumSelect).trigger('change'); } catch (e) {}
          return 'ok';
        }
      }
      if (targetAlbumUrl && !curId) {
        return 'navigate_album';
      }
      if (isAlbumPageUrl(location.href)) return 'ok';
      return 'need_profile_album';
    }

    function runStep9BrowseDevice(attempt) {
      if (isAborted()) return;
      if (window.__ofoqFreeimageUploadState && (window.__ofoqFreeimageUploadState.filesDelivered || window.__ofoqFreeimageUploadState.started)) {
        window.__ofoqFreeimageAlbumFlowRunning = false;
        return;
      }
      if (!isUploadModalActuallyOpen()) {
        if (attempt < 14) {
          trackTimer(function() { runStep9BrowseDevice(attempt + 1); }, 350);
        } else {
          failOnce('failed', 'نافذة الرفع ليست مفتوحة وظاهرة على الشاشة؛ لن نضغط على «استعرض من جهازك».');
        }
        return;
      }
      var albumCheck = selectAlbumInUploadBoxOrNeedNavigation();
      if (albumCheck === 'navigate_album' && targetAlbumUrl) {
        sendStage('step_6_save', 'التأكد من التوجه إلى الألبوم الصح قبل اختيار الصور...');
        window.__ofoqFreeimageAlbumFlowRunning = false;
        location.href = targetAlbumUrl;
        return;
      }
      var browseTrigger = findBrowseDeviceTrigger();
      if (!browseTrigger) {
        if (attempt < 18) {
          trackTimer(function() { runStep9BrowseDevice(attempt + 1); }, 350);
        } else {
          failOnce('failed', 'لم يظهر زر «استعرض من جهازك» بشكل واضح وغير مغطى على الشاشة.');
        }
        return;
      }
      try {
        if (window.OfoqBridge && typeof window.OfoqBridge.onFreeimagePrepareUploadMonitor === 'function') {
          window.OfoqBridge.onFreeimagePrepareUploadMonitor();
        }
      } catch (e) {}
      sendStage('step_9_browse_device', '9. النقر على «استعرض من جهازك» لاختيار الصور المحددة للألبوم الصح...');
      trackTimer(function() {
        if (isAborted()) return;
        tapEl(browseTrigger, 'استعرض من جهازك', function() {
          trackTimer(function() {
            if (isAborted()) return;
            var upState = window.__ofoqFreeimageUploadState;
            if (upState && (upState.filesDelivered || upState.started)) {
              window.__ofoqFreeimageAlbumFlowRunning = false;
              return;
            }
            if (attempt < 2) {
              runStep9BrowseDevice(attempt + 1);
            } else {
              window.__ofoqFreeimageAlbumFlowRunning = false;
              var fileInput = document.querySelector('input[type="file"]');
              if (fileInput) {
                try { fileInput.click(); } catch (e) {}
              }
            }
          }, 1600);
        });
      }, 240);
    }

    function runStep8ClickUploadInMenu(attempt) {
      if (isAborted()) return;
      if (isUploadModalActuallyOpen() && findBrowseDeviceTrigger()) {
        runStep9BrowseDevice(0);
        return;
      }
      var uploadItem = findUploadMenuItem();
      if (!uploadItem) {
        if (attempt < 14) {
          trackTimer(function() { runStep8ClickUploadInMenu(attempt + 1); }, 350);
        } else {
          failOnce('failed', 'تم فتح القائمة ☰، لكن لم نعثر على زر «رفع» ظاهر أمام المستخدم.');
        }
        return;
      }
      sendStage('step_8_upload_menu', '8. النقر على «رفع» داخل القائمة ☰...');
      tapEl(uploadItem, 'رفع', function() {
        var waitUploadBox = 0;
        trackInterval(function(id) {
          if (isUploadModalActuallyOpen() && findBrowseDeviceTrigger()) {
            clearInterval(id);
            runStep9BrowseDevice(0);
            return;
          }
          waitUploadBox++;
          if (waitUploadBox >= 24) {
            clearInterval(id);
            if (attempt < 1) {
              runStep8ClickUploadInMenu(attempt + 1);
            } else {
              failOnce('failed', 'تم النقر على «رفع»، لكن لم تفتح نافذة الرفع وظهور «استعرض من جهازك».');
            }
          }
        }, 350);
      });
    }

    function runStep7OnAlbumPage(attempt) {
      if (isAborted()) return;
      if (isUploadModalActuallyOpen() && findBrowseDeviceTrigger()) {
        runStep9BrowseDevice(0);
        return;
      }
      try { window.scrollTo(0, 0); } catch (e) {}
      if (isHamburgerMenuOpen()) {
        sendStage('menu_opened', '7. تم فتح القائمة ☰؛ جاري النقر على «رفع»...');
        trackTimer(function() { runStep8ClickUploadInMenu(0); }, 280);
        return;
      }
      var menuBtn = findHamburgerMenuBtn();
      if (!menuBtn) {
        if (attempt < 14) {
          trackTimer(function() { runStep7OnAlbumPage(attempt + 1); }, 350);
        } else {
          failOnce('failed', 'لم نعثر على زر القائمة ☰ ظاهرًا أعلى يسار الصفحة.');
        }
        return;
      }
      sendStage('step_7_menu', '7. جاري الضغط على القائمة ☰ ثم «رفع»...');
      tapEl(menuBtn, 'القائمة ☰', function() {
        trackTimer(function() {
          if (isAborted()) return;
          if (isHamburgerMenuOpen() || findUploadMenuItem()) {
            sendStage('menu_opened', '7. تم فتح القائمة ☰؛ جاري النقر على «رفع»...');
            runStep8ClickUploadInMenu(0);
          } else if (attempt < 2) {
            runStep7OnAlbumPage(attempt + 1);
          } else {
            failOnce('failed', 'تم الضغط على القائمة ☰، لكن لم تفتح عناصر القائمة.');
          }
        }, 450);
      });
    }

    function findModalRoot() {
      var boxes = Array.prototype.slice.call(document.querySelectorAll(
        '#modal-form,.modal-box,[role="dialog"],.chevereto-modal,form'
      ));
      return boxes.find(function(box) {
        if (!isVis(box)) return false;
        var t = norm(box.innerText || box.textContent || '');
        return /إنشاء\\s*ألبوم\\s*جديد|اسم\\s*الألبوم|حفظ\\s*التغييرات|create\\s*new\\s*album|album\\s*name|save\\s*changes/i.test(t) ||
          !!box.querySelector('input[name*="album"],select[name*="privacy"]');
      }) || null;
    }

    function runSteps2To6InModal(attempt) {
      if (isAborted()) return;
      var modal = findModalRoot();
      if (!modal) {
        if (attempt < 20) {
          trackTimer(function() { runSteps2To6InModal(attempt + 1); }, 280);
        } else {
          failOnce('failed', 'لم تفتح نافذة إنشاء الألبوم الجديد بعد الضغط.');
        }
        return;
      }

      var titleInput = modal.querySelector(
        'input[name="form-album-name"],input[name*="album"][name*="name"],input[name="name"],input[type="text"]'
      );
      if (!titleInput || !isVis(titleInput)) {
        if (attempt < 20) {
          trackTimer(function() { runSteps2To6InModal(attempt + 1); }, 280);
        } else {
          failOnce('failed', 'لم يظهر حقل «اسم الألبوم» داخل النافذة.');
        }
        return;
      }

      sendStage('step_2_title', '2. كتابة عنوان الألبوم: ' + albumTitle);
      tapEl(titleInput, 'اسم الألبوم', function() {
        if (isAborted()) return;
        try { titleInput.focus(); } catch (e) {}
        setNativeVal(titleInput, albumTitle);

        trackTimer(function() {
          var descField = modal.querySelector(
            'textarea[name="form-album-description"],textarea[name*="description"],textarea'
          );
          var continuePrivacy = function() {
            trackTimer(function() {
              var privacySelect = modal.querySelector(
                'select[name="form-album-privacy"],select[name*="privacy"],select'
              );
              var selectPrivateOption = function() {
                if (privacySelect) {
                  var options = Array.prototype.slice.call(privacySelect.options || []);
                  var privateOnlyOpt = options.find(function(o) {
                    var txt = norm(o.text || '');
                    var val = String(o.value || '').toLowerCase();
                    if (/الرابط|link|كلمة مرور|password/i.test(txt) || val === 'private_but_link' || val === 'password') return false;
                    return /أنا\\s*فقط|just\\s*me/i.test(txt) || val === 'private';
                  }) || options.find(function(o) {
                    return String(o.value || '').toLowerCase() === 'private';
                  });
                  if (privateOnlyOpt) {
                    privacySelect.value = privateOnlyOpt.value;
                    privacySelect.selectedIndex = privateOnlyOpt.index;
                    privacySelect.dispatchEvent(new Event('input', { bubbles: true }));
                    privacySelect.dispatchEvent(new Event('change', { bubbles: true }));
                    try { if (window.jQuery) window.jQuery(privacySelect).trigger('change'); } catch (e) {}
                    sendStage('step_5_private_only', '5. اختيار الخصوصية: خاص (أنا فقط)');
                    cursorTo(privacySelect, 'اختيار · خاص (أنا فقط)', true);
                  }
                }
                trackTimer(function() {
                  var saveBtn = Array.prototype.slice.call(
                    modal.querySelectorAll('button,input[type="submit"],[role="button"]')
                  ).find(function(b) {
                    if (!isVis(b) || b.disabled) return false;
                    var lbl = norm(b.innerText || b.textContent || b.value || '');
                    return /حفظ\\s*التغييرات|save\\s*changes/i.test(lbl);
                  }) || modal.querySelector('button[type="submit"],input[type="submit"]');

                  if (!saveBtn) {
                    failOnce('failed', 'لم نعثر على زر حفظ التغييرات داخل نافذة الألبوم.');
                    return;
                  }
                  sendStage('step_6_save', '6. حفظ التغييرات وإنشاء الألبوم...');
                  tapEl(saveBtn, 'حفظ التغييرات', function() {
                    var waitStarted = Date.now();
                    trackInterval(function(watcherId) {
                      if (isAlbumPageUrl()) {
                        clearInterval(watcherId);
                        notifyAlbumDiscovered(location.href.split('#')[0]);
                        if (moveToAlbumMode) {
                          // Newly created album page is empty; go back to profile (S -> My Profile) to move uploaded images into it
                          trackTimer(function() { runBackToProfileFlow(0); }, 500);
                        } else {
                          trackTimer(function() { runStep7OnAlbumPage(0); }, 450);
                        }
                      } else if (Date.now() - waitStarted > 18000) {
                        clearInterval(watcherId);
                        failOnce('failed', 'انتهت مهلة انتظار فتح صفحة الألبوم بعد حفظ التغييرات.');
                      }
                    }, 350);
                  });
                }, 280);
              };
              if (privacySelect && isVis(privacySelect)) {
                sendStage('step_4_privacy', '4. فتح قائمة خصوصية الألبوم...');
                tapEl(privacySelect, 'خصوصية الألبوم', selectPrivateOption);
              } else {
                selectPrivateOption();
              }
            }, 220);
          };
          if (descField && isVis(descField)) {
            sendStage('step_3_tags', '3. كتابة الوسوم في وصف الألبوم...');
            tapEl(descField, 'وصف الألبوم (الوسوم)', function() {
              if (isAborted()) return;
              try { descField.focus(); } catch (e) {}
              if (albumTags) setNativeVal(descField, albumTags);
              continuePrivacy();
            });
          } else {
            continuePrivacy();
          }
        }, 200);
      });
    }

    function collectUploadedTokens() {
      var tokens = [];
      unlinkedUploadedUrls.forEach(function(u) {
        try {
          var s = String(u || '');
          var m = s.match(/\\/i\\/([a-zA-Z0-9_-]+)/i) || s.match(/\\/([a-zA-Z0-9_-]+)\\.(?:jpe?g|png|webp|gif)/i);
          if (m && m[1]) {
            var tok = m[1].replace(/\\.(md|th)$/i, '').toLowerCase();
            if (tok && tokens.indexOf(tok) === -1) tokens.push(tok);
          }
        } catch (e) {}
      });
      return tokens;
    }

    function collectAlbumImageLinksFromDom() {
      var out = [];
      var cards = Array.prototype.slice.call(document.querySelectorAll('.list-item a[href*="/i/"],.list-item img[src],a[href*="/i/"],img[src*="iili.io"]'));
      cards.forEach(function(node) {
        var u = node.href || node.getAttribute('src') || '';
        if (u && /freeimage\\.host\\/i\\/|iili\\.io\\//i.test(u) && out.indexOf(u) === -1) out.push(u);
      });
      return out;
    }

    function verifyUploadedImagesInsideAlbum(attempt) {
      if (isAborted()) return;
      var domLinks = collectAlbumImageLinksFromDom();
      var tokens = collectUploadedTokens();
      var matchedCount = tokens.length
        ? domLinks.filter(function(link) {
            var low = link.toLowerCase();
            return tokens.some(function(t) { return low.indexOf(t) !== -1; });
          }).length
        : domLinks.length;
      if (domLinks.length >= expectedUploadCount && (matchedCount > 0 || !tokens.length)) {
        window.__ofoqFreeimageAlbumFlowRunning = false;
        sendStage('move_5_verify', 'تم نقل الصور والتأكد من ظهورها داخل الألبوم بنجاح.');
        try {
          if (window.OfoqBridge && typeof window.OfoqBridge.onFreeimageUploadStatus === 'function') {
            window.OfoqBridge.onFreeimageUploadStatus(JSON.stringify({
              event: 'completed',
              albumUrl: location.href.split('#')[0],
              albumTitle: albumTitle,
              expectedCount: expectedUploadCount,
              imageUrls: unlinkedUploadedUrls,
              albumImageUrls: domLinks,
              albumImagesVerified: true,
              percent: 100
            }));
          }
        } catch (e) {}
        return;
      }
      if (attempt < 14) {
        trackTimer(function() { verifyUploadedImagesInsideAlbum(attempt + 1); }, 600);
      } else {
        failOnce('failed', 'لم نتمكن من تأكيد ظهور الصور المنقولة داخل الألبوم بعد النقل.');
      }
    }

    function findActionsMenuBtn() {
      var list = Array.prototype.slice.call(document.querySelectorAll('a,button,[role="button"],[data-action]'));
      return list.find(function(el) {
        if (!isVis(el)) return false;
        var t = norm(el.innerText || el.textContent || el.getAttribute('aria-label') || '');
        return /^(إجراءات|actions?|خيارات\\s*المحدد|selected\\s*actions?)$/i.test(t) ||
          /إجراءات|actions/i.test(t) && t.length <= 28;
      }) || null;
    }

    function findMoveToAlbumMenuItem() {
      var list = Array.prototype.slice.call(document.querySelectorAll('a,button,li,[role="menuitem"],[data-action]'));
      return list.find(function(el) {
        if (!isVis(el)) return false;
        var t = norm(el.innerText || el.textContent || '');
        return /نقل\\s*(إلى|ل)\\s*ألبوم|أضف\\s*(إلى|ل)\\s*ألبوم|move\\s*to\\s*album|add\\s*to\\s*album/i.test(t);
      }) || null;
    }

    function confirmMoveIntoTargetAlbum(attempt) {
      if (isAborted()) return;
      var modal = Array.prototype.slice.call(document.querySelectorAll('#modal-form,.modal-box,[role="dialog"],.chevereto-modal,form')).find(function(b) {
        return isVis(b);
      });
      if (!modal) {
        if (attempt < 16) {
          trackTimer(function() { confirmMoveIntoTargetAlbum(attempt + 1); }, 350);
        } else {
          failOnce('failed', 'لم تفتح نافذة اختيار الألبوم لنقل الصور إليها.');
        }
        return;
      }
      var sel = modal.querySelector('select[name*="album"],select');
      var targetId = extractAlbumId(targetAlbumUrl);
      if (sel) {
        var opts = Array.prototype.slice.call(sel.options || []);
        var matchOpt = opts.find(function(o) {
          var v = String(o.value || '').toLowerCase();
          var t = normTitle(o.text || '');
          if (targetId && v && v.indexOf(targetId) !== -1) return true;
          return !!(normTitle(albumTitle) && t === normTitle(albumTitle));
        });
        if (matchOpt) {
          sel.value = matchOpt.value;
          sel.selectedIndex = matchOpt.index;
          sel.dispatchEvent(new Event('input', { bubbles: true }));
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          try { if (window.jQuery) window.jQuery(sel).trigger('change'); } catch (e) {}
        }
      }
      var confirmBtn = Array.prototype.slice.call(modal.querySelectorAll('button,input[type="submit"],[role="button"]')).find(function(b) {
        if (!isVis(b) || b.disabled) return false;
        var lbl = norm(b.innerText || b.textContent || b.value || '');
        return /نقل|حفظ|تأكيد|إرسال|move|save|submit|confirm/i.test(lbl);
      }) || modal.querySelector('button[type="submit"],input[type="submit"]');
      if (!confirmBtn) {
        failOnce('failed', 'لم نعثر على زر تأكيد نقل الصور داخل نافذة الألبوم.');
        return;
      }
      sendStage('move_4_confirm', 'تأكيد نقل الصور المحددة إلى الألبوم...');
      tapEl(confirmBtn, 'تأكيد النقل للألبوم', function() {
        var checks = 0;
        trackInterval(function(id) {
          if (isAlbumPageUrl()) {
            clearInterval(id);
            trackTimer(function() { verifyUploadedImagesInsideAlbum(0); }, 550);
            return;
          }
          checks++;
          if (checks >= 12) {
            clearInterval(id);
            if (targetAlbumUrl) {
              location.href = targetAlbumUrl;
            } else {
              failOnce('failed', 'تم إرسال أمر النقل، لكن تعذر فتح الألبوم للتحقق من الصور.');
            }
          }
        }, 500);
      });
    }

    function runSelectAndMoveUnlinkedImagesOnProfile(attempt) {
      if (isAborted()) return;
      var tokens = collectUploadedTokens();
      var cards = Array.prototype.slice.call(document.querySelectorAll('.list-item,[data-type="image"]')).filter(function(c) {
        var tp = (c.getAttribute('data-type') || '').toLowerCase();
        if (tp && tp !== 'image') return false;
        return !!c.querySelector('a[href*="/i/"],img');
      });
      var matchedCards = tokens.length ? cards.filter(function(card) {
        var html = (card.innerHTML || '').toLowerCase();
        var dataId = (card.getAttribute('data-id') || '').toLowerCase();
        return tokens.some(function(t) { return dataId === t || html.indexOf(t) !== -1; });
      }) : cards.slice(0, expectedUploadCount);
      if (!matchedCards.length && cards.length) {
        matchedCards = cards.slice(0, expectedUploadCount);
      }
      if (!matchedCards.length) {
        if (attempt < 10) {
          trackTimer(function() { runSelectAndMoveUnlinkedImagesOnProfile(attempt + 1); }, 500);
        } else {
          failOnce('failed', 'لم نعثر على الصور المرفوعة في صفحة «ملفي الشخصي» لنقلها إلى الألبوم.');
        }
        return;
      }
      sendStage('move_1_select_images', 'الحالة 1: تحديد الصور المرفوعة لنقلها داخل الألبوم...');
      var idx = 0;
      function selectNextCard() {
        if (isAborted()) return;
        if (idx >= matchedCards.length) {
          var actionsBtn = findActionsMenuBtn();
          if (!actionsBtn) {
            failOnce('failed', 'تم تحديد الصور، لكن لم يظهر زر «إجراءات» لنقلها إلى الألبوم.');
            return;
          }
          sendStage('move_2_actions', 'الحالة 1: الضغط على «إجراءات»...');
          tapEl(actionsBtn, 'إجراءات', function() {
            var moveItem = findMoveToAlbumMenuItem();
            if (!moveItem) {
              trackTimer(function() {
                var retryMove = findMoveToAlbumMenuItem();
                if (!retryMove) {
                  failOnce('failed', 'لم يظهر خيار «نقل إلى ألبوم» داخل قائمة الإجراءات.');
                  return;
                }
                sendStage('move_3_move_album', 'الحالة 1: اختيار «نقل إلى ألبوم»...');
                tapEl(retryMove, 'نقل إلى ألبوم', function() { confirmMoveIntoTargetAlbum(0); });
              }, 450);
              return;
            }
            sendStage('move_3_move_album', 'الحالة 1: اختيار «نقل إلى ألبوم»...');
            tapEl(moveItem, 'نقل إلى ألبوم', function() { confirmMoveIntoTargetAlbum(0); });
          });
          return;
        }
        var card = matchedCards[idx++];
        var selBtn = card.querySelector('.list-item-select,[data-action="select"],input[type="checkbox"],[class*="select"]') || card;
        tapEl(selBtn, 'تحديد الصورة المرفوعة (' + idx + '/' + matchedCards.length + ')', selectNextCard);
      }
      selectNextCard();
    }

    function startCreateAlbumOnProfileHome(createBtn) {
      if (isAborted()) return;
      try {
        if (window.OfoqBridge && typeof window.OfoqBridge.onFreeimageProfileDiscovered === 'function') {
          window.OfoqBridge.onFreeimageProfileDiscovered(location.href.split('#')[0]);
        }
      } catch (e) {}
      var existingDomUrl = findExistingAlbumUrlInDom(albumTitle);
      if (existingDomUrl) {
        notifyAlbumDiscovered(existingDomUrl);
        if (moveToAlbumMode) {
          runSelectAndMoveUnlinkedImagesOnProfile(0);
        } else {
          sendStage('step_6_save', 'الألبوم «' + albumTitle + '» جاهز مسبقاً؛ استخدامه لرفع الصور...');
          location.href = existingDomUrl;
        }
        return;
      }
      if (!createAlbumFirst && albumSubmitted && !moveToAlbumMode && targetAlbumUrl) {
        location.href = targetAlbumUrl;
        return;
      }
      if (hasDuplicateAlbumInDom(albumTitle)) {
        failOnce('duplicate_album', 'الألبوم «' + albumTitle + '» موجود بالفعل في صفحتك الرئيسية. لن ننشئ ألبومًا بنفس الاسم مرتين.');
        return;
      }
      if (findModalRoot()) {
        runSteps2To6InModal(0);
        return;
      }
      sendStage('step_1_create_album', '1. تم تأكيد الصفحة الرئيسية؛ الضغط على «إنشاء ألبوم جديد»...');
      tapEl(createBtn, 'إنشاء ألبوم جديد', function() {
        runSteps2To6InModal(0);
      });
    }

    function runBackToProfileFlow(attempt) {
      if (isAborted()) return;
      try { window.scrollTo(0, 0); } catch (e) {}

      var homeCreateBtn = findCreateAlbumBtn();
      if (homeCreateBtn) {
        startCreateAlbumOnProfileHome(homeCreateBtn);
        return;
      }

      var myProfileItem = findMyProfileMenuItem();
      if (myProfileItem) {
        try {
          var anchor = (myProfileItem.tagName === 'A' ? myProfileItem : myProfileItem.querySelector('a[href]'));
          if (anchor && anchor.href && window.OfoqBridge && typeof window.OfoqBridge.onFreeimageProfileDiscovered === 'function') {
            window.OfoqBridge.onFreeimageProfileDiscovered(new URL(anchor.href, location.origin).href.split('#')[0]);
          }
        } catch (e) {}
        sendStage('back_2_my_profile', 'الانتقال عبر «ملفي الشخصي»...');
        tapEl(myProfileItem, 'ملفي الشخصي', function() {
          var waitProfile = 0;
          trackInterval(function(id) {
            var btnNow = findCreateAlbumBtn();
            if (btnNow) {
              clearInterval(id);
              startCreateAlbumOnProfileHome(btnNow);
              return;
            }
            waitProfile++;
            if (waitProfile >= 16) {
              clearInterval(id);
              failOnce('failed', 'تم الضغط على «ملفي الشخصي»، لكن لم يظهر زر «إنشاء ألبوم جديد».');
            }
          }, 450);
        });
        return;
      }

      var accountBtn = findAccountBadgeBtn();
      if (accountBtn) {
        sendStage('back_1_account_icon', 'الحالة 1: الضغط على أيقونة الحساب (S) أعلى الصفحة...');
        tapEl(accountBtn, 'أيقونة الحساب (S)', function() {
          var waitMenu = 0;
          trackInterval(function(id) {
            var profileItem = findMyProfileMenuItem();
            if (profileItem) {
              clearInterval(id);
              runBackToProfileFlow(attempt + 1);
              return;
            }
            var btnNow = findCreateAlbumBtn();
            if (btnNow) {
              clearInterval(id);
              startCreateAlbumOnProfileHome(btnNow);
              return;
            }
            waitMenu++;
            if (waitMenu >= 10) {
              clearInterval(id);
              if (attempt < 2) {
                runBackToProfileFlow(attempt + 1);
              } else {
                failOnce('failed', 'تم الضغط على أيقونة الحساب (S)، لكن لم تظهر قائمة «ملفي الشخصي».');
              }
            }
          }, 320);
        });
        return;
      }

      var pageTxt = norm((document.body && document.body.innerText) || '');
      if (/sign in|تسجيل الدخول/i.test(pageTxt) && !findProfileUrlInDom()) {
        failOnce('awaiting_login', 'سجّل الدخول إلى حسابك على Freeimage أولاً ثم أعد المحاولة.');
        return;
      }

      if (attempt < 6) {
        trackTimer(function() { runBackToProfileFlow(attempt + 1); }, 500);
      } else {
        failOnce('failed', 'تعذر العثور على أيقونة الحساب (S) أو زر «إنشاء ألبوم جديد» على Freeimage.');
      }
    }

    // Entry router — strictly separates Case 1 (uploaded without album), Case 2 (album ready, upload via ☰), and Create Album First
    if (moveToAlbumMode) {
      if (isAlbumPageUrl()) {
        var albumIdCur = extractAlbumId(location.href);
        var albumIdExp = extractAlbumId(targetAlbumUrl);
        if (!albumIdExp || albumIdCur === albumIdExp) {
          var alreadyDom = collectAlbumImageLinksFromDom();
          if (alreadyDom.length >= expectedUploadCount) {
            verifyUploadedImagesInsideAlbum(0);
            return;
          }
        }
      }
      runBackToProfileFlow(0);
      return;
    }

    if (isAlbumPageUrl() && albumSubmitted) {
      notifyAlbumDiscovered(location.href.split('#')[0]);
      sendStage('step_7_menu', '7. فتحت صفحة الألبوم الصح؛ جاري فتح القائمة ☰ ثم «رفع»...');
      trackTimer(function() { runStep7OnAlbumPage(0); }, 450);
      return;
    }

    if (!createAlbumFirst && albumSubmitted) {
      if (isUploadModalActuallyOpen() && findBrowseDeviceTrigger()) {
        runStep9BrowseDevice(0);
        return;
      }
      if (menuAlreadyOpened) {
        sendStage('step_8_upload_menu', '8. متابعة النقر على «رفع»...');
        trackTimer(function() { runStep8ClickUploadInMenu(0); }, 400);
        return;
      }
      if (targetAlbumUrl && !isAlbumPageUrl()) {
        sendStage('step_6_save', 'الحالة 2: التوجه للألبوم الصح ثم الرفع عبر القائمة ☰...');
        window.__ofoqFreeimageAlbumFlowRunning = false;
        location.href = targetAlbumUrl;
        return;
      }
      sendStage('step_7_menu', 'الحالة 2: فتح القائمة ☰ ثم «رفع» للألبوم الصح...');
      trackTimer(function() { runStep7OnAlbumPage(0); }, 400);
      return;
    }

    if (menuAlreadyOpened) {
      sendStage('step_8_upload_menu', '8. متابعة النقر على «رفع»...');
      trackTimer(function() { runStep8ClickUploadInMenu(0); }, 400);
      return;
    }

    var createBtn = findCreateAlbumBtn();
    if (createBtn) {
      startCreateAlbumOnProfileHome(createBtn);
      return;
    }

    runBackToProfileFlow(0);
  } catch (err) {
    window.__ofoqFreeimageAlbumFlowRunning = false;
  }
})();
        """.trimIndent()
        webView.evaluateJavascript(script, null)
    }

    private fun resetCurrentTabScanState() {
        AppSessionData.clearScanStateOnBrowserResume = false
        AppSessionData.isLiveScanning = false
        AppSessionData.liveScanPct = 0
        AppSessionData.pendingImages = emptyList()
        AppSessionData.isGalleryOpen = false
        activeScanTabId = null
        detectedImages = emptyList()
        if (::tabsState.isInitialized) {
            val activeId = tabsState.activeTabId
            perTabImages[activeId] = emptyList()
            hasUserScannedTab[activeId] = false
        }
        updateFabCountUi(0, false)
    }

    private fun updateFabCountUi(count: Int, animateBounce: Boolean) {
        val scanned = hasUserScannedTab[tabsState.activeTabId] == true
        if (scanned && count > 0 && AppSessionData.isGalleryOpen) {
            tvFabBadge.visibility = View.VISIBLE
            tvFabBadge.text = if (count > 99) "99+" else count.toString()
            fabDownload.alpha = 1.0f
            if (animateBounce) {
                fabContainer.scaleX = 0.82f
                fabContainer.scaleY = 0.82f
                fabContainer.animate()
                    .scaleX(1f)
                    .scaleY(1f)
                    .setDuration(260L)
                    .setInterpolator(OvershootInterpolator(1.6f))
                    .start()
            }
        } else {
            tvFabBadge.visibility = View.GONE
            fabDownload.alpha = 1.0f
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_browser)

        webView = findViewById(R.id.webView)
        btnAiAutoToggle = findViewById(R.id.btnAiAutoToggle)
        urlInput = findViewById(R.id.urlInput)
        progressBar = findViewById(R.id.progressBar)
        fabContainer = findViewById(R.id.fabContainer)
        fabDownload = findViewById(R.id.fabDownload)
        tvFabBadge = findViewById(R.id.tvFabBadge)
        btnWebBack = findViewById(R.id.btnWebBack)
        btnWebForward = findViewById(R.id.btnWebForward)
        rvBottomTabs = findViewById(R.id.rvBottomTabs)
        btnNewTab = findViewById(R.id.btnNewTab)
        btnTabGroups = findViewById(R.id.btnTabGroups)
        btnBrowserMenu = findViewById(R.id.btnBrowserMenu)
        tvTabCountBadge = findViewById(R.id.tvTabCountBadge)
        llImgbbBatchProgress = findViewById(R.id.llImgbbBatchProgress)
        tvImgbbBatchStatus = findViewById(R.id.tvImgbbBatchStatus)
        pbImgbbBatch = findViewById(R.id.pbImgbbBatch)
        btnImgbbBatchCancel = findViewById(R.id.btnImgbbBatchCancel)
        tvBrowserOfflineBanner = findViewById(R.id.tvBrowserOfflineBanner)
        browserRootFrame = findViewById(R.id.browserRootFrame)
        llBrowserAiCursorWrap = findViewById(R.id.llBrowserAiCursorWrap)
        viewBrowserAiRipple = findViewById(R.id.viewBrowserAiRipple)
        viewBrowserAiReticle = findViewById(R.id.viewBrowserAiReticle)
        viewBrowserAiCursor = findViewById(R.id.viewBrowserAiCursor)
        tvBrowserAiCursorLabel = findViewById(R.id.tvBrowserAiCursorLabel)
        val cursorDensity = resources.displayMetrics.density
        viewBrowserAiCursor.pivotX = 4.5f * cursorDensity
        viewBrowserAiCursor.pivotY = 3.5f * cursorDensity
        setupBrowserConnectivityMonitor()
        if (isBrowserAiAutoActiveForCursor()) {
            ensureBrowserAiCursorVisible()
        }

        btnImgbbBatchCancel.setOnClickListener {
            stopAllAiAutoAndSmartBrainAutomations(
                disableAllModes = true,
                reasonMessage = "تم إيقاف AI Auto وأتمتة المتصفح بالكامل."
            )
        }
        if (AppSessionData.pendingImgbbBatchTotal > 0 &&
            (AppSessionData.pendingImgbbBatchUris.isNotEmpty() || AppSessionData.pendingImgbbUploadStarted)
        ) {
            val total = AppSessionData.pendingImgbbBatchTotal
            refreshImgbbBatchBar(
                done = 0,
                total = total,
                statusText = if (AppSessionData.pendingImgbbUploadFinished)
                    "اكتمل رفع الصور: \$total / \$total. جاري إنهاء إنشاء الألبوم..."
                else
                    "الصور تُرفع الآن على ImgBB: 0 / \$total. لن ننتقل إلى إجراءات الألبوم قبل اكتمالها.",
                visible = true
            )
        }

        btnAiAutoToggle.setOnClickListener { showAiControlDialog() }
        btnAiAutoToggle.setOnLongClickListener {
            toggleAiAutoClean()
            true
        }
        startBrowserAiFabAnimation()

        if (savedInstanceState == null) {
            AppSettingsStore.setAiAutoFolderEnabled(this, false)
            AppSettingsStore.setAiAutoImgbbEnabled(this, false)
            AppSettingsStore.setAiAutoCleanEnabled(this, false)
            AppSettingsStore.setAiPageDirection(this, "off")
            cancelPendingPixivAutoStart()
            lastAutoFolderUrl = ""
            AppSessionData.clearPendingPixivMetadata()
        }
        refreshAiAutoUi()

        autoOpenGalleryOnFirstScan = intent.getBooleanExtra(EXTRA_AUTO_GALLERY, false)
        val extraStartUrl = intent.getStringExtra(EXTRA_INITIAL_URL)
        val defaultHomeUrl = AppSettingsStore.getDefaultHomeUrl(this)
        tabsState = BrowserTabsStore.load(this, extraStartUrl ?: defaultHomeUrl)
        val requestedStartUrl = extraStartUrl?.takeIf { it.isNotBlank() }
        if (requestedStartUrl != null) {
            val requestedSiteKey = tabSiteKey(requestedStartUrl)
            val existingSiteTab = tabsState.tabs.firstOrNull {
                tabSiteKey(it.url) == requestedSiteKey
            }
            if (existingSiteTab != null) {
                existingSiteTab.url = requestedStartUrl
                existingSiteTab.title = BrowserTabsStore.deriveTabLabel(requestedStartUrl, null)
                tabsState.activeTabId = existingSiteTab.id
            } else {
                val newSiteTab = BrowserTabItem(
                    id = "tab_" + System.currentTimeMillis() + "_" + (tabsState.tabs.size + 1),
                    title = BrowserTabsStore.deriveTabLabel(requestedStartUrl, null),
                    url = requestedStartUrl,
                    groupId = null,
                    isIncognito = false
                )
                tabsState.tabs.add(newSiteTab)
                tabsState.activeTabId = newSiteTab.id
            }
            BrowserTabsStore.save(this, tabsState)
        }
        val startUrl = requestedStartUrl ?: getActiveTab()?.url ?: defaultHomeUrl
        webViewOwnerTabId = tabsState.activeTabId

        tabAdapter = BottomTabAdapter()
        rvBottomTabs.layoutManager = LinearLayoutManager(this, LinearLayoutManager.HORIZONTAL, false)
        rvBottomTabs.adapter = tabAdapter
        refreshBottomTabsUi()

        btnNewTab.setOnClickListener { createNewTab(getActiveTab()?.groupId) }
        btnTabGroups.setOnClickListener { showTabSwitcherGridDialog() }
        btnBrowserMenu.setOnClickListener { showBrowserMenuDialog() }

        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(webView, true)

        webView.setBackgroundColor(Color.parseColor("#0F1117"))
        webView.visibility = View.VISIBLE
        webView.onResume()
        webView.resumeTimers()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            useWideViewPort = true
            loadWithOverviewMode = true
            builtInZoomControls = true
            displayZoomControls = false
            allowFileAccess = true
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            userAgentString = userAgentString.replace("; wv", "")
        }

        webView.addJavascriptInterface(ImageBridge(), "OfoqBridge")

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (view !== webView ||
                    webViewOwnerTabId != tabsState.activeTabId ||
                    view?.url == "about:blank"
                ) return
                webLoadProgress = newProgress
                if (newProgress in 1..99) {
                    isWebPageLoading = true
                    progressBar.visibility = View.VISIBLE
                    view?.evaluateJavascript("window.__ofoqNativePageLoading = true;", null)
                } else {
                    if (newProgress >= 100) {
                        isWebPageLoading = false
                        view?.evaluateJavascript("window.__ofoqNativePageLoading = false;", null)
                    }
                    progressBar.visibility = View.GONE
                }
                progressBar.progress = newProgress
            }

            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                val currentHost = try {
                    Uri.parse(webView?.url ?: "").host?.lowercase() ?: ""
                } catch (_: Exception) { "" }
                val isImgBb = currentHost == "imgbb.com" || currentHost.endsWith(".imgbb.com")
                val queuedUris = AppSessionData.pendingImgbbBatchUris
                val isFreeimage = isFreeimageHost(webView?.url)
                val queuedFreeimageUris = AppSessionData.pendingFreeimageBatchUris

                if (isFreeimage && AppSessionData.pendingFreeimageAutoUpload &&
                    !isPendingFreeimageLocalBatchReady()
                ) {
                    refreshImgbbBatchBar(
                        0,
                        AppSessionData.pendingFreeimageExpectedCount.coerceAtLeast(1),
                        "أوقف Ofoq Smart Brain تسليم الصور: لم يتم تأكيد إنشاء مجلد الدفعة المحلية وحفظ كل الصور داخله بعد. لن يبدأ رفع Freeimage قبل اكتمال هذه الخطوة.",
                        true
                    )
                    filePathCallback?.onReceiveValue(null)
                    return true
                }

                if (queuedFreeimageUris.isNotEmpty() && isFreeimage) {
                    if (!isPendingFreeimageLocalBatchReady()) {
                        AppSessionData.resetPendingFreeimageUpload()
                        AppSessionData.aiAutoTaskRunning = false
                        AppSessionData.galleryAiAutoActive = false
                        AppSessionData.browserAiAutoActive = AppSettingsStore.isAiAutoCleanEnabled(this@BrowserActivity)
                        refreshAiAutoUi()
                        refreshImgbbBatchBar(
                            0, 1,
                            "تم رفض تسليم الدفعة إلى Freeimage لأن مجلد الحفظ داخل Downloads لم يتم تأكيده أولاً.",
                            true
                        )
                        filePathCallback?.onReceiveValue(null)
                        return true
                    }
                    val expected = AppSessionData.pendingFreeimageExpectedCount
                    val readableUris = queuedFreeimageUris.filter { uri ->
                        try {
                            contentResolver.openFileDescriptor(uri, "r")?.use { true } ?: false
                        } catch (_: Exception) { false }
                    }.distinct()
                    if (readableUris.size != expected || readableUris.size != queuedFreeimageUris.size) {
                        AppSessionData.resetPendingFreeimageUpload()
                        AppSessionData.aiAutoTaskRunning = false
                        AppSessionData.galleryAiAutoActive = false
                        AppSessionData.browserAiAutoActive = AppSettingsStore.isAiAutoCleanEnabled(this@BrowserActivity)
                        refreshAiAutoUi()
                        refreshImgbbBatchBar(
                            readableUris.size, expected.coerceAtLeast(1),
                            "لم نستطع قراءة كل الصور المحفوظة للدفعة الجديدة؛ لم يبدأ الرفع حتى لا نرسل صورًا ناقصة.",
                            true
                        )
                        filePathCallback?.onReceiveValue(null)
                    } else {
                        AppSessionData.pendingFreeimageBatchUris = emptyList()
                        AppSessionData.pendingFreeimageFilesDelivered = true
                        refreshImgbbBatchBar(
                            0, expected.coerceAtLeast(1),
                            "AI Auto: تم تسليم الصور الـ\$expected المحفوظة للتو إلى Freeimage. ننتظر بدء الرفع...",
                            true
                        )
                        filePathCallback?.onReceiveValue(readableUris.toTypedArray())
                    }
                    return true
                }

                if (queuedUris.isNotEmpty() && isImgBb) {
                    val urisArray = queuedUris.filter { uri ->
                        try {
                            contentResolver.openFileDescriptor(uri, "r")?.use { true } ?: false
                        } catch (_: Exception) { false }
                    }.distinct().toTypedArray()
                    AppSessionData.pendingImgbbBatchUris = emptyList()

                    if (urisArray.isEmpty()) {
                        refreshImgbbBatchBar(
                            done = 0,
                            total = queuedUris.size,
                            statusText = "فشل فتح الصور المحفوظة؛ لم يتم تسليم ملفات غير قابلة للقراءة إلى ImgBB.",
                            visible = true
                        )
                        filePathCallback?.onReceiveValue(null)
                    } else {
                        refreshImgbbBatchBar(
                            done = 0,
                            total = urisArray.size,
                            statusText = "تم تسليم \${urisArray.size} صورة إلى ImgBB. جاري انتظار اكتمال الرفع.",
                            visible = true
                        )
                        filePathCallback?.onReceiveValue(urisArray)
                    }
                    return true
                }

                this@BrowserActivity.filePathCallback?.onReceiveValue(null)
                this@BrowserActivity.filePathCallback = filePathCallback
                return try {
                    val params = fileChooserParams
                    val multiple = params?.mode == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE
                    val intent = params?.createIntent()
                        ?: Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                            addCategory(Intent.CATEGORY_OPENABLE)
                            type = "image/*"
                        }
                    if (multiple) intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                    intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    if (intent.type.isNullOrBlank()) intent.type = "image/*"
                    fileChooserLauncher.launch(intent)
                    true
                } catch (error: Exception) {
                    this@BrowserActivity.filePathCallback = null
                    Toast.makeText(
                        this@BrowserActivity,
                        "تعذر فتح نافذة اختيار الصور: \${error.message.orEmpty()}",
                        Toast.LENGTH_LONG
                    ).show()
                    false
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest?): WebResourceResponse? {
                val reqUrl = request?.url?.toString().orEmpty()
                if (request != null && !request.isForMainFrame && isBlockedAdRequest(reqUrl)) {
                    return WebResourceResponse(
                        "text/plain",
                        "utf-8",
                        204,
                        "No Content",
                        emptyMap(),
                        ByteArrayInputStream(ByteArray(0))
                    )
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val scheme = request?.url?.scheme?.lowercase() ?: return true
                if (scheme == "http" || scheme == "https") {
                    if (request.isForMainFrame) {
                        clearExpectedNavigationLock()
                    }
                    return false
                }
                return true
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                super.onPageStarted(view, url, favicon)
                if (view !== webView ||
                    webViewOwnerTabId != tabsState.activeTabId ||
                    url == "about:blank" ||
                    isStaleCrossSiteCallbackForPendingTabSwitch(url)
                ) return
                if (expectedNavTabId == webViewOwnerTabId &&
                    expectedNavSiteKey.isNotBlank() &&
                    tabSiteKey(url.orEmpty()) == expectedNavSiteKey
                ) {
                    clearExpectedNavigationLock()
                }
                smartBrainNativePageUrl = url.orEmpty()
                isWebPageLoading = true
                webLoadProgress = 0
                cancelPendingAiCleanerAfterLoad()
                view?.evaluateJavascript(
                    "window.__ofoqNativePageLoading = true; window.__ofoqAiRunning = false; if (window.__ofoqAiTimer) { clearTimeout(window.__ofoqAiTimer); window.__ofoqAiTimer = null; }",
                    null
                )
            }

            override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
                super.doUpdateVisitedHistory(view, url, isReload)
                if (view !== webView ||
                    webViewOwnerTabId != tabsState.activeTabId ||
                    url == "about:blank" ||
                    isStaleCrossSiteCallbackForPendingTabSwitch(url)
                ) return
                syncUrlBar(url)
                updateActiveTabMetadata(url, view?.title)
                if (!url.isNullOrBlank()) {
                    BrowsingHistoryStore.recordVisit(
                        this@BrowserActivity,
                        view?.title ?: url,
                        url,
                        getActiveTab()?.isIncognito ?: false
                    )
                }
                updateNavState()
                if (AppSettingsStore.isAiAutoCleanEnabled(this@BrowserActivity)) {
                    scheduleAiCleanerAfterPageLoad(2200L)
                }
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (view !== webView ||
                    webViewOwnerTabId != tabsState.activeTabId ||
                    url == "about:blank" ||
                    isStaleCrossSiteCallbackForPendingTabSwitch(url)
                ) return
                if (expectedNavTabId == webViewOwnerTabId &&
                    expectedNavSiteKey.isNotBlank() &&
                    tabSiteKey(url.orEmpty()) == expectedNavSiteKey
                ) {
                    clearExpectedNavigationLock()
                }
                smartBrainNativePageUrl = url.orEmpty()

                if (pendingClearHistoryTabId == webViewOwnerTabId) {
                    webView.clearHistory()
                    pendingClearHistoryTabId = null
                }
                isWebPageLoading = false
                webLoadProgress = 100
                progressBar.visibility = View.GONE
                view?.evaluateJavascript("window.__ofoqNativePageLoading = false;", null)
                view?.invalidate()
                view?.requestLayout()
                injectPixivAdCosmeticHideScript(view, url)
                CookieManager.getInstance().flush()
                syncUrlBar(url)
                updateActiveTabMetadata(url, view?.title)
                if (!url.isNullOrBlank()) {
                    BrowsingHistoryStore.recordVisit(
                        this@BrowserActivity,
                        view?.title ?: url,
                        url,
                        getActiveTab()?.isIncognito ?: false
                    )
                }
                updateNavState()
                refreshAiAutoUi()
                if (handleUnexpectedSiteDuringUploadAutomation(url)) {
                    return
                }
                if (isFreeimageHost(url)) {
                    hostRecoveryAttempts = 0
                    maybeSaveFreeimageProfileUrl(url)
                    val localBatchReady = isPendingFreeimageLocalBatchReady()
                    if (AppSessionData.pendingFreeimageAutoUpload && localBatchReady) {
                        val expected = AppSessionData.pendingFreeimageExpectedCount.coerceAtLeast(1)
                        val bannerMsg = when {
                            AppSessionData.pendingFreeimageMoveToAlbumMode ->
                                "Ofoq Smart Brain: الصور مرفوعة بدون ألبوم — جاري الدخول عبر (S) ثم «ملفي الشخصي» لإنشاء الألبوم ونقلها إليه دون إعادة الرفع."
                            AppSessionData.pendingFreeimageCreateAlbumFirst &&
                                !AppSessionData.pendingFreeimageFilesDelivered &&
                                !AppSessionData.pendingFreeimageUploadStarted ->
                                "Ofoq Smart Brain: تم تأكيد مجلد الدفعة Downloads/\${AppSessionData.pendingFreeimageLocalFolderPath.substringAfter("Downloads/")} (\$expected صورة). جاري إنشاء الألبوم ثم الرفع..."
                            !AppSessionData.pendingFreeimageFilesDelivered &&
                                !AppSessionData.pendingFreeimageUploadStarted ->
                                "Ofoq Smart Brain: الألبوم جاهز — جاري فتح القائمة ☰ ثم «رفع» والتأكد من اختيار الألبوم الصح (\$expected صورة)."
                            else ->
                                "Ofoq Smart Brain: تم تأكيد مجلد الدفعة Downloads/\${AppSessionData.pendingFreeimageLocalFolderPath.substringAfter("Downloads/")} وحفظ \$expected صورة داخله. نتابع الرفع والتحقق داخل الألبوم."
                        }
                        refreshImgbbBatchBar(0, 10, bannerMsg, true)
                    } else if (AppSessionData.pendingFreeimageAutoUpload) {
                        AppSessionData.resetPendingFreeimageUpload()
                        AppSessionData.aiAutoTaskRunning = false
                        AppSessionData.galleryAiAutoActive = false
                        AppSessionData.browserAiAutoActive = AppSettingsStore.isAiAutoCleanEnabled(this@BrowserActivity)
                        refreshAiAutoUi()
                        refreshImgbbBatchBar(
                            0, 1,
                            "أوقف Ofoq Smart Brain الانتقال إلى Freeimage لأن مجلد الدفعة المحلية لم يتم تأكيده. ارجع إلى Pixiv وشغّل AI Auto من جديد.",
                            true
                        )
                    }
                    if (localBatchReady && !aiAutoStopRequested) {
                        val expectedFreeimageUrl = url.orEmpty()
                        webView.postDelayed({
                            if (!isFinishing && !aiAutoStopRequested && webView.url == expectedFreeimageUrl &&
                                isPendingFreeimageLocalBatchReady()
                            ) {
                                if (AppSessionData.pendingFreeimageAutoUpload &&
                                    !AppSessionData.pendingFreeimageUploadStarted &&
                                    (AppSessionData.pendingFreeimageMoveToAlbumMode ||
                                        !AppSessionData.pendingFreeimageFilesDelivered)
                                ) {
                                    installFreeimageAutoCreateAlbumScript()
                                } else {
                                    installFreeimageUploadMonitorScript(autoRequestPicker = false)
                                }
                            }
                        }, 650L)
                    }
                    if (localBatchReady &&
                        !AppSessionData.pendingFreeimageMoveToAlbumMode &&
                        AppSessionData.pendingFreeimageAlbumMenuOpened &&
                        AppSessionData.pendingFreeimageBatchUris.isNotEmpty() &&
                        !AppSessionData.pendingFreeimageFilesDelivered
                    ) {
                        webView.postDelayed({
                            if (!isFinishing && !aiAutoStopRequested &&
                                AppSessionData.pendingFreeimageAutoUpload &&
                                !AppSessionData.pendingFreeimageMoveToAlbumMode &&
                                AppSessionData.pendingFreeimageAlbumMenuOpened &&
                                AppSessionData.pendingFreeimageBatchUris.isNotEmpty() &&
                                !AppSessionData.pendingFreeimageFilesDelivered
                            ) {
                                Toast.makeText(
                                    this@BrowserActivity,
                                    "ظهر زر «استكمال AI Auto» أسفل صفحة Freeimage. اضغطه مرة واحدة إذا لم تفتح نافذة الملفات تلقائيًا؛ التطبيق سيمرر نفس الدفعة المحفوظة دون اختيار يدوي.",
                                    Toast.LENGTH_LONG
                                ).show()
                            }
                        }, 4200L)
                    }
                }
                if (autoOpenGalleryOnFirstScan) {
                    autoOpenGalleryOnFirstScan = false
                    startOnDemandScanAndOpenGallery()
                }
                if (AppSettingsStore.isAiAutoCleanEnabled(this@BrowserActivity)) {
                    scheduleAiCleanerAfterPageLoad(2600L)
                }
                if (AppSettingsStore.isAiAutoFolderEnabled(this@BrowserActivity) &&
                    !url.isNullOrBlank() &&
                    url.contains("pixiv.net", ignoreCase = true) &&
                    url.contains("/artworks/", ignoreCase = true) &&
                    url != lastAutoFolderUrl
                ) {
                    schedulePixivAutoGalleryDownload(url, 2300L)
                }
                if (!url.isNullOrBlank()) {
                    val parsedHost = try { Uri.parse(url).host?.lowercase() ?: "" } catch (_: Exception) { "" }
                    if (parsedHost.endsWith(".imgbb.com") &&
                        parsedHost != "www.imgbb.com" &&
                        parsedHost != "api.imgbb.com" &&
                        parsedHost != "i.imgbb.com"
                    ) {
                        AppSettingsStore.setImgbbProfileUrl(this@BrowserActivity, "https://\$parsedHost/")
                    }
                    val currentPath = try { Uri.parse(url).path.orEmpty() } catch (_: Exception) { "" }
                    val isImgBBPage = parsedHost == "imgbb.com" || parsedHost.endsWith(".imgbb.com")
                    val isLoginPage = url.contains("/login", ignoreCase = true) || url.contains("/signup", ignoreCase = true)
                    if (isImgBBPage && !isLoginPage) {
                        hostRecoveryAttempts = 0
                    }

                    if (isImgBBPage && !isLoginPage &&
                        AppSessionData.pendingAiAutoCreateImgBBAlbum
                    ) {
                        autoTypeHandler.postDelayed({
                            if (!isFinishing && AppSessionData.pendingAiAutoCreateImgBBAlbum) {
                                scheduleAiAutoImgBBAlbumCreationWhenReady()
                            }
                        }, 650L)
                    }

                    if (isImgBBPage && !isLoginPage &&
                        AppSessionData.pendingImgbbBatchTotal > 0 &&
                        !AppSessionData.pendingImgbbUploadFinished &&
                        !AppSessionData.pendingImgbbUploadStarted &&
                        AppSessionData.pendingImgbbBatchUris.isNotEmpty()
                    ) {
                        AppSessionData.pendingImgbbUploadStarted = true
                        refreshImgbbBatchBar(
                            0, AppSessionData.pendingImgbbBatchTotal,
                            "الصور تُرفع الآن إلى ImgBB: 0 / \${AppSessionData.pendingImgbbBatchTotal}. لن نضغط أي إجراء آخر قبل اكتمال الرفع.",
                            true
                        )
                        autoTypeHandler.postDelayed({
                            if (!isFinishing && AppSessionData.pendingImgbbUploadStarted &&
                                !AppSessionData.pendingImgbbUploadFinished
                            ) injectImgbbAutoUploadScript()
                        }, 1200L)
                    }

                    if (isImgBBPage && !isLoginPage &&
                        AppSessionData.pendingImgbbUploadFinished &&
                        AppSessionData.pendingImgbbCreateAlbumAfterUpload &&
                        !AppSessionData.pendingImgbbAlbumTitle.isNullOrBlank()
                    ) {
                        if (currentPath.contains("/album/", ignoreCase = true)) {
                            val titleArg = JSONObject.quote(AppSessionData.pendingImgbbAlbumTitle ?: "")
                            val descArg = JSONObject.quote(AppSessionData.pendingImgbbAlbumDesc ?: "")
                            val urlArg = JSONObject.quote(url)
                            webView.evaluateJavascript(
                                "if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumCreated) { window.OfoqBridge.onImgbbAlbumCreated(\$titleArg, \$descArg, \$urlArg); }",
                                null
                            )
                        } else if (!AppSessionData.pendingImgbbAlbumCreateStarted) {
                            AppSessionData.pendingImgbbAlbumCreateStarted = true
                            val pendingTitle = AppSessionData.pendingImgbbAlbumTitle ?: ""
                            val pendingDesc = AppSessionData.pendingImgbbAlbumDesc ?: ""
                            val pendingPrivacy = AppSessionData.pendingImgbbAlbumPrivacy
                            val selectCount = AppSessionData.pendingImgbbBatchTotal
                            autoTypeHandler.postDelayed({
                                if (!isFinishing && AppSessionData.pendingImgbbUploadFinished &&
                                    AppSessionData.pendingImgbbCreateAlbumAfterUpload
                                ) injectImgbbAutoCreateAlbumScript(pendingTitle, pendingDesc, pendingPrivacy, selectCount)
                            }, 1100L)
                        }
                    }
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: android.webkit.WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (view === webView && request?.isForMainFrame == true) {
                    isWebPageLoading = false
                    progressBar.visibility = View.GONE
                }
            }
        }

        setupWebViewLongPress()

        findViewById<ImageButton>(R.id.btnBrowserClose).setOnClickListener { exitBrowserToHome() }
        findViewById<ImageButton>(R.id.btnBrowserRefresh).setOnClickListener { webView.reload() }
        findViewById<ImageButton>(R.id.btnBrowserBookmarks).setOnClickListener { showQuickLinksDialog() }
        findViewById<Button>(R.id.btnUrlGo).setOnClickListener {
            openInputTarget(urlInput.text.toString())
        }
        val btnWebViewMode = findViewById<ImageButton>(R.id.btnWebViewMode)
        btnWebViewMode.setOnClickListener {
            desktopUserAgentMode = !desktopUserAgentMode
            webView.settings.userAgentString = if (desktopUserAgentMode) {
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
            } else {
                WebSettings.getDefaultUserAgent(this).replace("; wv", "")
            }
            btnWebViewMode.setColorFilter(
                Color.parseColor(if (desktopUserAgentMode) "#38BDF8" else "#E4E4E7")
            )
            Toast.makeText(
                this,
                if (desktopUserAgentMode) "تم تفعيل عرض سطح المكتب" else "تم تفعيل عرض الجوال",
                Toast.LENGTH_SHORT
            ).show()
            webView.reload()
        }
        findViewById<ImageButton>(R.id.btnBrowserSettings).setOnClickListener {
            startActivity(Intent(this, SettingsActivity::class.java))
        }
        findViewById<ImageButton>(R.id.btnWebFiles).setOnClickListener {
            startActivity(Intent(this, FilesActivity::class.java))
        }
        findViewById<ImageButton>(R.id.btnTabFolderQuick).setOnClickListener {
            showTabGroupsManagerDialog(getActiveTab()?.id)
        }

        btnWebBack.setOnClickListener { navigateBackWithinBrowser() }
        btnWebForward.setOnClickListener { if (webView.canGoForward()) webView.goForward() }
        findViewById<ImageButton>(R.id.btnWebHome).setOnClickListener {
            openInputTarget(AppSettingsStore.getDefaultHomeUrl(this))
        }
        findViewById<ImageButton>(R.id.btnWebQuickScan).setOnClickListener {
            startOnDemandScanAndOpenGallery(forceRescan = true)
        }
        findViewById<ImageButton>(R.id.btnWebGallery).setOnClickListener {
            startOnDemandScanAndOpenGallery()
        }

        urlInput.setOnEditorActionListener { _, actionId, _ ->
            if (actionId == EditorInfo.IME_ACTION_GO || actionId == EditorInfo.IME_ACTION_SEARCH) {
                openInputTarget(urlInput.text.toString())
                true
            } else false
        }

        urlInput.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = Unit
            override fun afterTextChanged(s: Editable?) {
                if (isUpdatingInputFromWebView) return
                autoOpenRunnable?.let { urlInput.removeCallbacks(it) }
                val raw = s?.toString()?.trim().orEmpty()
                if (looksLikeUrl(raw)) {
                    val scheduledForTabId = tabsState.activeTabId
                    val task = Runnable {
                        if (tabsState.activeTabId == scheduledForTabId &&
                            urlInput.hasFocus() &&
                            urlInput.text.toString().trim() == raw
                        ) {
                            openInputTarget(raw)
                        }
                    }
                    autoOpenRunnable = task
                    urlInput.postDelayed(task, 500L)
                }
            }
        })

        fabDownload.alpha = 1.0f
        fabDownload.setOnClickListener { startOnDemandScanAndOpenGallery() }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                navigateBackWithinBrowser()
            }
        })

        updateNavState()
        openInputTarget(startUrl)
        webView.postDelayed({
            if (!isFinishing && !isDestroyed &&
                !isWebPageLoading &&
                (webView.url.isNullOrBlank() || webView.url == "about:blank" || webView.contentHeight == 0) &&
                startUrl.isNotBlank()
            ) {
                openInputTarget(startUrl)
            }
        }, 1800L)
        consumeAiAutoImgBBAlbumIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        aiAutoStopRequested = false
        pendingRepeatCycleRunnable?.let { autoTypeHandler.removeCallbacks(it) }
        pendingRepeatCycleRunnable = null
        consumeAiAutoImgBBAlbumIntent(intent)
        val rawRequestedUrl = intent.getStringExtra(EXTRA_INITIAL_URL)?.takeIf { it.isNotBlank() }
        if (rawRequestedUrl != null && ::tabsState.isInitialized) {
            val resolvedRequestedUrl = if ((AppSessionData.pendingFreeimageCreateAlbumFirst ||
                    AppSessionData.pendingFreeimageMoveToAlbumMode) &&
                isFreeimageHost(rawRequestedUrl) &&
                !isFreeimageProfilePath(rawRequestedUrl)
            ) {
                findExpectedUploadHostCandidate("freeimage", null).url
            } else {
                rawRequestedUrl
            }
            openUrlInSiteTab(resolvedRequestedUrl)
            if (AppSessionData.pendingAiAutoCreateImgBBAlbum) {
                autoTypeHandler.postDelayed({ scheduleAiAutoImgBBAlbumCreationWhenReady() }, 900L)
            }
        }
    }

    private fun consumeAiAutoImgBBAlbumIntent(sourceIntent: Intent) {
        if (!sourceIntent.getBooleanExtra(EXTRA_CREATE_IMGBB_ALBUM_DIRECT, false)) return
        AppSessionData.pendingAiAutoCreateImgBBAlbum = true
        AppSessionData.pendingAiAutoAlbumAutomationStarted = false
        AppSessionData.pendingAiAutoAlbumName =
            sourceIntent.getStringExtra(EXTRA_IMGBB_ALBUM_TITLE).orEmpty().take(60)
        AppSessionData.pendingAiAutoAlbumDescription =
            sourceIntent.getStringExtra(EXTRA_IMGBB_ALBUM_DESCRIPTION).orEmpty().take(500)
        if (AppSessionData.pendingAiAutoAlbumName.isBlank()) {
            AppSessionData.pendingAiAutoAlbumName = ImgbbAlbumsStore.formatShortAlbumTitle(
                AppSessionData.pendingPageTitle.ifBlank { "OfoqImages" }
            )
        }
    }

    private fun scheduleAiAutoImgBBAlbumCreationWhenReady() {
        if (isFinishing || isDestroyed ||
            !AppSessionData.pendingAiAutoCreateImgBBAlbum ||
            AppSessionData.pendingAiAutoAlbumAutomationStarted ||
            webLoadProgress < 100
        ) return

        val url = webView.url.orEmpty()
        val parsed = try { Uri.parse(url) } catch (_: Exception) { null }
        val host = parsed?.host?.lowercase().orEmpty()
        if (host != "imgbb.com" && !host.endsWith(".imgbb.com")) return

        val isLogin = url.contains("/login", true) ||
            url.contains("/signup", true) ||
            host == "accounts.google.com"
        if (isLogin) {
            Toast.makeText(
                this,
                "سجّل الدخول إلى حساب ImgBB؛ سيبدأ إنشاء الألبوم بعد العودة إلى صفحة الحساب.",
                Toast.LENGTH_LONG
            ).show()
            return
        }

        if (parsed?.path.orEmpty().contains("/album/", true)) return

        AppSessionData.pendingAiAutoAlbumAutomationStarted = true
        val title = AppSessionData.pendingAiAutoAlbumName
        val description = AppSessionData.pendingAiAutoAlbumDescription
        autoTypeHandler.postDelayed({
            if (!isFinishing && !isDestroyed &&
                AppSessionData.pendingAiAutoCreateImgBBAlbum
            ) {
                injectImgbbAutoCreateAlbumScript(
                    albumName = title,
                    albumDesc = description,
                    privacy = "public",
                    selectCount = 0,
                    directFromProfile = true
                )
            }
        }, 900L)
    }

    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) {
            webView.visibility = View.VISIBLE
            webView.onResume()
            webView.resumeTimers()
            if (::tabsState.isInitialized) {
                val activeUrl = getActiveTab()?.url.orEmpty()
                if (activeUrl.isNotBlank() &&
                    !isWebPageLoading &&
                    (webView.url.isNullOrBlank() || webView.url == "about:blank")
                ) {
                    webViewOwnerTabId = tabsState.activeTabId
                    syncUrlBar(activeUrl)
                    openInputTarget(activeUrl)
                }
            }
        }
        if (AppSessionData.clearScanStateOnBrowserResume || !AppSessionData.isGalleryOpen) {
            resetCurrentTabScanState()
        }
        refreshAiAutoUi()
        if (isBrowserAiAutoActiveForCursor()) {
            ensureBrowserAiCursorVisible()
        }
    }

    override fun onPause() {
        activeStatusToast?.cancel()
        activeStatusToast = null
        if (::tabsState.isInitialized) {
            saveCurrentWebViewStateForOwner()
        }
        if (::webView.isInitialized) {
            webView.onPause()
        }
        super.onPause()
    }

    override fun onDestroy() {
        activeStatusToast?.cancel()
        activeStatusToast = null
        aiPollHandler.removeCallbacksAndMessages(null)
        autoTypeHandler.removeCallbacksAndMessages(null)
        browserCursorHandler.removeCallbacksAndMessages(null)
        browserAiFabAnimators.forEach { it.cancel() }
        browserAiFabAnimators.clear()
        AppSessionData.browserAiAutoActive = false
        browserNetworkCallback?.let { cb ->
            try {
                browserConnectivityManager?.unregisterNetworkCallback(cb)
            } catch (_: Exception) {
            }
        }
        browserNetworkCallback = null
        if (isFinishing) {
            contextWorker.shutdownNow()
        }
        super.onDestroy()
    }

    private fun setupBrowserConnectivityMonitor() {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return
        browserConnectivityManager = cm
        val updateUi = {
            val active = cm.activeNetwork
            val caps = active?.let { cm.getNetworkCapabilities(it) }
            val online = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
            runOnUiThread {
                if (!isFinishing && !isDestroyed && ::tvBrowserOfflineBanner.isInitialized) {
                    tvBrowserOfflineBanner.visibility = if (online) View.GONE else View.VISIBLE
                }
            }
        }
        updateUi()
        val cb = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) = updateUi()
            override fun onLost(network: Network) = updateUi()
        }
        browserNetworkCallback = cb
        try {
            cm.registerNetworkCallback(NetworkRequest.Builder().build(), cb)
        } catch (_: Exception) {
        }
    }

    private fun smartCursorJsPrelude(): String = """
(function() {
  if (window.__ofoqSmartCursorBridgeReady) return;
  window.__ofoqSmartCursorBridgeReady = true;
  window.__ofoqNativeCursorCallbacks = window.__ofoqNativeCursorCallbacks || {};
  window.__ofoqPendingTapTargets = window.__ofoqPendingTapTargets || {};
  window.__ofoqNativeCursorSeq = window.__ofoqNativeCursorSeq || 0;
  window.__ofoqOnNativeCursorArrived = function(reqId, tapped, reason) {
    delete window.__ofoqPendingTapTargets[reqId];
    var cb = window.__ofoqNativeCursorCallbacks[reqId];
    if (cb) {
      delete window.__ofoqNativeCursorCallbacks[reqId];
      try { cb(!!tapped, reason || ''); } catch (e) {}
    }
  };
  window.__ofoqIsForbiddenCloseOrReset = function(el) {
    if (!el) return false;
    var h = (location.hostname || '').toLowerCase();
    var onFreeimage = (h === 'freeimage.host' || h.indexOf('.freeimage.host') !== -1);
    if (!onFreeimage) return false;
    if (el.closest && el.closest('.upload-box-heading,[data-action*="close"],[data-action*="reset"],[data-action="close-upload"],[data-action="reset-upload"],[data-action="cancel-upload"]')) {
      return true;
    }
    var cur = el;
    for (var d = 0; cur && d < 3; d++) {
      var cls = String(cur.className || '').toLowerCase();
      var act = String((cur.getAttribute && cur.getAttribute('data-action')) || '').toLowerCase();
      var ttl = String((cur.getAttribute && cur.getAttribute('title')) || '').toLowerCase();
      var aria = String((cur.getAttribute && cur.getAttribute('aria-label')) || '').toLowerCase();
      if (/(close-upload|reset-upload|cancel-upload|upload-box-close|upload-box-reset|upload-box-heading)/i.test(cls + ' ' + act)) return true;
      var tag = String(cur.tagName || '').toLowerCase();
      if (d === 0 || tag === 'button' || tag === 'a' || (cur.getAttribute && cur.getAttribute('role') === 'button')) {
        var txt = String(cur.innerText || cur.textContent || cur.value || '').replace(/\\s+/g, ' ').trim().toLowerCase();
        if (/^(close|reset|cancel|clear|إغلاق|اغلاق|إعادة\\s*تعيين|اعادة\\s*تعيين|إلغاء|الغاء|تفريغ|مسح)(\\s*الكل)?$/i.test(txt)) return true;
        if (/(close|reset|cancel|clear|إغلاق|اغلاق|إعادة\\s*تعيين|اعادة\\s*تعيين|إلغاء)/i.test(act + ' ' + ttl + ' ' + aria)) return true;
      }
      cur = cur.parentElement;
    }
    return false;
  };
  window.__ofoqConfirmArrowTipTarget = function(reqId, nx, ny) {
    try {
      var entry = window.__ofoqPendingTapTargets && window.__ofoqPendingTapTargets[reqId];
      if (!entry || !entry.el || !document.body || !document.body.contains(entry.el)) {
        return 'BLOCKED:اختفى العنصر المطلوب قبل وصول رأس السهم.';
      }
      var el = entry.el;
      if (window.__ofoqIsForbiddenCloseOrReset(el)) {
        return 'BLOCKED:ممنوع الضغط على «إغلاق» أو «إعادة تعيين» في Freeimage.';
      }
      var vv = window.visualViewport;
      var vLeft = vv ? (vv.offsetLeft || 0) : 0;
      var vTop = vv ? (vv.offsetTop || 0) : 0;
      var vw = Math.max(1, vv && vv.width ? vv.width : (window.innerWidth || 360));
      var vh = Math.max(1, vv && vv.height ? vv.height : (window.innerHeight || 640));
      var px = vLeft + Number(nx || 0.5) * vw;
      var py = vTop + Number(ny || 0.5) * vh;
      var hit = document.elementFromPoint ? document.elementFromPoint(px, py) : null;
      if (!hit) {
        return 'BLOCKED:لا يوجد عنصر مرئي تحت رأس السهم عند موضع النقر.';
      }
      if (window.__ofoqIsForbiddenCloseOrReset(hit)) {
        return 'BLOCKED:رأس السهم يقع فوق زر «إغلاق» أو «إعادة تعيين» — تم إلغاء النقر.';
      }
      var isSelfOrChild = (hit === el) || el.contains(hit) || (hit.contains && hit.contains(el));
      var isLabelForEl = !!(el.id && hit.closest && hit.closest('label[for="' + el.id + '"]'));
      if (!isSelfOrChild && !isLabelForEl) {
        var topLogo = hit.closest && hit.closest('#logo,.logo,.top-bar-logo,[class*="logo"]');
        if (topLogo && !(el.closest && el.closest('#logo,.logo,.top-bar-logo'))) {
          return 'BLOCKED:رأس السهم يقع فوق شعار الموقع (Logo) وليس فوق العنصر المطلوب.';
        }
        return 'BLOCKED:العنصر الموجود تحت رأس السهم ليس العنصر المطلوب — تم إلغاء النقر.';
      }
      return 'OK';
    } catch (e) {
      return 'BLOCKED:تعذر التحقق من العنصر تحت رأس السهم.';
    }
  };
  window.__ofoqDescribeElementPoint = function(el) {
    if (!el || !el.getBoundingClientRect || !document.body || !document.body.contains(el)) {
      return { visible: false, reason: 'العنصر المطلوب غير موجود في الصفحة الحالية.' };
    }
    if (window.__ofoqIsForbiddenCloseOrReset(el)) {
      return { visible: false, forbidden: true, reason: 'ممنوع الضغط على «إغلاق» أو «إعادة تعيين» في Freeimage.' };
    }
    var cur = el;
    while (cur && cur.nodeType === 1) {
      var st = window.getComputedStyle ? window.getComputedStyle(cur) : null;
      if (st) {
        if (st.display === 'none') {
          return { visible: false, reason: 'العنصر المطلوب مخفي حالياً (display: none) ولا يمكن النقر عليه.' };
        }
        if (st.visibility === 'hidden' || st.visibility === 'collapse') {
          return { visible: false, reason: 'العنصر المطلوب غير مرئي حالياً (visibility: hidden).' };
        }
        if (parseFloat(st.opacity || '1') <= 0.02) {
          return { visible: false, reason: 'العنصر المطلوب شفاف بالكامل (opacity: 0) ولا يظهر على الشاشة.' };
        }
        if (cur !== el && (st.overflow === 'hidden' || st.overflowX === 'hidden' || st.overflowY === 'hidden')) {
          var cr = cur.getBoundingClientRect();
          if (cr.width < 4 || cr.height < 4) {
            return { visible: false, reason: 'العنصر المطلوب داخل حاوية مغلقة أو مطوية ولا يظهر أمام المستخدم.' };
          }
        }
      }
      cur = cur.parentElement;
    }
    var r = el.getBoundingClientRect();
    if (!r || r.width < 4 || r.height < 4) {
      return { visible: false, reason: 'حجم العنصر المطلوب على الشاشة يساوي صفراً.' };
    }
    var vv = window.visualViewport;
    var vLeft = vv ? (vv.offsetLeft || 0) : 0;
    var vTop = vv ? (vv.offsetTop || 0) : 0;
    var vw = Math.max(1, vv && vv.width ? vv.width : (window.innerWidth || 360));
    var vh = Math.max(1, vv && vv.height ? vv.height : (window.innerHeight || 640));
    var needsScroll = (r.top < vTop + 12 || r.bottom > vTop + vh - 12 || r.left < vLeft + 4 || r.right > vLeft + vw - 4);
    if (r.right <= vLeft + 2 || r.left >= vLeft + vw - 2 || r.bottom <= vTop + 2 || r.top >= vTop + vh - 2) {
      return { visible: false, offscreen: true, needsScroll: true, reason: 'العنصر المطلوب خارج نطاق الشاشة المرئية.' };
    }
    var visLeft = Math.max(vLeft + 1, r.left);
    var visRight = Math.min(vLeft + vw - 1, r.right);
    var visTop = Math.max(vTop + 1, r.top);
    var visBottom = Math.min(vTop + vh - 1, r.bottom);
    if (visRight - visLeft < 3 || visBottom - visTop < 3) {
      return { visible: false, needsScroll: true, reason: 'المساحة الظاهرة من العنصر غير كافية لوصول رأس السهم فوقه.' };
    }
    var cx = visLeft + (visRight - visLeft) / 2;
    var cy = visTop + (visBottom - visTop) / 2;
    var topAtPoint = document.elementFromPoint ? document.elementFromPoint(cx, cy) : null;
    if (topAtPoint) {
      var isSelfOrChild = (topAtPoint === el) || el.contains(topAtPoint) || (topAtPoint.contains && topAtPoint.contains(el));
      var isLabelForEl = !!(el.id && topAtPoint.closest && topAtPoint.closest('label[for="' + el.id + '"]'));
      if (!isSelfOrChild && !isLabelForEl) {
        var topLogo = topAtPoint.closest && topAtPoint.closest('#logo,.logo,.top-bar-logo,[class*="logo"]');
        if (topLogo && !(el.closest && el.closest('#logo,.logo,.top-bar-logo'))) {
          return { visible: false, needsScroll: needsScroll, reason: 'رأس السهم يقع فوق شعار الموقع (Logo) وليس فوق العنصر المطلوب — توقف لمنع الضغط الخاطئ.' };
        }
        return { visible: false, needsScroll: needsScroll, reason: 'العنصر المطلوب مغطى بعنصر آخر فوقه ولا يظهر مباشرة تحت رأس السهم.' };
      }
    }
    return { visible: true, needsScroll: needsScroll, reason: '', cx: cx, cy: cy, rect: r };
  };
  window.__ofoqElementNormPoint = function(el) {
    var vv = window.visualViewport;
    var vLeft = vv ? (vv.offsetLeft || 0) : 0;
    var vTop = vv ? (vv.offsetTop || 0) : 0;
    var vw = Math.max(1, vv && vv.width ? vv.width : (window.innerWidth || 360));
    var vh = Math.max(1, vv && vv.height ? vv.height : (window.innerHeight || 640));
    if (!el || !el.getBoundingClientRect) return { nx: 0.5, ny: 0.5, vw: vw, vh: vh, rect: null };
    var desc = window.__ofoqDescribeElementPoint(el);
    var r = el.getBoundingClientRect();
    var targetX = desc && desc.visible ? desc.cx : (r.left + r.width / 2);
    var targetY = desc && desc.visible ? desc.cy : (r.top + r.height / 2);
    var nx = Math.max(0.005, Math.min(0.995, (targetX - vLeft) / vw));
    var ny = Math.max(0.005, Math.min(0.995, (targetY - vTop) / vh));
    return { nx: nx, ny: ny, vw: vw, vh: vh, rect: r, visible: !!(desc && desc.visible), reason: desc ? desc.reason : '' };
  };
  window.__ofoqCursorHoverElement = function(el, label) {
    if (!el || !window.OfoqBridge || typeof window.OfoqBridge.onAiCursorTarget !== 'function') return null;
    if (window.__ofoqIsForbiddenCloseOrReset(el)) return null;
    var pt = window.__ofoqElementNormPoint(el);
    if (!pt.visible) return null;
    window.OfoqBridge.onAiCursorTarget(pt.nx, pt.ny, label || 'تحديد الهدف · AI Auto', false);
    return pt;
  };
  window.__ofoqCursorTapElement = function(el, label, doneCb, opts) {
    if (!el || !el.getBoundingClientRect || !document.body || !document.body.contains(el)) {
      var missingReason = 'العنصر المطلوب غير موجود في الصفحة: ' + (label || '');
      try { if (window.OfoqBridge && window.OfoqBridge.onAiCursorBlockedReason) window.OfoqBridge.onAiCursorBlockedReason(label || '', missingReason); } catch (e) {}
      if (typeof doneCb === 'function') doneCb(false, missingReason);
      return;
    }
    if (window.__ofoqIsForbiddenCloseOrReset(el)) {
      var forbiddenReason = 'ممنوع الضغط على «إغلاق» أو «إعادة تعيين» في Freeimage.';
      try { if (window.OfoqBridge && window.OfoqBridge.onAiCursorBlockedReason) window.OfoqBridge.onAiCursorBlockedReason(label || '', forbiddenReason); } catch (e) {}
      if (typeof doneCb === 'function') doneCb(false, forbiddenReason);
      return;
    }
    opts = opts || {};
    var initialDesc = window.__ofoqDescribeElementPoint(el);
    if (!initialDesc.visible && !initialDesc.offscreen && !initialDesc.needsScroll) {
      var hiddenReason = initialDesc.reason || ('العنصر غير ظاهر: ' + (label || ''));
      try { if (window.OfoqBridge && window.OfoqBridge.onAiCursorBlockedReason) window.OfoqBridge.onAiCursorBlockedReason(label || '', hiddenReason); } catch (e) {}
      if (typeof doneCb === 'function') doneCb(false, hiddenReason);
      return;
    }
    var r0 = el.getBoundingClientRect();
    var vv0 = window.visualViewport;
    var vTop0 = vv0 ? (vv0.offsetTop || 0) : 0;
    var vLeft0 = vv0 ? (vv0.offsetLeft || 0) : 0;
    var vw0 = Math.max(1, vv0 && vv0.width ? vv0.width : (window.innerWidth || 360));
    var vh0 = Math.max(1, vv0 && vv0.height ? vv0.height : (window.innerHeight || 640));
    var scrolled = false;
    var relTop = r0.top - vTop0;
    var relBottom = r0.bottom - vTop0;
    var relLeft = r0.left - vLeft0;
    var relRight = r0.right - vLeft0;
    if (initialDesc.needsScroll || relTop < vh0 * 0.08 || relBottom > vh0 * 0.90 || relLeft < 2 || relRight > vw0 - 2) {
      try {
        var curScroll = el.parentElement;
        while (curScroll && curScroll !== document.body) {
          if (curScroll.scrollHeight > curScroll.clientHeight + 8) {
            var cr = curScroll.getBoundingClientRect();
            var br = el.getBoundingClientRect();
            if (br.bottom > cr.bottom - 10 || br.top < cr.top + 10) {
              curScroll.scrollTop += (br.top - cr.top) - Math.max(32, (cr.height - br.height) / 2);
            }
          }
          curScroll = curScroll.parentElement;
        }
        el.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
        scrolled = true;
      } catch (e) {}
    }
    var settleMs = scrolled ? 120 : 25;
    var lastRectKey = '';
    var startTap = function(tries) {
      if (!el || !document.body.contains(el)) {
        if (typeof doneCb === 'function') doneCb(false, 'اختفى العنصر قبل إتمام النقر.');
        return;
      }
      var r = el.getBoundingClientRect();
      var key = Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width) + ',' + Math.round(r.height);
      if (tries < 2 && lastRectKey && key !== lastRectKey) {
        lastRectKey = key;
        setTimeout(function() { startTap(tries + 1); }, 55);
        return;
      }
      lastRectKey = key;
      var desc = window.__ofoqDescribeElementPoint(el);
      if (!desc.visible) {
        var blockedMsg = desc.reason || ('العنصر غير ظاهر فوق نقطة النقر: ' + (label || ''));
        try { if (window.OfoqBridge && window.OfoqBridge.onAiCursorBlockedReason) window.OfoqBridge.onAiCursorBlockedReason(label || '', blockedMsg); } catch (e) {}
        if (typeof doneCb === 'function') doneCb(false, blockedMsg);
        return;
      }
      var pt = window.__ofoqElementNormPoint(el);
      var hasNativeTap = !!(window.OfoqBridge && typeof window.OfoqBridge.onAiCursorTapWeb === 'function');
      if (!hasNativeTap) {
        try { el.click(); } catch (e) {}
        if (typeof doneCb === 'function') doneCb(true);
        return;
      }
      var nativeHit = false;
      var markHit = function() { nativeHit = true; };
      var evs = ['pointerdown', 'mousedown', 'touchstart', 'click'];
      evs.forEach(function(ev) { try { el.addEventListener(ev, markHit, { capture: true, once: true, passive: true }); } catch (e) {} });
      var cleanup = function() {
        evs.forEach(function(ev) { try { el.removeEventListener(ev, markHit, true); } catch (e) {} });
      };
      var reqId = 'cur_' + (++window.__ofoqNativeCursorSeq) + '_' + Date.now();
      window.__ofoqPendingTapTargets[reqId] = { el: el, label: label || '' };
      var finished = false;
      var finish = function(tappedFromNative, arrivalReason) {
        if (finished) return;
        finished = true;
        delete window.__ofoqPendingTapTargets[reqId];
        clearTimeout(guardTimer);
        if (!tappedFromNative) {
          cleanup();
          var errMsg = arrivalReason || 'لم يتم تأكيد وجود العنصر المطلوب تحت رأس السهم.';
          try { if (window.OfoqBridge && window.OfoqBridge.onAiCursorBlockedReason) window.OfoqBridge.onAiCursorBlockedReason(label || '', errMsg); } catch (e) {}
          if (typeof doneCb === 'function') doneCb(false, errMsg);
          return;
        }
        setTimeout(function() {
          cleanup();
          if (!nativeHit && !opts.noFallbackClick && el && document.body.contains(el)) {
            try { el.click(); } catch (e) {}
          }
          if (typeof doneCb === 'function') doneCb(true);
        }, 90);
      };
      window.__ofoqNativeCursorCallbacks[reqId] = finish;
      var guardTimer = setTimeout(function() {
        delete window.__ofoqPendingTapTargets[reqId];
        delete window.__ofoqNativeCursorCallbacks[reqId];
        cleanup();
        if (!finished) {
          finished = true;
          if (typeof doneCb === 'function') doneCb(false, 'انتهت مهلة انتظار وصول الماوس الذكي إلى العنصر.');
        }
      }, 1800);
      try {
        window.OfoqBridge.onAiCursorTapWeb(reqId, pt.nx, pt.ny, label || 'نقر · AI Auto');
      } catch (e) {
        delete window.__ofoqPendingTapTargets[reqId];
        delete window.__ofoqNativeCursorCallbacks[reqId];
        clearTimeout(guardTimer);
        cleanup();
        if (typeof doneCb === 'function') doneCb(false, 'تعذر توجيه الماوس الذكي نحو العنصر.');
      }
    };
    setTimeout(function() { startTap(0); }, settleMs);
  };
})();
""".trimIndent()

    private fun isBrowserAiAutoActiveForCursor(): Boolean {
        return AppSettingsStore.isAiAutoCleanEnabled(this) ||
            AppSettingsStore.isAiAutoFolderEnabled(this) ||
            AppSessionData.aiAutoTaskRunning ||
            AppSessionData.browserAiAutoActive ||
            AppSessionData.pendingFreeimageAutoUpload ||
            isFreeimageUploadTracking ||
            AppSessionData.pendingImgbbUploadStarted ||
            AppSessionData.pendingAiAutoCreateImgBBAlbum
    }

    private fun ensureBrowserAiCursorVisible(label: String = "جاهز · AI Auto") {
        if (!::llBrowserAiCursorWrap.isInitialized || isFinishing || isDestroyed) return
        val parent = if (::browserRootFrame.isInitialized) browserRootFrame else (llBrowserAiCursorWrap.parent as? View ?: return)
        val anchorAction = {
            if (!isFinishing && !isDestroyed && ::llBrowserAiCursorWrap.isInitialized) {
                if (llBrowserAiCursorWrap.visibility != View.VISIBLE || currentBrowserCursorTipX < 0f) {
                    val pw = parent.width.coerceAtLeast(1).toFloat()
                    val ph = parent.height.coerceAtLeast(1).toFloat()
                    val tipX: Float
                    val tipY: Float
                    if (::btnAiAutoToggle.isInitialized && btnAiAutoToggle.width > 0 && btnAiAutoToggle.height > 0) {
                        val rootLoc = IntArray(2)
                        val btnLoc = IntArray(2)
                        parent.getLocationOnScreen(rootLoc)
                        btnAiAutoToggle.getLocationOnScreen(btnLoc)
                        tipX = (btnLoc[0] - rootLoc[0]) + btnAiAutoToggle.width / 2f
                        tipY = (btnLoc[1] - rootLoc[1]) + btnAiAutoToggle.height / 2f
                    } else {
                        tipX = pw * 0.55f
                        tipY = ph * 0.72f
                    }
                    moveBrowserAiCursorToRootPoint(tipX, tipY, label, clicking = false)
                } else {
                    llBrowserAiCursorWrap.bringToFront()
                    if (::tvBrowserAiCursorLabel.isInitialized) tvBrowserAiCursorLabel.bringToFront()
                }
            }
        }
        if (parent.width > 0 && parent.height > 0) anchorAction() else parent.post { anchorAction() }
    }

    private fun hideBrowserAiCursor(force: Boolean = false) {
        isCursorPreviewRunning = false
        pendingBrowserCursorArrival?.let { browserCursorHandler.removeCallbacks(it) }
        pendingBrowserCursorArrival = null
        if (!force && isBrowserAiAutoActiveForCursor()) {
            ensureBrowserAiCursorVisible()
            return
        }
        browserCursorHandler.removeCallbacksAndMessages(null)
        if (::llBrowserAiCursorWrap.isInitialized) {
            llBrowserAiCursorWrap.animate().cancel()
            llBrowserAiCursorWrap.visibility = View.GONE
        }
        if (::tvBrowserAiCursorLabel.isInitialized) {
            tvBrowserAiCursorLabel.animate().cancel()
            tvBrowserAiCursorLabel.visibility = View.GONE
        }
        currentBrowserCursorTipX = -1f
        currentBrowserCursorTipY = -1f
    }

    private fun formatSmartCursorLabel(rawLabel: String): CharSequence {
        val parts = rawLabel.split("·", limit = 2)
        val phase = if (parts.size == 2 && parts[0].isNotBlank()) parts[0].trim() else "تحديد الهدف"
        val action = if (parts.size == 2) parts[1].trim() else rawLabel.trim()
        val ssb = SpannableStringBuilder()
        ssb.append(phase)
        ssb.setSpan(
            ForegroundColorSpan(android.graphics.Color.parseColor("#38BDF8")),
            0,
            phase.length,
            Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
        )
        ssb.setSpan(
            StyleSpan(android.graphics.Typeface.BOLD),
            0,
            phase.length,
            Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
        )
        if (action.isNotEmpty()) {
            val sepStart = ssb.length
            ssb.append(" · ")
            ssb.setSpan(
                ForegroundColorSpan(android.graphics.Color.parseColor("#52525B")),
                sepStart,
                ssb.length,
                Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
            )
            val actionStart = ssb.length
            ssb.append(action)
            ssb.setSpan(
                ForegroundColorSpan(android.graphics.Color.parseColor("#F4F4F5")),
                actionStart,
                ssb.length,
                Spanned.SPAN_EXCLUSIVE_EXCLUSIVE
            )
        }
        return ssb
    }

    private fun triggerBrowserCursorRipple() {
        if (!::viewBrowserAiRipple.isInitialized) return
        viewBrowserAiRipple.animate().cancel()
        viewBrowserAiRipple.scaleX = 0.45f
        viewBrowserAiRipple.scaleY = 0.45f
        viewBrowserAiRipple.alpha = 0.95f
        viewBrowserAiRipple.visibility = View.VISIBLE
        viewBrowserAiRipple.animate()
            .scaleX(1.55f)
            .scaleY(1.55f)
            .alpha(0f)
            .setDuration(460L)
            .setInterpolator(DecelerateInterpolator())
            .start()
    }

    private fun webNormalizedToRootPoint(nx: Float, ny: Float): Pair<Float, Float> {
        val root = if (::browserRootFrame.isInitialized) browserRootFrame else (llBrowserAiCursorWrap.parent as? View)
        if (root == null || !::webView.isInitialized || webView.width <= 0 || webView.height <= 0) {
            val pw = root?.width?.coerceAtLeast(1)?.toFloat() ?: resources.displayMetrics.widthPixels.toFloat()
            val ph = root?.height?.coerceAtLeast(1)?.toFloat() ?: resources.displayMetrics.heightPixels.toFloat()
            return Pair(pw * nx.coerceIn(0.005f, 0.995f), ph * ny.coerceIn(0.005f, 0.995f))
        }
        val rootLoc = IntArray(2)
        val webLoc = IntArray(2)
        root.getLocationOnScreen(rootLoc)
        webView.getLocationOnScreen(webLoc)
        val tipX = (webLoc[0] - rootLoc[0]) + (nx.coerceIn(0.005f, 0.995f) * webView.width)
        val tipY = (webLoc[1] - rootLoc[1]) + (ny.coerceIn(0.005f, 0.995f) * webView.height)
        return Pair(tipX, tipY)
    }

    private fun dispatchWebViewTapAtNormalized(nx: Float, ny: Float): Boolean {
        if (isFinishing || isDestroyed || !::webView.isInitialized) return false
        val w = webView.width.toFloat()
        val h = webView.height.toFloat()
        if (w <= 4f || h <= 4f) return false
        val px = (nx.coerceIn(0.005f, 0.995f) * w)
        val py = (ny.coerceIn(0.005f, 0.995f) * h)
        val downTime = SystemClock.uptimeMillis()
        val down = MotionEvent.obtain(downTime, downTime, MotionEvent.ACTION_DOWN, px, py, 0)
        val up = MotionEvent.obtain(downTime, downTime + 45L, MotionEvent.ACTION_UP, px, py, 0)
        return try {
            webView.dispatchTouchEvent(down)
            webView.dispatchTouchEvent(up)
            true
        } catch (_: Exception) {
            false
        } finally {
            down.recycle()
            up.recycle()
        }
    }

    private fun positionBrowserCursorLabel(tipX: Float, tipY: Float, pw: Float, ph: Float) {
        if (!::tvBrowserAiCursorLabel.isInitialized) return
        val density = resources.displayMetrics.density
        val cursorSize = 52f * density
        val ty = tipY - cursorSize / 2f
        val gap = 6f * density
        tvBrowserAiCursorLabel.measure(
            View.MeasureSpec.makeMeasureSpec((pw - 16f * density).toInt().coerceAtLeast(100), View.MeasureSpec.AT_MOST),
            View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED)
        )
        val lw = tvBrowserAiCursorLabel.measuredWidth.toFloat().coerceAtLeast(80f * density)
        val lh = tvBrowserAiCursorLabel.measuredHeight.toFloat().coerceAtLeast(24f * density)
        val desiredX = tipX - lw / 2f
        val lx = desiredX.coerceIn(6f * density, (pw - lw - 6f * density).coerceAtLeast(6f * density))
        val belowY = ty + cursorSize + gap
        val aboveY = ty - lh - gap
        val ly = if (belowY + lh <= ph - 6f * density) belowY else aboveY.coerceAtLeast(6f * density)
        tvBrowserAiCursorLabel.x = lx
        tvBrowserAiCursorLabel.y = ly
        if (tvBrowserAiCursorLabel.visibility != View.VISIBLE) {
            tvBrowserAiCursorLabel.alpha = 0f
            tvBrowserAiCursorLabel.visibility = View.VISIBLE
            tvBrowserAiCursorLabel.animate().alpha(1f).setDuration(120L).start()
        }
        tvBrowserAiCursorLabel.bringToFront()
    }

    private fun moveBrowserAiCursorToRootPoint(
        tipX: Float,
        tipY: Float,
        label: String,
        clicking: Boolean = false,
        onArrived: (() -> Unit)? = null
    ) {
        if (!::llBrowserAiCursorWrap.isInitialized || isFinishing || isDestroyed) return
        val parent = if (::browserRootFrame.isInitialized) browserRootFrame else (llBrowserAiCursorWrap.parent as? View ?: return)
        val pw = parent.width.coerceAtLeast(1).toFloat()
        val ph = parent.height.coerceAtLeast(1).toFloat()
        val density = resources.displayMetrics.density
        val cursorSize = 52f * density
        val clampedTipX = tipX.coerceIn(2f, (pw - 2f).coerceAtLeast(2f))
        val clampedTipY = tipY.coerceIn(2f, (ph - 2f).coerceAtLeast(2f))
        val tx = clampedTipX - cursorSize / 2f
        val ty = clampedTipY - cursorSize / 2f

        pendingBrowserCursorArrival?.let { browserCursorHandler.removeCallbacks(it) }
        pendingBrowserCursorArrival = null
        llBrowserAiCursorWrap.animate().cancel()
        viewBrowserAiCursor.pivotX = 4.5f * density
        viewBrowserAiCursor.pivotY = 3.5f * density
        viewBrowserAiCursor.setImageResource(R.drawable.ic_smart_cursor)
        viewBrowserAiReticle.setBackgroundResource(R.drawable.bg_smart_reticle)
        tvBrowserAiCursorLabel.text = formatSmartCursorLabel(label)
        positionBrowserCursorLabel(clampedTipX, clampedTipY, pw, ph)
        llBrowserAiCursorWrap.bringToFront()
        if (::tvBrowserAiCursorLabel.isInitialized) tvBrowserAiCursorLabel.bringToFront()

        val performArrival = {
            if (!isFinishing && !isDestroyed && ::llBrowserAiCursorWrap.isInitialized) {
                currentBrowserCursorTipX = clampedTipX
                currentBrowserCursorTipY = clampedTipY
                if (clicking) {
                    viewBrowserAiCursor.setImageResource(R.drawable.ic_smart_cursor_active)
                    viewBrowserAiReticle.setBackgroundResource(R.drawable.bg_smart_reticle_active)
                    viewBrowserAiReticle.animate().scaleX(1.12f).scaleY(1.12f).setDuration(120L).start()
                    viewBrowserAiCursor.animate().scaleX(0.88f).scaleY(0.88f).setDuration(85L).start()
                    triggerBrowserCursorRipple()
                    val arrivalTask = Runnable {
                        pendingBrowserCursorArrival = null
                        if (isFinishing || isDestroyed) return@Runnable
                        onArrived?.invoke()
                        browserCursorHandler.postDelayed({
                            if (!isFinishing && !isDestroyed && ::viewBrowserAiCursor.isInitialized) {
                                viewBrowserAiCursor.setImageResource(R.drawable.ic_smart_cursor)
                                viewBrowserAiReticle.setBackgroundResource(R.drawable.bg_smart_reticle)
                                viewBrowserAiReticle.animate().scaleX(1.0f).scaleY(1.0f).setDuration(130L).start()
                                viewBrowserAiCursor.animate().scaleX(1.0f).scaleY(1.0f).setDuration(110L).start()
                            }
                        }, 160L)
                    }
                    pendingBrowserCursorArrival = arrivalTask
                    browserCursorHandler.postDelayed(arrivalTask, 65L)
                } else {
                    onArrived?.invoke()
                }
            }
        }

        if (llBrowserAiCursorWrap.visibility != View.VISIBLE || currentBrowserCursorTipX < 0f) {
            llBrowserAiCursorWrap.x = tx
            llBrowserAiCursorWrap.y = ty
            llBrowserAiCursorWrap.alpha = 0f
            llBrowserAiCursorWrap.visibility = View.VISIBLE
            llBrowserAiCursorWrap.bringToFront()
            if (::tvBrowserAiCursorLabel.isInitialized) tvBrowserAiCursorLabel.bringToFront()
            llBrowserAiCursorWrap.animate()
                .alpha(1f)
                .setDuration(140L)
                .withEndAction { performArrival() }
                .start()
        } else {
            val dist = Math.hypot((clampedTipX - currentBrowserCursorTipX).toDouble(), (clampedTipY - currentBrowserCursorTipY).toDouble()).toFloat()
            val durationMs = if (dist < 4f) 0L else (180L + (dist / density * 0.45f).toLong()).coerceIn(180L, 380L)
            if (durationMs == 0L) {
                llBrowserAiCursorWrap.x = tx
                llBrowserAiCursorWrap.y = ty
                performArrival()
            } else {
                llBrowserAiCursorWrap.animate()
                    .x(tx)
                    .y(ty)
                    .setDuration(durationMs)
                    .setInterpolator(DecelerateInterpolator())
                    .withEndAction { performArrival() }
                    .start()
            }
        }
    }

    private fun moveBrowserAiCursorToView(
        targetView: View,
        label: String,
        clicking: Boolean = false,
        onArrived: (() -> Unit)? = null
    ) {
        if (!::llBrowserAiCursorWrap.isInitialized || isFinishing || isDestroyed) return
        val parent = if (::browserRootFrame.isInitialized) browserRootFrame else (llBrowserAiCursorWrap.parent as? View ?: return)
        val parentLoc = IntArray(2)
        val targetLoc = IntArray(2)
        parent.getLocationOnScreen(parentLoc)
        targetView.getLocationOnScreen(targetLoc)
        val tipX = (targetLoc[0] - parentLoc[0]) + targetView.width / 2f
        val tipY = (targetLoc[1] - parentLoc[1]) + targetView.height / 2f
        moveBrowserAiCursorToRootPoint(tipX, tipY, label, clicking, onArrived)
    }

    private fun moveBrowserAiCursorTo(
        nx: Float,
        ny: Float,
        label: String,
        clicking: Boolean = false,
        onArrived: (() -> Unit)? = null
    ) {
        if (!::llBrowserAiCursorWrap.isInitialized || isFinishing || isDestroyed) return
        val (tipX, tipY) = webNormalizedToRootPoint(nx, ny)
        moveBrowserAiCursorToRootPoint(tipX, tipY, label, clicking, onArrived)
    }

    private fun clickViewWithWindowCursor(
        window: Window?,
        targetView: View?,
        label: String,
        onAfterClick: (() -> Unit)? = null
    ) {
        if (targetView == null || isFinishing || isDestroyed) {
            onAfterClick?.invoke()
            return
        }
        val decor = window?.decorView as? FrameLayout
        if (decor == null) {
            targetView.performClick()
            onAfterClick?.invoke()
            return
        }
        val density = resources.displayMetrics.density
        val cursorSize = (52f * density).toInt()
        val overlayTag = "ofoq_dialog_smart_cursor"
        var overlay: FrameLayout? = decor.findViewWithTag<FrameLayout>(overlayTag)
        if (overlay == null) {
            overlay = FrameLayout(this).apply {
                this.tag = overlayTag
                layoutDirection = View.LAYOUT_DIRECTION_LTR
                clipChildren = false
                clipToPadding = false
                isClickable = false
                isFocusable = false
                elevation = 96f * density
                importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
            }
            val arrow = ImageView(this).apply {
                this.tag = "arrow"
                setImageResource(R.drawable.ic_smart_cursor)
                pivotX = 4.5f * density
                pivotY = 3.5f * density
            }
            val arrowLp = FrameLayout.LayoutParams((26f * density).toInt(), (26f * density).toInt()).apply {
                gravity = Gravity.TOP or Gravity.LEFT
                leftMargin = (21.5f * density).toInt()
                topMargin = (22.5f * density).toInt()
            }
            val reticle = View(this).apply {
                this.tag = "reticle"
                setBackgroundResource(R.drawable.bg_smart_reticle)
            }
            val reticleLp = FrameLayout.LayoutParams((36f * density).toInt(), (36f * density).toInt(), Gravity.CENTER)
            overlay.addView(reticle, reticleLp)
            overlay.addView(arrow, arrowLp)
            val lp = FrameLayout.LayoutParams(cursorSize, cursorSize, Gravity.TOP or Gravity.LEFT)
            decor.addView(overlay, lp)
            overlay.x = (decor.width * 0.5f - cursorSize / 2f).coerceAtLeast(0f)
            overlay.y = (decor.height * 0.72f - cursorSize / 2f).coerceAtLeast(0f)
        }
        val activeOverlay = overlay
        activeOverlay.bringToFront()
        val decorLoc = IntArray(2)
        val targetLoc = IntArray(2)
        decor.getLocationOnScreen(decorLoc)
        targetView.getLocationOnScreen(targetLoc)
        val tx = (targetLoc[0] - decorLoc[0]) + targetView.width / 2f - cursorSize / 2f
        val ty = (targetLoc[1] - decorLoc[1]) + targetView.height / 2f - cursorSize / 2f
        val arrowImg = activeOverlay.findViewWithTag<ImageView>("arrow")
        val reticleView = activeOverlay.findViewWithTag<View>("reticle")
        activeOverlay.animate().cancel()
        activeOverlay.animate()
            .x(tx)
            .y(ty)
            .setDuration(260L)
            .setInterpolator(DecelerateInterpolator())
            .withEndAction {
                arrowImg?.setImageResource(R.drawable.ic_smart_cursor_active)
                reticleView?.setBackgroundResource(R.drawable.bg_smart_reticle_active)
                arrowImg?.animate()?.scaleX(0.88f)?.scaleY(0.88f)?.setDuration(80L)?.start()
                activeOverlay.postDelayed({
                    if (!isFinishing && !isDestroyed) {
                        targetView.performClick()
                        onAfterClick?.invoke()
                        arrowImg?.setImageResource(R.drawable.ic_smart_cursor)
                        reticleView?.setBackgroundResource(R.drawable.bg_smart_reticle)
                        arrowImg?.animate()?.scaleX(1f)?.scaleY(1f)?.setDuration(100L)?.start()
                    }
                }, 80L)
            }
            .start()
    }

    private fun runSmartCursorPreviewTour() {
        browserCursorHandler.removeCallbacksAndMessages(null)
        isCursorPreviewRunning = true
        Toast.makeText(this, "جاري معاينة حركة الماوس الذكي...", Toast.LENGTH_SHORT).show()
        moveBrowserAiCursorTo(0.18f, 0.22f, "تحديد الهدف · فحص عناصر الصفحة", false) {
            browserCursorHandler.postDelayed({
                if (!isCursorPreviewRunning) return@postDelayed
                moveBrowserAiCursorTo(0.55f, 0.48f, "اختيار · تحليل الصور والمنشور", false) {
                    browserCursorHandler.postDelayed({
                        if (!isCursorPreviewRunning) return@postDelayed
                        moveBrowserAiCursorTo(0.55f, 0.48f, "نقر · فتح هدف التحديد", true) {
                            browserCursorHandler.postDelayed({
                                if (!isCursorPreviewRunning) return@postDelayed
                                moveBrowserAiCursorToView(btnAiAutoToggle, "تحديد الهدف · زر تلقائي AI", false) {
                                    browserCursorHandler.postDelayed({
                                        if (!isCursorPreviewRunning) return@postDelayed
                                        moveBrowserAiCursorToView(fabDownload, "نقر · فتح المعرض وتحديد الصور", true) {
                                            browserCursorHandler.postDelayed({
                                                isCursorPreviewRunning = false
                                                hideBrowserAiCursor(force = false)
                                            }, 700L)
                                        }
                                    }, 320L)
                                }
                            }, 320L)
                        }
                    }, 300L)
                }
            }, 320L)
        }
    }

    private fun stopAllAiAutoAndSmartBrainAutomations(
        disableAllModes: Boolean = true,
        reasonMessage: String? = null,
        keepTopBarError: Boolean = false
    ) {
        aiAutoStopRequested = true
        pendingRepeatCycleRunnable?.let { autoTypeHandler.removeCallbacks(it) }
        pendingRepeatCycleRunnable = null
        if (disableAllModes) {
            AppSettingsStore.setAiAutoFolderEnabled(this, false)
            AppSettingsStore.setAiAutoImgbbEnabled(this, false)
            AppSettingsStore.setAiAutoCleanEnabled(this, false)
        }
        cancelPendingPixivAutoStart()
        lastAutoFolderUrl = ""
        aiLastFoundOnPage = 0
        cancelPendingAiCleanerAfterLoad()
        isFreeimageUploadTracking = false
        hostRecoveryAttempts = 0
        lastHostRecoveryBatchKey = ""
        AppSessionData.resetPendingFreeimageUpload()
        AppSessionData.resetPendingImgbbAutomation()
        AppSessionData.resetPendingAiAutoImgBBFlow()
        AppSessionData.aiAutoTaskRunning = false
        AppSessionData.galleryAiAutoActive = false
        AppSessionData.browserAiAutoActive =
            !disableAllModes && AppSettingsStore.isAiAutoCleanEnabled(this)
        hideBrowserAiCursor(force = disableAllModes || !isBrowserAiAutoActiveForCursor())
        if (!keepTopBarError && ::llImgbbBatchProgress.isInitialized) {
            llImgbbBatchProgress.visibility = View.GONE
        }
        if (::webView.isInitialized) {
            webView.evaluateJavascript(
                "window.__ofoqAiAutoEnabled = false; window.__ofoqAiRunning = false; window.__ofoqAiAwaitingPageLoad = false; " +
                    "window.__ofoqFreeimageAlbumFlowRunning = false; window.__ofoqFreeimageAlbumAborted = true; window.__ofoqFreeimageMonitorStop = true; " +
                    "window.__ofoqImgbbUploadRunning = false; window.__ofoqImgbbAlbumRunning = false; " +
                    "if (window.__ofoqNativeCursorCallbacks) { Object.keys(window.__ofoqNativeCursorCallbacks).forEach(function(k){ try { window.__ofoqNativeCursorCallbacks[k](false); } catch(e){} }); window.__ofoqNativeCursorCallbacks = {}; } " +
                    "if (window.__ofoqFreeimageAlbumTimers && Array.isArray(window.__ofoqFreeimageAlbumTimers)) { " +
                    "window.__ofoqFreeimageAlbumTimers.forEach(function(id){ try { clearTimeout(id); clearInterval(id); } catch(e){} }); " +
                    "window.__ofoqFreeimageAlbumTimers = []; } " +
                    "if (window.__ofoqAiTimer) { clearTimeout(window.__ofoqAiTimer); window.__ofoqAiTimer = null; } " +
                    "if (window.__ofoqAiPageTimer) { clearTimeout(window.__ofoqAiPageTimer); window.__ofoqAiPageTimer = null; } " +
                    "if (window.__ofoqImgbbUploadTimer) { clearInterval(window.__ofoqImgbbUploadTimer); window.__ofoqImgbbUploadTimer = null; }",
                null
            )
        }
        refreshAiAutoUi()
        if (!reasonMessage.isNullOrBlank()) {
            Toast.makeText(this, reasonMessage, Toast.LENGTH_SHORT).show()
        }
    }

    private fun toggleAiAutoClean() {
        val next = !AppSettingsStore.isAiAutoCleanEnabled(this)
        if (!next) {
            stopAllAiAutoAndSmartBrainAutomations(
                disableAllModes = true,
                reasonMessage = "تم إيقاف التشغيل التلقائي AI بالكامل"
            )
            return
        }
        aiAutoStopRequested = false
        pendingRepeatCycleRunnable?.let { autoTypeHandler.removeCallbacks(it) }
        pendingRepeatCycleRunnable = null
        AppSettingsStore.setAiAutoCleanEnabled(this, true)
        refreshAiAutoUi()
        ensureBrowserAiCursorVisible("جاهز · AI Auto")
        val fullChain = AppSettingsStore.isAiAutoFolderEnabled(this) &&
            AppSettingsStore.isAiAutoImgbbEnabled(this)
        Toast.makeText(
            this,
            if (fullChain) {
                "تم تفعيل السلسلة الكاملة المرتبطة (تنظيف + مجلد + ألبوم ImgBB + وسوم إنجليزية)"
            } else {
                "تم تفعيل التلقائي AI للعثور على الصور المحذوفة وإزالة زر القلب بهدوء"
            },
            Toast.LENGTH_SHORT
        ).show()
        runAiAutoBookmarkCleanerOnPage()
    }

    private fun updateAiDeleteDelayMs(ms: Int) {
        AppSettingsStore.setAiDeleteDelayMs(this, ms)
        val delayMs = AppSettingsStore.getAiDeleteDelayMs(this)
        refreshAiAutoUi()
        webView.evaluateJavascript("window.__ofoqAiDeleteDelayMs = \$delayMs;", null)
    }

    private fun showAiControlDialog() {
        val dialog = Dialog(this)
        dialog.setContentView(R.layout.popup_ai_controls)
        dialog.window?.apply {
            setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
            setGravity(Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL)
            val widthPx = (resources.displayMetrics.widthPixels * 0.90f).toInt().coerceAtMost(
                (340f * resources.displayMetrics.density).toInt()
            )
            setLayout(widthPx, WindowManager.LayoutParams.WRAP_CONTENT)
            attributes = attributes.apply {
                y = (104f * resources.displayMetrics.density).toInt()
            }
        }

        val btnModeFolder = dialog.findViewById<Button>(R.id.btnPopupModeFolder)
        val btnModeClean = dialog.findViewById<Button>(R.id.btnPopupModeClean)
        val sectionFolder = dialog.findViewById<View>(R.id.sectionPopupFolderMode)
        val sectionClean = dialog.findViewById<View>(R.id.sectionPopupCleanMode)
        val tvFolderStatus = dialog.findViewById<TextView>(R.id.tvPopupFolderStatus)
        val btnCreateFolderNow = dialog.findViewById<Button>(R.id.btnPopupCreateFolderNow)
        val btnAutoFolderToggle = dialog.findViewById<Button>(R.id.btnPopupAutoFolderToggle)
        val btnAutoImgbbToggle = dialog.findViewById<Button>(R.id.btnPopupAutoImgbbToggle)
        val btnOpenFiles = dialog.findViewById<Button>(R.id.btnPopupOpenFiles)
        val btnPreviewCursor = dialog.findViewById<Button>(R.id.btnPopupPreviewCursor)

        val tvStatus = dialog.findViewById<TextView>(R.id.tvPopupAiStatus)
        val btnToggle = dialog.findViewById<Button>(R.id.btnPopupAiToggle)
        val tvDeleteSpeedVal = dialog.findViewById<TextView>(R.id.tvPopupDeleteSpeedVal)
        val seekDeleteSpeed = dialog.findViewById<SeekBar>(R.id.seekPopupDeleteSpeed)
        val btnScanBookmarks = dialog.findViewById<Button>(R.id.btnPopupScanBookmarks)
        val tvScanResult = dialog.findViewById<TextView>(R.id.tvPopupAiScanResult)
        val btnViewCleanedLog = dialog.findViewById<Button>(R.id.btnPopupViewCleanedLog)
        val btnAiOpenSettings = dialog.findViewById<Button>(R.id.btnPopupAiOpenSettings)
        val btnAiPreviewCursor = dialog.findViewById<Button>(R.id.btnPopupAiPreviewCursor)
        var isScanningBookmarks = false

        fun refreshPopup() {
            val mode = AppSettingsStore.getAiAutoMode(this)
            val isFolderMode = mode != "clean_deleted"
            sectionFolder.visibility = if (isFolderMode) View.VISIBLE else View.GONE
            sectionClean.visibility = if (isFolderMode) View.GONE else View.VISIBLE
            btnModeFolder.setBackgroundResource(if (isFolderMode) R.drawable.bg_active_chip else R.drawable.bg_dark_chip)
            btnModeFolder.setTextColor(if (isFolderMode) Color.WHITE else Color.parseColor("#D4D4D8"))
            btnModeClean.setBackgroundResource(if (!isFolderMode) R.drawable.bg_active_chip else R.drawable.bg_dark_chip)
            btnModeClean.setTextColor(if (!isFolderMode) Color.WHITE else Color.parseColor("#D4D4D8"))

            val autoFolderOn = AppSettingsStore.isAiAutoFolderEnabled(this)
            val anyFolderOrBrainActive = autoFolderOn ||
                AppSessionData.aiAutoTaskRunning ||
                AppSessionData.pendingFreeimageAutoUpload ||
                isFreeimageUploadTracking ||
                AppSessionData.pendingImgbbUploadStarted ||
                AppSessionData.pendingAiAutoCreateImgBBAlbum
            tvFolderStatus.text = if (anyFolderOrBrainActive) "مفعّل" else "متوقف"
            tvFolderStatus.setTextColor(if (anyFolderOrBrainActive) Color.parseColor("#6EE7B7") else Color.parseColor("#94A3B8"))
            btnAutoFolderToggle.text = if (anyFolderOrBrainActive) {
                "إيقاف الأتمتة الشاملة AI"
            } else {
                "تفعيل الأتمتة الشاملة AI"
            }
            btnAutoFolderToggle.setBackgroundResource(if (anyFolderOrBrainActive) R.drawable.bg_danger_chip else R.drawable.bg_ai_cta_emerald)
            btnAutoFolderToggle.setTextColor(Color.WHITE)

            val autoImgbbOn = AppSettingsStore.isAiAutoImgbbEnabled(this)
            btnAutoImgbbToggle.text = if (autoImgbbOn) {
                "إيقاف إنشاء ألبوم ImgBB تلقائياً (مفعّل)"
            } else {
                "تفعيل إنشاء ألبوم ImgBB تلقائياً"
            }
            btnAutoImgbbToggle.setBackgroundResource(if (autoImgbbOn) R.drawable.bg_active_chip else R.drawable.bg_dark_chip)
            btnAutoImgbbToggle.setTextColor(if (autoImgbbOn) Color.WHITE else Color.parseColor("#93C5FD"))

            val enabled = AppSettingsStore.isAiAutoCleanEnabled(this)
            val anyCleanOrBrainActive = enabled || anyFolderOrBrainActive
            val delMs = AppSettingsStore.getAiDeleteDelayMs(this)
            tvStatus.text = if (anyCleanOrBrainActive) "مفعّل" else "متوقف"
            tvStatus.setTextColor(if (anyCleanOrBrainActive) Color.parseColor("#6EE7B7") else Color.parseColor("#D4D4D8"))
            btnToggle.text = if (anyCleanOrBrainActive) "إيقاف التلقائي AI" else "تفعيل التلقائي AI"
            btnToggle.setBackgroundResource(if (anyCleanOrBrainActive) R.drawable.bg_danger_chip else R.drawable.bg_active_chip)

            tvDeleteSpeedVal.text = "\${AppSettingsStore.speedLabelArMs(delMs)} · \${AppSettingsStore.formatSecondsAr(delMs)}"
            seekDeleteSpeed.progress = ((delMs - 400) / 100).coerceIn(0, 46)

            val bookmarksCount = BookmarksStore.getAll(this).size
            val cleanedCount = AiCleanedLogStore.getAll(this).size
            if (!isScanningBookmarks) {
                btnScanBookmarks.text = "فحص وإزالة المحذوفات من إشاراتي (\$bookmarksCount)"
            }
            btnViewCleanedLog.text = "سجل العناصر المنظفة (\$cleanedCount)"
        }

        btnModeFolder.setOnClickListener {
            AppSettingsStore.setAiAutoMode(this, "create_folder")
            refreshPopup()
        }
        btnModeClean.setOnClickListener {
            AppSettingsStore.setAiAutoMode(this, "clean_deleted")
            refreshPopup()
        }
        btnCreateFolderNow.setOnClickListener {
            dialog.dismiss()
            extractPixivPostMetadataAndOpenFolder(autoSubmit = false)
        }
        btnAutoFolderToggle.setOnClickListener {
            val currentlyActive = AppSettingsStore.isAiAutoFolderEnabled(this) ||
                AppSessionData.aiAutoTaskRunning ||
                AppSessionData.pendingFreeimageAutoUpload ||
                isFreeimageUploadTracking ||
                AppSessionData.pendingImgbbUploadStarted ||
                AppSessionData.pendingAiAutoCreateImgBBAlbum
            val next = !currentlyActive
            if (next) {
                aiAutoStopRequested = false
                pendingRepeatCycleRunnable?.let { autoTypeHandler.removeCallbacks(it) }
                pendingRepeatCycleRunnable = null
                AppSettingsStore.setAiAutoFolderEnabled(this, true)
                AppSettingsStore.setAiAutoImgbbEnabled(this, true)
                AppSettingsStore.setAiAutoMode(this, "create_folder")
                refreshAiAutoUi()
                ensureBrowserAiCursorVisible("جاهز · AI Auto")
                dialog.dismiss()
                val currentUrl = webView.url.orEmpty()
                val isPixivArtwork = currentUrl.contains("pixiv.net", ignoreCase = true) &&
                    currentUrl.contains("/artworks/", ignoreCase = true)
                if (isPixivArtwork) {
                    pendingPixivAutoStartUrl = currentUrl
                    if (!isWebPageLoading && webLoadProgress >= 100) {
                        schedulePixivAutoGalleryDownload(currentUrl, 2400L)
                    }
                } else {
                    Toast.makeText(
                        this,
                        "AI Auto جاهز — سيبدأ عند فتح منشور Pixiv واكتمال تحميله",
                        Toast.LENGTH_LONG
                    ).show()
                }
            } else {
                stopAllAiAutoAndSmartBrainAutomations(
                    disableAllModes = true,
                    reasonMessage = "تم إيقاف AI Auto بالكامل"
                )
                refreshPopup()
            }
        }
        btnAutoImgbbToggle.setOnClickListener {
            val next = !AppSettingsStore.isAiAutoImgbbEnabled(this)
            AppSettingsStore.setAiAutoImgbbEnabled(this, next)
            if (next) {
                AppSettingsStore.setAiAutoFolderEnabled(this, true)
                AppSettingsStore.setAiAutoMode(this, "create_folder")
            }
            refreshAiAutoUi()
            refreshPopup()
            Toast.makeText(
                this,
                if (next) {
                    "تم ربط وتفعيل ألبوم ImgBB التلقائي مع مجلد Pixiv والوسوم الإنجليزية والرفع"
                } else {
                    "تم إيقاف إنشاء ألبوم ImgBB التلقائي (يبقى إنشاء المجلد المحلي فقط)"
                },
                Toast.LENGTH_SHORT
            ).show()
        }
        btnOpenFiles.setOnClickListener {
            dialog.dismiss()
            startActivity(Intent(this, FilesActivity::class.java))
        }
        btnPreviewCursor.setOnClickListener {
            dialog.dismiss()
            runSmartCursorPreviewTour()
        }

        btnToggle.setOnClickListener {
            if (AppSettingsStore.isAiAutoCleanEnabled(this) ||
                AppSettingsStore.isAiAutoFolderEnabled(this) ||
                AppSessionData.aiAutoTaskRunning ||
                AppSessionData.pendingFreeimageAutoUpload
            ) {
                stopAllAiAutoAndSmartBrainAutomations(
                    disableAllModes = true,
                    reasonMessage = "تم إيقاف التشغيل التلقائي AI بالكامل"
                )
            } else {
                toggleAiAutoClean()
            }
            refreshPopup()
        }
        seekDeleteSpeed.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                if (!fromUser) return
                val ms = 400 + progress * 100
                updateAiDeleteDelayMs(ms)
                tvDeleteSpeedVal.text = "\${AppSettingsStore.speedLabelArMs(ms)} · \${AppSettingsStore.formatSecondsAr(ms)}"
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })
        btnScanBookmarks.setOnClickListener {
            if (isScanningBookmarks) return@setOnClickListener
            isScanningBookmarks = true
            btnScanBookmarks.isEnabled = false
            btnScanBookmarks.text = "جاري فحص الإشارات..."
            tvScanResult.visibility = View.VISIBLE
            tvScanResult.setTextColor(Color.parseColor("#93C5FD"))
            tvScanResult.text = "جاري فحص الإشارات المحفوظة للتحقق من الأعمال المحذوفة..."
            scanSavedBookmarksForDeleted(
                onProgress = { checked, total, removed ->
                    if (!isFinishing && !isDestroyed && dialog.isShowing) {
                        tvScanResult.text = "تم فحص \$checked / \$total · تم حذف \$removed"
                    }
                },
                onDone = { summary, removed ->
                    isScanningBookmarks = false
                    if (!isFinishing && !isDestroyed && dialog.isShowing) {
                        btnScanBookmarks.isEnabled = true
                        tvScanResult.visibility = View.VISIBLE
                        tvScanResult.setTextColor(
                            if (removed > 0) Color.parseColor("#6EE7B7") else Color.parseColor("#D4D4D8")
                        )
                        tvScanResult.text = summary
                        refreshPopup()
                    }
                    Toast.makeText(this, summary, Toast.LENGTH_LONG).show()
                }
            )
        }
        btnViewCleanedLog.setOnClickListener {
            showAiCleanedLogDialog {
                if (!isFinishing && !isDestroyed && dialog.isShowing) {
                    refreshPopup()
                }
            }
        }
        btnAiOpenSettings.setOnClickListener {
            dialog.dismiss()
            startActivity(Intent(this, SettingsActivity::class.java))
        }
        btnAiPreviewCursor.setOnClickListener {
            dialog.dismiss()
            runSmartCursorPreviewTour()
        }

        refreshPopup()
        dialog.show()
    }

    private fun scanSavedBookmarksForDeleted(
        onProgress: (checked: Int, total: Int, removed: Int) -> Unit,
        onDone: (summary: String, removed: Int) -> Unit
    ) {
        val bookmarks = BookmarksStore.getAll(this).take(120)
        if (bookmarks.isEmpty()) {
            onDone("لا توجد إشارات محفوظة للفحص.", 0)
            return
        }
        val pixivRegex = Regex("/artworks/(\\\\d+)", RegexOption.IGNORE_CASE)
        contextWorker.execute {
            var checked = 0
            var removed = 0
            var skipped = 0
            for (item in bookmarks) {
                if (isFinishing || isDestroyed) break
                val rawUrl = item.url.trim()
                if (!rawUrl.startsWith("http://", ignoreCase = true) && !rawUrl.startsWith("https://", ignoreCase = true)) {
                    checked++
                    skipped++
                    continue
                }
                var deadReason: String? = null
                try {
                    val pixivMatch = pixivRegex.find(rawUrl)
                    if (rawUrl.contains("pixiv.net", ignoreCase = true) && pixivMatch != null) {
                        val illustId = pixivMatch.groupValues[1]
                        val conn = (URL("https://www.pixiv.net/ajax/illust/\$illustId").openConnection() as HttpURLConnection).apply {
                            requestMethod = "GET"
                            connectTimeout = 5000
                            readTimeout = 5000
                            instanceFollowRedirects = true
                            setRequestProperty("User-Agent", "OfoqSmart/3.2.0")
                            setRequestProperty("Referer", "https://www.pixiv.net/")
                        }
                        try {
                            val code = conn.responseCode
                            if (code == 404 || code == 410) {
                                deadReason = "عمل محذوف أو خاص على Pixiv (HTTP \$code)"
                            } else if (code in 200..299) {
                                val body = conn.inputStream.bufferedReader().use { it.readText() }
                                if (body.isNotBlank()) {
                                    val json = JSONObject(body)
                                    if (json.optBoolean("error", false)) {
                                        deadReason = "عمل محذوف أو خاص على Pixiv"
                                    }
                                }
                            } else {
                                skipped++
                            }
                        } finally {
                            conn.disconnect()
                        }
                    } else {
                        var conn = (URL(rawUrl).openConnection() as HttpURLConnection).apply {
                            requestMethod = "HEAD"
                            connectTimeout = 5000
                            readTimeout = 5000
                            instanceFollowRedirects = true
                            setRequestProperty("User-Agent", "OfoqSmart/3.2.0")
                        }
                        var code = try {
                            conn.responseCode
                        } finally {
                            conn.disconnect()
                        }
                        if (code == 405 || code == 403 || code == 400) {
                            conn = (URL(rawUrl).openConnection() as HttpURLConnection).apply {
                                requestMethod = "GET"
                                connectTimeout = 5000
                                readTimeout = 5000
                                instanceFollowRedirects = true
                                setRequestProperty("User-Agent", "OfoqSmart/3.2.0")
                            }
                            code = try {
                                conn.responseCode
                            } finally {
                                conn.disconnect()
                            }
                        }
                        if (code == 404 || code == 410) {
                            deadReason = "الرابط غير متاح (HTTP \$code)"
                        } else if (code !in 200..399) {
                            skipped++
                        }
                    }
                } catch (_: Exception) {
                    skipped++
                }
                checked++
                if (deadReason != null) {
                    BookmarksStore.removeByUrl(this@BrowserActivity, rawUrl)
                    AiCleanedLogStore.add(
                        this@BrowserActivity,
                        item.title.ifBlank { rawUrl },
                        rawUrl,
                        deadReason,
                        "bookmark_scan"
                    )
                    AppSettingsStore.addAiCleanedCount(this@BrowserActivity, 1)
                    removed++
                }
                val c = checked
                val r = removed
                runOnUiThread {
                    if (deadReason != null) {
                        aiCleanedSessionCount += 1
                    }
                    onProgress(c, bookmarks.size, r)
                }
            }
            val summary = if (removed > 0) {
                "اكتمل فحص \$checked إشارة — تمت إزالة \$removed رابط محذوف وحفظه في السجل."
            } else if (skipped > 0) {
                "اكتمل فحص \$checked إشارة — لا توجد روابط محذوفة مؤكدة (تعذر التحقق من \$skipped)."
            } else {
                "اكتمل فحص \$checked إشارة — جميع الإشارات متاحة ولا توجد محذوفات."
            }
            runOnUiThread {
                refreshAiAutoUi()
                onDone(summary, removed)
            }
        }
    }

    private fun showAiCleanedLogDialog(onUpdated: () -> Unit) {
        val entries = AiCleanedLogStore.getAll(this)
        if (entries.isEmpty()) {
            AlertDialog.Builder(this)
                .setTitle("سجل العناصر المنظفة")
                .setMessage("سجل العناصر المنظفة فارغ حالياً.")
                .setNegativeButton("إغلاق", null)
                .show()
            return
        }
        val labels = entries.map { item ->
            val sourceLabel = if (item.source == "bookmark_scan") "فحص الإشارات" else "تنظيف Pixiv"
            val urlLine = if (item.url.isNotBlank()) "\\n\${item.url}" else ""
            "\${item.title}\\n\${item.reason} · \$sourceLabel · \${item.cleanedAt}\$urlLine"
        }.toTypedArray()
        AlertDialog.Builder(this)
            .setTitle("سجل العناصر المنظفة (\${entries.size})")
            .setItems(labels) { _, which ->
                val target = entries.getOrNull(which) ?: return@setItems
                val targetUrl = target.url.trim()
                if (targetUrl.startsWith("http://", ignoreCase = true) || targetUrl.startsWith("https://", ignoreCase = true)) {
                    webView.loadUrl(targetUrl)
                    Toast.makeText(this, "تم فتح الرابط في المتصفح", Toast.LENGTH_SHORT).show()
                } else {
                    val clip = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                    clip.setPrimaryClip(ClipData.newPlainText("cleaned_item", target.title))
                    Toast.makeText(this, "تم نسخ عنوان العنصر", Toast.LENGTH_SHORT).show()
                }
            }
            .setPositiveButton("نسخ التقرير") { _, _ ->
                val report = entries.joinToString("\\n\\n") { item ->
                    val sourceLabel = if (item.source == "bookmark_scan") "bookmark_scan" else "pixiv_auto_clean"
                    "• \${item.title}\\n  \${item.reason} (\$sourceLabel - \${item.cleanedAt})\\n  \${item.url}"
                }
                val clip = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                clip.setPrimaryClip(ClipData.newPlainText("ai_cleaned_report", report))
                Toast.makeText(this, "تم نسخ تقرير العناصر المنظفة", Toast.LENGTH_SHORT).show()
            }
            .setNeutralButton("مسح السجل") { _, _ ->
                AlertDialog.Builder(this)
                    .setTitle("مسح سجل العناصر المنظفة")
                    .setMessage("هل تريد مسح جميع السجلات المحفوظة؟")
                    .setPositiveButton("مسح") { _, _ ->
                        AiCleanedLogStore.clear(this)
                        onUpdated()
                        Toast.makeText(this, "تم مسح سجل العناصر المنظفة", Toast.LENGTH_SHORT).show()
                    }
                    .setNegativeButton("إلغاء", null)
                    .show()
            }
            .setNegativeButton("إغلاق", null)
            .show()
    }

    private fun extractPixivPostMetadataAndOpenFolder(autoSubmit: Boolean) {
        showBrowserStatusNotice(
            "جاري استخراج بيانات المنشور والصور من Pixiv..."
        )
        val flag = if (autoSubmit) "true" else "false"
        val preferLowQuality = if (AppSettingsStore.getAiAutoQualityMode(this) == "lowest") "true" else "false"
        val js = """
            (async function() {
              try {
                var url = location.href || '';
                var m = url.match(/pixiv\\.net\\/(?:en\\/)?artworks\\/(\\d+)/i);
                var preferLowQuality = $preferLowQuality;
                var title = '';
                var author = '';
                var tags = [];
                var images = [];
                if (m && m[1]) {
                  var id = m[1];
                  try {
                    var r1 = await fetch('/ajax/illust/' + id, { credentials: 'include' });
                    if (r1.ok) {
                      var j1 = await r1.json();
                      var b1 = j1 && j1.body;
                      if (b1) {
                        title = b1.illustTitle || b1.title || '';
                        author = b1.userName || b1.userAccount || '';
                        var rawTags = (b1.tags && b1.tags.tags) || [];
                        for (var i = 0; i < rawTags.length; i++) {
                          if (rawTags[i].tag) tags.push(rawTags[i].tag);
                          if (rawTags[i].translation && rawTags[i].translation.en) tags.push(rawTags[i].translation.en);
                        }
                      }
                    }
                  } catch (e) {}
                  try {
                    var r2 = await fetch('/ajax/illust/' + id + '/pages', { credentials: 'include' });
                    if (r2.ok) {
                      var j2 = await r2.json();
                      var arr = (j2 && j2.body) || [];
                      for (var k = 0; k < arr.length; k++) {
                        var urlsObj = arr[k].urls || {};
                        var u = preferLowQuality
                          ? (urlsObj.regular || urlsObj.small || urlsObj.original || '')
                          : (urlsObj.original || urlsObj.regular || urlsObj.small || '');
                        if (u) images.push(u);
                      }
                    }
                  } catch (e) {}
                }
                if (!title) {
                  var h1 = document.querySelector('h1');
                  var og = document.querySelector('meta[property="og:title"]');
                  title = (h1 && h1.textContent) || (og && og.content) || document.title || '';
                  title = title.replace(/\\s*[-|]\\s*pixiv.*\$/i, '').trim();
                }
                if (tags.length === 0) {
                  var aTags = document.querySelectorAll('a[href*="/tags/"]');
                  for (var t = 0; t < aTags.length && tags.length < 30; t++) {
                    var txt = (aTags[t].textContent || '').replace(/^#/, '').trim();
                    if (txt) tags.push(txt);
                  }
                }
                if (images.length === 0) {
                  var domImgs = document.querySelectorAll('img');
                  var artworkPrefix = (m && m[1]) ? ('/' + m[1] + '_') : '';
                  var scopedDom = [];
                  var generalDom = [];
                  for (var d = 0; d < domImgs.length; d++) {
                    var src = domImgs[d].currentSrc || domImgs[d].src || '';
                    if (src && /^https?:\\/\\//i.test(src) && src.indexOf('embed.pixiv.net') === -1 && (domImgs[d].naturalWidth || 0) >= 180) {
                      if (artworkPrefix && src.indexOf(artworkPrefix) !== -1) {
                        scopedDom.push(src);
                      } else {
                        generalDom.push(src);
                      }
                    }
                  }
                  images = scopedDom.length > 0 ? scopedDom : generalDom;
                }
                if (window.OfoqBridge && window.OfoqBridge.onPixivPostExtracted) {
                  window.OfoqBridge.onPixivPostExtracted(JSON.stringify({
                    title: title,
                    author: author,
                    sourceUrl: url,
                    tags: tags,
                    images: images
                  }), \$flag);
                }
              } catch (err) {}
            })();
        """.trimIndent()
        webView.evaluateJavascript(js, null)
    }
    private fun completeImgbbBatchAfterUpload(done: Int, total: Int, completionText: String) {
        val returnUrl = AppSessionData.pendingReturnPixivUrl
        val folderTitle = AppSessionData.pendingImgbbBatchFolderTitle
        val album = ImgbbAlbumsStore.findAlbumForFolder(this, folderTitle, returnUrl)
            ?: ImgbbAlbumsStore.getAlbums(this).firstOrNull { it.title.equals(folderTitle, ignoreCase = true) }

        AppSessionData.pendingImgbbSourceUrls.forEachIndexed { index, sourceUrl ->
            ImgbbAlbumsStore.addItem(
                context = this,
                title = "\${folderTitle}_\${index + 1}",
                imageUrl = sourceUrl,
                albumId = album?.id ?: "",
                sourceUrl = sourceUrl
            )
        }

        AppSessionData.resetPendingImgbbAutomation()
        hideBrowserAiCursor(force = false)
        refreshImgbbBatchBar(done, total, completionText, true)
        Toast.makeText(this, completionText, Toast.LENGTH_LONG).show()
        autoTypeHandler.postDelayed({
            if (!isFinishing) {
                llImgbbBatchProgress.visibility = View.GONE
            }
        }, 6500L)
    }

    private fun refreshImgbbBatchBar(done: Int, total: Int, statusText: String, visible: Boolean) {
        llImgbbBatchProgress.visibility = if (visible) View.VISIBLE else View.GONE
        if (!visible) return
        tvImgbbBatchStatus.text = statusText
        pbImgbbBatch.isIndeterminate = false
        val pct = if (total <= 0) 0 else ((done * 100f) / total).toInt().coerceIn(0, 100)
        pbImgbbBatch.progress = if (done == 0) 3 else pct
    }

    private fun injectImgbbAutoCreateAlbumScript(
        albumName: String,
        albumDesc: String,
        privacy: String,
        selectCount: Int = 0,
        directFromProfile: Boolean = false
    ) {
        val taskJson = JSONObject().apply {
            put("title", albumName)
            put("description", albumDesc)
            put("privacy", privacy.ifBlank { "public" })
            put("selectCount", selectCount.coerceAtLeast(0))
            put("directFromProfile", directFromProfile)
            put("baselineCaptured", AppSessionData.pendingImgbbBaselineCaptured)
            put("existingImageKeys", JSONArray(AppSessionData.pendingImgbbExistingImageKeys))
            put("imageUrls", JSONArray(AppSessionData.pendingImgbbImageUrls.take(6)))
        }.toString()
        val script = "window.__ofoqImgbbAlbumTask = " + taskJson + ";\\n" + smartCursorJsPrelude() + "\\n" + """
(function() {
  try {
    var task = window.__ofoqImgbbAlbumTask;
    if (!task || !task.title) return;
    if (window.__ofoqImgbbAlbumRunning) return;
    var host = (location.hostname || '').toLowerCase();
    var path = (location.pathname || '').toLowerCase();
    if (host.indexOf('accounts.google.com') !== -1 || path.indexOf('/login') !== -1 || path.indexOf('/signup') !== -1) {
      if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
        window.OfoqBridge.onImgbbAlbumStatus('awaiting_login', 'سجّل الدخول بحساب Google وسيتم إنشاء الألبوم تلقائياً');
      }
      return;
    }
    if (host.indexOf('imgbb.com') === -1) return;

    function injectRtlBarFix() {
      if (document.getElementById('__ofoq_imgbb_rtl_fix')) return;
      var style = document.createElement('style');
      style.id = '__ofoq_imgbb_rtl_fix';
      style.textContent = '.content-width .header-content-right,.content-listing-top,.pad-content-listing .header-content-right,.list-selection-bar{display:flex!important;flex-wrap:wrap!important;gap:8px!important;align-items:center!important;}.list-selection-bar>*,.content-listing-top>*,.header-content-right>*{position:static!important;margin:0 4px!important;}';
      (document.head || document.documentElement).appendChild(style);
    }
    injectRtlBarFix();

    function hideCursor() {
      try {
        if (window.OfoqBridge && typeof window.OfoqBridge.onAiCursorHide === 'function') {
          window.OfoqBridge.onAiCursorHide();
        }
      } catch (e) {}
    }

    function humanMoveAndTap(el, doneCb) {
      if (!el || !el.getBoundingClientRect) {
        if (typeof doneCb === 'function') doneCb();
        return;
      }
      if (window.__ofoqCursorTapElement) {
        window.__ofoqCursorTapElement(el, 'نقر · ImgBB', function() {
          if (typeof doneCb === 'function') doneCb();
        });
        return;
      }
      if (typeof doneCb === 'function') doneCb();
    }

    function setNativeValue(el, val) {
      if (!el) return;
      el.focus();
      var proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      var desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) {
        desc.set.call(el, val);
      } else {
        el.value = val;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function humanTypeInto(el, fullText, doneCb) {
      if (!el) {
        if (typeof doneCb === 'function') doneCb();
        return;
      }
      humanMoveAndTap(el, function() {
        var text = String(fullText || '');
        var chunk = text.length > 80 ? 4 : (text.length > 36 ? 2 : 1);
        var idx = 0;
        function stepType() {
          idx += chunk;
          if (idx > text.length) idx = text.length;
          setNativeValue(el, text.slice(0, idx));
          if (idx < text.length) {
            var ch = text.charAt(idx - 1);
            var delay = ch === ' ' ? 46 : 30;
            setTimeout(stepType, delay);
          } else {
            if (typeof doneCb === 'function') doneCb();
          }
        }
        stepType();
      });
    }

    function findSelectableImageTargets() {
      var list = [];
      var els = document.querySelectorAll('.list-item [data-action="select"], .list-item .btn-checkbox, .list-item .icon-checkbox, .list-item input[type="checkbox"]');
      for (var i = 0; i < els.length; i++) {
        list.push(els[i]);
      }
      return list;
    }

    function normalizeImageKey(raw) {
      if (!raw) return '';
      try {
        var parsed = new URL(String(raw), location.href);
        return parsed.origin + parsed.pathname;
      } catch (e) {
        return String(raw).split('?')[0].split('#')[0].trim();
      }
    }

    function getImageItemKey(target) {
      var item = target && target.closest ? target.closest('.list-item') : null;
      if (!item) return '';
      var direct = item.getAttribute('data-id') ||
        item.getAttribute('data-image-id') ||
        item.getAttribute('data-key') ||
        item.getAttribute('data-hash');
      if (direct) return 'id:' + String(direct).trim();

      var image = item.querySelector('img[data-original], img[data-src], img[src]');
      if (image) {
        var imageUrl = image.getAttribute('data-original') ||
          image.getAttribute('data-src') || image.currentSrc || image.src;
        var normalizedImageUrl = normalizeImageKey(imageUrl);
        if (normalizedImageUrl) return 'img:' + normalizedImageUrl;
      }

      var anchors = item.querySelectorAll('a[href]');
      for (var i = 0; i < anchors.length; i++) {
        var href = normalizeImageKey(anchors[i].href);
        if (href && href !== location.origin + location.pathname) return 'href:' + href;
      }
      return '';
    }

    function isImageTargetSelected(target) {
      var item = target && target.closest ? target.closest('.list-item') : null;
      if (target && target.checked) return true;
      if (target && target.getAttribute('aria-checked') === 'true') return true;
      if (!item) return false;
      return item.classList.contains('selected') ||
        item.getAttribute('data-selected') === '1' ||
        item.getAttribute('aria-selected') === 'true';
    }

    function findActionsMenuBtn() {
      var direct = document.querySelector('[data-action="list-tools-actions"], [data-trigger="actions"], .pop-btn[data-content="list-selection"]');
      if (direct) return direct;
      var els = document.querySelectorAll('button, a, span, [role="button"]');
      for (var i = 0; i < els.length; i++) {
        var txt = (els[i].textContent || '').replace(/\\s+/g, ' ').trim();
        if (txt === 'إجراءات' || txt.toLowerCase() === 'actions') {
          return els[i];
        }
      }
      return null;
    }

    function findCreateAlbumFromSelectionBtn() {
      var direct = document.querySelector('[data-action="create-album"], [data-modal="form-create-album"]');
      if (direct) return direct;
      var els = document.querySelectorAll('.pop-box-inner a, .pop-box-inner button, [role="menu"] a, [role="menu"] button, .modal a, .modal button, button, a');
      for (var i = 0; i < els.length; i++) {
        var txt = (els[i].textContent || '').replace(/\\s+/g, ' ').trim();
        if (txt === 'إنشاء ألبوم' || txt.indexOf('إنشاء ألبوم جديد') !== -1 || /create\\s+(?:new\\s+)?album/i.test(txt)) {
          return els[i];
        }
      }
      return null;
    }

    function findCreateAlbumBtn() {
      var direct = document.querySelector('[data-modal="form-create-album"], [data-action="create-album"], a[data-trigger="create-album"]');
      if (direct && direct.getBoundingClientRect && direct.getBoundingClientRect().width > 0) return direct;
      var els = document.querySelectorAll('button, a, [role="button"]');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        if (!rect || rect.width <= 0 || rect.height <= 0) continue;
        var txt = (el.textContent || '').replace(/\\s+/g, ' ').trim();
        if ((txt === 'إنشاء ألبوم جديد' || txt === 'إنشاء ألبوم' ||
             /create\\s+new\\s+album/i.test(txt)) &&
            !el.closest('.pop-box-inner, [role="menu"]')) {
          return el;
        }
      }
      return null;
    }

    function findAlbumFormControls() {
      var nameInput = document.querySelector('input[name="album_name"], #form-album-name, input[name="name"], input[placeholder*="اسم الألبوم"], input[placeholder*="Album name"]');
      var descInput = document.querySelector('textarea[name="album_description"], #form-album-description, textarea[name="description"], textarea[placeholder*="وصف"], textarea[placeholder*="description"]');
      var privacySelect = document.querySelector('select[name="album_privacy"], #form-album-privacy, select[name="privacy"]');
      var submitBtn = null;
      var formRoot = nameInput ? (nameInput.closest('form') || nameInput.closest('.modal-box, .modal, [role="dialog"]') || document) : document;
      var btns = formRoot.querySelectorAll('button, input[type="submit"], a[data-action="submit"]');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        var t = ((b.textContent || b.value || '')).replace(/\\s+/g, ' ').trim();
        if (b.getAttribute('data-action') === 'submit' || b.type === 'submit' || t === 'تقديم' || t.indexOf('حفظ التغييرات') !== -1 || /submit|save\\s+changes|create\\s+album/i.test(t)) {
          submitBtn = b;
          break;
        }
      }
      return { nameInput: nameInput, descInput: descInput, privacySelect: privacySelect, submitBtn: submitBtn };
    }

    function collectModalImageUrls() {
      var urls = [];
      var seen = {};
      function pushUrl(raw) {
        if (!raw || typeof raw !== 'string') return;
        var trimmed = raw.trim();
        if (trimmed.indexOf('http://') !== 0 && trimmed.indexOf('https://') !== 0) return;
        if (seen[trimmed]) return;
        seen[trimmed] = true;
        urls.push(trimmed);
      }
      var imgs = document.querySelectorAll('.modal img[src], .modal-box img[src], [role="dialog"] img[src], .list-item.selected img[src], .list-item[data-selected="1"] img[src]');
      for (var i = 0; i < imgs.length && urls.length < 6; i++) {
        pushUrl(imgs[i].getAttribute('data-original') || imgs[i].getAttribute('data-src') || imgs[i].currentSrc || imgs[i].src);
      }
      if (urls.length === 0 && task.imageUrls && task.imageUrls.length) {
        for (var j = 0; j < task.imageUrls.length && urls.length < 6; j++) {
          pushUrl(task.imageUrls[j]);
        }
      }
      return urls;
    }

    function filterAsciiEnglishCsv(raw) {
      if (!raw || typeof raw !== 'string') return '';
      var parts = raw.split(/[,\\n]+/);
      var out = [];
      var seen = {};
      for (var i = 0; i < parts.length; i++) {
        var clean = parts[i].replace(/^[#\\s]+/, '').replace(/[\\s]+/g, ' ').trim();
        if (!clean || /[^\\x20-\\x7E]/.test(clean)) continue;
        clean = clean.toLowerCase().replace(/_/g, ' ').replace(/[^a-z0-9\\s-]/g, ' ').replace(/\\s+/g, ' ').trim();
        if (clean.length < 2 || !/[a-z]/.test(clean) || seen[clean]) continue;
        seen[clean] = true;
        out.push(clean);
        if (out.length >= 18) break;
      }
      return out.join(', ');
    }

    function resolveEnglishTagsForModal(doneCb) {
      var fallbackCsv = filterAsciiEnglishCsv(task.description || '');
      if (window.OfoqBridge && window.OfoqBridge.onImgbbRequestEnglishTags) {
        var resolved = false;
        var timer = setTimeout(function() {
          if (resolved) return;
          resolved = true;
          doneCb(fallbackCsv);
        }, 7000);
        window.__ofoqResolveImgbbTags = function(generatedCsv) {
          if (resolved) return;
          resolved = true;
          clearTimeout(timer);
          var cleanGen = filterAsciiEnglishCsv(generatedCsv || '');
          doneCb(cleanGen || fallbackCsv);
        };
        try {
          var modalUrls = collectModalImageUrls();
          window.OfoqBridge.onImgbbRequestEnglishTags(task.title, JSON.stringify(modalUrls));
          return;
        } catch (e) {
          clearTimeout(timer);
          if (!resolved) {
            resolved = true;
            doneCb(fallbackCsv);
          }
          return;
        }
      }
      doneCb(fallbackCsv);
    }

    function fillAndSubmitAlbumForm() {
      var attempts = 0;
      var poll = setInterval(function() {
        attempts++;
        var ctrl = findAlbumFormControls();
        if (ctrl.nameInput) {
          clearInterval(poll);
          humanTypeInto(ctrl.nameInput, task.title, function() {
            var continueWithDescription = function(englishTagsCsv) {
              var afterDesc = function() {
                var afterPrivacy = function() {
                  setTimeout(function() {
                    var finalize = function() {
                      hideCursor();
                      window.__ofoqImgbbAlbumRunning = false;
                      window.__ofoqImgbbAlbumTask = null;
                      var confirmChecks = 0;
                      var confirmTimer = setInterval(function() {
                        confirmChecks++;
                        var currentPath = (location.pathname || '').toLowerCase();
                        var isCreatedAlbum = currentPath.indexOf('/album/') !== -1 &&
                          currentPath.replace(/\\/$/, '').split('/').pop().length > 0;
                        if (isCreatedAlbum) {
                          clearInterval(confirmTimer);
                          if (task.directFromProfile) {
                            if (window.OfoqBridge && window.OfoqBridge.onImgbbDirectAlbumCreated) {
                              window.OfoqBridge.onImgbbDirectAlbumCreated(
                                task.title,
                                englishTagsCsv || task.description || '',
                                location.href
                              );
                            }
                          } else if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumCreated) {
                            window.OfoqBridge.onImgbbAlbumCreated(task.title, englishTagsCsv || '', location.href);
                          }
                        } else if (confirmChecks >= 120) {
                          clearInterval(confirmTimer);
                          if (task.directFromProfile) {
                            if (window.OfoqBridge && window.OfoqBridge.onImgbbDirectAlbumStatus) {
                              window.OfoqBridge.onImgbbDirectAlbumStatus(
                                'failed',
                                'تم إرسال نموذج الألبوم، لكن ImgBB لم يعرض رابط ألبوم مؤكد. لم يتم حفظ الصور محليًا بعد.'
                              );
                            }
                          } else if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
                            window.OfoqBridge.onImgbbAlbumStatus(
                              'selection_failed',
                              'تم إرسال نموذج الألبوم، لكن ImgBB لم يعرض رابط ألبوم مؤكد. الصور مرفوعة ولم نكرر أي نقر.'
                            );
                          }
                        }
                      }, 500);
                    };
                    if (ctrl.submitBtn) {
                      humanMoveAndTap(ctrl.submitBtn, finalize);
                    } else {
                      finalize();
                    }
                  }, 260);
                };
                if (ctrl.privacySelect && task.privacy) {
                  humanMoveAndTap(ctrl.privacySelect, function() {
                    try {
                      ctrl.privacySelect.value = task.privacy;
                      ctrl.privacySelect.dispatchEvent(new Event('input', { bubbles: true }));
                      ctrl.privacySelect.dispatchEvent(new Event('change', { bubbles: true }));
                    } catch (e) {}
                    afterPrivacy();
                  });
                } else {
                  afterPrivacy();
                }
              };
              if (ctrl.descInput && englishTagsCsv) {
                humanTypeInto(ctrl.descInput, englishTagsCsv, afterDesc);
              } else {
                afterDesc();
              }
            };
            if (task.directFromProfile) {
              continueWithDescription(filterAsciiEnglishCsv(task.description || ''));
            } else {
              resolveEnglishTagsForModal(continueWithDescription);
            }
          });
        } else if (attempts >= 24) {
          clearInterval(poll);
          hideCursor();
          window.__ofoqImgbbAlbumRunning = false;
        }
      }, 250);
    }

    window.__ofoqImgbbAlbumRunning = true;

    if (task.directFromProfile) {
      var directAttempts = 0;
      var directOpenPoll = setInterval(function() {
        directAttempts++;
        var createAlbumButton = findCreateAlbumBtn();
        if (createAlbumButton) {
          clearInterval(directOpenPoll);
          if (window.OfoqBridge && window.OfoqBridge.onImgbbDirectAlbumStatus) {
            window.OfoqBridge.onImgbbDirectAlbumStatus(
              'opening_form',
              'تم العثور على زر «إنشاء ألبوم جديد» في صفحة الحساب. جاري فتح النموذج...'
            );
          }
          humanMoveAndTap(createAlbumButton, function() {
            setTimeout(function() {
              if (window.__ofoqImgbbAlbumRunning && task.directFromProfile) {
                fillAndSubmitAlbumForm();
              }
            }, 550);
          });
        } else if (directAttempts >= 80) {
          clearInterval(directOpenPoll);
          window.__ofoqImgbbAlbumRunning = false;
          hideCursor();
          if (window.OfoqBridge && window.OfoqBridge.onImgbbDirectAlbumStatus) {
            window.OfoqBridge.onImgbbDirectAlbumStatus(
              'failed',
              'لم نعثر على زر «إنشاء ألبوم جديد» في صفحة حساب ImgBB. لم نحدد أي صور ولم نبدأ رفعها.'
            );
          }
        }
      }, 350);
      return;
    }

    var desiredSelectCount = Number(task.selectCount || 0);
    var baseline = Array.isArray(task.existingImageKeys) ? task.existingImageKeys : [];
    if (!task.baselineCaptured || desiredSelectCount <= 0) {
      hideCursor();
      window.__ofoqImgbbAlbumRunning = false;
      if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
        window.OfoqBridge.onImgbbAlbumStatus(
          'selection_failed',
          'لم تصل بصمة الصور القديمة أو عدد الصور المطلوب. الصور مرفوعة، لكن لم ننشئ ألبوماً حتى لا تختلط الصور.'
        );
      }
      return;
    }

    var baselineSet = new Set(baseline);
    var selectionStarted = false;
    var selectionPolls = 0;
    var stableFreshCount = 0;
    var lastFreshSignature = '';

    function findFreshImageTargets() {
      var allTargets = findSelectableImageTargets();
      var fresh = [];
      var seen = {};
      for (var i = 0; i < allTargets.length; i++) {
        var key = getImageItemKey(allTargets[i]);
        if (!key || baselineSet.has(key) || seen[key]) continue;
        seen[key] = true;
        fresh.push({ target: allTargets[i], key: key });
      }
      return fresh;
    }

    function failSafeSelection(message) {
      hideCursor();
      window.__ofoqImgbbAlbumRunning = false;
      if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
        window.OfoqBridge.onImgbbAlbumStatus('selection_failed', message);
      }
    }

    function openActionsForFreshSelection(pickList) {
      var allTargets = findSelectableImageTargets();
      var oldSelected = allTargets.filter(function(target) {
        return isImageTargetSelected(target);
      });
      var clearIndex = 0;

      function clearOldSelections() {
        if (clearIndex >= oldSelected.length) {
          selectFreshImages();
          return;
        }
        var oldTarget = oldSelected[clearIndex++];
        humanMoveAndTap(oldTarget, function() {
          setTimeout(clearOldSelections, 180);
        });
      }

      var pickIndex = 0;
      function selectFreshImages() {
        if (pickIndex >= pickList.length) {
          setTimeout(function() {
            var selectedNow = findSelectableImageTargets().filter(isImageTargetSelected);
            var selectedKeys = selectedNow.map(getImageItemKey).filter(Boolean);
            var allSelectedAreFresh = selectedKeys.length === desiredSelectCount &&
              selectedKeys.every(function(key) { return !baselineSet.has(key); });
            if (!allSelectedAreFresh) {
              failSafeSelection(
                'رفع ImgBB اكتمل، لكن تحديد الصور الجديدة لم يطابق العدد المطلوب (' +
                selectedKeys.length + ' من ' + desiredSelectCount +
                '). لم ننشئ الألبوم لتجنب ضم صور قديمة.'
              );
              return;
            }

            var actionsBtn = findActionsMenuBtn();
            if (!actionsBtn) {
              failSafeSelection('تم رفع الصور وتحديد الدفعة الجديدة، لكن زر «إجراءات» لم يظهر. لم ننشئ الألبوم.');
              return;
            }
            humanMoveAndTap(actionsBtn, function() {
              setTimeout(function() {
                var createItem = findCreateAlbumFromSelectionBtn();
                if (!createItem) {
                  failSafeSelection('تم تحديد الصور الجديدة فقط، لكن خيار «إنشاء ألبوم» لم يظهر داخل «إجراءات».');
                  return;
                }
                humanMoveAndTap(createItem, fillAndSubmitAlbumForm);
              }, 420);
            });
          }, 350);
          return;
        }

        var target = pickList[pickIndex++].target;
        humanMoveAndTap(target, function() {
          setTimeout(selectFreshImages, 180);
        });
      }

      clearOldSelections();
    }

    var waitForFreshItems = setInterval(function() {
      selectionPolls++;
      var freshItems = findFreshImageTargets();
      var signature = freshItems.map(function(item) { return item.key; }).sort().join('|');

      if (freshItems.length > desiredSelectCount) {
        clearInterval(waitForFreshItems);
        failSafeSelection(
          'وجدنا ' + freshItems.length + ' صور غير موجودة في القائمة السابقة، بينما الدفعة الجديدة ' +
          desiredSelectCount + ' فقط. لم ننشئ الألبوم حتى لا نخلط الصور.'
        );
        return;
      }

      if (freshItems.length === desiredSelectCount && signature === lastFreshSignature) {
        stableFreshCount++;
      } else {
        stableFreshCount = 0;
      }
      lastFreshSignature = signature;

      if (freshItems.length === desiredSelectCount && stableFreshCount >= 3 && !selectionStarted) {
        selectionStarted = true;
        clearInterval(waitForFreshItems);
        if (window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
          window.OfoqBridge.onImgbbAlbumStatus(
            'waiting_new_images',
            'تم التأكد من ظهور ' + desiredSelectCount + ' صورة جديدة. جاري تحديدها فقط وفتح «إجراءات»...'
          );
        }
        openActionsForFreshSelection(freshItems);
        return;
      }

      if (selectionPolls % 6 === 0 && window.OfoqBridge && window.OfoqBridge.onImgbbAlbumStatus) {
        window.OfoqBridge.onImgbbAlbumStatus(
          'waiting_new_images',
          'تم رفع الصور. ننتظر ظهور صور الدفعة الجديدة فقط: ' + freshItems.length + ' / ' + desiredSelectCount
        );
      }

      if (selectionPolls >= 120) {
        clearInterval(waitForFreshItems);
        failSafeSelection(
          'انتهى انتظار ظهور صور الدفعة الجديدة. الصور مرفوعة على ImgBB، لكن لم نستطع تمييزها بأمان من الصور القديمة، لذلك لم ننشئ الألبوم.'
        );
      }
    }, 1000);
  } catch (err) {
    window.__ofoqImgbbAlbumRunning = false;
  }
})();
        """.trimIndent()
        webView.evaluateJavascript(script, null)
    }

    private fun injectImgbbAutoUploadScript() {
        val total = AppSessionData.pendingImgbbBatchTotal.coerceAtLeast(AppSessionData.pendingImgbbBatchUris.size)
        if (total <= 0) return
        val script = "window.__ofoqImgbbBatchTotal = " + total + ";\\n" + smartCursorJsPrelude() + "\\n" + """
(function() {
  try {
    var total = Number(window.__ofoqImgbbBatchTotal || 0);
    if (!total || total <= 0 || window.__ofoqImgbbUploadRunning) return;
    if ((location.hostname || '').toLowerCase().indexOf('imgbb.com') === -1) return;

    window.__ofoqImgbbUploadRunning = true;

    function report(done, statusText, finished) {
      if (window.OfoqBridge && window.OfoqBridge.onImgbbBatchProgress) {
        window.OfoqBridge.onImgbbBatchProgress(
          Math.max(0, Math.min(total, Number(done || 0))),
          total, statusText, !!finished
        );
      }
    }

    function normalizeImageKey(raw) {
      if (!raw) return '';
      try {
        var parsed = new URL(String(raw), location.href);
        return parsed.origin + parsed.pathname;
      } catch (e) {
        return String(raw).split('?')[0].split('#')[0].trim();
      }
    }

    function findSelectableImageTargets() {
      return Array.prototype.slice.call(document.querySelectorAll(
        '.list-item [data-action="select"], .list-item .btn-checkbox, .list-item .icon-checkbox, .list-item input[type="checkbox"]'
      ));
    }

    function getImageItemKey(target) {
      var item = target && target.closest ? target.closest('.list-item') : null;
      if (!item) return '';
      var direct = item.getAttribute('data-id') ||
        item.getAttribute('data-image-id') ||
        item.getAttribute('data-key') ||
        item.getAttribute('data-hash');
      if (direct) return 'id:' + String(direct).trim();

      var image = item.querySelector('img[data-original], img[data-src], img[src]');
      if (image) {
        var imageUrl = image.getAttribute('data-original') ||
          image.getAttribute('data-src') || image.currentSrc || image.src;
        var normalizedImageUrl = normalizeImageKey(imageUrl);
        if (normalizedImageUrl) return 'img:' + normalizedImageUrl;
      }

      var anchors = item.querySelectorAll('a[href]');
      for (var i = 0; i < anchors.length; i++) {
        var href = normalizeImageKey(anchors[i].href);
        if (href && href !== location.origin + location.pathname) return 'href:' + href;
      }
      return '';
    }

    function collectExistingImageKeys() {
      var targets = findSelectableImageTargets();
      var keys = [];
      var seen = {};
      targets.forEach(function(target) {
        var key = getImageItemKey(target);
        if (key && !seen[key]) {
          seen[key] = true;
          keys.push(key);
        }
      });
      return keys;
    }

    function hideCursor() {
      try {
        if (window.OfoqBridge && typeof window.OfoqBridge.onAiCursorHide === 'function') {
          window.OfoqBridge.onAiCursorHide();
        }
      } catch (e) {}
    }

    function humanMoveAndTap(el, doneCb) {
      if (!el) {
        if (typeof doneCb === 'function') doneCb();
        return;
      }
      if (window.__ofoqCursorTapElement) {
        window.__ofoqCursorTapElement(el, 'نقر · رفع ImgBB', function() {
          if (typeof doneCb === 'function') doneCb();
        });
        return;
      }
      if (typeof doneCb === 'function') doneCb();
    }

    function findFileInput() {
      return document.querySelector('input[type="file"][id*="anywhere-upload"], input[type="file"][multiple], input[type="file"]');
    }

    function findUploadOpenBtn() {
      var direct = document.querySelector('[data-trigger="anywhere-upload-input"], [data-action="top-bar-upload"], a[href*="/upload"]');
      if (direct) return direct;
      var btns = document.querySelectorAll('button, a, [role="button"]');
      for (var i = 0; i < btns.length; i++) {
        var txt = (btns[i].textContent || '').replace(/\\s+/g, ' ').trim();
        if (txt.indexOf('ابدأ الرفع') !== -1 || txt.indexOf('رفع الصور') !== -1 || /start\\s+uploading|upload\\s+images/i.test(txt)) return btns[i];
      }
      return null;
    }

    function findQueueSubmitBtn() {
      var direct = document.querySelector('[data-action="upload"], button.btn-input-upload, .queue-submit button');
      if (direct && !direct.disabled) return direct;
      var btns = document.querySelectorAll('button, input[type="submit"], a[role="button"]');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (b.disabled) continue;
        var txt = (b.textContent || b.value || '').replace(/\\s+/g, ' ').trim();
        if (txt === 'رفع' || txt === 'Upload' || txt.indexOf('بدء الرفع') !== -1) return b;
      }
      return null;
    }

    function getQueueItems() {
      var nodes = Array.prototype.slice.call(document.querySelectorAll('.queue-item'));
      var input = findFileInput();
      var names = [];
      try {
        if (input && input.files) {
          for (var i = 0; i < input.files.length; i++) names.push(input.files[i].name);
        }
      } catch (e) {}
      if (names.length === total) {
        var matching = nodes.filter(function(node) {
          var text = (node.textContent || '').toLowerCase();
          return names.some(function(name) {
            return name && text.indexOf(String(name).toLowerCase()) !== -1;
          });
        });
        if (matching.length > 0) return matching;
      }
      return nodes.length === total ? nodes : [];
    }

    function isQueueItemComplete(node) {
      var status = (node.getAttribute('data-status') || '').toLowerCase();
      var classes = (node.className || '').toString().toLowerCase();
      var text = (node.textContent || '').toLowerCase();
      return status === 'completed' || status === 'complete' || status === 'success' ||
        /(^|\\s)(completed|complete|success|uploaded)(\\s|\$)/.test(classes) ||
        text.indexOf('uploaded') !== -1 || text.indexOf('تم الرفع') !== -1;
    }

    function isQueueItemFailed(node) {
      var status = (node.getAttribute('data-status') || '').toLowerCase();
      var classes = (node.className || '').toString().toLowerCase();
      var text = (node.textContent || '').toLowerCase();
      return status === 'failed' || status === 'error' ||
        /(^|\\s)(failed|error)(\\s|\$)/.test(classes) ||
        text.indexOf('failed') !== -1 || text.indexOf('فشل') !== -1;
    }

    report(0, 'نرصد الصور الموجودة في حساب ImgBB قبل الرفع حتى نستبعدها من الألبوم الجديد...', false);

    function getDeclaredProfileImageCount() {
      var text = (document.body && (document.body.innerText || document.body.textContent)) || '';
      var regex = /(\\d[\\d,]*)\\s*(?:صور|صورة|photos?|images?)/gi;
      var values = [];
      var match;
      while ((match = regex.exec(text)) !== null) {
        var value = parseInt(String(match[1]).replace(/,/g, ''), 10);
        if (isFinite(value) && value >= 0 && value <= 100000) values.push(value);
      }
      return values.length ? Math.max.apply(null, values) : null;
    }

    function findProfileScrollContainer() {
      var candidates = [document.scrollingElement, document.documentElement, document.body];
      var nodes = document.querySelectorAll('main, .content, .content-width, .pad-content-listing, .content-listing');
      for (var i = 0; i < nodes.length; i++) candidates.push(nodes[i]);
      for (var j = 0; j < candidates.length; j++) {
        var node = candidates[j];
        if (!node) continue;
        if (node.scrollHeight > node.clientHeight + 80) return node;
      }
      return document.scrollingElement || document.documentElement || document.body;
    }

    var baselinePolls = 0;
    var baselineStable = 0;
    var lastBaselineSignature = '';
    var lastBaselineCount = -1;
    var baselineScrollContainer = findProfileScrollContainer();
    var startUploadFlow = function() {
      var baselineKeys = collectExistingImageKeys();
      var baselineKeysSet = new Set(baselineKeys);
      var expectedCount = getDeclaredProfileImageCount();
      var baselineComplete = expectedCount != null && baselineKeys.length >= expectedCount;
      if (window.OfoqBridge && window.OfoqBridge.onImgbbBaselineCaptured) {
        window.OfoqBridge.onImgbbBaselineCaptured(JSON.stringify(baselineKeys), baselineComplete);
      }
      report(
        0,
        baselineComplete
          ? 'تم حصر ' + baselineKeys.length + ' صورة موجودة قبل الرفع. جاري فتح اختيار ملفات الدفعة الجديدة...'
          : 'لم تكتمل قراءة الصور القديمة: وجدنا ' + baselineKeys.length + ' من ' + expectedCount +
            '. سنرفع الصور المختارة، لكن لن ننشئ ألبوماً تلقائياً لتجنب الخلط.',
        false
      );

      var input = findFileInput();
      if (input) {
        input.click();
      } else {
        var openBtn = findUploadOpenBtn();
        if (!openBtn) {
          report(0, 'لم يظهر زر رفع الصور أو حقل اختيار الملفات في صفحة ImgBB.', true);
          window.__ofoqImgbbUploadRunning = false;
          return;
        }
        humanMoveAndTap(openBtn, function() {
          var inputPolls = 0;
          var inputTimer = setInterval(function() {
            inputPolls++;
            var activeInput = findFileInput();
            if (activeInput) {
              clearInterval(inputTimer);
              activeInput.click();
            } else if (inputPolls >= 20) {
              clearInterval(inputTimer);
              report(0, 'لم يظهر حقل اختيار الصور بعد فتح نافذة الرفع.', true);
              window.__ofoqImgbbUploadRunning = false;
            }
          }, 250);
        });
      }

      var monitorTicks = 0;
      var submitClicked = false;
      var lastReportedDone = -1;
      var lastStatusAt = 0;
      var stableComplete = 0;
      var stableFresh = 0;

      window.__ofoqImgbbUploadTimer = setInterval(function() {
        monitorTicks++;
        var fileInput = findFileInput();
        var filesCount = 0;
        try { filesCount = fileInput && fileInput.files ? fileInput.files.length : 0; } catch (e) {}

        var queueItems = getQueueItems();
        var submitBtn = !submitClicked ? findQueueSubmitBtn() : null;
        if (!submitClicked && submitBtn && !submitBtn.disabled &&
            (filesCount === total || queueItems.length >= total)
        ) {
          submitClicked = true;
          report(0, 'تم اختيار ' + total + ' صورة. نضغط زر الرفع مرة واحدة فقط ثم ننتظر اكتمالها...', false);
          humanMoveAndTap(submitBtn, function() { hideCursor(); });
        }

        queueItems = getQueueItems();
        var completedCount = queueItems.filter(isQueueItemComplete).length;
        var failedCount = queueItems.filter(isQueueItemFailed).length;
        var doneCount = Math.min(total, completedCount);

        var freshKeys = {};
        findSelectableImageTargets().forEach(function(target) {
          var key = getImageItemKey(target);
          if (key && !baselineKeysSet.has(key)) freshKeys[key] = true;
        });
        var freshCount = Object.keys(freshKeys).length;

        if (queueItems.length === total && completedCount >= total) stableComplete++;
        else stableComplete = 0;
        if (freshCount === total) stableFresh++;
        else stableFresh = 0;

        var reportedDone = queueItems.length === total ? doneCount : Math.min(total, freshCount);
        var now = Date.now();
        if (reportedDone !== lastReportedDone || now - lastStatusAt > 2500) {
          lastReportedDone = reportedDone;
          lastStatusAt = now;
          report(
            reportedDone,
            'الصور تُرفع الآن على ImgBB: ' + reportedDone + ' / ' + total +
              (failedCount > 0 ? ' — يوجد رفع فاشل، لن ننشئ الألبوم.' : ''),
            false
          );
        }

        if (failedCount > 0 && (completedCount + failedCount) >= total) {
          clearInterval(window.__ofoqImgbbUploadTimer);
          hideCursor();
          report(Math.min(doneCount, Math.max(0, total - 1)),
            'فشل رفع صورة أو أكثر. توقفنا ولم ننشئ الألبوم.', true);
          window.__ofoqImgbbUploadRunning = false;
          return;
        }

        if (stableComplete >= 3 || (queueItems.length < total && stableFresh >= 4)) {
          clearInterval(window.__ofoqImgbbUploadTimer);
          hideCursor();
          report(total, 'اكتمل رفع جميع صور الدفعة إلى ImgBB: ' + total + ' / ' + total + '.', true);
          window.__ofoqImgbbUploadRunning = false;
          return;
        }

        if (monitorTicks >= 1200) {
          clearInterval(window.__ofoqImgbbUploadTimer);
          hideCursor();
          report(Math.min(doneCount, Math.max(0, total - 1)),
            'انتهت مهلة تأكيد الرفع عند ' + doneCount + ' من ' + total +
            '. لن نضغط إجراءات أو ننشئ الألبوم ما دام الاكتمال غير مؤكد.', true);
          window.__ofoqImgbbUploadRunning = false;
        }
      }, 500);
    };

    var baselineMonitor = setInterval(function() {
      baselinePolls++;

      try {
        if (baselineScrollContainer) {
          if (baselineScrollContainer === document.scrollingElement ||
              baselineScrollContainer === document.documentElement ||
              baselineScrollContainer === document.body) {
            window.scrollTo(0, Math.max(
              document.documentElement.scrollHeight || 0,
              document.body ? document.body.scrollHeight : 0
            ));
          } else {
            baselineScrollContainer.scrollTop = baselineScrollContainer.scrollHeight;
          }
        }
      } catch (e) {}

      var currentKeys = collectExistingImageKeys();
      var signature = currentKeys.slice().sort().join('|');
      if (signature && signature === lastBaselineSignature) baselineStable++;
      else if (!signature && !lastBaselineSignature) baselineStable++;
      else baselineStable = 0;
      lastBaselineSignature = signature;

      var expectedCount = getDeclaredProfileImageCount();
      var hasAllDeclaredImages = expectedCount == null || currentKeys.length >= expectedCount;
      var countStable = currentKeys.length === lastBaselineCount;
      lastBaselineCount = currentKeys.length;

      if (baselinePolls >= 6 && baselineStable >= 3 && countStable &&
          (expectedCount == null || hasAllDeclaredImages)) {
        clearInterval(baselineMonitor);
        try { window.scrollTo(0, 0); } catch (e) {}
        startUploadFlow();
      } else if (baselinePolls >= 80) {
        clearInterval(baselineMonitor);
        try { window.scrollTo(0, 0); } catch (e) {}
        startUploadFlow();
      }
    }, 500);
  } catch (err) {
    window.__ofoqImgbbUploadRunning = false;
    if (window.OfoqBridge && window.OfoqBridge.onImgbbBatchProgress) {
      window.OfoqBridge.onImgbbBatchProgress(0, Number(window.__ofoqImgbbBatchTotal || 1),
        'حدث خطأ أثناء بدء رفع الصور إلى ImgBB: ' + String(err), true);
    }
  }
})();
        """.trimIndent()
        webView.evaluateJavascript(script, null)
    }

    private fun showAutoTypingPixivFolderDialog(
        extractedTitle: String,
        tags: List<String>,
        imageUrls: List<String>,
        sourceUrl: String,
        author: String = "",
        autoSubmit: Boolean
    ) {
        val density = resources.displayMetrics.density
        val pad = (16 * density).toInt()
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad, pad, pad)
            setBackgroundColor(Color.parseColor("#181A22"))
        }

        val keyboardTypingEnabled = AppSettingsStore.isKeyboardTypingEnabled(this)
        val tvStage = TextView(this).apply {
            text = if (keyboardTypingEnabled) {
                "جاري كتابة عنوان المجلد تلقائياً من الكيبورد..."
            } else {
                "وضع بدون كيبورد: إدخال اسم المجلد مباشرة بدون فتح الكيبورد..."
            }
            setTextColor(Color.parseColor("#93C5FD"))
            textSize = 12f
        }
        val etTitle = EditText(this).apply {
            hint = "عنوان المجلد"
            setTextColor(Color.WHITE)
            setHintTextColor(Color.parseColor("#71717A"))
            setBackgroundResource(R.drawable.bg_dark_chip)
            setPadding((12 * density).toInt(), (10 * density).toInt(), (12 * density).toInt(), (10 * density).toInt())
            isSingleLine = true
            if (!keyboardTypingEnabled) {
                clearFocus()
            }
        }
        val tvSummary = TextView(this).apply {
            text = "الصور المكتشفة: \${imageUrls.size} صورة (بدون تنزيل ملف وسوم)"
            setTextColor(Color.parseColor("#6EE7B7"))
            textSize = 12f
            setPadding(0, (10 * density).toInt(), 0, (4 * density).toInt())
        }
        val tvTagsPreview = TextView(this).apply {
            text = if (tags.isNotEmpty()) tags.joinToString("  ") { "#\$it" } else "لا توجد وسوم في هذا المنشور"
            setTextColor(Color.parseColor("#D4D4D8"))
            textSize = 11f
        }

        container.addView(tvStage)
        container.addView(etTitle, LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = (8 * density).toInt() })
        container.addView(tvSummary)
        container.addView(tvTagsPreview)

        var userEdited = false
        var isProgrammaticType = false
        var typingRunnable: Runnable? = null

        val alert = AlertDialog.Builder(this)
            .setTitle("AI تلقائي — إنشاء مجلد Pixiv بالصور")
            .setView(container)
            .setPositiveButton("إنشاء المجلد وحفظ الصور", null)
            .setNegativeButton("إلغاء") { d, _ ->
                typingRunnable?.let { autoTypeHandler.removeCallbacks(it) }
                d.dismiss()
            }
            .create()

        fun performSaveAndOpen() {
            typingRunnable?.let { autoTypeHandler.removeCallbacks(it) }
            val finalTitle = etTitle.text.toString().trim().ifBlank { extractedTitle.ifBlank { "مجلد Pixiv" } }
            alert.dismiss()
            val englishAutoTags = PixivFoldersStore.extractEnglishOnlyTags(tags)
            val resolvedTags = if (englishAutoTags.isNotEmpty()) englishAutoTags else tags
            val record = PixivFoldersStore.saveOrUpdate(
                context = this,
                title = finalTitle,
                tags = resolvedTags,
                sourceUrl = sourceUrl,
                imageCount = imageUrls.size,
                author = author
            )
            Toast.makeText(
                this,
                "جاري حفظ \${imageUrls.size} صورة داخل مجلد: \${record.title}",
                Toast.LENGTH_SHORT
            ).show()
            contextWorker.execute {
                val subPath = "OfoqImages/\${record.safeDirName}"
                var savedCount = 0
                val savedUris = mutableListOf<Uri>()
                val savedUrlPairs = mutableListOf<Pair<String, Uri>>()
                imageUrls.forEachIndexed { idx, imgUrl ->
                    val base = String.format(Locale.US, "%03d_%s", idx + 1, record.safeDirName.take(28))
                    val res = ImageNetworkHelper.saveImageToDownloadsWithUri(
                        context = this,
                        imageUrl = imgUrl,
                        pageUrl = sourceUrl,
                        formatChoice = AppSettingsStore.getDefaultFormat(this),
                        customBaseName = base,
                        subFolder = subPath
                    )
                    if (res != null) {
                        val savedUri = res.second
                        if (savedUri != null) {
                            savedCount++
                            savedUris.add(savedUri)
                            savedUrlPairs.add(Pair(imgUrl, savedUri))
                        }
                    }
                }
                runOnUiThread {
                    if (AppSettingsStore.isAiAutoImgbbEnabled(this)) {
                        val shortAlbumTitle = ImgbbAlbumsStore.formatShortAlbumTitle(record.title)
                        val tagsDesc = ImgbbAlbumsStore.filterEnglishTagsCsv(resolvedTags, shortAlbumTitle, 18)
                        val existingAlbum = ImgbbAlbumsStore.findAlbumForFolder(this, shortAlbumTitle, sourceUrl)
                        val dedupedResult = ImgbbAlbumsStore.filterNotYetUploadedUrls(this, savedUrlPairs.map { it.first })
                        val freshUrlsSet = dedupedResult.first.map { ImgbbAlbumsStore.normalizeDedupeUrl(it) }.toHashSet()
                        val skippedDuplicates = dedupedResult.second
                        val freshUris = savedUrlPairs
                            .filter { freshUrlsSet.contains(ImgbbAlbumsStore.normalizeDedupeUrl(it.first)) }
                            .map { it.second }

                        if (freshUris.isEmpty() && skippedDuplicates > 0) {
                            Toast.makeText(
                                this,
                                "جميع صور مجلد «\${record.title}» (\$skippedDuplicates صورة) مرفوعة مسبقاً على ImgBB — تم منع التكرار تلقائياً",
                                Toast.LENGTH_LONG
                            ).show()
                            val intent = Intent(this, FilesActivity::class.java).apply {
                                putExtra(FilesActivity.EXTRA_SELECT_FOLDER_ID, record.id)
                            }
                            startActivity(intent)
                            return@runOnUiThread
                        }

                        val reuseExistingAlbumUrl = existingAlbum?.albumUrl?.takeIf { it.isNotBlank() }
                        if (reuseExistingAlbumUrl != null) {
                            AppSessionData.pendingImgbbAlbumTitle = null
                            AppSessionData.pendingImgbbAlbumDesc = null
                            AppSessionData.pendingImgbbImageUrls = emptyList()
                        } else {
                            AppSessionData.pendingImgbbAlbumTitle = shortAlbumTitle
                            AppSessionData.pendingImgbbAlbumDesc = tagsDesc
                            AppSessionData.pendingImgbbImageUrls = savedUrlPairs.map { it.first }.take(6)
                        }
                        AppSessionData.pendingImgbbAlbumPrivacy = "public"
                        AppSessionData.pendingImgbbBatchUris = freshUris
                        AppSessionData.pendingImgbbBatchFolderTitle = shortAlbumTitle
                        AppSessionData.pendingImgbbBatchTotal = freshUris.size
                        AppSessionData.pendingImgbbSourceUrls = savedUrlPairs
                            .filter { freshUrlsSet.contains(ImgbbAlbumsStore.normalizeDedupeUrl(it.first)) }
                            .map { it.first }
                        AppSessionData.pendingReturnPixivUrl = sourceUrl

                        val imgbbUrl = reuseExistingAlbumUrl
                            ?: AppSettingsStore.getImgbbProfileUrl(this).ifBlank { "https://imgbb.com/" }
                        val skipNote = if (skippedDuplicates > 0) " (تم تخطي \$skippedDuplicates مكررة)" else ""
                        if (freshUris.isNotEmpty()) {
                            refreshImgbbBatchBar(
                                done = 0,
                                total = freshUris.size,
                                statusText = "جاري رفع \${freshUris.size} صورة جديدة إلى ألبوم «\${record.title}»\$skipNote...",
                                visible = true
                            )
                        }
                        Toast.makeText(
                            this,
                            "تم حفظ المجلد — جاري رفع \${freshUris.size} صورة جديدة إلى ImgBB\$skipNote...",
                            Toast.LENGTH_LONG
                        ).show()
                        openUrlInSiteTab(imgbbUrl)
                    } else {
                        Toast.makeText(
                            this,
                            "تم إنشاء المجلد وحفظ \$savedCount صورة في الملفات",
                            Toast.LENGTH_LONG
                        ).show()
                        val intent = Intent(this, FilesActivity::class.java).apply {
                            putExtra(FilesActivity.EXTRA_SELECT_FOLDER_ID, record.id)
                        }
                        startActivity(intent)
                    }
                }
            }
        }

        alert.setOnShowListener {
            alert.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                performSaveAndOpen()
            }
            val targetTitle = extractedTitle.ifBlank { "مجلد Pixiv" }
            if (!keyboardTypingEnabled) {
                alert.window?.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_HIDDEN)
                val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as? InputMethodManager
                imm?.hideSoftInputFromWindow(etTitle.windowToken, 0)
                isProgrammaticType = true
                etTitle.setText(targetTitle)
                etTitle.setSelection(targetTitle.length)
                isProgrammaticType = false
                tvStage.text = "وضع بدون كيبورد: تم إدخال العنوان مباشرة"
                if (autoSubmit) {
                    autoTypeHandler.postDelayed({
                        if (!userEdited && alert.isShowing) {
                            val posBtn = alert.getButton(AlertDialog.BUTTON_POSITIVE)
                            if (posBtn != null) {
                                clickViewWithWindowCursor(alert.window, posBtn, "نقر · إنشاء المجلد")
                            } else {
                                performSaveAndOpen()
                            }
                        }
                    }, 360L)
                }
                return@setOnShowListener
            }

            alert.window?.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_VISIBLE)
            etTitle.requestFocus()
            etTitle.postDelayed({
                val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as? InputMethodManager
                imm?.showSoftInput(etTitle, InputMethodManager.SHOW_IMPLICIT)
            }, 150L)

            var idx = 0
            val stepper = object : Runnable {
                override fun run() {
                    if (userEdited || !alert.isShowing) return
                    idx++
                    isProgrammaticType = true
                    val slice = targetTitle.substring(0, idx.coerceAtMost(targetTitle.length))
                    etTitle.setText(slice)
                    etTitle.setSelection(slice.length)
                    isProgrammaticType = false
                    if (idx < targetTitle.length) {
                        val lastCh = slice.lastOrNull() ?: 'a'
                        val nextDelay = when {
                            lastCh == ' ' -> 62L
                            lastCh in ".,:;!?/-_・、" -> 72L
                            else -> (34L + ((idx % 4) * 5L))
                        }
                        autoTypeHandler.postDelayed(this, nextDelay)
                    } else {
                        tvStage.text = "اكتملت كتابة العنوان — جاري النقر على زر إنشاء المجلد..."
                        if (autoSubmit && !userEdited) {
                            autoTypeHandler.postDelayed({
                                if (!userEdited && alert.isShowing) {
                                    val posBtn = alert.getButton(AlertDialog.BUTTON_POSITIVE)
                                    if (posBtn != null) {
                                        clickViewWithWindowCursor(alert.window, posBtn, "نقر · إنشاء المجلد")
                                    } else {
                                        performSaveAndOpen()
                                    }
                                }
                            }, 520L)
                        }
                    }
                }
            }
            typingRunnable = stepper
            autoTypeHandler.postDelayed(stepper, 240L)
        }

        etTitle.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = Unit
            override fun afterTextChanged(s: Editable?) {
                if (!isProgrammaticType) {
                    userEdited = true
                    typingRunnable?.let { autoTypeHandler.removeCallbacks(it) }
                    tvStage.text = "تم تعديل العنوان من الكيبورد الخاص بك"
                }
            }
        })

        alert.setOnDismissListener {
            typingRunnable?.let { autoTypeHandler.removeCallbacks(it) }
        }
        alert.show()
    }

    private fun isPaginatedUrl(rawUrl: String): Boolean {
        if (rawUrl.isBlank()) return false
        val lower = rawUrl.lowercase()
        if (lower.contains("pixiv.net") && !lower.contains("/artworks/") && !lower.contains("accounts.pixiv.net")) {
            return true
        }
        return try {
            val uri = Uri.parse(rawUrl)
            uri.getQueryParameter("p")?.toIntOrNull() != null ||
                uri.getQueryParameter("page")?.toIntOrNull() != null
        } catch (_: Exception) {
            false
        }
    }

    private fun resolvePaginationKeyAndCurrent(uri: Uri, rawUrl: String): Pair<String, Int> {
        val pageVal = uri.getQueryParameter("page")?.toIntOrNull()
        val pVal = uri.getQueryParameter("p")?.toIntOrNull()
        return if (pVal != null || rawUrl.contains("pixiv.net", ignoreCase = true)) {
            "p" to (pVal?.coerceAtLeast(1) ?: 1)
        } else {
            "page" to (pageVal?.coerceAtLeast(1) ?: 1)
        }
    }

    private fun jumpToPixivPage(targetPage: Int) {
        if (targetPage < 1) {
            Toast.makeText(this, "أنت بالفعل في الصفحة الأولى", Toast.LENGTH_SHORT).show()
            return
        }
        val rawUrl = webView.url ?: getActiveTab()?.url.orEmpty()
        if (!isPaginatedUrl(rawUrl)) {
            Toast.makeText(this, "افتح صفحة Pixiv للتنقل بين الصفحات", Toast.LENGTH_SHORT).show()
            return
        }
        val uri = Uri.parse(rawUrl)
        val (paramKey, _) = resolvePaginationKeyAndCurrent(uri, rawUrl)
        val builder = uri.buildUpon().clearQuery()
        for (name in uri.queryParameterNames) {
            if (name != paramKey) {
                for (value in uri.getQueryParameters(name)) {
                    builder.appendQueryParameter(name, value)
                }
            }
        }
        builder.appendQueryParameter(paramKey, targetPage.toString())
        val nextUrl = builder.build().toString()
        isWebPageLoading = true
        webLoadProgress = 0
        cancelPendingAiCleanerAfterLoad()
        openInputTarget(nextUrl)
    }

    private fun startBrowserAiFabAnimation() {
        browserAiFabAnimators.forEach { it.cancel() }
        browserAiFabAnimators.clear()
        if (!::btnAiAutoToggle.isInitialized) return
        val pulse = ObjectAnimator.ofFloat(btnAiAutoToggle, View.ALPHA, 1f, 0.88f, 1f).apply {
            duration = 2400L
            repeatCount = ObjectAnimator.INFINITE
            start()
        }
        browserAiFabAnimators.add(pulse)
    }

    private fun refreshAiAutoUi() {
        val enabled = AppSettingsStore.isAiAutoCleanEnabled(this)
        val autoFolderOn = AppSettingsStore.isAiAutoFolderEnabled(this)

        val browserActive = enabled || autoFolderOn || AppSessionData.aiAutoTaskRunning
        AppSessionData.browserAiAutoActive = browserActive

        if (::btnAiAutoToggle.isInitialized) {
            val active = browserActive || AppSessionData.galleryAiAutoActive
            btnAiAutoToggle.visibility = View.VISIBLE
            btnAiAutoToggle.text = if (active) "AI تلقائي ●" else "AI تلقائي"
            btnAiAutoToggle.setBackgroundResource(
                if (active) R.drawable.bg_browser_ai_pill_active else R.drawable.bg_browser_ai_pill
            )
            btnAiAutoToggle.setTextColor(
                Color.parseColor(if (active) "#D1FAE5" else "#E2E8F0")
            )
            btnAiAutoToggle.alpha = 1.0f
            btnAiAutoToggle.contentDescription = if (active) {
                "إعدادات AI Auto — مفعّل"
            } else {
                "إعدادات AI Auto — متوقف"
            }
        }
    }

    private fun runAiAutoBookmarkCleanerOnPage() {
        if (!AppSettingsStore.isAiAutoCleanEnabled(this)) return
        if (isWebPageLoading || webLoadProgress < 100) return
        val currentUrl = webView.url ?: ""
        if (!currentUrl.contains("pixiv.net", ignoreCase = true)) return
        if (tabSiteKey(getActiveTab()?.url.orEmpty()) != "pixiv.net") return
        if (AppSessionData.pendingFreeimageAutoUpload ||
            AppSessionData.pendingImgbbUploadStarted ||
            AppSessionData.pendingAiAutoCreateImgBBAlbum
        ) return
        val deleteDelayMs = AppSettingsStore.getAiDeleteDelayMs(this)

        val js = smartCursorJsPrelude() + "\\n" + """
window.__ofoqNativePageLoading = false;
window.__ofoqAiPageDirection = 'off';
window.__ofoqAiDeleteDelayMs = \$deleteDelayMs;
window.__ofoqAiPageDelayMs = 2200;
(function() {
  window.__ofoqAiAutoEnabled = true;
  if (window.__ofoqAiRunning) return;

  function getDeleteDelayMs() {
    var v = Number(window.__ofoqAiDeleteDelayMs);
    if (isFinite(v) && v >= 600 && v <= 6000) return Math.round(v);
    return 1900;
  }

  function getPageDelayMs() {
    var v = Number(window.__ofoqAiPageDelayMs);
    if (isFinite(v) && v >= 600 && v <= 8000) return Math.round(v);
    return 2200;
  }

  function notifyTimer(phase, remainingMs, totalMs) {
    if (window.OfoqBridge && typeof window.OfoqBridge.onAiTimerTick === 'function') {
      window.OfoqBridge.onAiTimerTick(phase, Math.round(remainingMs), Math.round(totalMs));
    }
  }

  function notifyNativeCursor(el, label, clicking) {
    try {
      if (!window.OfoqBridge || typeof window.OfoqBridge.onAiCursorTarget !== 'function') return;
      if (el && window.__ofoqElementNormPoint) {
        var pt = window.__ofoqElementNormPoint(el);
        window.OfoqBridge.onAiCursorTarget(pt.nx, pt.ny, label || 'AI Auto', !!clicking);
        return;
      }
      window.OfoqBridge.onAiCursorTarget(0.5, 0.45, label || 'AI Auto', !!clicking);
    } catch (e) {}
  }

  function hideNativeCursor() {
    try {
      if (window.OfoqBridge && typeof window.OfoqBridge.onAiCursorHide === 'function') {
        window.OfoqBridge.onAiCursorHide();
      }
    } catch (e) {}
  }

  function norm(s) {
    return (s || '').replace(/\\s+/g, ' ').trim();
  }

  function isDeletedText(text) {
    var t = norm(text);
    if (!t) return false;
    if (t === '-----') return true;
    return (
      t.indexOf('削除済み') !== -1 ||
      t.indexOf('非公開') !== -1 ||
      t.indexOf('もしくは非公開') !== -1 ||
      /deleted or private|private or deleted|has been deleted|no longer available/i.test(t)
    );
  }

  function isPlaceholderImg(img) {
    if (!img) return false;
    var src = (
      img.currentSrc ||
      img.src ||
      img.getAttribute('data-src') ||
      img.getAttribute('data-original') ||
      ''
    ).toLowerCase();
    var alt = norm(img.getAttribute('alt') || '');
    if (/limit_unknown|images\\/limit_|common\\/images\\/unknown|no_image/.test(src)) {
      return true;
    }
    if (src.indexOf('s.pximg.net') !== -1) {
      var w = img.clientWidth || img.naturalWidth || 0;
      var h = img.clientHeight || img.naturalHeight || 0;
      if (w >= 48 || h >= 48 || src.indexOf('limit') !== -1 || src.indexOf('unknown') !== -1) {
        return true;
      }
    }
    if (alt === '-----' && src.indexOf('img-master') === -1) {
      return true;
    }
    return false;
  }

  function isRealArtworkImg(img) {
    if (!img || isPlaceholderImg(img)) return false;
    var src = (
      img.currentSrc ||
      img.src ||
      img.getAttribute('data-src') ||
      img.getAttribute('data-original') ||
      ''
    ).toLowerCase();
    return (
      src.indexOf('i.pximg.net') !== -1 &&
      /(img-master|custom-thumb|square1200|img-original|\\/c\\/)/.test(src)
    );
  }

  function hasDeletedSignal(card) {
    if (!card) return false;
    var imgs = card.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      if (isPlaceholderImg(imgs[i])) return true;
    }
    var styled = card.querySelectorAll('[style*="background-image"]');
    for (var j = 0; j < styled.length; j++) {
      var bg = (styled[j].style && styled[j].style.backgroundImage) || '';
      if (/limit_unknown|images\\/limit_|s\\.pximg\\.net/i.test(bg)) return true;
    }
    var svgs = card.querySelectorAll('svg');
    for (var k = 0; k < svgs.length; k++) {
      var sLabel = (svgs[k].getAttribute('aria-label') || '') + ' ' + (svgs[k].textContent || '');
      if (isDeletedText(sLabel)) return true;
    }
    var rawText = card.innerText || card.textContent || '';
    return isDeletedText(rawText);
  }

  function cardHasRealArtwork(card) {
    var imgs = card.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      if (isRealArtworkImg(imgs[i])) return true;
    }
    return false;
  }

  function isAlreadyUnhearted(btn) {
    if (!btn) return true;
    if (btn.dataset && btn.dataset.ofoqAiClicked === '1') return true;
    if (btn.getAttribute('aria-pressed') === 'false') return true;
    var label = (
      (btn.getAttribute('aria-label') || '') +
      ' ' +
      (btn.getAttribute('title') || '')
    ).toLowerCase();
    if (/تمت إزالة القلب/.test(label)) return true;

    var svg = btn.tagName && btn.tagName.toLowerCase() === 'svg' ? btn : btn.querySelector('svg');
    if (svg && window.getComputedStyle) {
      var paths = svg.querySelectorAll('path, polygon, circle');
      var sawPath = false;
      var hasRedOrColoredFill = false;
      var sawExplicitEmptyOrNeutral = false;
      for (var i = 0; i < paths.length; i++) {
        sawPath = true;
        var st = window.getComputedStyle(paths[i]);
        var fill = (st.fill || '').toLowerCase();
        if (!fill) continue;
        if (fill === 'none' || fill === 'transparent' || fill === 'rgba(0, 0, 0, 0)') {
          sawExplicitEmptyOrNeutral = true;
          continue;
        }
        var m = fill.match(/rgba?\\(\\s*(\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
        if (m) {
          var r = Number(m[1]);
          var g = Number(m[2]);
          var b = Number(m[3]);
          var a = m[4] ? Number(m[4]) : 1;
          if (a === 0) {
            sawExplicitEmptyOrNeutral = true;
          } else if (Math.abs(r - g) <= 22 && Math.abs(g - b) <= 22) {
            sawExplicitEmptyOrNeutral = true;
          } else {
            hasRedOrColoredFill = true;
            break;
          }
        } else {
          hasRedOrColoredFill = true;
          break;
        }
      }
      if (sawPath && !hasRedOrColoredFill && sawExplicitEmptyOrNeutral && btn.getAttribute('aria-pressed') !== 'true') {
        return true;
      }
    }
    return false;
  }

  function findHeartControl(card) {
    var cardRect = card.getBoundingClientRect ? card.getBoundingClientRect() : { top: 0, height: 200 };
    var rawCandidates = [];
    var seen = new Set();

    var interactive = card.querySelectorAll('button, [role="button"], label, input[type="checkbox"], a');
    for (var i = 0; i < interactive.length; i++) {
      if (!seen.has(interactive[i])) {
        seen.add(interactive[i]);
        rawCandidates.push(interactive[i]);
      }
    }

    var svgs = card.querySelectorAll('svg');
    for (var j = 0; j < svgs.length; j++) {
      var svgEl = svgs[j];
      var svgRect = svgEl.getBoundingClientRect ? svgEl.getBoundingClientRect() : { width: 24, height: 24 };
      if (svgRect.width >= 48 && svgRect.height >= 48) continue;
      var target = svgEl.closest('button, [role="button"], label') || svgEl.parentElement || svgEl;
      if (target && !seen.has(target) && card.contains(target)) {
        seen.add(target);
        rawCandidates.push(target);
      }
    }

    var best = null;
    var bestScore = 0;

    for (var k = 0; k < rawCandidates.length; k++) {
      var el = rawCandidates[k];
      var tag = (el.tagName || '').toLowerCase();
      var href = tag === 'a' ? (el.getAttribute('href') || '') : '';
      if (tag === 'a' && /\\/(artworks|users)\\//.test(href) && el.getAttribute('role') !== 'button') {
        continue;
      }

      var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : { top: 0, width: 24, height: 24 };
      if (rect.width > 96 || rect.height > 96) continue;

      var innerSvg = tag === 'svg' ? el : el.querySelector('svg');
      if (innerSvg && innerSvg.getBoundingClientRect) {
        var sr = innerSvg.getBoundingClientRect();
        if (sr.width >= 48 && sr.height >= 48) continue;
      }

      var score = 0;
      var meta = (
        (el.getAttribute('aria-label') || '') +
        ' ' +
        (el.getAttribute('title') || '') +
        ' ' +
        (el.className && typeof el.className === 'string' ? el.className : '')
      ).toLowerCase();

      if (/bookmark|like|heart|ブックマーク|いいね|お気に入り|إزالة/.test(meta)) score += 100;
      if (tag === 'button' || el.getAttribute('role') === 'button') score += 60;
      if (innerSvg) score += 30;
      if (cardRect.height > 0 && rect.top >= cardRect.top + cardRect.height * 0.35) score += 35;

      if (innerSvg && window.getComputedStyle) {
        var paths = innerSvg.querySelectorAll('path, polygon');
        for (var p = 0; p < paths.length; p++) {
          var f = (window.getComputedStyle(paths[p]).fill || '').toLowerCase();
          var m = f.match(/rgb\\(\\s*(\\d+),\\s*(\\d+),\\s*(\\d+)/);
          if (m && Number(m[1]) > 180 && Number(m[2]) < 130) {
            score += 45;
            break;
          }
        }
      }

      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    }

    return bestScore > 0 ? best : null;
  }

  function findCardFromIndicator(nodeEl) {
    var cur = nodeEl;
    var best = null;
    for (var depth = 0; depth < 9 && cur && cur !== document.body; depth++) {
      var tag = (cur.tagName || '').toLowerCase();
      if (tag === 'ul' || tag === 'section' || tag === 'main') break;
      if (cur.querySelector && cur.querySelector('li')) break;
      if (cardHasRealArtwork(cur)) break;

      var rect = cur.getBoundingClientRect ? cur.getBoundingClientRect() : { width: 160, height: 200 };
      if (
        rect.width >= 60 &&
        rect.height >= 60 &&
        rect.width <= Math.max(420, window.innerWidth * 0.72) &&
        rect.height <= 640
      ) {
        var heart = findHeartControl(cur);
        if (heart) {
          best = cur;
          if (tag === 'li') break;
        }
      }
      cur = cur.parentElement;
    }
    return best;
  }

  function collectDeletedCards() {
    var results = [];
    var seenCards = new Set();

    function tryAddCard(card) {
      if (!card || seenCards.has(card)) return;
      if (card.dataset && card.dataset.ofoqAiDone === '1') return;
      if (cardHasRealArtwork(card)) return;
      if (!hasDeletedSignal(card)) return;
      var heartBtn = findHeartControl(card);
      if (!heartBtn) return;
      if (isAlreadyUnhearted(heartBtn)) return;
      seenCards.add(card);
      results.push({
        card: card,
        button: heartBtn,
        label: norm(card.innerText || card.textContent || '削除済み').slice(0, 48)
      });
    }

    var listItems = document.querySelectorAll('section ul > li, ul > li, [role="listitem"], [data-ga4-label="thumbnail"]');
    for (var i = 0; i < listItems.length; i++) {
      if (!listItems[i].querySelector('li')) {
        tryAddCard(listItems[i]);
      }
    }

    var imgs = document.querySelectorAll('img');
    for (var j = 0; j < imgs.length; j++) {
      if (isPlaceholderImg(imgs[j])) {
        var cImg = findCardFromIndicator(imgs[j]);
        if (cImg) tryAddCard(cImg);
      }
    }

    if (document.createTreeWalker) {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var textNode;
      while ((textNode = walker.nextNode())) {
        if (isDeletedText(textNode.nodeValue)) {
          var cTxt = findCardFromIndicator(textNode.parentElement);
          if (cTxt) tryAddCard(cTxt);
        }
      }
    }

    return results;
  }

  function extractCsrfToken() {
    try {
      var meta = document.querySelector('#meta-global-data, meta[name="global-data"]');
      if (meta && meta.content) {
        var parsed = JSON.parse(meta.content);
        if (parsed && parsed.token) return parsed.token;
      }
    } catch (e) {}
    try {
      var csrfMeta = document.querySelector('meta[name="csrf-token"]');
      if (csrfMeta && csrfMeta.content) return csrfMeta.content;
    } catch (e) {}
    try {
      if (window.pixiv && window.pixiv.context && window.pixiv.context.token) {
        return window.pixiv.context.token;
      }
    } catch (e) {}
    try {
      var html = document.documentElement ? document.documentElement.innerHTML : '';
      var m = html.match(/"token"\\s*:\\s*"([a-f0-9]{16,})"/i);
      if (m && m[1]) return m[1];
    } catch (e) {}
    return '';
  }

  function extractVisibleArtworkIds() {
    var ids = {};
    var links = document.querySelectorAll('a[href*="/artworks/"], [to*="/artworks/"]');
    for (var i = 0; i < links.length; i++) {
      var val = links[i].getAttribute('href') || links[i].getAttribute('to') || '';
      var m = val.match(/\\/artworks\\/(\\d+)/);
      if (m && m[1]) ids[m[1]] = true;
    }
    return ids;
  }

  function cleanViaPixivApiIfNeeded(domFoundCount, domCleanedCount) {
    var pathMatch = (window.location.pathname || '').match(/\\/users\\/(\\d+)\\/bookmarks/i);
    if (!pathMatch || !pathMatch[1] || typeof window.fetch !== 'function') {
      if (window.OfoqBridge && typeof window.OfoqBridge.onAiScanStatus === 'function') {
        window.OfoqBridge.onAiScanStatus(domFoundCount, domCleanedCount);
      }
      return;
    }

    var uid = pathMatch[1];
    var rest = (window.location.search || '').indexOf('rest=hide') !== -1 ? 'hide' : 'show';
    var pageMatch = (window.location.search || '').match(/[?&]p=(\\d+)/);
    var pageNum = pageMatch ? Math.max(1, Number(pageMatch[1])) : 1;
    var visibleIds = extractVisibleArtworkIds();
    var csrf = extractCsrfToken();

    function tryOffset(limit, cb) {
      var offset = (pageNum - 1) * limit;
      var apiUrl = '/ajax/user/' + uid + '/illusts/bookmarks?tag=&offset=' + offset + '&limit=' + limit + '&rest=' + rest + '&lang=en';
      fetch(apiUrl, { credentials: 'include' })
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(json) {
          var works = json && json.body && Array.isArray(json.body.works) ? json.body.works : [];
          cb(works);
        })
        .catch(function() { cb([]); });
    }

    function filterDeadWorks(works) {
      var dead = [];
      for (var i = 0; i < works.length; i++) {
        var w = works[i];
        if (!w || !w.bookmarkData || !w.bookmarkData.id) continue;
        var wUrl = (w.url || '').toLowerCase();
        var wTitle = norm(w.title || '');
        var hasValidImg = wUrl.indexOf('i.pximg.net') !== -1 && !/limit_unknown|images\\/limit_/.test(wUrl);
        if (hasValidImg) continue;
        var isDead =
          wTitle === '-----' ||
          /削除済み|非公開/.test(wTitle) ||
          /limit_unknown|images\\/limit_|s\\.pximg\\.net/.test(wUrl) ||
          (w.isBookmarkable === false && !hasValidImg);
        if (isDead) {
          dead.push(w);
        }
      }
      return dead;
    }

    function overlapsVisible(works) {
      var visibleCount = Object.keys(visibleIds).length;
      if (visibleCount === 0) return works.length > 0;
      for (var i = 0; i < works.length; i++) {
        if (works[i] && works[i].id && visibleIds[String(works[i].id)]) return true;
      }
      return false;
    }

    function deleteDeadWorks(deadWorks) {
      if (!deadWorks.length || !csrf) {
        if (window.OfoqBridge && typeof window.OfoqBridge.onAiScanStatus === 'function') {
          window.OfoqBridge.onAiScanStatus(Math.max(domFoundCount, deadWorks.length), domCleanedCount);
        }
        if (domFoundCount === 0 && deadWorks.length === 0) {
          scheduleAutoPageNavigationIfEnabled();
        }
        return;
      }
      var idx = 0;
      var apiCleaned = 0;
      function nextDel() {
        if (!window.__ofoqAiAutoEnabled || idx >= deadWorks.length) {
          notifyTimer('idle', 0, 0);
          if (window.OfoqBridge && typeof window.OfoqBridge.onAiScanStatus === 'function') {
            window.OfoqBridge.onAiScanStatus(Math.max(domFoundCount, deadWorks.length), domCleanedCount + apiCleaned);
          }
          if (window.__ofoqAiAutoEnabled) {
            scheduleAutoPageNavigationIfEnabled();
          }
          return;
        }
        var work = deadWorks[idx++];
        fetch('/ajax/illusts/bookmarks/delete', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'accept': 'application/json',
            'content-type': 'application/x-www-form-urlencoded; charset=utf-8',
            'x-csrf-token': csrf
          },
          body: 'bookmark_id=' + encodeURIComponent(String(work.bookmarkData.id))
        })
          .then(function(r) {
            if (r && r.ok) {
              apiCleaned++;
              if (domCleanedCount === 0 && window.OfoqBridge && typeof window.OfoqBridge.onAiDeletedCleaned === 'function') {
                window.OfoqBridge.onAiDeletedCleaned(1, '削除済み (' + work.id + ')');
              }
            }
          })
          .catch(function() {})
          .finally(function() {
            var d = getDeleteDelayMs();
            notifyTimer('deleting', d, d);
            window.__ofoqAiTimer = setTimeout(nextDel, d);
          });
      }
      nextDel();
    }

    tryOffset(48, function(works48) {
      if (overlapsVisible(works48) || pageNum === 1) {
        deleteDeadWorks(filterDeadWorks(works48));
      } else {
        tryOffset(24, function(works24) {
          deleteDeadWorks(filterDeadWorks(works24));
        });
      }
    });
  }

  function findBottomPaginationControl(dir, targetPage) {
    var candidates = document.querySelectorAll(
      'a[rel="prev"], a[rel="next"], nav a, [class*="pagination"] a, [class*="Pagination"] a, a[href*="p="], nav button'
    );
    var matched = [];
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (!el || !el.getBoundingClientRect) continue;
      var rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;

      var rel = (el.getAttribute('rel') || '').toLowerCase();
      var href = el.getAttribute('href') || '';
      var label = norm(
        (el.getAttribute('aria-label') || '') +
        ' ' +
        (el.getAttribute('title') || '') +
        ' ' +
        (el.textContent || '')
      ).toLowerCase();

      var isMatch = false;
      if (rel === dir) {
        isMatch = true;
      } else if (href) {
        var pm = href.match(/[?&]p=(\\d+)/);
        if (pm && Number(pm[1]) === targetPage) {
          isMatch = true;
        }
      }
      if (!isMatch && el.closest && el.closest('nav')) {
        if (dir === 'next' && (/next|التالي|次へ|›|>/.test(label))) {
          isMatch = true;
        }
        if (dir === 'prev' && (/prev|السابق|前へ|‹|</.test(label))) {
          isMatch = true;
        }
      }

      if (isMatch) {
        matched.push({
          el: el,
          absTop: rect.top + (window.scrollY || window.pageYOffset || 0)
        });
      }
    }
    if (!matched.length) return null;
    matched.sort(function(a, b) {
      return b.absTop - a.absTop;
    });
    return matched[0].el;
  }

  function scheduleAutoPageNavigationIfEnabled() {
    // Auto-page navigation and top bar timers have been disabled per user request.
    return;
  }

  function getPageLoadSettleMs() {
    var d = getDeleteDelayMs();
    if (d >= 2600) return 3500;
    if (d <= 1100) return 1500;
    return 2500;
  }

  function getPageLoadMaxWaitMs() {
    var d = getDeleteDelayMs();
    if (d >= 2600) return 12000;
    if (d <= 1100) return 6000;
    return 9000;
  }

  function getHumanSearchStepMs() {
    var d = getDeleteDelayMs();
    if (d >= 2600) return 950;
    if (d <= 1100) return 450;
    return 700;
  }

  function getPreDeleteApproachMs() {
    var d = getDeleteDelayMs();
    if (d >= 2600) return 2200;
    if (d <= 1100) return 950;
    return 1550;
  }

  function captureDomWorkSignature() {
    var ids = [];
    var links = document.querySelectorAll('a[href*="/artworks/"], [to*="/artworks/"]');
    for (var i = 0; i < links.length && ids.length < 10; i++) {
      var val = links[i].getAttribute('href') || links[i].getAttribute('to') || '';
      var m = val.match(/\\/artworks\\/(\\d+)/);
      if (m && m[1]) ids.push(m[1]);
    }
    var count = document.querySelectorAll('section ul > li, ul > li').length;
    return ids.join(',') + '#' + count;
  }

  function hasActiveLoadingIndicators() {
    if (document.readyState !== 'complete') return true;
    if (window.__ofoqNativePageLoading === true) return true;
    var loaders = document.querySelectorAll('main [role="progressbar"], section [role="progressbar"], [aria-busy="true"]');
    for (var i = 0; i < loaders.length; i++) {
      var r = loaders[i].getBoundingClientRect ? loaders[i].getBoundingClientRect() : { width: 0, height: 0 };
      if (r.width > 0 && r.height > 0) return true;
    }
    return false;
  }

  function countPendingViewportImages() {
    var imgs = document.querySelectorAll('section img, main img, ul > li img');
    var pending = 0;
    var checked = 0;
    for (var i = 0; i < imgs.length && checked < 24; i++) {
      var img = imgs[i];
      var src = img.currentSrc || img.getAttribute('src') || '';
      if (!src) continue;
      checked++;
      if (!img.complete) pending++;
    }
    return pending;
  }

  function ensurePageLoadedBeforeCleaning(onReady) {
    if (!window.__ofoqAiAutoEnabled) {
      window.__ofoqAiRunning = false;
      window.__ofoqAiAwaitingPageLoad = false;
      notifyTimer('idle', 0, 0);
      return;
    }

    var settleMs = getPageLoadSettleMs();
    var maxWaitMs = getPageLoadMaxWaitMs();
    var navAt = Number(window.__ofoqAiPageNavAt) || Date.now();

    function checkLoadState() {
      if (!window.__ofoqAiAutoEnabled) {
        window.__ofoqAiRunning = false;
        window.__ofoqAiAwaitingPageLoad = false;
        notifyTimer('idle', 0, 0);
        return;
      }

      var now = Date.now();
      var elapsedNav = Math.max(0, now - navAt);
      var awaitingNav = window.__ofoqAiAwaitingPageLoad === true;
      var curHref = window.location.href || '';
      var hrefChanged = !awaitingNav || curHref !== (window.__ofoqAiPrevHref || '');
      var sigChanged = true;
      if (awaitingNav && window.__ofoqAiPrevSig && elapsedNav < Math.round(maxWaitMs * 0.7)) {
        var curSig = captureDomWorkSignature();
        if (curSig && curSig === window.__ofoqAiPrevSig) {
          sigChanged = false;
        }
      }

      var pendingImgs = countPendingViewportImages();
      var stillFetching =
        hasActiveLoadingIndicators() ||
        (!hrefChanged && elapsedNav < maxWaitMs) ||
        !sigChanged ||
        (pendingImgs > 0 && elapsedNav < maxWaitMs);

      if (stillFetching) {
        window.__ofoqAiRunning = true;
        window.__ofoqAiDomReadyAt = 0;
        notifyTimer('loading_page', Math.max(400, maxWaitMs - elapsedNav), maxWaitMs);
        window.__ofoqAiTimer = setTimeout(checkLoadState, 180);
        return;
      }

      if (!window.__ofoqAiDomReadyAt) {
        window.__ofoqAiDomReadyAt = now;
      }

      var settledFor = now - window.__ofoqAiDomReadyAt;
      if (settledFor < settleMs) {
        window.__ofoqAiRunning = true;
        notifyTimer('loading_page', Math.max(0, settleMs - settledFor), settleMs);
        window.__ofoqAiTimer = setTimeout(checkLoadState, 150);
        return;
      }

      window.__ofoqAiAwaitingPageLoad = false;
      window.__ofoqAiRunning = false;
      onReady();
    }

    checkLoadState();
  }

  function slowScrollToCard(card, durationMs, doneCb) {
    if (!card || !card.getBoundingClientRect) {
      doneCb();
      return;
    }
    var startY = window.scrollY || window.pageYOffset || 0;
    var rect = card.getBoundingClientRect();
    var viewH = window.innerHeight || 640;
    var maxScroll = Math.max(
      0,
      (document.documentElement ? document.documentElement.scrollHeight : document.body.scrollHeight) - viewH
    );
    var targetY = Math.min(maxScroll, Math.max(0, Math.round(startY + rect.top - viewH * 0.35)));
    var steps = 5;
    var stepDelay = Math.max(150, Math.floor(durationMs / steps));
    var stepIdx = 0;

    function tickScroll() {
      if (!window.__ofoqAiAutoEnabled) return;
      if (stepIdx >= steps) {
        doneCb();
        return;
      }
      var p = (++stepIdx) / steps;
      var eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var nextY = Math.round(startY + (targetY - startY) * eased);
      try {
        window.scrollTo({ top: nextY, behavior: 'smooth' });
      } catch (e) {}
      window.__ofoqAiTimer = setTimeout(tickScroll, stepDelay);
    }

    tickScroll();
  }

  function hideHumanCursor() {
    hideNativeCursor();
  }

  function humanMoveAndTap(el, doneCb) {
    if (!el || !el.getBoundingClientRect || !window.__ofoqAiAutoEnabled) {
      if (typeof doneCb === 'function') doneCb();
      return;
    }
    if (window.__ofoqCursorTapElement) {
      window.__ofoqCursorTapElement(el, 'نقر · إزالة القلب عن عمل محذوف', function() {
        if (typeof doneCb === 'function') doneCb();
      });
      return;
    }
    if (typeof doneCb === 'function') doneCb();
  }

  function runDeleteQueue(queue) {
    window.__ofoqAiRunning = true;
    window.__ofoqAiScannedHref = window.location.href || '';
    var idx = 0;
    var domCleaned = 0;

    if (window.OfoqBridge && typeof window.OfoqBridge.onAiScanStatus === 'function') {
      window.OfoqBridge.onAiScanStatus(queue.length, 0);
    }

    function processNext() {
      if (!window.__ofoqAiAutoEnabled || idx >= queue.length) {
        window.__ofoqAiRunning = false;
        hideHumanCursor();
        if (window.__ofoqAiAutoEnabled) {
          cleanViaPixivApiIfNeeded(queue.length, domCleaned);
        }
        return;
      }
      var entry = queue[idx++];
      if (!entry || !entry.button || !document.body.contains(entry.button)) {
        window.__ofoqAiTimer = setTimeout(processNext, 350);
        return;
      }

      var approachMs = getPreDeleteApproachMs();
      var deleteDelay = getDeleteDelayMs();
      notifyTimer('deleting', approachMs + deleteDelay, approachMs + deleteDelay);

      slowScrollToCard(entry.card, approachMs, function() {
        if (!window.__ofoqAiAutoEnabled) return;
        if (entry.card.dataset) entry.card.dataset.ofoqAiDone = '1';

        try {
          entry.card.style.outline = '2px solid #10B981';
          entry.card.style.opacity = '0.52';
          entry.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (e) {}

        notifyTimer('deleting', deleteDelay, deleteDelay);
        window.__ofoqAiTimer = setTimeout(function() {
          if (!window.__ofoqAiAutoEnabled) return;
          humanMoveAndTap(entry.button, function() {
            if (entry.button.dataset) entry.button.dataset.ofoqAiClicked = '1';
            domCleaned++;
            if (window.OfoqBridge && typeof window.OfoqBridge.onAiDeletedCleaned === 'function') {
              window.OfoqBridge.onAiDeletedCleaned(1, entry.label || '削除済み');
            }
            window.__ofoqAiTimer = setTimeout(processNext, Math.max(450, Math.round(deleteDelay * 0.45)));
          });
        }, Math.max(200, deleteDelay - 260));
      });
    }

    processNext();
  }

  function startCleaningCycle() {
    if (!window.__ofoqAiAutoEnabled) {
      window.__ofoqAiRunning = false;
      notifyTimer('idle', 0, 0);
      return;
    }

    var currentHref = window.location.href || '';
    if (window.__ofoqAiBrowsedHref === currentHref) {
      var remainingQueue = collectDeletedCards();
      if (remainingQueue.length > 0) {
        runDeleteQueue(remainingQueue);
        return;
      }
      if (window.__ofoqAiScannedHref === currentHref) {
        cleanViaPixivApiIfNeeded(0, 0);
        return;
      }
    }

    window.__ofoqAiRunning = true;
    var scanSteps = [0.10, 0.22, 0.35, 0.48, 0.62, 0.76, 0.90, 1.0];
    var stepDelay = getHumanSearchStepMs();
    var totalScanMs = scanSteps.length * stepDelay;
    var scanIdx = 0;

    function performHumanSearchStep() {
      if (!window.__ofoqAiAutoEnabled) {
        window.__ofoqAiRunning = false;
        notifyTimer('idle', 0, 0);
        return;
      }
      if (scanIdx >= 4) {
        var foundAfterBrowse = collectDeletedCards();
        if (foundAfterBrowse.length > 0) {
          window.__ofoqAiBrowsedHref = currentHref;
          runDeleteQueue(foundAfterBrowse);
          return;
        }
      }
      if (scanIdx >= scanSteps.length) {
        window.__ofoqAiBrowsedHref = currentHref;
        window.__ofoqAiScannedHref = currentHref;
        window.__ofoqAiRunning = false;
        notifyTimer('idle', 0, 0);
        var finalQueue = collectDeletedCards();
        if (finalQueue.length > 0) {
          runDeleteQueue(finalQueue);
          return;
        }
        cleanViaPixivApiIfNeeded(0, 0);
        return;
      }
      var ratio = scanSteps[scanIdx++];
      var maxScroll = Math.max(
        0,
        (document.documentElement ? document.documentElement.scrollHeight : document.body.scrollHeight) -
          (window.innerHeight || 640)
      );
      try {
        window.scrollTo({ top: Math.round(maxScroll * ratio), behavior: 'smooth' });
      } catch (e) {}
      if (window.OfoqBridge && typeof window.OfoqBridge.onAiCursorTarget === 'function') {
        window.OfoqBridge.onAiCursorTarget(
          scanIdx % 2 === 0 ? 0.32 : 0.68,
          Math.min(0.78, Math.max(0.22, ratio * 0.72 + 0.14)),
          'فحص · البحث عن أعمال محذوفة',
          false
        );
      }
      var remaining = Math.max(0, totalScanMs - scanIdx * stepDelay);
      notifyTimer('searching', remaining, totalScanMs);
      window.__ofoqAiTimer = setTimeout(performHumanSearchStep, stepDelay);
    }

    notifyTimer('searching', totalScanMs, totalScanMs);
    performHumanSearchStep();
  }

  ensurePageLoadedBeforeCleaning(startCleaningCycle);
})();
        """.trimIndent()

        webView.evaluateJavascript(js, null)
    }

    private fun updateNavState() {
        btnWebBack.alpha = if (webView.canGoBack()) 1.0f else 0.45f
        btnWebForward.alpha = if (webView.canGoForward()) 1.0f else 0.45f
    }

    private fun showQuickLinksDialog() {
        val labels = arrayOf(
            "Pixiv الرئيسية",
            "Pixiv Discovery",
            "تسجيل دخول Pixiv",
            "صور Google",
            "بحث Google",
            "ImgBB (رفع الصور)"
        )
        val urls = arrayOf(
            "https://www.pixiv.net/",
            "https://www.pixiv.net/discovery?mode=all",
            "https://accounts.pixiv.net/login",
            "https://www.google.com/imghp",
            "https://www.google.com/",
            "https://imgbb.com/"
        )
        AlertDialog.Builder(this)
            .setTitle("الروابط السريعة")
            .setItems(labels) { _, which ->
                openUrlInSiteTab(urls[which])
            }
            .setNegativeButton("إغلاق", null)
            .show()
    }

    private fun startOnDemandScanAndOpenGallery(
        forceRescan: Boolean = false,
        autoSelectAndOpenOptions: Boolean = false
    ) {
        if (autoSelectAndOpenOptions) AppSessionData.aiAutoTaskRunning = true
        val activeId = tabsState.activeTabId
        val alreadyScanned = hasUserScannedTab[activeId] == true
        if (!forceRescan && alreadyScanned && detectedImages.isNotEmpty()) {
            openGalleryActivity(autoSelectAndOpenOptions)
            return
        }
        activeScanTabId = activeId
        hasUserScannedTab[activeId] = true
        detectedImages = emptyList()
        perTabImages[activeId] = emptyList()
        updateFabCountUi(0, false)
        AppSessionData.resetForLiveScan(webView.url ?: "", webView.title ?: "")
        startActivity(
            Intent(this, GalleryActivity::class.java).apply {
                putExtra(GalleryActivity.EXTRA_AUTO_SELECT_AND_OPEN_OPTIONS, autoSelectAndOpenOptions)
            }
        )
        scanImagesOnCurrentPage(activeId)
    }

    private fun openGalleryActivity(autoSelectAndOpenOptions: Boolean = false) {
        if (autoSelectAndOpenOptions) AppSessionData.aiAutoTaskRunning = true
        AppSessionData.isLiveScanning = false
        AppSessionData.liveScanPct = 100
        AppSessionData.isGalleryOpen = true
        AppSessionData.clearScanStateOnBrowserResume = false
        AppSessionData.pendingImages = detectedImages
        AppSessionData.pendingPageUrl = webView.url ?: ""
        AppSessionData.pendingPageTitle = webView.title ?: ""
        startActivity(
            Intent(this, GalleryActivity::class.java).apply {
                putExtra(GalleryActivity.EXTRA_AUTO_SELECT_AND_OPEN_OPTIONS, autoSelectAndOpenOptions)
            }
        )
    }

    private fun cancelPendingPixivAutoStart() {
        pendingPixivAutoStartRunnable?.let { autoTypeHandler.removeCallbacks(it) }
        pendingPixivAutoStartRunnable = null
        pendingPixivAutoStartUrl = ""
        if (!AppSessionData.galleryAiAutoActive) {
            AppSessionData.aiAutoTaskRunning = false
            refreshAiAutoUi()
        }
    }

    private fun schedulePixivAutoGalleryDownload(url: String, settleDelayMs: Long = 2300L) {
        if (url.isBlank() ||
            !url.contains("pixiv.net", ignoreCase = true) ||
            !url.contains("/artworks/", ignoreCase = true) ||
            !AppSettingsStore.isAiAutoFolderEnabled(this)
        ) return

        pendingPixivAutoStartRunnable?.let { autoTypeHandler.removeCallbacks(it) }
        pendingPixivAutoStartUrl = url
        val task = Runnable {
            pendingPixivAutoStartRunnable = null
            if (isFinishing ||
                isDestroyed ||
                !AppSettingsStore.isAiAutoFolderEnabled(this) ||
                webView.url != url
            ) {
                if (pendingPixivAutoStartUrl == url) pendingPixivAutoStartUrl = ""
                return@Runnable
            }

            if (isWebPageLoading || webLoadProgress < 100) return@Runnable

            pendingPixivAutoStartUrl = ""
            startPixivAutoGalleryDownload(url)
        }
        pendingPixivAutoStartRunnable = task
        autoTypeHandler.postDelayed(task, settleDelayMs.coerceAtLeast(2000L))
    }

    private fun startPixivAutoGalleryDownload(url: String) {
        if (url.isBlank() ||
            url != webView.url ||
            url == lastAutoFolderUrl ||
            !AppSettingsStore.isAiAutoFolderEnabled(this)
        ) return

        lastAutoFolderUrl = url
        AppSessionData.aiAutoTaskRunning = true
        refreshAiAutoUi()
        isCursorPreviewRunning = false
        moveBrowserAiCursorTo(0.50f, 0.36f, "توجيه · استخراج بيانات منشور Pixiv", false)
        showBrowserStatusNotice(
            "AI Auto: جاري فتح المعرض وفحص صور Pixiv..."
        )
        AppSessionData.clearPendingPixivMetadata()
        extractPixivPostMetadataAndOpenFolder(autoSubmit = true)
    }

    private fun showBrowserStatusNotice(message: String, showInBanner: Boolean = false) {
        activeStatusToast?.cancel()
        activeStatusToast = Toast.makeText(this, message, Toast.LENGTH_SHORT).also { it.show() }
    }

    private fun syncUrlBar(url: String?) {
        if (url.isNullOrBlank() || urlInput.hasFocus()) return
        if (urlInput.text.toString() == url) return
        isUpdatingInputFromWebView = true
        urlInput.setText(url)
        isUpdatingInputFromWebView = false
    }

    private fun looksLikeUrl(input: String): Boolean {
        if (input.contains(" ")) return false
        return input.startsWith("http://") || input.startsWith("https://") ||
            (input.contains(".") && Patterns.WEB_URL.matcher("https://\$input").matches())
    }

    private fun openInputTarget(rawInput: String) {
        autoOpenRunnable?.let { urlInput.removeCallbacks(it) }
        autoOpenRunnable = null
        clearExpectedNavigationLock()
        val text = rawInput.trim()
        if (text.isEmpty()) return
        val target = if (looksLikeUrl(text)) {
            if (text.startsWith("http://") || text.startsWith("https://")) text else "https://\$text"
        } else {
            "https://www.google.com/search?q=" + URLEncoder.encode(text, "UTF-8")
        }
        webView.visibility = View.VISIBLE
        webView.onResume()
        webView.resumeTimers()
        webView.bringToFront()
        if (webView.url != target || webView.contentHeight == 0) {
            tvFabBadge.visibility = View.GONE
            fabDownload.alpha = 1.0f
            detectedImages = emptyList()
            val derivedLabel = BrowserTabsStore.deriveTabLabel(target, null)
            getActiveTab()?.let { tab ->
                tab.url = target
                tab.title = derivedLabel
                perTabImages[tab.id] = emptyList()
                hasUserScannedTab[tab.id] = false
                BrowserTabsStore.save(this, tabsState)
                refreshBottomTabsUi()
            }
            BrowsingHistoryStore.recordVisit(
                this,
                derivedLabel,
                target,
                getActiveTab()?.isIncognito ?: false
            )
            isWebPageLoading = true
            webLoadProgress = 5
            progressBar.progress = 5
            progressBar.visibility = View.VISIBLE
            syncUrlBar(target)
            webView.invalidate()
            webView.requestLayout()
            webView.loadUrl(target)
        }
    }

    private fun navigateBackWithinBrowser() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            Toast.makeText(
                this,
                "أنت بالفعل عند أول صفحة في هذا التبويب. استخدم زر X للعودة إلى واجهة التطبيق.",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    private fun exitBrowserToHome() {
        BrowserTabsStore.setResumeBrowserOnLaunch(this, false)
        val homeIntent = Intent(this, HomeActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        startActivity(homeIntent)
        finish()
    }

    private fun getActiveTab(): BrowserTabItem? {
        return tabsState.tabs.firstOrNull { it.id == tabsState.activeTabId } ?: tabsState.tabs.firstOrNull()
    }

    private fun tabSiteKey(rawUrl: String): String {
        val host = try { URL(rawUrl).host.lowercase(Locale.ROOT).removePrefix("www.") } catch (_: Exception) { "" }
        return when {
            host == "pixiv.net" || host.endsWith(".pixiv.net") -> "pixiv.net"
            host == "imgbb.com" || host.endsWith(".imgbb.com") -> "imgbb.com"
            host == "freeimage.host" || host.endsWith(".freeimage.host") || host == "iili.io" -> "freeimage.host"
            host.isNotBlank() -> host
            else -> rawUrl.substringBefore('?').substringBefore('#').lowercase(Locale.ROOT)
        }
    }

    private fun saveCurrentWebViewStateForOwner() {
        val ownerId = webViewOwnerTabId ?: tabsState.activeTabId
        if (ownerId.isBlank()) return
        val owner = tabsState.tabs.firstOrNull { it.id == ownerId }
        val currentUrl = webView.url
        if (owner != null && !currentUrl.isNullOrBlank() && currentUrl != "about:blank") {
            owner.url = currentUrl
            owner.title = BrowserTabsStore.deriveTabLabel(currentUrl, webView.title)
        }
        if (isWebPageLoading ||
            webLoadProgress < 100 ||
            currentUrl == "about:blank" ||
            webView.contentHeight == 0 ||
            pendingClearHistoryTabId == ownerId
        ) {
            perTabWebViewStates.remove(ownerId)
        } else {
            try {
                val state = Bundle()
                if (webView.saveState(state) != null) {
                    perTabWebViewStates[ownerId] = state
                }
            } catch (_: Exception) {
                perTabWebViewStates.remove(ownerId)
            }
        }
        BrowserTabsStore.save(this, tabsState)
    }

    private fun updateActiveTabMetadata(url: String?, title: String?) {
        if (url.isNullOrBlank()) return
        val ownerId = webViewOwnerTabId ?: tabsState.activeTabId
        val active = tabsState.tabs.firstOrNull { it.id == ownerId } ?: getActiveTab() ?: return
        active.url = url
        active.title = BrowserTabsStore.deriveTabLabel(url, title)
        BrowserTabsStore.save(this, tabsState)
        refreshBottomTabsUi()
    }

    private fun refreshBottomTabsUi() {
        val count = tabsState.tabs.size
        tvTabCountBadge.text = if (count > 99) "99" else count.toString()
        tabAdapter.notifyDataSetChanged()
        val activeIdx = tabsState.tabs.indexOfFirst { it.id == tabsState.activeTabId }
        if (activeIdx >= 0) {
            rvBottomTabs.scrollToPosition(activeIdx)
        }
        switcherRefreshCallback?.invoke()
    }

    private fun switchToTab(tabId: String, navigateToUrl: String? = null) {
        val target = tabsState.tabs.firstOrNull { it.id == tabId } ?: return
        val currentOwnerId = webViewOwnerTabId
        val isSwitchingTab = currentOwnerId != target.id

        pendingTabNavigationRunnable?.let { webView.removeCallbacks(it) }
        pendingTabNavigationRunnable = null
        cancelPendingAiCleanerAfterLoad()
        pendingPixivAutoStartRunnable?.let { autoTypeHandler.removeCallbacks(it) }
        pendingPixivAutoStartRunnable = null
        pendingPixivAutoStartUrl = ""

        if (isSwitchingTab) {
            try {
                webView.evaluateJavascript(
                    "window.__ofoqAiRunning = false; if (window.__ofoqAiTimer) { clearTimeout(window.__ofoqAiTimer); window.__ofoqAiTimer = null; }",
                    null
                )
            } catch (_: Exception) {}
            saveCurrentWebViewStateForOwner()
        }

        if (pendingClearHistoryTabId != null && pendingClearHistoryTabId != target.id) {
            pendingClearHistoryTabId = null
        }
        autoOpenRunnable?.let { urlInput.removeCallbacks(it) }
        autoOpenRunnable = null
        urlInput.clearFocus()

        val requestedUrl = navigateToUrl?.takeIf { it.isNotBlank() }
        val shouldNavigateToRequestedUrl = requestedUrl != null && requestedUrl != target.url
        if (shouldNavigateToRequestedUrl) {
            target.url = requestedUrl!!
            target.title = BrowserTabsStore.deriveTabLabel(target.url, null)
            perTabImages[target.id] = emptyList()
            hasUserScannedTab[target.id] = false
        }

        tabsState.activeTabId = target.id
        webViewOwnerTabId = target.id
        BrowserTabsStore.save(this, tabsState)
        refreshBottomTabsUi()
        val cached = perTabImages[target.id] ?: emptyList()
        detectedImages = cached
        updateFabCountUi(cached.size, false)
        urlInput.setTextColor(if (target.isIncognito) Color.parseColor("#C4B5FD") else Color.parseColor("#F4F4F5"))

        webView.visibility = View.VISIBLE
        webView.onResume()
        webView.resumeTimers()
        webView.bringToFront()
        if (isBrowserAiAutoActiveForCursor()) {
            ensureBrowserAiCursorVisible()
        } else if (::llBrowserAiCursorWrap.isInitialized && llBrowserAiCursorWrap.visibility == View.VISIBLE) {
            llBrowserAiCursorWrap.bringToFront()
            if (::tvBrowserAiCursorLabel.isInitialized) tvBrowserAiCursorLabel.bringToFront()
        }

        val loadSeq = ++navigationSeq
        val targetSiteKey = tabSiteKey(target.url)
        val savedState = perTabWebViewStates.remove(target.id)
        var restoredOwnState = false
        if (savedState != null) {
            webView.stopLoading()
            val restored = try { webView.restoreState(savedState) } catch (_: Exception) { null }
            if (restored != null) {
                restoredOwnState = true
                val restoredUrl = restored.currentItem?.url?.takeIf { it.isNotBlank() } ?: target.url
                if (!shouldNavigateToRequestedUrl) {
                    target.url = restoredUrl
                    clearExpectedNavigationLock()
                }
                if (shouldNavigateToRequestedUrl && restoredUrl != target.url) {
                    expectedNavTabId = target.id
                    expectedNavSiteKey = targetSiteKey
                    syncUrlBar(target.url)
                    webView.loadUrl(target.url)
                } else {
                    syncUrlBar(target.url)
                    BrowserTabsStore.save(this, tabsState)
                    val verifyRestoreTask = Runnable {
                        pendingTabNavigationRunnable = null
                        if (!isFinishing && !isDestroyed &&
                            loadSeq == navigationSeq &&
                            tabsState.activeTabId == target.id &&
                            webViewOwnerTabId == target.id &&
                            (webView.url.isNullOrBlank() ||
                                webView.url == "about:blank" ||
                                (!isWebPageLoading && webView.contentHeight == 0))
                        ) {
                            expectedNavTabId = target.id
                            expectedNavSiteKey = targetSiteKey
                            webView.loadUrl(target.url)
                        }
                    }
                    pendingTabNavigationRunnable = verifyRestoreTask
                    webView.postDelayed(verifyRestoreTask, 350L)
                    return
                }
            }
        }

        syncUrlBar(target.url)
        val mustStartFreshTab = isSwitchingTab && !restoredOwnState
        if (mustStartFreshTab || webView.url != target.url || webView.contentHeight == 0) {
            webView.stopLoading()
            isWebPageLoading = true
            webLoadProgress = 5
            progressBar.progress = 5
            progressBar.visibility = View.VISIBLE
            expectedNavTabId = target.id
            expectedNavSiteKey = targetSiteKey
            if (mustStartFreshTab) {
                pendingClearHistoryTabId = target.id
            }
            webView.invalidate()
            webView.requestLayout()
            webView.loadUrl(target.url)
        } else {
            clearExpectedNavigationLock()
            webView.invalidate()
            webView.requestLayout()
        }
    }

    private fun openUrlInSiteTab(url: String) {
        val siteKey = tabSiteKey(url)
        val existing = tabsState.tabs.firstOrNull { tabSiteKey(it.url) == siteKey }
        if (existing != null) {
            switchToTab(existing.id, url)
            return
        }
        createNewTab(groupId = null, initialUrl = url)
    }

    private fun createNewTab(groupId: String?, initialUrl: String? = null, isIncognito: Boolean = false) {
        val targetUrl = initialUrl?.takeIf { it.isNotBlank() } ?: AppSettingsStore.getDefaultHomeUrl(this)
        val validGroupId = if (groupId != null && tabsState.groups.any { it.id == groupId }) groupId else null
        val newTab = BrowserTabItem(
            id = "tab_" + System.currentTimeMillis() + "_" + (tabsState.tabs.size + 1),
            title = if (isIncognito) "متخفي · " + BrowserTabsStore.deriveTabLabel(targetUrl, null) else BrowserTabsStore.deriveTabLabel(targetUrl, null),
            url = targetUrl,
            groupId = validGroupId,
            isIncognito = isIncognito
        )
        tabsState.tabs.add(newTab)
        tabsState.activeTabId = newTab.id
        BrowserTabsStore.save(this, tabsState)
        switchToTab(newTab.id)
    }

    private fun closeTabById(tabId: String) {
        val idx = tabsState.tabs.indexOfFirst { it.id == tabId }
        if (idx < 0) return
        val closingTab = tabsState.tabs[idx]
        RecentClosedStore.push(this, closingTab)
        perTabImages.remove(tabId)
        perTabWebViewStates.remove(tabId)
        if (webViewOwnerTabId == tabId) {
            webView.stopLoading()
            webViewOwnerTabId = null
        }
        tabsState.tabs.removeAt(idx)
        if (tabsState.tabs.isEmpty()) {
            val home = AppSettingsStore.getDefaultHomeUrl(this)
            val fallback = BrowserTabItem(
                id = "tab_" + System.currentTimeMillis(),
                title = BrowserTabsStore.deriveTabLabel(home, null),
                url = home,
                groupId = null,
                isIncognito = false
            )
            tabsState.tabs.add(fallback)
            tabsState.activeTabId = fallback.id
            BrowserTabsStore.save(this, tabsState)
            switchToTab(fallback.id)
            return
        }
        if (tabsState.activeTabId == tabId) {
            val nextIdx = idx.coerceAtMost(tabsState.tabs.size - 1)
            tabsState.activeTabId = tabsState.tabs[nextIdx].id
        }
        BrowserTabsStore.save(this, tabsState)
        switchToTab(tabsState.activeTabId)
    }

    private fun showTabGroupsManagerDialog(targetTabId: String?) {
        val targetTab = tabsState.tabs.firstOrNull { it.id == targetTabId } ?: getActiveTab() ?: return
        val actions = mutableListOf<String>()
        val handlers = mutableListOf<() -> Unit>()

        actions.add("+ إنشاء مجموعة جديدة وإضافة التبويب (\${targetTab.title})")
        handlers.add { showCreateGroupDialog(targetTab.id) }

        if (targetTab.groupId != null) {
            actions.add("إزالة التبويب من المجموعة الحالية")
            handlers.add {
                targetTab.groupId = null
                BrowserTabsStore.save(this, tabsState)
                refreshBottomTabsUi()
                Toast.makeText(this, "تم إخراج التبويب من المجموعة", Toast.LENGTH_SHORT).show()
            }
        }

        for (grp in tabsState.groups) {
            val count = tabsState.tabs.count { it.groupId == grp.id }
            val mark = if (targetTab.groupId == grp.id) "✓ " else ""
            actions.add("\${mark}إضافة إلى مجموعة: \${grp.name} (\$count)")
            handlers.add {
                targetTab.groupId = grp.id
                BrowserTabsStore.save(this, tabsState)
                refreshBottomTabsUi()
                Toast.makeText(this, "تمت إضافة التبويب إلى \${grp.name}", Toast.LENGTH_SHORT).show()
            }
        }

        actions.add("+ فتح تبويب جديد")
        handlers.add { createNewTab(targetTab.groupId) }

        if (tabsState.tabs.size > 1) {
            actions.add("✕ إغلاق هذا التبويب (\${targetTab.title})")
            handlers.add { closeTabById(targetTab.id) }
        }

        if (tabsState.groups.isNotEmpty()) {
            actions.add("حذف / فك مجموعة تبويب")
            handlers.add { showDeleteGroupDialog() }
        }

        AlertDialog.Builder(this)
            .setTitle("مجموعات التبويب (\${tabsState.tabs.size} تبويب)")
            .setItems(actions.toTypedArray()) { _, which ->
                handlers.getOrNull(which)?.invoke()
            }
            .setNegativeButton("إغلاق", null)
            .show()
    }

    private fun showCreateGroupDialog(assignTabId: String) {
        val input = EditText(this).apply {
            hint = "مثال: Pixiv أو مراجع"
        }
        val colors = arrayOf("#3B82F6", "#10B981", "#F59E0B", "#F43F5E", "#6366F1")
        val colorHex = colors[tabsState.groups.size % colors.size]
        AlertDialog.Builder(this)
            .setTitle("إنشاء مجموعة تبويب جديدة")
            .setView(input)
            .setPositiveButton("إنشاء وإضافة") { _, _ ->
                val name = input.text.toString().trim().ifBlank { "مجموعة \${tabsState.groups.size + 1}" }
                val newGroup = BrowserTabGroupItem(
                    id = "grp_" + System.currentTimeMillis(),
                    name = name,
                    colorHex = colorHex
                )
                tabsState.groups.add(newGroup)
                tabsState.tabs.firstOrNull { it.id == assignTabId }?.groupId = newGroup.id
                BrowserTabsStore.save(this, tabsState)
                refreshBottomTabsUi()
                Toast.makeText(this, "تم إنشاء المجموعة وإضافة التبويب", Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton("إلغاء", null)
            .show()
    }

    private fun showDeleteGroupDialog() {
        val names = tabsState.groups.map { it.name }.toTypedArray()
        AlertDialog.Builder(this)
            .setTitle("اختر مجموعة لحذفها (تبقى التبويبات مفتوحة)")
            .setItems(names) { _, idx ->
                val grp = tabsState.groups.getOrNull(idx) ?: return@setItems
                tabsState.groups.removeAt(idx)
                tabsState.tabs.filter { it.groupId == grp.id }.forEach { it.groupId = null }
                BrowserTabsStore.save(this, tabsState)
                refreshBottomTabsUi()
            }
            .setNegativeButton("إلغاء", null)
            .show()
    }

    private inner class BottomTabAdapter : RecyclerView.Adapter<BottomTabAdapter.TabHolder>() {
        inner class TabHolder(v: View) : RecyclerView.ViewHolder(v) {
            val container: View = v.findViewById(R.id.tabItemContainer)
            val ivFavicon: ImageView = v.findViewById(R.id.ivTabFavicon)
            val tvInitial: TextView = v.findViewById(R.id.tvTabInitial)
            val btnClose: ImageButton = v.findViewById(R.id.btnTabClose)
            val dot: View = v.findViewById(R.id.viewTabGroupDot)
        }

        override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): TabHolder {
            val view = LayoutInflater.from(parent.context).inflate(R.layout.item_bottom_tab, parent, false)
            return TabHolder(view)
        }

        override fun getItemCount(): Int = tabsState.tabs.size

        override fun onBindViewHolder(holder: TabHolder, position: Int) {
            val tab = tabsState.tabs[position]
            val isActive = tab.id == tabsState.activeTabId
            val grp = tab.groupId?.let { gid -> tabsState.groups.firstOrNull { it.id == gid } }

            val ringColor = try {
                Color.parseColor(grp?.colorHex ?: "#60A5FA")
            } catch (_: Exception) {
                Color.parseColor("#60A5FA")
            }

            if (isActive) {
                val strokePx = (2f * holder.container.resources.displayMetrics.density).toInt().coerceAtLeast(2)
                holder.container.background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(Color.parseColor("#2B2E3B"))
                    setStroke(strokePx, ringColor)
                }
                holder.btnClose.visibility = View.VISIBLE
                holder.btnClose.setOnClickListener {
                    closeTabById(tab.id)
                }
            } else {
                holder.container.setBackgroundResource(R.drawable.bg_tab_circle_inactive)
                holder.btnClose.visibility = View.GONE
                holder.btnClose.setOnClickListener(null)
            }

            val host = try {
                URL(tab.url).host.removePrefix("www.")
            } catch (_: Exception) {
                ""
            }
            val monogram = (host.firstOrNull() ?: tab.title.firstOrNull() ?: 'G').uppercaseChar().toString()
            holder.tvInitial.text = monogram
            holder.tvInitial.visibility = View.VISIBLE
            holder.ivFavicon.visibility = View.GONE

            if (host.isNotBlank()) {
                val faviconUrl = "https://www.google.com/s2/favicons?domain=\$host&sz=64"
                holder.ivFavicon.tag = faviconUrl
                ImageNetworkHelper.loadBitmap(faviconUrl, tab.url, 64) { bmp ->
                    if (bmp != null && holder.ivFavicon.tag == faviconUrl) {
                        holder.ivFavicon.setImageBitmap(bmp)
                        holder.ivFavicon.visibility = View.VISIBLE
                        holder.tvInitial.visibility = View.GONE
                    }
                }
            } else {
                holder.ivFavicon.tag = null
            }

            if (grp != null) {
                holder.dot.visibility = View.VISIBLE
                try {
                    holder.dot.backgroundTintList = ColorStateList.valueOf(Color.parseColor(grp.colorHex))
                } catch (_: Exception) {
                }
            } else {
                holder.dot.visibility = View.GONE
            }

            val siteLabel = when {
                host.contains("pixiv.net", ignoreCase = true) -> "Pixiv"
                host.contains("imgbb.com", ignoreCase = true) -> "ImgBB"
                else -> host.ifBlank { tab.title }
            }
            holder.container.isClickable = true
            holder.container.isFocusable = true
            holder.container.contentDescription = "التبديل إلى تبويب \$siteLabel"
            holder.container.setOnClickListener {
                switchToTab(tab.id)
            }
            holder.container.setOnLongClickListener {
                showTabGroupsManagerDialog(tab.id)
                true
            }
        }
    }

    private sealed class SwitcherEntry {
        data class SingleTab(val tab: BrowserTabItem) : SwitcherEntry()
        data class GroupCluster(val group: BrowserTabGroupItem, val tabs: List<BrowserTabItem>) : SwitcherEntry()
    }

    private fun showTabSwitcherGridDialog() {
        val dialog = Dialog(this, android.R.style.Theme_Black_NoTitleBar_Fullscreen)
        dialog.setContentView(R.layout.dialog_tab_switcher)

        val btnBack = dialog.findViewById<ImageButton>(R.id.btnSwitcherBack)
        val btnNew = dialog.findViewById<ImageButton>(R.id.btnSwitcherNewTab)
        val btnAll = dialog.findViewById<Button>(R.id.btnSwitcherFilterAll)
        val btnGroups = dialog.findViewById<Button>(R.id.btnSwitcherFilterGroups)
        val btnIncognito = dialog.findViewById<Button>(R.id.btnSwitcherFilterIncognito)
        val btnNewGroup = dialog.findViewById<Button>(R.id.btnSwitcherNewGroup)
        val btnClose = dialog.findViewById<ImageButton>(R.id.btnSwitcherClose)
        val etSearch = dialog.findViewById<EditText>(R.id.etSwitcherSearch)
        val tvEmpty = dialog.findViewById<TextView>(R.id.tvSwitcherEmpty)
        val rvCards = dialog.findViewById<RecyclerView>(R.id.rvSwitcherCards)
        val undoBar = dialog.findViewById<View>(R.id.switcherUndoBar)
        val tvUndoLabel = dialog.findViewById<TextView>(R.id.tvUndoTabLabel)
        val btnUndo = dialog.findViewById<Button>(R.id.btnUndoCloseTab)
        val btnDismissUndo = dialog.findViewById<ImageButton>(R.id.btnDismissUndoTab)

        var filterMode = "all"
        var focusedGroupId: String? = null
        var closedTabSnapshot: BrowserTabItem? = null
        var closedTabIdx = 0
        val entries = mutableListOf<SwitcherEntry>()

        fun extractHost(url: String): String {
            return try {
                URL(url).host.removePrefix("www.")
            } catch (_: Exception) {
                ""
            }
        }

        fun rebuildEntries() {
            val q = etSearch.text.toString().trim().lowercase()
            entries.clear()

            if (focusedGroupId != null && tabsState.groups.none { it.id == focusedGroupId }) {
                focusedGroupId = null
            }

            if (focusedGroupId != null) {
                btnBack.visibility = View.VISIBLE
                val grpTabs = tabsState.tabs.filter { it.groupId == focusedGroupId }
                for (t in grpTabs) {
                    if (q.isEmpty() || t.title.lowercase().contains(q) || t.url.lowercase().contains(q)) {
                        entries.add(SwitcherEntry.SingleTab(t))
                    }
                }
            } else if (filterMode == "incognito") {
                btnBack.visibility = View.GONE
                for (tab in tabsState.tabs) {
                    if (!tab.isIncognito) continue
                    if (q.isEmpty() || tab.title.lowercase().contains(q) || tab.url.lowercase().contains(q)) {
                        entries.add(SwitcherEntry.SingleTab(tab))
                    }
                }
            } else {
                btnBack.visibility = View.GONE
                val emittedGroups = hashSetOf<String>()
                for (tab in tabsState.tabs) {
                    val gid = tab.groupId
                    val grp = if (gid != null) tabsState.groups.firstOrNull { it.id == gid } else null
                    if (grp != null) {
                        if (emittedGroups.contains(grp.id)) continue
                        emittedGroups.add(grp.id)
                        val groupTabs = tabsState.tabs.filter { it.groupId == grp.id }
                        if (q.isEmpty() || grp.name.lowercase().contains(q)) {
                            entries.add(SwitcherEntry.GroupCluster(grp, groupTabs))
                        } else {
                            val matching = groupTabs.filter {
                                it.title.lowercase().contains(q) || it.url.lowercase().contains(q)
                            }
                            if (matching.isNotEmpty()) {
                                entries.add(SwitcherEntry.GroupCluster(grp, matching))
                            }
                        }
                    } else if (filterMode != "groups") {
                        if (q.isEmpty() || tab.title.lowercase().contains(q) || tab.url.lowercase().contains(q)) {
                            entries.add(SwitcherEntry.SingleTab(tab))
                        }
                    }
                }
            }

            val incognitoCount = tabsState.tabs.count { it.isIncognito }
            btnAll.setBackgroundResource(if (filterMode == "all") R.drawable.bg_active_chip else R.drawable.bg_dark_chip)
            btnAll.setTextColor(if (filterMode == "all") Color.WHITE else Color.parseColor("#D4D4D8"))
            btnGroups.setBackgroundResource(if (filterMode == "groups") R.drawable.bg_active_chip else R.drawable.bg_dark_chip)
            btnGroups.setTextColor(if (filterMode == "groups") Color.WHITE else Color.parseColor("#D4D4D8"))
            btnIncognito.setBackgroundResource(if (filterMode == "incognito") R.drawable.bg_active_chip else R.drawable.bg_dark_chip)
            btnIncognito.setTextColor(if (filterMode == "incognito") Color.WHITE else Color.parseColor("#D4D4D8"))
            btnAll.text = "الكل (\${tabsState.tabs.size})"
            btnGroups.text = "المجموعات (\${tabsState.groups.size})"
            btnIncognito.text = "متخفي (\$incognitoCount)"

            tvEmpty.text = when {
                q.isNotEmpty() -> "لا توجد علامات تبويب مطابقة لبحثك"
                filterMode == "groups" -> "لا توجد مجموعات تبويب بعد"
                filterMode == "incognito" -> "لا توجد تبويبات تصفّح متخفي مفتوحة"
                else -> "لا توجد علامات تبويب"
            }
            tvEmpty.visibility = if (entries.isEmpty()) View.VISIBLE else View.GONE
            rvCards.visibility = if (entries.isEmpty()) View.GONE else View.VISIBLE
        }

        val gridAdapter = object : RecyclerView.Adapter<RecyclerView.ViewHolder>() {
            private val TYPE_SINGLE = 1
            private val TYPE_GROUP = 2

            inner class SingleHolder(v: View) : RecyclerView.ViewHolder(v) {
                val root: View = v.findViewById(R.id.cardSingleRoot)
                val ivFavicon: ImageView = v.findViewById(R.id.ivCardFavicon)
                val tvInitial: TextView = v.findViewById(R.id.tvCardInitial)
                val tvTitle: TextView = v.findViewById(R.id.tvCardTitle)
                val btnMenu: ImageButton = v.findViewById(R.id.btnCardMenu)
                val btnCloseCard: ImageButton = v.findViewById(R.id.btnCardClose)
                val previewBody: View = v.findViewById(R.id.cardPreviewBody)
                val ivPreview: ImageView = v.findViewById(R.id.ivCardPreview)
                val fallbackBox: View = v.findViewById(R.id.cardFallbackContainer)
                val ivBigFavicon: ImageView = v.findViewById(R.id.ivCardBigFavicon)
                val tvBigInitial: TextView = v.findViewById(R.id.tvCardBigInitial)
                val tvDomain: TextView = v.findViewById(R.id.tvCardDomain)
                val tvImageCount: TextView = v.findViewById(R.id.tvCardImageCount)
            }

            inner class GroupHolder(v: View) : RecyclerView.ViewHolder(v) {
                val root: View = v.findViewById(R.id.cardGroupRoot)
                val dot: View = v.findViewById(R.id.viewGroupCardDot)
                val title: TextView = v.findViewById(R.id.tvGroupCardTitle)
                val btnMenu: ImageButton = v.findViewById(R.id.btnGroupCardMenu)
                val tileViews = listOf<View>(
                    v.findViewById(R.id.groupTile0),
                    v.findViewById(R.id.groupTile1),
                    v.findViewById(R.id.groupTile2),
                    v.findViewById(R.id.groupTile3)
                )
                val tileIcons = listOf<ImageView>(
                    v.findViewById(R.id.ivGroupTile0),
                    v.findViewById(R.id.ivGroupTile1),
                    v.findViewById(R.id.ivGroupTile2),
                    v.findViewById(R.id.ivGroupTile3)
                )
                val tileTexts = listOf<TextView>(
                    v.findViewById(R.id.tvGroupTile0),
                    v.findViewById(R.id.tvGroupTile1),
                    v.findViewById(R.id.tvGroupTile2),
                    v.findViewById(R.id.tvGroupTile3)
                )
            }

            override fun getItemViewType(position: Int): Int {
                return when (entries[position]) {
                    is SwitcherEntry.SingleTab -> TYPE_SINGLE
                    is SwitcherEntry.GroupCluster -> TYPE_GROUP
                }
            }

            override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): RecyclerView.ViewHolder {
                val inf = LayoutInflater.from(parent.context)
                return if (viewType == TYPE_GROUP) {
                    GroupHolder(inf.inflate(R.layout.item_switcher_group_tab, parent, false))
                } else {
                    SingleHolder(inf.inflate(R.layout.item_switcher_single_tab, parent, false))
                }
            }

            override fun getItemCount(): Int = entries.size

            override fun onBindViewHolder(holder: RecyclerView.ViewHolder, position: Int) {
                when (val entry = entries[position]) {
                    is SwitcherEntry.SingleTab -> {
                        val h = holder as SingleHolder
                        val tab = entry.tab
                        val isActive = tab.id == tabsState.activeTabId
                        h.root.setBackgroundResource(if (isActive) R.drawable.bg_switcher_card_active else R.drawable.bg_switcher_card)
                        h.tvTitle.text = if (tab.isIncognito) "متخفي · \${tab.title}" else tab.title
                        val host = extractHost(tab.url)
                        h.tvDomain.text = host.ifBlank { tab.url }
                        val initial = if (tab.isIncognito) "؟" else (host.firstOrNull() ?: tab.title.firstOrNull() ?: 'G').uppercaseChar().toString()
                        h.tvInitial.text = initial
                        h.tvInitial.visibility = View.VISIBLE
                        h.ivFavicon.visibility = View.GONE
                        h.tvBigInitial.text = initial
                        h.tvBigInitial.visibility = View.VISIBLE
                        h.ivBigFavicon.visibility = View.GONE

                        val tabImgs = perTabImages[tab.id].orEmpty()
                        if (tabImgs.isNotEmpty()) {
                            h.tvImageCount.text = "\${tabImgs.size} صورة"
                            h.tvImageCount.visibility = View.VISIBLE
                        } else if (isActive) {
                            h.tvImageCount.text = "النشط الآن"
                            h.tvImageCount.visibility = View.VISIBLE
                        } else {
                            h.tvImageCount.visibility = View.GONE
                        }

                        if (!tab.isIncognito && host.isNotBlank()) {
                            val favUrl = "https://www.google.com/s2/favicons?domain=\$host&sz=64"
                            h.ivFavicon.tag = favUrl
                            ImageNetworkHelper.loadBitmap(favUrl, tab.url, 64) { bmp ->
                                if (bmp != null && h.ivFavicon.tag == favUrl) {
                                    h.ivFavicon.setImageBitmap(bmp)
                                    h.ivFavicon.visibility = View.VISIBLE
                                    h.tvInitial.visibility = View.GONE
                                    h.ivBigFavicon.setImageBitmap(bmp)
                                    h.ivBigFavicon.visibility = View.VISIBLE
                                    h.tvBigInitial.visibility = View.GONE
                                }
                            }
                        }

                        val previewUrl = tabImgs.firstOrNull()
                        h.ivPreview.visibility = View.GONE
                        h.fallbackBox.visibility = View.VISIBLE
                        if (!previewUrl.isNullOrBlank()) {
                            h.ivPreview.tag = previewUrl
                            ImageNetworkHelper.loadBitmap(previewUrl, tab.url, 320) { bmp ->
                                if (bmp != null && h.ivPreview.tag == previewUrl) {
                                    h.ivPreview.setImageBitmap(bmp)
                                    h.ivPreview.visibility = View.VISIBLE
                                    h.fallbackBox.visibility = View.GONE
                                }
                            }
                        }

                        val openTab = View.OnClickListener {
                            dialog.dismiss()
                            switchToTab(tab.id)
                        }
                        h.tvTitle.setOnClickListener(openTab)
                        h.previewBody.setOnClickListener(openTab)
                        h.btnMenu.setOnClickListener { showTabGroupsManagerDialog(tab.id) }
                        h.btnCloseCard.setOnClickListener {
                            val idx = tabsState.tabs.indexOfFirst { it.id == tab.id }
                            if (idx >= 0) {
                                closedTabSnapshot = tab.copy()
                                closedTabIdx = idx
                                tvUndoLabel.text = "تم إغلاق \${tab.title}"
                                undoBar.visibility = View.VISIBLE
                            }
                            closeTabById(tab.id)
                            rebuildEntries()
                            notifyDataSetChanged()
                        }
                    }

                    is SwitcherEntry.GroupCluster -> {
                        val h = holder as GroupHolder
                        val grp = entry.group
                        val gTabs = entry.tabs
                        val grpColor = try {
                            Color.parseColor(grp.colorHex)
                        } catch (_: Exception) {
                            Color.parseColor("#3B82F6")
                        }
                        val cardBg = Color.argb(56, Color.red(grpColor), Color.green(grpColor), Color.blue(grpColor))
                        val radiusPx = 16f * h.root.resources.displayMetrics.density
                        val strokePx = if (gTabs.any { it.id == tabsState.activeTabId }) {
                            (2f * h.root.resources.displayMetrics.density).toInt()
                        } else {
                            (1f * h.root.resources.displayMetrics.density).toInt()
                        }
                        val strokeColor = if (gTabs.any { it.id == tabsState.activeTabId }) Color.parseColor("#A8C7FA") else grpColor
                        h.root.background = GradientDrawable().apply {
                            cornerRadius = radiusPx
                            setColor(cardBg)
                            setStroke(strokePx, strokeColor)
                        }
                        h.dot.backgroundTintList = ColorStateList.valueOf(grpColor)
                        h.title.text = "\${grp.name} (\${gTabs.size})"

                        val overflow = if (gTabs.size > 4) gTabs.size - 3 else 0
                        for (i in 0..3) {
                            val iv = h.tileIcons[i]
                            val tv = h.tileTexts[i]
                            val box = h.tileViews[i]
                            if (overflow > 0 && i == 3) {
                                box.alpha = 1f
                                iv.visibility = View.GONE
                                tv.visibility = View.VISIBLE
                                tv.text = "+\$overflow"
                                continue
                            }
                            val slotTab = gTabs.getOrNull(i)
                            if (slotTab == null) {
                                box.alpha = 0.35f
                                iv.visibility = View.GONE
                                tv.visibility = View.GONE
                                continue
                            }
                            box.alpha = 1f
                            val host = extractHost(slotTab.url)
                            val initial = (host.firstOrNull() ?: slotTab.title.firstOrNull() ?: 'G').uppercaseChar().toString()
                            tv.text = initial
                            tv.visibility = View.VISIBLE
                            iv.visibility = View.GONE
                            if (host.isNotBlank()) {
                                val favUrl = "https://www.google.com/s2/favicons?domain=\$host&sz=64"
                                iv.tag = favUrl
                                ImageNetworkHelper.loadBitmap(favUrl, slotTab.url, 64) { bmp ->
                                    if (bmp != null && iv.tag == favUrl) {
                                        iv.setImageBitmap(bmp)
                                        iv.visibility = View.VISIBLE
                                        tv.visibility = View.GONE
                                    }
                                }
                            }
                        }

                        h.root.setOnClickListener {
                            focusedGroupId = grp.id
                            rebuildEntries()
                            notifyDataSetChanged()
                        }
                        h.btnMenu.setOnClickListener {
                            showTabGroupsManagerDialog(gTabs.firstOrNull()?.id ?: getActiveTab()?.id)
                        }
                    }
                }
            }
        }

        rvCards.layoutManager = GridLayoutManager(this, 2)
        rvCards.adapter = gridAdapter
        rebuildEntries()

        switcherRefreshCallback = {
            if (dialog.isShowing) {
                rebuildEntries()
                gridAdapter.notifyDataSetChanged()
            }
        }

        dialog.setOnDismissListener {
            switcherRefreshCallback = null
        }

        btnBack.setOnClickListener {
            focusedGroupId = null
            rebuildEntries()
            gridAdapter.notifyDataSetChanged()
        }
        btnNew.setOnClickListener {
            dialog.dismiss()
            createNewTab(focusedGroupId, null, filterMode == "incognito")
        }
        btnAll.setOnClickListener {
            filterMode = "all"
            rebuildEntries()
            gridAdapter.notifyDataSetChanged()
        }
        btnGroups.setOnClickListener {
            filterMode = "groups"
            rebuildEntries()
            gridAdapter.notifyDataSetChanged()
        }
        btnIncognito.setOnClickListener {
            filterMode = "incognito"
            rebuildEntries()
            gridAdapter.notifyDataSetChanged()
        }
        btnNewGroup.setOnClickListener {
            val targetId = getActiveTab()?.id ?: return@setOnClickListener
            showCreateGroupDialog(targetId)
        }
        btnClose.setOnClickListener { dialog.dismiss() }
        btnDismissUndo.setOnClickListener {
            closedTabSnapshot = null
            undoBar.visibility = View.GONE
        }
        btnUndo.setOnClickListener {
            val snap = closedTabSnapshot ?: return@setOnClickListener
            closedTabSnapshot = null
            undoBar.visibility = View.GONE
            if (tabsState.tabs.none { it.id == snap.id }) {
                val safeGroup = if (snap.groupId != null && tabsState.groups.any { it.id == snap.groupId }) snap.groupId else null
                val restored = snap.copy(groupId = safeGroup)
                val safeIdx = closedTabIdx.coerceIn(0, tabsState.tabs.size)
                tabsState.tabs.add(safeIdx, restored)
                tabsState.activeTabId = restored.id
                BrowserTabsStore.save(this, tabsState)
                switchToTab(restored.id)
                rebuildEntries()
                gridAdapter.notifyDataSetChanged()
            }
        }
        etSearch.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = Unit
            override fun afterTextChanged(s: Editable?) {
                rebuildEntries()
                gridAdapter.notifyDataSetChanged()
            }
        })

        dialog.show()
    }

    private fun scanImagesOnCurrentPage(scanOwnerId: String) {
        val scanOwnerIdJs = JSONObject.quote(scanOwnerId)
        val deepScan = AppSettingsStore.isDeepScanEnabled(this)
        val preferFullRes = AppSettingsStore.isPreferFullRes(this)
        val minDim = if (AppSettingsStore.isFilterMin200(this)) 200 else 90
        val js = """
            (function() {
              const deepScan = \$deepScan;
              const preferFull = \$preferFullRes;
              const minDim = \$minDim;
              const scanOwnerId = \$scanOwnerIdJs;
              const emitBatch = (list, pct, done) => {
                if (window.OfoqBridge && typeof window.OfoqBridge.onLiveScanBatch === 'function') {
                  window.OfoqBridge.onLiveScanBatch(JSON.stringify(list), pct, !!done, scanOwnerId);
                } else if (done && window.OfoqBridge && typeof window.OfoqBridge.onImagesFound === 'function') {
                  window.OfoqBridge.onImagesFound(JSON.stringify(list));
                }
              };
              const resolveCandidate = (raw) => {
                if (!raw) return null;
                const trimmed = String(raw).trim();
                if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:') || trimmed.startsWith('javascript:')) return null;
                try {
                  const u = new URL(trimmed, window.location.href);
                  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
                  const lowPath = u.pathname.toLowerCase();
                  if (lowPath.endsWith('.svg') || lowPath.endsWith('.ico')) return null;
                  return u.href;
                } catch (_) {
                  return null;
                }
              };
              const addUrl = (targetSet, raw) => {
                const abs = resolveCandidate(raw);
                if (abs) targetSet.add(abs);
              };
              const addSrcsetUrls = (targetSet, rawSrcset) => {
                if (!rawSrcset) return;
                String(rawSrcset).split(',').forEach(entry => {
                  const token = entry.trim().split(/\\s+/)[0];
                  addUrl(targetSet, token);
                });
              };
              const collectMetaOg = (targetSet) => {
                document.querySelectorAll('meta[property="og:image"], meta[property="og:image:url"], meta[property="og:image:secure_url"], meta[name="twitter:image"]').forEach(m => {
                  addUrl(targetSet, m.getAttribute('content'));
                });
              };
              const collectQuickDom = () => {
                const urls = new Set();
                collectMetaOg(urls);
                document.querySelectorAll('img').forEach(img => {
                  addSrcsetUrls(urls, img.getAttribute('srcset'));
                  addSrcsetUrls(urls, img.getAttribute('data-srcset'));
                  const pic = img.closest('picture');
                  if (pic) {
                    pic.querySelectorAll('source').forEach(s => {
                      addSrcsetUrls(urls, s.getAttribute('srcset') || s.getAttribute('data-srcset'));
                    });
                  }
                  const candidates = [
                    img.getAttribute('data-original'),
                    img.getAttribute('data-src'),
                    img.getAttribute('data-lazy-src'),
                    img.currentSrc,
                    img.src
                  ];
                  const w = img.naturalWidth || img.width || 0;
                  const h = img.naturalHeight || img.height || 0;
                  candidates.forEach(raw => {
                    const abs = resolveCandidate(raw);
                    if (!abs) return;
                    if (abs.includes('pximg.net') || (w >= minDim && h >= minDim) || (w === 0 && h === 0) || !preferFull || deepScan) {
                      urls.add(abs);
                    }
                  });
                });
                return Array.from(urls).slice(0, 140);
              };
              const collectDeepExtras = () => {
                const urls = new Set(collectQuickDom());
                if (deepScan) {
                  document.querySelectorAll('picture source').forEach(s => {
                    addSrcsetUrls(urls, s.getAttribute('srcset') || s.getAttribute('data-srcset'));
                  });
                  document.querySelectorAll('a[href]').forEach(a => {
                    const href = a.href;
                    if (href && /\\.(jpe?g|png|webp|gif|avif)(\\?|#|\$)/i.test(href)) {
                      addUrl(urls, href);
                    }
                  });
                  document.querySelectorAll('[style*="background-image"]').forEach(el => {
                    const m = (el.style.backgroundImage || '').match(/url\\(["']?(https?:\\/\\/[^"')]+)["']?\\)/i);
                    if (m && m[1]) addUrl(urls, m[1]);
                  });
                }
                return Array.from(urls).slice(0, 140);
              };

              emitBatch([], 14, false);
              const finishProgressive = (finalList) => {
                const half = Math.max(1, Math.ceil(finalList.length * 0.45));
                setTimeout(() => emitBatch(finalList.slice(0, half), 48, false), 220);
                setTimeout(() => emitBatch(finalList, 84, false), 520);
                setTimeout(() => emitBatch(finalList, 100, true), 850);
              };

              const artworkMatch = window.location.href.match(/pixiv\\.net\\/(?:[a-z]{2}\\/)?artworks\\/(\\d+)/i);
              if (artworkMatch) {
                fetch('https://www.pixiv.net/ajax/illust/' + artworkMatch[1] + '/pages', { credentials: 'include' })
                  .then(r => r.ok ? r.json() : null)
                  .then(data => {
                    const merged = new Set();
                    collectMetaOg(merged);
                    if (data && Array.isArray(data.body) && data.body.length > 0) {
                      data.body.forEach(p => {
                        if (!p || !p.urls) return;
                        if (preferFull) {
                          addUrl(merged, p.urls.original);
                          addUrl(merged, p.urls.regular);
                          addUrl(merged, p.urls.small);
                        } else {
                          addUrl(merged, p.urls.regular);
                          addUrl(merged, p.urls.original);
                          addUrl(merged, p.urls.small);
                        }
                      });
                    }
                    collectDeepExtras().forEach(u => merged.add(u));
                    const finalArr = Array.from(merged).slice(0, 140);
                    if (finalArr.length > 0) {
                      finishProgressive(finalArr);
                      return;
                    }
                    finishProgressive(collectDeepExtras());
                  })
                  .catch(() => finishProgressive(collectDeepExtras()));
              } else {
                const quick = collectQuickDom();
                setTimeout(() => emitBatch(quick, 42, false), 200);
                setTimeout(() => emitBatch(collectDeepExtras(), 82, false), 520);
                setTimeout(() => emitBatch(collectDeepExtras(), 100, true), 880);
              }
            })();
        """.trimIndent()

        webView.evaluateJavascript(js, null)
    }

    private fun copyText(label: String, value: String) {
        val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        cm.setPrimaryClip(ClipData.newPlainText(label, value))
    }

    private fun showBrowserMenuDialog() {
        val activeUrl = webView.url ?: getActiveTab()?.url.orEmpty()
        val activeTitle = webView.title ?: getActiveTab()?.title.orEmpty()
        val dialog = Dialog(this)
        dialog.setContentView(R.layout.dialog_browser_menu)
        dialog.window?.apply {
            setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
            setGravity(Gravity.BOTTOM or Gravity.START)
            val widthPx = (resources.displayMetrics.widthPixels * 0.84f).toInt().coerceAtMost(
                (340f * resources.displayMetrics.density).toInt()
            )
            setLayout(widthPx, WindowManager.LayoutParams.WRAP_CONTENT)
            attributes = attributes.apply {
                y = (64f * resources.displayMetrics.density).toInt()
                x = (12f * resources.displayMetrics.density).toInt()
            }
        }

        val btnReload = dialog.findViewById<ImageButton>(R.id.btnMenuReload)
        val btnDownload = dialog.findViewById<ImageButton>(R.id.btnMenuDownloadPage)
        val btnBookmark = dialog.findViewById<ImageButton>(R.id.btnMenuBookmark)
        val btnForward = dialog.findViewById<ImageButton>(R.id.btnMenuForward)
        val btnBack = dialog.findViewById<ImageButton>(R.id.btnMenuBack)

        btnBack.alpha = if (webView.canGoBack()) 1f else 0.4f
        btnForward.alpha = if (webView.canGoForward()) 1f else 0.4f
        val bookmarkedNow = BookmarksStore.isBookmarked(this, activeUrl)
        btnBookmark.setColorFilter(if (bookmarkedNow) Color.parseColor("#FBBF24") else Color.parseColor("#E4E4E7"))

        btnReload.setOnClickListener {
            dialog.dismiss()
            webView.reload()
        }
        btnDownload.setOnClickListener {
            dialog.dismiss()
            startOnDemandScanAndOpenGallery()
        }
        btnBookmark.setOnClickListener {
            val added = BookmarksStore.toggle(this, activeTitle, activeUrl)
            btnBookmark.setColorFilter(if (added) Color.parseColor("#FBBF24") else Color.parseColor("#E4E4E7"))
            Toast.makeText(
                this,
                if (added) "تمت الإضافة إلى الإشارات المرجعية" else "تمت الإزالة من الإشارات المرجعية",
                Toast.LENGTH_SHORT
            ).show()
        }
        btnBack.setOnClickListener {
            if (webView.canGoBack()) {
                dialog.dismiss()
                webView.goBack()
            }
        }
        btnForward.setOnClickListener {
            if (webView.canGoForward()) {
                dialog.dismiss()
                webView.goForward()
            }
        }

        dialog.findViewById<TextView>(R.id.menuItemNewTab).setOnClickListener {
            dialog.dismiss()
            createNewTab(getActiveTab()?.groupId, null, false)
        }
        dialog.findViewById<TextView>(R.id.menuItemIncognito).setOnClickListener {
            dialog.dismiss()
            createNewTab(null, null, true)
            Toast.makeText(this, "تم فتح تبويب للتصفّح المتخفي", Toast.LENGTH_SHORT).show()
        }
        dialog.findViewById<TextView>(R.id.menuItemMoveToGroup).setOnClickListener {
            dialog.dismiss()
            showTabGroupsManagerDialog(getActiveTab()?.id)
        }
        dialog.findViewById<TextView>(R.id.menuItemHistory).setOnClickListener {
            dialog.dismiss()
            showHistoryDialog()
        }
        dialog.findViewById<TextView>(R.id.menuItemFreeimageUploads).setOnClickListener {
            dialog.dismiss()
            showFreeimageUploadsDialog()
        }
        dialog.findViewById<TextView>(R.id.menuItemClearData).setOnClickListener {
            dialog.dismiss()
            AlertDialog.Builder(this)
                .setTitle("حذف بيانات التصفّح")
                .setMessage("هل تريد مسح السجل والكوكيز وبيانات المواقع؟")
                .setPositiveButton("حذف") { _, _ ->
                    BrowsingHistoryStore.clear(this)
                    CookieManager.getInstance().removeAllCookies(null)
                    CookieManager.getInstance().flush()
                    WebStorage.getInstance().deleteAllData()
                    Toast.makeText(this, "تم حذف بيانات التصفّح", Toast.LENGTH_SHORT).show()
                }
                .setNegativeButton("إلغاء", null)
                .show()
        }
        dialog.findViewById<TextView>(R.id.menuItemSiteControls).setOnClickListener {
            dialog.dismiss()
            showSiteControlsDialog()
        }
        val tvMenuAi = dialog.findViewById<TextView>(R.id.menuItemAiAutoClean)
        val aiEnabledNow = AppSettingsStore.isAiAutoCleanEnabled(this)
        val aiLogCount = AiCleanedLogStore.getAll(this).size
        tvMenuAi.text = if (aiEnabledNow) {
            if (aiLogCount > 0) "منظّف AI (مفعّل · سجل: \$aiLogCount)" else "إدارة منظّف AI (مفعّل الآن)"
        } else {
            if (aiLogCount > 0) "منظّف AI للصور المحذوفة (سجل: \$aiLogCount)" else "تفعيل التلقائي AI لإزالة الصور المحذوفة"
        }
        tvMenuAi.setOnClickListener {
            dialog.dismiss()
            AppSettingsStore.setAiAutoMode(this, "clean_deleted")
            showAiControlDialog()
        }
        dialog.findViewById<TextView>(R.id.menuItemDownloads).setOnClickListener {
            dialog.dismiss()
            startActivity(Intent(this, HistoryActivity::class.java))
        }
        dialog.findViewById<TextView>(R.id.menuItemBookmarks).setOnClickListener {
            dialog.dismiss()
            showBookmarksDialog()
        }
        dialog.findViewById<TextView>(R.id.menuItemRecentTabs).setOnClickListener {
            dialog.dismiss()
            showRecentClosedDialog()
        }
        dialog.findViewById<TextView>(R.id.menuItemShare).setOnClickListener {
            dialog.dismiss()
            if (activeUrl.isNotBlank()) {
                val share = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_SUBJECT, activeTitle)
                    putExtra(Intent.EXTRA_TEXT, activeUrl)
                }
                startActivity(Intent.createChooser(share, "مشاركة الصفحة"))
            }
        }
        dialog.findViewById<TextView>(R.id.menuItemFindInPage).setOnClickListener {
            dialog.dismiss()
            showFindInPageDialog()
        }
        dialog.findViewById<TextView>(R.id.menuItemKeyboardSetup).setOnClickListener {
            dialog.dismiss()
            startActivity(Intent(this, KeyboardSetupActivity::class.java))
        }
        dialog.findViewById<TextView>(R.id.menuItemSettings).setOnClickListener {
            dialog.dismiss()
            startActivity(Intent(this, SettingsActivity::class.java))
        }

        dialog.show()
    }

    private fun showFreeimageUploadsDialog() {
        val records = FreeimageUploadStore.getAll(this)
        if (records.isEmpty()) {
            Toast.makeText(this, "لا توجد عمليات رفع Freeimage محفوظة بعد.", Toast.LENGTH_SHORT).show()
            return
        }
        val labels = records.map { record ->
            val marker = if (record.status == "verified") "✓" else "!"
            val count = record.uploadedCount.toString() + "/" + record.expectedCount
            marker + " " + record.albumTitle + " — " + count
        }.toTypedArray()
        AlertDialog.Builder(this)
            .setTitle("سجل رفع Freeimage (" + records.size + ")")
            .setItems(labels) { _, which -> showFreeimageUploadRecordDialog(records[which]) }
            .setNeutralButton("مسح السجل") { _, _ ->
                FreeimageUploadStore.clear(this)
                Toast.makeText(this, "تم مسح سجل روابط Freeimage من التطبيق.", Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton("إغلاق", null)
            .show()
    }

    private fun showFreeimageUploadRecordDialog(record: FreeimageUploadRecord) {
        val albumStatus = if (record.albumUrl.isNotBlank()) {
            "رابط الألبوم المؤكد:\\n" + record.albumUrl
        } else {
            "رابط الألبوم: غير مؤكد"
        }
        val resultStatus = when (record.status) {
            "verified" -> "الحالة: تم تأكيد جميع الصور والألبوم (" + record.uploadedCount + "/" + record.expectedCount + ")."
            "uploaded_unlinked" -> "الحالة: روابط الصور متاحة، لكن رابط الألبوم غير مؤكد."
            "partial" -> "الحالة: تم العثور على " + record.uploadedCount + " رابط من أصل " + record.expectedCount + ". الباقي غير مؤكد."
            else -> "الحالة: لم نستطع تأكيد نتيجة الرفع بالكامل."
        }
        val imageText = if (record.imageUrls.isEmpty()) {
            "لم يتم التقاط روابط صور من الصفحة."
        } else {
            record.imageUrls.mapIndexed { index, url ->
                (index + 1).toString() + ". " + url
            }.joinToString("\\n")
        }
        val failedText = if (record.failedFileNames.isNotEmpty()) {
            "\\n\\nملفات ظهر عليها خطأ:\\n" + record.failedFileNames.joinToString("\\n")
        } else ""
        val message = resultStatus + "\\n\\n" + albumStatus +
            "\\n\\nروابط الصور (" + record.imageUrls.size + "):\\n" + imageText + failedText
        AlertDialog.Builder(this)
            .setTitle(record.albumTitle)
            .setMessage(message)
            .setPositiveButton("نسخ كل الروابط") { _, _ ->
                val all = buildString {
                    if (record.albumUrl.isNotBlank()) append("Album: " + record.albumUrl + "\\n")
                    record.imageUrls.forEachIndexed { index, url ->
                        append("Image " + (index + 1) + ": " + url + "\\n")
                    }
                }.trim()
                if (all.isNotBlank()) {
                    val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                    cm.setPrimaryClip(ClipData.newPlainText("Freeimage upload links", all))
                    Toast.makeText(this, "تم نسخ روابط Freeimage.", Toast.LENGTH_SHORT).show()
                }
            }
            .setNeutralButton("نسخ رابط الألبوم") { _, _ ->
                if (record.albumUrl.isNotBlank()) {
                    val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                    cm.setPrimaryClip(ClipData.newPlainText("Freeimage album", record.albumUrl))
                    Toast.makeText(this, "تم نسخ رابط الألبوم.", Toast.LENGTH_SHORT).show()
                } else {
                    Toast.makeText(this, "لا يوجد رابط ألبوم مؤكد لنسخه.", Toast.LENGTH_SHORT).show()
                }
            }
            .setNegativeButton("إغلاق", null)
            .show()
    }

    private fun showHistoryDialog() {
        val items = BrowsingHistoryStore.getAll(this)
        if (items.isEmpty()) {
            val intent = Intent(this, HistoryActivity::class.java)
            intent.putExtra(HistoryActivity.EXTRA_INITIAL_TAB, "visits")
            startActivity(intent)
            return
        }
        val labels = items.map { "\${it.title}\\n\${it.url}" }.toTypedArray()
        AlertDialog.Builder(this)
            .setTitle("سجل التصفّح (\${items.size})")
            .setItems(labels) { _, which ->
                openInputTarget(items[which].url)
            }
            .setPositiveButton("بحث وإدارة الكل") { _, _ ->
                val intent = Intent(this, HistoryActivity::class.java)
                intent.putExtra(HistoryActivity.EXTRA_INITIAL_TAB, "visits")
                startActivity(intent)
            }
            .setNeutralButton("مسح السجل") { _, _ ->
                BrowsingHistoryStore.clear(this)
                Toast.makeText(this, "تم مسح سجل التصفّح", Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton("إغلاق", null)
            .show()
    }

    private fun showBookmarksDialog() {
        val items = BookmarksStore.getAll(this)
        if (items.isEmpty()) {
            Toast.makeText(this, "لا توجد إشارات مرجعية محفوظة", Toast.LENGTH_SHORT).show()
            return
        }
        val labels = items.map { "\${it.title}\\n\${it.url}" }.toTypedArray()
        AlertDialog.Builder(this)
            .setTitle("الإشارات المرجعية (\${items.size})")
            .setItems(labels) { _, which ->
                val bm = items[which]
                AlertDialog.Builder(this)
                    .setTitle(bm.title)
                    .setItems(arrayOf("فتح في التبويب الحالي", "فتح في تبويب جديد", "نسخ الرابط", "حذف من الإشارات")) { _, action ->
                        when (action) {
                            0 -> openInputTarget(bm.url)
                            1 -> createNewTab(getActiveTab()?.groupId, bm.url, false)
                            2 -> {
                                copyText("Ofoq Bookmark", bm.url)
                                Toast.makeText(this, "تم نسخ الرابط", Toast.LENGTH_SHORT).show()
                            }
                            3 -> {
                                BookmarksStore.removeByUrl(this, bm.url)
                                Toast.makeText(this, "تم حذف الإشارة المرجعية", Toast.LENGTH_SHORT).show()
                            }
                        }
                    }
                    .setNegativeButton("إلغاء", null)
                    .show()
            }
            .setPositiveButton("بحث وإدارة الإشارات") { _, _ ->
                val intent = Intent(this, HistoryActivity::class.java)
                intent.putExtra(HistoryActivity.EXTRA_INITIAL_TAB, "bookmarks")
                startActivity(intent)
            }
            .setNegativeButton("إغلاق", null)
            .show()
    }

    private fun showRecentClosedDialog() {
        val items = RecentClosedStore.getAll(this)
        if (items.isEmpty()) {
            Toast.makeText(this, "لا توجد علامات تبويب مغلقة مؤخراً", Toast.LENGTH_SHORT).show()
            return
        }
        val labels = items.map { "\${it.title} (\${it.closedAt})" }.toTypedArray()
        AlertDialog.Builder(this)
            .setTitle("علامات التبويب الأخيرة (\${items.size})")
            .setItems(labels) { _, which ->
                val rec = items[which]
                RecentClosedStore.removeEntry(this, rec.url, rec.closedAt)
                createNewTab(getActiveTab()?.groupId, rec.url, false)
            }
            .setPositiveButton("عرض في المدير") { _, _ ->
                val intent = Intent(this, HistoryActivity::class.java)
                intent.putExtra(HistoryActivity.EXTRA_INITIAL_TAB, "recent")
                startActivity(intent)
            }
            .setNeutralButton("مسح القائمة") { _, _ ->
                RecentClosedStore.clear(this)
                Toast.makeText(this, "تم مسح التبويبات المغلقة", Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton("إغلاق", null)
            .show()
    }

    private fun showSiteControlsDialog() {
        val activeUrl = webView.url ?: ""
        val activeTitle = webView.title ?: getActiveTab()?.title.orEmpty()
        val jsEnabled = webView.settings.javaScriptEnabled
        val items = arrayOf(
            if (jsEnabled) "JavaScript: مفعّل (اضغط للإيقاف)" else "JavaScript: متوقف (اضغط للتفعيل)",
            if (desktopUserAgentMode) "وضع سطح المكتب: مفعّل (اضغط للجوال)" else "وضع سطح المكتب: متوقف (اضغط للتفعيل)",
            "إعادة فحص الصور في هذه الصفحة",
            "البحث في هذه الصفحة",
            "الرفع السريع إلى ImgBB",
            "نسخ رابط الموقع الحالي",
            "مشاركة رابط الصفحة"
        )
        AlertDialog.Builder(this)
            .setTitle("عناصر التحكّم في الموقع")
            .setItems(items) { _, which ->
                when (which) {
                    0 -> {
                        webView.settings.javaScriptEnabled = !jsEnabled
                        webView.reload()
                    }
                    1 -> {
                        desktopUserAgentMode = !desktopUserAgentMode
                        webView.settings.userAgentString = if (desktopUserAgentMode) {
                            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
                        } else {
                            WebSettings.getDefaultUserAgent(this).replace("; wv", "")
                        }
                        webView.reload()
                    }
                    2 -> startOnDemandScanAndOpenGallery(forceRescan = true)
                    3 -> showFindInPageDialog()
                    4 -> {
                        val imgbbUrl = "https://imgbb.com/upload"
                        createNewTab(getActiveTab()?.groupId, imgbbUrl, false)
                    }
                    5 -> {
                        copyText("Ofoq URL", activeUrl)
                        Toast.makeText(this, "تم نسخ الرابط", Toast.LENGTH_SHORT).show()
                    }
                    6 -> {
                        if (activeUrl.isNotBlank()) {
                            val share = Intent(Intent.ACTION_SEND).apply {
                                type = "text/plain"
                                putExtra(Intent.EXTRA_SUBJECT, activeTitle)
                                putExtra(Intent.EXTRA_TEXT, activeUrl)
                            }
                            startActivity(Intent.createChooser(share, "مشاركة الصفحة"))
                        }
                    }
                }
            }
            .setNegativeButton("إغلاق", null)
            .show()
    }

    private fun showFindInPageDialog() {
        val input = EditText(this).apply {
            hint = "ابحث عن كلمة في الصفحة..."
        }
        AlertDialog.Builder(this)
            .setTitle("البحث في الصفحة")
            .setView(input)
            .setPositiveButton("بحث") { _, _ ->
                val query = input.text.toString().trim()
                if (query.isNotEmpty()) {
                    webView.findAllAsync(query)
                    webView.findNext(true)
                }
            }
            .setNeutralButton("مسح التحديد") { _, _ ->
                webView.clearMatches()
            }
            .setNegativeButton("إغلاق", null)
            .show()
    }

    private fun setupWebViewLongPress() {
        webView.setOnLongClickListener {
            val hit = webView.hitTestResult
            val type = hit.type
            val extra = hit.extra
            if (type == WebView.HitTestResult.IMAGE_TYPE) {
                if (!extra.isNullOrBlank()) {
                    showLongPressContextMenuDialog(null, extra, webView.title ?: "صورة")
                    return@setOnLongClickListener true
                }
            } else if (
                type == WebView.HitTestResult.SRC_ANCHOR_TYPE ||
                type == WebView.HitTestResult.SRC_IMAGE_ANCHOR_TYPE ||
                type == WebView.HitTestResult.ANCHOR_TYPE
            ) {
                val msg = Message.obtain(Handler(Looper.getMainLooper()) { m ->
                    val link = m.data.getString("url")?.takeIf { it.isNotBlank() } ?: extra
                    val src = m.data.getString("src")?.takeIf { it.isNotBlank() }
                        ?: if (type == WebView.HitTestResult.SRC_IMAGE_ANCHOR_TYPE) extra else null
                    val title = m.data.getString("title")?.takeIf { it.isNotBlank() }
                        ?: webView.title ?: "عنصر الصفحة"
                    if (!link.isNullOrBlank() || !src.isNullOrBlank()) {
                        showLongPressContextMenuDialog(link, src, title)
                    }
                    true
                })
                webView.requestFocusNodeHref(msg)
                return@setOnLongClickListener true
            }
            false
        }
    }

    private fun showLongPressContextMenuDialog(linkUrl: String?, imageUrl: String?, title: String) {
        val dialog = Dialog(this)
        dialog.setContentView(R.layout.dialog_context_menu)
        dialog.window?.apply {
            setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
            val widthPx = (resources.displayMetrics.widthPixels * 0.90f).toInt().coerceAtMost(
                (380f * resources.displayMetrics.density).toInt()
            )
            setLayout(widthPx, WindowManager.LayoutParams.WRAP_CONTENT)
        }

        val ivThumb = dialog.findViewById<ImageView>(R.id.ivCtxThumb)
        val tvTitle = dialog.findViewById<TextView>(R.id.tvCtxTitle)
        val tvUrl = dialog.findViewById<TextView>(R.id.tvCtxUrl)
        val btnClose = dialog.findViewById<ImageButton>(R.id.btnCtxClose)
        val linkSection = dialog.findViewById<View>(R.id.ctxLinkSection)
        val divider = dialog.findViewById<View>(R.id.ctxDivider)
        val imageSection = dialog.findViewById<View>(R.id.ctxImageSection)

        val displayUrl = linkUrl ?: imageUrl.orEmpty()
        tvTitle.text = title.ifBlank { "عنصر الصفحة" }
        tvUrl.text = displayUrl
        btnClose.setOnClickListener { dialog.dismiss() }

        val previewImg = imageUrl
        if (!previewImg.isNullOrBlank()) {
            ImageNetworkHelper.loadBitmap(previewImg, webView.url ?: displayUrl, 240) { bmp ->
                if (bmp != null) ivThumb.setImageBitmap(bmp)
            }
        }

        val hasLink = !linkUrl.isNullOrBlank()
        val hasImage = !imageUrl.isNullOrBlank()
        linkSection.visibility = if (hasLink) View.VISIBLE else View.GONE
        imageSection.visibility = if (hasImage) View.VISIBLE else View.GONE
        divider.visibility = if (hasLink && hasImage) View.VISIBLE else View.GONE

        if (hasLink) {
            val targetLink = linkUrl!!
            dialog.findViewById<TextView>(R.id.ctxOpenNewTab).setOnClickListener {
                dialog.dismiss()
                createNewTab(null, targetLink, false)
            }
            dialog.findViewById<TextView>(R.id.ctxOpenInGroup).setOnClickListener {
                dialog.dismiss()
                val gid = getActiveTab()?.groupId
                if (gid != null) {
                    createNewTab(gid, targetLink, false)
                } else {
                    val newGrp = BrowserTabGroupItem(
                        id = "grp_" + System.currentTimeMillis(),
                        name = "مجموعة \${tabsState.groups.size + 1}",
                        colorHex = "#3B82F6"
                    )
                    tabsState.groups.add(newGrp)
                    getActiveTab()?.groupId = newGrp.id
                    createNewTab(newGrp.id, targetLink, false)
                }
            }
            dialog.findViewById<TextView>(R.id.ctxOpenIncognito).setOnClickListener {
                dialog.dismiss()
                createNewTab(null, targetLink, true)
            }
            dialog.findViewById<TextView>(R.id.ctxPreviewPage).setOnClickListener {
                dialog.dismiss()
                AlertDialog.Builder(this)
                    .setTitle(title.ifBlank { "معاينة الصفحة" })
                    .setMessage(targetLink)
                    .setPositiveButton("فتح في تبويب") { _, _ -> createNewTab(null, targetLink, false) }
                    .setNegativeButton("إغلاق", null)
                    .show()
            }
            dialog.findViewById<TextView>(R.id.ctxCopyLink).setOnClickListener {
                dialog.dismiss()
                copyText("Ofoq Link", targetLink)
                Toast.makeText(this, "تم نسخ عنوان الرابط", Toast.LENGTH_SHORT).show()
            }
            dialog.findViewById<TextView>(R.id.ctxDownloadLink).setOnClickListener {
                dialog.dismiss()
                openGalleryForSingleOrCurrent(imageUrl ?: targetLink)
            }
            dialog.findViewById<TextView>(R.id.ctxShareLink).setOnClickListener {
                dialog.dismiss()
                val share = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_SUBJECT, title)
                    putExtra(Intent.EXTRA_TEXT, targetLink)
                }
                startActivity(Intent.createChooser(share, "مشاركة الرابط"))
            }
        }

        if (hasImage) {
            val targetImg = imageUrl!!
            dialog.findViewById<TextView>(R.id.ctxOpenImageTab).setOnClickListener {
                dialog.dismiss()
                createNewTab(getActiveTab()?.groupId, targetImg, false)
            }
            dialog.findViewById<TextView>(R.id.ctxPreviewImage).setOnClickListener {
                dialog.dismiss()
                AppSessionData.isLiveScanning = false
                AppSessionData.liveScanPct = 100
                AppSessionData.pendingImages = listOf(targetImg)
                AppSessionData.pendingPageUrl = webView.url ?: displayUrl
                AppSessionData.pendingPageTitle = title
                startActivity(Intent(this, GalleryActivity::class.java))
            }
            dialog.findViewById<TextView>(R.id.ctxCopyImage).setOnClickListener {
                dialog.dismiss()
                copyText("Ofoq Image", targetImg)
                Toast.makeText(this, "تم نسخ رابط الصورة", Toast.LENGTH_SHORT).show()
            }
            dialog.findViewById<TextView>(R.id.ctxDownloadImage).setOnClickListener {
                dialog.dismiss()
                val pageRef = webView.url ?: displayUrl
                Toast.makeText(this, "جاري تنزيل الصورة...", Toast.LENGTH_SHORT).show()
                contextWorker.execute {
                    val saved = ImageNetworkHelper.saveImageToDownloads(
                        this,
                        targetImg,
                        pageRef,
                        AppSettingsStore.getDefaultFormat(this)
                    )
                    runOnUiThread {
                        if (saved != null) {
                            Toast.makeText(this, "تم حفظ \$saved في Downloads/OfoqImages", Toast.LENGTH_LONG).show()
                        } else {
                            Toast.makeText(this, "تعذر تنزيل الصورة مباشرة، افتح المعرض", Toast.LENGTH_SHORT).show()
                        }
                    }
                }
            }
            dialog.findViewById<TextView>(R.id.ctxSearchLens).setOnClickListener {
                dialog.dismiss()
                val lensUrl = "https://lens.google.com/uploadbyurl?url=" + URLEncoder.encode(targetImg, "UTF-8")
                createNewTab(null, lensUrl, false)
            }
        }

        dialog.show()
    }

    private fun openGalleryForSingleOrCurrent(targetUrl: String) {
        if (targetUrl.startsWith("http")) {
            AppSessionData.isLiveScanning = false
            AppSessionData.liveScanPct = 100
            AppSessionData.pendingImages = (listOf(targetUrl) + detectedImages).distinct()
            AppSessionData.pendingPageUrl = webView.url ?: targetUrl
            AppSessionData.pendingPageTitle = webView.title ?: ""
            startActivity(Intent(this, GalleryActivity::class.java))
        }
    }
}
`,
};
