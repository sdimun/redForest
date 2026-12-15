// Firebase console → Project settings → General → Your apps → Web app → SDK setup and configuration → Config.
// These values are not secret: the database is protected by database.rules.json.
export const firebaseConfig = {
  apiKey: "AIzaSyBTJHBdd9Mvz789S6_kW2Ihh3sYe7CzofY",
  authDomain: "redforest-boss-timerdb.firebaseapp.com",
  databaseURL: "https://redforest-boss-timerdb-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "redforest-boss-timerdb",
  storageBucket: "redforest-boss-timerdb.firebasestorage.app",
  messagingSenderId: "759543868897",
  appId: "1:759543868897:web:e534b55bb8ce5d292c76a0",
  measurementId: "G-0BV8BQY9QC"
};

// Group id. Must match the key under "secrets" in the database.
export const ROOM = "main";

// How many latest events each visit loads (keeps downloads small on the free plan).
export const HISTORY_LIMIT = 300