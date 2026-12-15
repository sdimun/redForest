// Firebase console → Project settings → General → Your apps → Web app → SDK setup and configuration → Config.
// These values are not secret: the database is protected by database.rules.json.
export const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  // Realtime Database → Data tab → the URL at the top (e.g. https://xyz-default-rtdb.europe-west1.firebasedatabase.app)
  databaseURL: "https://redforest-boss-timerdb-default-rtdb.europe-west1.firebasedatabase.app/",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};

// Group id. Must match the key under "secrets" in the database.
export const ROOM = "main";

// How many latest events each visit loads (keeps downloads small on the free plan).
export const HISTORY_LIMIT = 300;
