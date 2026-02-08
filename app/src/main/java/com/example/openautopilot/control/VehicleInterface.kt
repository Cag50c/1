package com.example.openautopilot.control

interface VehicleInterface {
    val currentSpeed: Float
    fun setSteering(angle: Float)
    fun setAcceleration(level: Float)
    fun update(deltaTime: Float)
}
