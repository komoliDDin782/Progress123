// js/firebase.js

// Import the functions we need from Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCBWFJ8O0Q--fPq4Px63tV2x6UPtKR7Wpc",
  authDomain: "progress-2534b.firebaseapp.com",
  projectId: "progress-2534b",
  storageBucket: "progress-2534b.appspot.com",
  messagingSenderId: "892481503768",
  appId: "1:892481503768:web:e1fcd4403976176bca396d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Get Firebase Auth and Firestore instances
const auth = getAuth(app);
const db = getFirestore(app);

// Export for use in other JS files
export { auth, db };
