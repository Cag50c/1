package com.example.openautopilot

import android.Manifest
import android.os.Bundle
import android.util.Log
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import com.example.openautopilot.control.AutopilotState
import com.example.openautopilot.control.SimulatedVehicle
import com.example.openautopilot.control.VehicleController
import com.example.openautopilot.ui.camera.CameraPreview
import com.example.openautopilot.ui.hud.HUDOverlay
import com.example.openautopilot.ui.theme.OpenAutopilotTheme
import com.example.openautopilot.vision.ObjectDetectorHelper
import com.google.accompanist.permissions.ExperimentalPermissionsApi
import com.google.accompanist.permissions.isGranted
import com.google.accompanist.permissions.rememberPermissionState
import org.tensorflow.lite.task.vision.detector.Detection

class MainActivity : ComponentActivity(), ObjectDetectorHelper.DetectorListener {

    private lateinit var objectDetectorHelper: ObjectDetectorHelper
    private val simulatedVehicle = SimulatedVehicle()
    private val vehicleController = VehicleController(simulatedVehicle)
    private var lastFrameTime = 0L

    // State holders
    private var currentDetections by mutableStateOf<List<Detection>>(emptyList())
    private var currentAutopilotState by mutableStateOf(AutopilotState())
    private var imageWidth by mutableStateOf(640)
    private var imageHeight by mutableStateOf(480)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Keep screen on
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        objectDetectorHelper = ObjectDetectorHelper(
            context = this,
            objectDetectorListener = this
        )

        setContent {
            OpenAutopilotTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    AutopilotScreen()
                }
            }
        }
    }

    @OptIn(ExperimentalPermissionsApi::class)
    @Composable
    fun AutopilotScreen() {
        val cameraPermissionState = rememberPermissionState(Manifest.permission.CAMERA)

        if (cameraPermissionState.status.isGranted) {
            Box(modifier = Modifier.fillMaxSize()) {
                CameraPreview(
                    modifier = Modifier.fillMaxSize(),
                    imageAnalyzer = { imageProxy ->
                        objectDetectorHelper.detect(imageProxy)
                        imageProxy.close()
                    }
                )

                HUDOverlay(
                    detections = currentDetections,
                    autopilotState = currentAutopilotState,
                    imageWidth = imageWidth,
                    imageHeight = imageHeight
                )
            }
        } else {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text(text = "Camera permission is required for Autopilot.")
                LaunchedEffect(Unit) {
                    cameraPermissionState.launchPermissionRequest()
                }
            }
        }
    }

    override fun onError(error: String) {
        Log.e("MainActivity", error)
    }

    override fun onResults(
        results: MutableList<Detection>?,
        inferenceTime: Long,
        imageHeight: Int,
        imageWidth: Int
    ) {
        // Update State on UI Thread
        runOnUiThread {
            this.currentDetections = results ?: emptyList()
            this.imageHeight = imageHeight
            this.imageWidth = imageWidth

            // Calculate time delta for smooth physics simulation
            val currentTime = System.currentTimeMillis()
            if (lastFrameTime > 0) {
                val deltaTime = (currentTime - lastFrameTime) / 1000f
                simulatedVehicle.update(deltaTime)
            }
            lastFrameTime = currentTime

            // Run Control Logic
            this.currentAutopilotState = vehicleController.update(
                this.currentDetections,
                imageWidth,
                imageHeight
            )
        }
    }
}
