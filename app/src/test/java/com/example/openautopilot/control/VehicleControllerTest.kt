package com.example.openautopilot.control

import org.junit.Assert.assertEquals
import org.junit.Test
import org.tensorflow.lite.task.vision.detector.Detection

class VehicleControllerTest {

    class FakeVehicle : VehicleInterface {
        override var currentSpeed: Float = 0f
        var lastSteering: Float = 0f
        var lastAccel: Float = 0f
        var updateCalledWith: Float? = null

        override fun setSteering(angle: Float) {
            lastSteering = angle
        }

        override fun setAcceleration(level: Float) {
            lastAccel = level
        }

        override fun update(deltaTime: Float) {
            updateCalledWith = deltaTime
        }
    }

    @Test
    fun testUpdate_NoDetections_LaneKeep() {
        val vehicle = FakeVehicle()
        val controller = VehicleController(vehicle)

        // No detections
        val state = controller.update(emptyList(), 640, 480)

        // Expect steering 0 (Lane Keep simulated)
        assertEquals(0f, state.steeringAngle, 0.01f)
        assertEquals(0f, vehicle.lastSteering, 0.01f)

        // Expect accel > 0 to maintain speed (since speed is 0)
        // In code: accelCmd = 0.05f
        assertEquals(0.05f, vehicle.lastAccel, 0.01f)
    }
}
