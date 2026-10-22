// Utility to load and manage the Google Maps JavaScript API seamlessly across HomeFast

let loadPromise = null;

export function getGoogleMapsApiKey() {
  if (typeof window === "undefined") return "";
  return (
    (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_GOOGLE_MAPS_API_KEY) ||
    window.GOOGLE_MAPS_API_KEY ||
    (typeof localStorage !== "undefined" ? localStorage.getItem("google_maps_api_key") : "") ||
    ""
  );
}

export function isGoogleMapsReady() {
  return (
    typeof window !== "undefined" &&
    !!(window.google && window.google.maps && window.google.maps.Map)
  );
}

export function loadGoogleMaps(customKey) {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window is not available"));
  }

  // Already loaded and active
  if (isGoogleMapsReady()) {
    return Promise.resolve(window.google.maps);
  }

  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = new Promise((resolve, reject) => {
    // Re-check
    if (isGoogleMapsReady()) {
      return resolve(window.google.maps);
    }

    const key = customKey || getGoogleMapsApiKey();

    // Check if script element is already inserted in DOM
    const existing = document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]');
    if (existing) {
      if (isGoogleMapsReady()) {
        return resolve(window.google.maps);
      }
      const handleReady = () => {
        window.removeEventListener("google-maps-ready", handleReady);
        if (isGoogleMapsReady()) {
          resolve(window.google.maps);
        } else {
          resolve(window.google ? window.google.maps : null);
        }
      };
      window.addEventListener("google-maps-ready", handleReady);

      // Fallback check in case the event fired before listener
      const pollTimer = setInterval(() => {
        if (isGoogleMapsReady()) {
          clearInterval(pollTimer);
          window.removeEventListener("google-maps-ready", handleReady);
          resolve(window.google.maps);
        }
      }, 200);

      setTimeout(() => {
        clearInterval(pollTimer);
        window.removeEventListener("google-maps-ready", handleReady);
        if (isGoogleMapsReady()) {
          resolve(window.google.maps);
        } else {
          // Resolve with null so caller can gracefully use fallback without unhandled exception
          resolve(null);
        }
      }, 5000);
      return;
    }

    // Insert new script
    const callbackName = "__hfGoogleMapsInit_" + Math.random().toString(36).substring(2, 9);
    window[callbackName] = () => {
      try {
        delete window[callbackName];
      } catch (e) {
        window[callbackName] = undefined;
      }
      window.__googleMapsReady = true;
      window.dispatchEvent(new Event("google-maps-ready"));
      if (isGoogleMapsReady()) {
        resolve(window.google.maps);
      } else {
        resolve(window.google?.maps || null);
      }
    };

    const script = document.createElement("script");
    script.id = "hf-google-maps-api";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places,geometry&callback=${callbackName}&loading=async`;
    script.async = true;
    script.defer = true;
    script.onerror = (err) => {
      console.warn("[HomeFast] Google Maps JS API script failed to load:", err);
      // Resolve null so app falls back to interactive tiles gracefully
      resolve(null);
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}
