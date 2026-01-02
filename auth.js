// js/auth.js
import { auth } from "./firebase.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";

// Grab elements
const loginForm = document.getElementById("login-form");
const errorMessage = document.getElementById("error-message");

// Handle login form submit
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    // Sign in user
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    console.log("Logged in as:", user.email);

    // Redirect to dashboard
    window.location.href = "dashboard.html";
  } catch (error) {
    console.error(error);
    // Show friendly error message
    switch(error.code) {
      case "auth/user-not-found":
      case "auth/wrong-password":
        errorMessage.textContent = "Invalid email or password.";
        break;
      default:
        errorMessage.textContent = "Error: " + error.message;
    }
  }
});
