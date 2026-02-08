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
    private var bitmapBuffer: Bitmap? = null
    private var imageProcessor: ImageProcessor? = null
    private var lastRotation: Int = -1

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
        val tensorImage: TensorImage

        // Optimization: Try to reuse bitmapBuffer if the image format allows (RGBA_8888)
        // and avoid object allocation per frame.
        val planes = image.planes
        if (planes.size == 1 && planes[0].pixelStride == 4 && planes[0].rowStride == image.width * 4) {
            // Fast path: Copy buffer directly to reused bitmap
            if (bitmapBuffer == null || bitmapBuffer?.width != image.width || bitmapBuffer?.height != image.height) {
                bitmapBuffer = Bitmap.createBitmap(image.width, image.height, Bitmap.Config.ARGB_8888)
            }

            planes[0].buffer.rewind()
            bitmapBuffer?.copyPixelsFromBuffer(planes[0].buffer)

            // Apply rotation manually since we are bypassing toBitmap()
            // Rot90Op rotates counter-clockwise. rotationDegrees is clockwise rotation needed.
            // So we need to rotate -k times (or 4-k).
            val rotation = image.imageInfo.rotationDegrees
            if (imageProcessor == null || lastRotation != rotation) {
                val k = rotation / 90
                imageProcessor = ImageProcessor.Builder()
                    .add(Rot90Op(-k))
                    .build()
                lastRotation = rotation
            }

            tensorImage = imageProcessor!!.process(TensorImage.fromBitmap(bitmapBuffer))
        } else {
            // Slow path: Fallback to toBitmap() which handles YUV conversion and padding
            // CameraX ImageProxy.toBitmap() already applies the rotation defined in imageInfo.rotationDegrees
            val fallbackProcessor = ImageProcessor.Builder().build()
            tensorImage = fallbackProcessor.process(TensorImage.fromBitmap(image.toBitmap()))
        }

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
