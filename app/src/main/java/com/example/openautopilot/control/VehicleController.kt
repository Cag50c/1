package com.example.openautopilot.control

import org.tensorflow.lite.task.vision.detector.Detection
import kotlin.math.abs

data class AutopilotState(
    val targetSpeed: Float = 0f,
    val currentSpeed: Float = 0f,
    val steeringAngle: Float = 0f, // -1.0 (Left) to 1.0 (Right)
    val leadVehicleDetected: Boolean = false,
    val leadVehicleDistance: Float = -1f, // Normalized 0.0 (Touch) to 1.0 (Far)
    val warning: String? = null
)

class VehicleController {

    companion object {
        private val TARGET_VEHICLES = listOf("car", "truck", "bus", "vehicle")
    }

    private var currentSpeed = 0f
    private val maxSpeed = 100f // km/h (simulated)
    private val timeStep = 0.1f // seconds (simulated loop time)

    fun update(
        detections: List<Detection>,
        imageWidth: Int,
        imageHeight: Int
    ): AutopilotState {

        // 1. Perception Analysis
        val leadCar = findLeadVehicle(detections, imageWidth, imageHeight)

        // 2. Control Logic
        var steeringCmd = 0f
        var accelCmd = 0f
        var warning: String? = null
        var distance = -1f

        if (leadCar != null) {
            val box = leadCar.boundingBox
            val boxCenter = box.centerX()
            val imageCenter = imageWidth / 2f

            // Calculate deviation from center (-1 to 1)
            val deviation = (boxCenter - imageCenter) / (imageWidth / 2f)

            // Steering: simple P-controller to follow the car
            steeringCmd = deviation * 0.8f

            // Distance estimation (Basic: larger height = closer)
            // Normalized: 0.0 (Far) to 1.0 (Very Close)
            val normalizedHeight = box.height() / imageHeight
            distance = 1.0f - normalizedHeight

            // Adaptive Cruise Control Logic
            if (normalizedHeight > 0.5f) { // Too close!
                accelCmd = -1.0f // Brake
                warning = "BRAKE! Obstacle Ahead"
            } else if (normalizedHeight > 0.3f) {
                accelCmd = -0.2f // Coast/Slow down
            } else {
                accelCmd = 0.1f // Accelerate
            }
        } else {
            // No car detected - Lane Keep assist (Simulated: Stay straight)
            steeringCmd = 0f
            accelCmd = 0.05f // Slow acceleration to cruise speed

            if (currentSpeed > 60f) {
                accelCmd = 0f // Maintain speed
            }
        }

        // 3. Physics Simulation (Update state)
        currentSpeed += accelCmd * 10f * timeStep // Arbitrary physics
        currentSpeed = currentSpeed.coerceIn(0f, maxSpeed)

        // Clamp steering
        steeringCmd = steeringCmd.coerceIn(-1f, 1f)

        return AutopilotState(
            targetSpeed = if (leadCar != null) currentSpeed else 60f,
            currentSpeed = currentSpeed,
            steeringAngle = steeringCmd,
            leadVehicleDetected = leadCar != null,
            leadVehicleDistance = distance,
            warning = warning
        )
    }

    private fun findLeadVehicle(detections: List<Detection>, width: Int, height: Int): Detection? {
        // Filter for vehicles
        val vehicles = detections.filter { detection ->
            detection.categories.any {
                it.label.lowercase() in TARGET_VEHICLES
            }
        }

        // Find the one closest to the center bottom of the screen (most relevant)
        // Heuristic: Largest bounding box usually means closest.
        return vehicles.maxByOrNull { it.boundingBox.width() * it.boundingBox.height() }
    }
}
