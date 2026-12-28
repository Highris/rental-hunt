import { useEffect, useRef, useState } from "react";

/**
 * Follows the phone's position while `active` is true.
 * Stops as soon as it turns false, to save battery.
 */
export function useWatchPosition(active) {
  const [position, setPosition] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | tracking | error
  const [error, setError] = useState(null);
  const watchId = useRef(null);

  useEffect(() => {
    if (!active) {
      if (watchId.current != null) {
        navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
      }
      setStatus("idle");
      return;
    }

    if (!navigator.geolocation) {
      setStatus("error");
      setError("This browser can't share your location.");
      return;
    }

    setStatus("loading");
    setError(null);

    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        setStatus("tracking");
        setError(null);
        setPosition({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          heading: pos.coords.heading,
          speed: pos.coords.speed,
        });
      },
      (err) => {
        setStatus("error");
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Location is blocked. Allow it in your browser settings to navigate."
            : "Couldn't find your location. Move somewhere with clearer sky and try again."
        );
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 }
    );

    return () => {
      if (watchId.current != null) {
        navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
      }
    };
  }, [active]);

  return { position, status, error };
}