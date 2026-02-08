package com.example.openautopilot.control

import kotlin.math.abs

class SimulatedVehicle : VehicleInterface {

    override var currentSpeed: Float = 0f
        private set

    private var steeringAngle: Float = 0f
    private var accelerationLevel: Float = 0f

    // Physics constants
    private val maxSpeed = 100f // km/h
    private val accelerationFactor = 10f // km/h per second per unit of acceleration
    private val brakingFactor = 30f // Stronger braking
    private val friction = 5f // Natural slowdown when coasting (km/h per second)

    override fun setSteering(angle: Float) {
        steeringAngle = angle.coerceIn(-1f, 1f)
    }

    override fun setAcceleration(level: Float) {
        accelerationLevel = level.coerceIn(-1f, 1f)
    }

    override fun update(deltaTime: Float) {
        var deltaSpeed = 0f

        if (accelerationLevel > 0) {
            // Accelerating
            deltaSpeed = accelerationLevel * accelerationFactor * deltaTime
        } else {
            // Braking or Coasting (accelerationLevel <= 0)
            // If braking (negative acceleration), apply braking factor
            // If coasting (0 acceleration), apply friction

            // Combine braking and friction
            val deceleration = if (accelerationLevel < 0) {
                abs(accelerationLevel) * brakingFactor
            } else {
                friction
            }

            if (currentSpeed > 0) {
                deltaSpeed = -deceleration * deltaTime
                // prevent overshoot below 0
                if (currentSpeed + deltaSpeed < 0) {
                    deltaSpeed = -currentSpeed
                }
            }
        }

        currentSpeed += deltaSpeed
        currentSpeed = currentSpeed.coerceIn(0f, maxSpeed)
    }
}
