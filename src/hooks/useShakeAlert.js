// src/hooks/useShakeAlert.js
import { useEffect } from "react";

// Threshold for detecting shake (higher → less sensitive)
const SHAKE_THRESHOLD = 15;

export default function useShakeAlert(onShake) {
  useEffect(() => {
    let lastX = null;
    let lastY = null;
    let lastZ = null;

    function handleMotion(event) {
      const { x, y, z } = event.accelerationIncludingGravity;

      if (lastX !== null && lastY !== null && lastZ !== null) {
        const deltaX = Math.abs(x - lastX);
        const deltaY = Math.abs(y - lastY);
        const deltaZ = Math.abs(z - lastZ);

        if (deltaX + deltaY + deltaZ > SHAKE_THRESHOLD) {
          onShake(); // trigger your SOS alert
        }
      }

      lastX = x;
      lastY = y;
      lastZ = z;
    }

    window.addEventListener("devicemotion", handleMotion, true);
    return () => window.removeEventListener("devicemotion", handleMotion);
  }, [onShake]);
}
