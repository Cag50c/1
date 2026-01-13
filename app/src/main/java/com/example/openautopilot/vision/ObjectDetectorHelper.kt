package com.example.openautopilot.vision

import android.content.Context
import android.graphics.Bitmap
import android.os.SystemClock
import android.util.Log
import androidx.camera.core.ImageProxy
import org.tensorflow.lite.gpu.CompatibilityList
import org.tensorflow.lite.support.image.ImageProcessor
import org.tensorflow.lite.support.image.TensorImage
import org.tensorflow.lite.support.image.ops.Rot90Op
import org.tensorflow.lite.task.core.BaseOptions
import org.tensorflow.lite.task.vision.detector.Detection
import org.tensorflow.lite.task.vision.detector.ObjectDetector

class ObjectDetectorHelper(
    private val context: Context,
    private val threshold: Float = 0.5f,
    private val numThreads: Int = 2,
    private val maxResults: Int = 3,
    private val objectDetectorListener: DetectorListener?
) {

    private var objectDetector: ObjectDetector? = null

    init {
        setupObjectDetector()
    }

    private fun setupObjectDetector() {
        val optionsBuilder = ObjectDetector.ObjectDetectorOptions.builder()
            .setScoreThreshold(threshold)
            .setMaxResults(maxResults)

        val baseOptionsBuilder = BaseOptions.builder().setNumThreads(numThreads)

        // Use GPU if available
        if (CompatibilityList().isDelegateSupportedOnThisDevice) {
            baseOptionsBuilder.useGpu()
        }

        optionsBuilder.setBaseOptions(baseOptionsBuilder.build())

        try {
            objectDetector = ObjectDetector.createFromFileAndOptions(
                context,
                "mobilenet_v1.tflite",
                optionsBuilder.build()
            )
        } catch (e: IllegalStateException) {
            objectDetectorListener?.onError("Object detector failed to initialize. See error logs for details")
            Log.e("ObjectDetectorHelper", "TFLite failed to load model with error: " + e.message)
        }
    }

    fun detect(image: ImageProxy) {
        if (objectDetector == null) {
            setupObjectDetector()
        }

        val inferenceTime = SystemClock.uptimeMillis()

        // Create ImageProcessor (Rotation is handled by toBitmap(), so we just need simple processing if any)
        val imageProcessor = ImageProcessor.Builder()
            .build()

        // Preprocess the image and convert it into a TensorImage for detection.
        // CameraX ImageProxy.toBitmap() already applies the rotation defined in imageInfo.rotationDegrees
        val tensorImage = imageProcessor.process(TensorImage.fromBitmap(image.toBitmap()))

        val results = objectDetector?.detect(tensorImage)
        val inferenceTimeMs = SystemClock.uptimeMillis() - inferenceTime

        objectDetectorListener?.onResults(
            results,
            inferenceTimeMs,
            tensorImage.height,
            tensorImage.width
        )
    }

    interface DetectorListener {
        fun onError(error: String)
        fun onResults(
            results: MutableList<Detection>?,
            inferenceTime: Long,
            imageHeight: Int,
            imageWidth: Int
        )
    }
}
