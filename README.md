# OpenAutopilot Android

Este proyecto es una prueba de concepto (PoC) de un sistema de piloto automático similar a Tesla, construido para Android utilizando tecnologías modernas.

**ADVERTENCIA:** Este software es solo para fines educativos y de simulación. NO lo utilice para controlar un vehículo real.

## Tecnologías Utilizadas

*   **Lenguaje:** Kotlin
*   **UI:** Jetpack Compose (Material3)
*   **Cámara:** CameraX
*   **Visión por Computadora:** TensorFlow Lite (Object Detection)
*   **Arquitectura:** MVVM-like

## Características

1.  **Visión Artificial:** Detecta vehículos y obstáculos utilizando la cámara del dispositivo y un modelo MobileNet.
2.  **Lógica de Control Simulada:**
    *   **Control de Crucero Adaptativo (ACC):** Ajusta la velocidad en función de la distancia con el vehículo de delante.
    *   **Mantenimiento de Carril (LKAS):** Calcula el ángulo de dirección para seguir al vehículo líder o mantenerse centrado (simulado).
3.  **HUD (Head-Up Display):** Visualización en tiempo real de:
    *   Feed de la cámara.
    *   Cajas delimitadoras de objetos detectados.
    *   Velocímetro y volante visual.
    *   Alertas de colisión.

## Configuración y Ejecución

### 1. Requisitos Previos
*   Android Studio Iguana o superior.
*   Android SDK (API 34).
*   Dispositivo Android físico (El emulador no soporta cámara eficientemente).

### 2. Configurar SDK
Crea un archivo `local.properties` en la raíz del proyecto si no existe, y apunta a tu instalación del SDK:
```properties
sdk.dir=/Users/tu_usuario/Library/Android/sdk
```
(En Windows: `C:\\Users\\tu_usuario\\AppData\\Local\\Android\\Sdk`)

### 3. Modelo TensorFlow Lite
El proyecto espera un modelo de detección de objetos en `app/src/main/assets/mobilenet_v1.tflite`.
Se ha creado un archivo placeholder. Para que la detección funcione realmente:
1.  Descarga un modelo `.tflite` (e.g., SSD MobileNet V1 de TensorFlow Hub).
2.  Renómbralo a `mobilenet_v1.tflite`.
3.  Reemplaza el archivo en `app/src/main/assets/`.

### 4. Compilar y Ejecutar
Abre el proyecto en Android Studio y ejecuta `Run 'app'`.

## Estructura del Código

*   **`com.example.openautopilot`**:
    *   `MainActivity.kt`: Punto de entrada y orquestador.
    *   `vision/ObjectDetectorHelper.kt`: Manejo de CameraX y TensorFlow Lite.
    *   `control/VehicleController.kt`: "Cerebro" del autopilot.
    *   `ui/hud/HUD.kt`: Interfaz gráfica sobrepuesta.
    *   `ui/camera/CameraPreview.kt`: Vista de cámara composable.
