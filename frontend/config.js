// Global SMARAN Configuration & Feature Flags
window.SMARAN_CONFIG = {
  API_BASE: (window.location && window.location.origin && !window.location.origin.includes("capacitor://") && !window.location.origin.includes("http://localhost")) ? window.location.origin : "http://127.0.0.1:5000",
  FEATURES: {
    guardianV2: localStorage.getItem("smaran_guardian_view") !== "classic",
    calmNotifications: true,
    neutralWording: true
  }
};
window.SMARAN_API = window.SMARAN_CONFIG.API_BASE;
