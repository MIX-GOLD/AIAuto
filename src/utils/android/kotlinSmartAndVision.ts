import type { AndroidSourceFile } from '../androidTemplateFiles';

export const ANDROID_SMART_AND_VISION_FILES: AndroidSourceFile[] = [
  {
    id: 'ofoq-smart-brain',
    filename: 'OfoqSmartBrain.kt',
    repoPath: 'app/src/main/java/com/ofoq/imagedownloader/OfoqSmartBrain.kt',
    language: 'kotlin',
    code: `package com.ofoq.imagedownloader

import android.net.Uri
import org.json.JSONObject

internal object OfoqSmartBrain {

    fun decide(action: String, factsJson: String): String {
        val facts = try {
            JSONObject(factsJson)
        } catch (_: Exception) {
            JSONObject()
        }

        val pageUrl = facts.optString("pageUrl")
        val uri = try { Uri.parse(pageUrl) } catch (_: Exception) { null }
        val host = uri?.host.orEmpty().lowercase()
        val scheme = uri?.scheme.orEmpty().lowercase()
        val onFreeimage = (scheme == "https" || scheme == "http") &&
            (host == "freeimage.host" || host.endsWith(".freeimage.host"))
        val expectedHost = facts.optString("expectedHost").trim().lowercase()
        val onExpectedHost = when (expectedHost) {
            "imgbb.com" -> (scheme == "https" || scheme == "http") &&
                (host == "imgbb.com" || host.endsWith(".imgbb.com"))
            "freeimage.host" -> onFreeimage
            else -> onFreeimage
        }

        val autoUpload = facts.optBoolean("autoUpload", false)
        val uploadStarted = facts.optBoolean("uploadStarted", false)
        val expected = facts.optInt("expectedCount", 0)
        val selected = facts.optInt("selectedCount", 0)
        val uploaded = facts.optInt("uploadedCount", 0)
        val retryCount = facts.optInt("retryCount", 0)
        val recoveryAttempts = facts.optInt("recoveryAttempts", 0)
        val candidateSource = facts.optString("candidateSource").trim()
        val albumDetected = facts.optBoolean("albumDetected", false)
        val clickObserved = facts.optBoolean("clickObserved", false)
        val buttonVisible = facts.optBoolean("buttonVisible", false)
        val buttonEnabled = facts.optBoolean("buttonEnabled", false)
        val nameFieldReady = facts.optBoolean("nameFieldReady", false)

        fun result(allow: Boolean, message: String): String =
            JSONObject()
                .put("allow", allow)
                .put("action", action)
                .put("message", message)
                .toString()

        if (action == "recover_upload_host") {
            if (!autoUpload) {
                return result(false, "لا توجد دفعة رفع نشطة؛ لن ينقل العقل الذكي التبويب.")
            }
            if (onExpectedHost) {
                return result(false, "الصفحة الحالية هي موقع الصور المطلوب بالفعل؛ لا حاجة لفتح تبويب آخر.")
            }
            if (recoveryAttempts >= 2) {
                return result(
                    false,
                    "تكرر استبدال تبويب الرفع مرتين؛ أوقفنا الاسترجاع التلقائي لحماية الدفعة. افتح موقع الصور يدويًا أو اضغط إيقاف."
                )
            }
            val foundFrom = candidateSource.ifBlank { "السجلات" }
            val loadedHostLabel = host.ifBlank { "صفحة أخرى" }
            val targetHostLabel = expectedHost.ifBlank { "freeimage.host" }
            return result(
                true,
                "اكتشف Ofoq Smart Brain تحميل ($loadedHostLabel) مكان ($targetHostLabel)؛ تم البحث في $foundFrom وسيفتح تبويبًا آخر لاستكمال الرفع."
            )
        }

        if (!onFreeimage) {
            return result(false, "العقل الذكي أوقف المحاولة لأن الصفحة الحالية ليست Freeimage.")
        }
        if (!autoUpload) {
            return result(false, "الرفع التلقائي غير مفعّل؛ لن ينفّذ العقل الذكي أي ضغطة إضافية.")
        }

        return when (action) {
            "retry_upload_click" -> when {
                uploadStarted -> result(
                    false,
                    "الموقع استقبل أمر الرفع بالفعل؛ لن نضغط مرة ثانية حتى لا نكرر رفع الصور."
                )
                expected <= 0 || selected != expected -> result(
                    false,
                    "عدد الملفات المختارة لا يطابق الدفعة المطلوبة؛ أوقفنا إعادة المحاولة لحماية الصور."
                )
                !buttonVisible || !buttonEnabled -> result(
                    false,
                    "زر الرفع غير ظاهر أو غير مفعّل؛ لن نضغط على عنصر غير مؤكد."
                )
                retryCount >= 1 -> result(
                    false,
                    "تمت تجربة تصحيح آمنة واحدة ولم تنجح؛ أوقفنا الضغط التلقائي."
                )
                else -> result(
                    true,
                    "العقل الذكي لاحظ أن ضغطة الرفع لم تصل إلى الصفحة. سيفحص الزر ويعيد المحاولة مرة واحدة فقط."
                )
            }

            "retry_album_click" -> when {
                albumDetected -> result(
                    false,
                    "تم اكتشاف صفحة ألبوم؛ لن نكرر أمر إنشاء الألبوم."
                )
                expected <= 0 || uploaded != expected -> result(
                    false,
                    "لم يتم تأكيد كل صور الدفعة؛ لن يحاول العقل الذكي إنشاء ألبوم ناقص."
                )
                !nameFieldReady || !buttonVisible || !buttonEnabled -> result(
                    false,
                    "خانة اسم الألبوم أو زر الإنشاء غير جاهز؛ لن ينفّذ العقل الذكي ضغطة غير مؤكدة."
                )
                clickObserved -> result(
                    false,
                    "الموقع استقبل ضغطة إنشاء الألبوم؛ سننتظر النتيجة بدل تكرارها."
                )
                retryCount >= 1 -> result(
                    false,
                    "تعذر إرسال ضغطة إنشاء الألبوم بعد محاولة تصحيح واحدة؛ أوقفنا المحاولة لتجنب إنشاء ألبومات مكررة."
                )
                else -> result(
                    true,
                    "العقل الذكي لاحظ أن ضغطة إنشاء الألبوم لم تصل إلى الصفحة. سيتحقق من البيانات ويعيد المحاولة مرة واحدة فقط."
                )
            }

            else -> result(false, "لا توجد قاعدة تصحيح آمنة لهذا الإجراء؛ أوقفنا التنفيذ بدل التخمين.")
        }
    }
}
`,
  },
  {
    id: 'pixiv-visual-analyzer',
    filename: 'PixivVisualAnalyzer.kt',
    repoPath: 'app/src/main/java/com/ofoq/imagedownloader/PixivVisualAnalyzer.kt',
    language: 'kotlin',
    code: `package com.ofoq.imagedownloader

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.label.ImageLabeler
import com.google.mlkit.vision.label.ImageLabeling
import com.google.mlkit.vision.label.defaults.ImageLabelerOptions
import java.util.Locale
import java.util.concurrent.TimeUnit

data class PixivVisualLabelScore(
    val text: String,
    val imageCount: Int,
    val averageConfidence: Float
)

data class PixivVisualAnalysisResult(
    val requestedCount: Int,
    val analyzedCount: Int,
    val failedCount: Int,
    val labels: List<PixivVisualLabelScore>
)

object PixivVisualAnalyzer {
    private data class MutableScore(
        var images: Int = 0,
        var confidenceTotal: Float = 0f
    )

    fun analyze(
        context: Context,
        imageUrls: List<String>,
        sourcePageUrl: String,
        onProgress: (finished: Int, total: Int, currentUrl: String) -> Unit
    ): PixivVisualAnalysisResult {
        val urls = imageUrls.filter { it.startsWith("http://") || it.startsWith("https://") }.distinct()
        if (urls.isEmpty()) return PixivVisualAnalysisResult(0, 0, 0, emptyList())

        val stats = linkedMapOf<String, MutableScore>()
        var analyzedCount = 0
        var failedCount = 0
        val labeler: ImageLabeler = ImageLabeling.getClient(
            ImageLabelerOptions.Builder()
                .setConfidenceThreshold(0.35f)
                .build()
        )

        try {
            urls.forEachIndexed { index, imageUrl ->
                var bitmap: Bitmap? = null
                try {
                    val fetched = ImageNetworkHelper.fetchBytes(imageUrl, sourcePageUrl)
                        ?: throw IllegalStateException("image download failed")

                    if (fetched.first.isEmpty() || fetched.first.size > 35 * 1024 * 1024) {
                        throw IllegalStateException("image size is invalid or too large")
                    }

                    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                    BitmapFactory.decodeByteArray(fetched.first, 0, fetched.first.size, bounds)
                    if (bounds.outWidth <= 0 || bounds.outHeight <= 0) {
                        throw IllegalStateException("image could not be decoded")
                    }

                    var sample = 1
                    while (bounds.outWidth / sample > 720 || bounds.outHeight / sample > 720) {
                        sample *= 2
                    }
                    bitmap = BitmapFactory.decodeByteArray(
                        fetched.first,
                        0,
                        fetched.first.size,
                        BitmapFactory.Options().apply {
                            inSampleSize = sample
                            inPreferredConfig = Bitmap.Config.RGB_565
                        }
                    ) ?: throw IllegalStateException("bitmap decode failed")

                    val input = InputImage.fromBitmap(bitmap, 0)
                    val labels = Tasks.await(labeler.process(input), 35, TimeUnit.SECONDS)

                    val labelsForThisImage = labels
                        .filter { it.text.isNotBlank() && it.confidence >= 0.35f }
                        .distinctBy { it.text.trim().lowercase(Locale.US) }

                    if (labelsForThisImage.isEmpty()) {
                        failedCount++
                    } else {
                        analyzedCount++
                        labelsForThisImage.forEach { label ->
                            val key = label.text.trim().lowercase(Locale.US)
                            val score = stats.getOrPut(key) { MutableScore() }
                            score.images++
                            score.confidenceTotal += label.confidence
                        }
                    }
                } catch (_: Exception) {
                    failedCount++
                } finally {
                    bitmap?.recycle()
                    onProgress(index + 1, urls.size, imageUrl)
                }
            }
        } finally {
            try { labeler.close() } catch (_: Exception) {}
        }

        val sorted = stats.map { (label, score) ->
            PixivVisualLabelScore(
                text = label,
                imageCount = score.images,
                averageConfidence = if (score.images > 0) score.confidenceTotal / score.images else 0f
            )
        }.sortedWith(
            compareByDescending<PixivVisualLabelScore> { it.imageCount }
                .thenByDescending { it.averageConfidence }
        )

        return PixivVisualAnalysisResult(
            requestedCount = urls.size,
            analyzedCount = analyzedCount,
            failedCount = failedCount,
            labels = sorted
        )
    }

    fun buildSuggestedTitle(
        labels: List<PixivVisualLabelScore>,
        fallbackTitle: String
    ): String {
        val generic = setOf(
            "art", "artwork", "illustration", "drawing", "painting", "visual arts",
            "cartoon", "anime", "manga", "comic book", "comics", "fiction",
            "fictional character", "character", "person", "people", "human",
            "face", "photography", "image", "graphics"
        )
        val meaningful = labels
            .filter { it.text !in generic && it.text.length in 2..32 }
            .take(3)
            .map { it.text.replace(Regex("\\\\s+"), " ").trim() }

        val style = labels.firstOrNull {
            it.text in setOf("anime", "manga", "cartoon", "comic book", "illustration")
        }?.text

        if (meaningful.isEmpty()) {
            return fallbackTitle.replace(Regex("\\\\s+"), " ").trim().take(80)
        }

        val subject = meaningful.joinToString(" + ") { word ->
            word.split(" ").joinToString(" ") { part ->
                part.replaceFirstChar { if (it.isLowerCase()) it.titlecase(Locale.US) else it.toString() }
            }
        }
        val stylePrefix = when (style) {
            "anime", "manga" -> "Anime"
            "cartoon", "comic book" -> "Illustrated"
            "illustration" -> "Illustration"
            else -> ""
        }
        val result = if (stylePrefix.isNotBlank()) "$stylePrefix — $subject" else subject
        return result.take(80)
    }

    fun toKeyboardSafeTitle(title: String): String {
        val ascii = title.lowercase(Locale.US)
            .replace(Regex("[^a-z0-9 ]+"), " ")
            .replace(Regex("\\\\s+"), " ")
            .trim()
            .take(52)
        return ascii.ifBlank { "pixiv collection" }
    }
}
`,
  },
];
