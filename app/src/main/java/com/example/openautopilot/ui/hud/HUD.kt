package com.example.openautopilot.ui.hud

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.openautopilot.control.AutopilotState
import org.tensorflow.lite.task.vision.detector.Detection

@Composable
fun HUDOverlay(
    detections: List<Detection>,
    autopilotState: AutopilotState,
    imageWidth: Int,
    imageHeight: Int,
    modifier: Modifier = Modifier
) {
    Box(modifier = modifier.fillMaxSize()) {

        // Bounding Boxes Layer
        Canvas(modifier = Modifier.fillMaxSize()) {
            val canvasWidth = size.width
            val canvasHeight = size.height

            // Simple scaling - assuming FILL_CENTER or similar aspect ratio handling
            // This is an approximation. For production, use coordinate mapping from CameraX.
            val scaleX = canvasWidth / imageWidth
            val scaleY = canvasHeight / imageHeight
            // Use the larger scale to fill
            val scale = maxOf(scaleX, scaleY)

            // Center the crop
            val offsetX = (canvasWidth - imageWidth * scale) / 2
            val offsetY = (canvasHeight - imageHeight * scale) / 2

            detections.forEach { detection ->
                val box = detection.boundingBox
                val left = box.left * scale + offsetX
                val top = box.top * scale + offsetY
                val width = box.width() * scale
                val height = box.height() * scale

                drawRect(
                    color = Color.Green,
                    topLeft = Offset(left, top),
                    size = Size(width, height),
                    style = Stroke(width = 5f)
                )
            }
        }

        // Top Status Bar
        if (autopilotState.warning != null) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color.Red.copy(alpha = 0.8f))
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Warning, contentDescription = null, tint = Color.White)
                    Text(
                        text = autopilotState.warning,
                        color = Color.White,
                        fontWeight = FontWeight.Bold,
                        fontSize = 20.sp,
                        modifier = Modifier.padding(start = 8.dp)
                    )
                }
            }
        }

        // Bottom Dashboard
        Column(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(Color.Black.copy(alpha = 0.6f))
                .padding(24.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Speedometer
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = "${autopilotState.currentSpeed.toInt()}",
                        color = Color.White,
                        fontSize = 48.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "KM/H",
                        color = Color.Gray,
                        fontSize = 14.sp
                    )
                }

                // Steering Visualizer
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = "AUTOPILOT",
                        color = Color.Cyan,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 4.sp
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    // Simple steering bar
                    Box(
                        modifier = Modifier
                            .size(width = 200.dp, height = 10.dp)
                            .background(Color.DarkGray, RoundedCornerShape(5.dp))
                    ) {
                        // Center marker
                        Box(
                            modifier = Modifier
                                .align(Alignment.Center)
                                .size(width = 2.dp, height = 10.dp)
                                .background(Color.White)
                        )

                        // Steering Indicator
                        // Map -1..1 to alignment
                        val bias = autopilotState.steeringAngle // -1 to 1

                        Box(
                            modifier = Modifier
                                .align(Alignment.Center)
                                .offset(x = (bias * 100).dp) // simplistic offset
                                .size(20.dp)
                                .background(Color.Cyan, RoundedCornerShape(10.dp))
                        )
                    }
                }

                // Lead Car Status
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = if(autopilotState.leadVehicleDetected) "LOCKED" else "SCANNING",
                        color = if(autopilotState.leadVehicleDetected) Color.Green else Color.White,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold
                    )
                    if(autopilotState.leadVehicleDetected) {
                         Text(
                            text = "DIST: ${(autopilotState.leadVehicleDistance * 100).toInt()}%",
                            color = Color.Gray,
                            fontSize = 14.sp
                        )
                    }
                }
            }
        }
    }
}
