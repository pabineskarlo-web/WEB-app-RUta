export const firebaseConfig = Object.freeze({
  apiKey: "AIzaSyA4Qd8rvES8YbMhbE_8ot5rd66hbwEyfPg",
  authDomain: "ruta-2026-d3baf.firebaseapp.com",
  projectId: "ruta-2026-d3baf",
  storageBucket: "ruta-2026-d3baf.firebasestorage.app",
  messagingSenderId: "1026832757136",
  appId: "1:1026832757136:web:66381b144dc9977e844315",
});

export const recaptchaEnterpriseSiteKey = "6LcEJEMuAAAAAHIt5mBdbgTwC6JFcRRG2glBIvyy";

export function hasFirebaseAIConfiguration() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
    && recaptchaEnterpriseSiteKey.trim());
}
