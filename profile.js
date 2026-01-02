// js/profile.js
import { auth, db } from "./firebase.js";
import { signOut } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

// Elements
const logoutBtn = document.getElementById("logout-btn");
const profilePic = document.getElementById("profile-pic");
const profileForm = document.getElementById("profile-form");
const usernameInput = document.getElementById("username");
const profileFile = document.getElementById("profile-file");
const statusMsg = document.getElementById("status-msg");

// Logout
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});

// ImgBB upload function
async function uploadImageToImgBB(file) {
  const API_KEY = '7a4357485dc65af8bbe234efb1c3803a'; // your ImgBB API key
  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${API_KEY}`, {
      method: 'POST',
      body: formData
    });
    const data = await response.json();
    if (data.success) return data.data.url;
    else throw new Error("ImgBB upload failed");
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Load current profile
async function loadProfile() {
  if (!auth.currentUser) return;

  const userDoc = doc(db, "users", auth.currentUser.uid);
  const docSnap = await getDoc(userDoc);
  if (docSnap.exists()) {
    const data = docSnap.data();
    usernameInput.value = data.username || "";
    profilePic.src = data.profilePhotoURL || "assets/default-avatar.png";
  }
}

// Save profile
profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!auth.currentUser) return;

  statusMsg.textContent = "Saving...";

  let profileURL = profilePic.src; // default to current
  if (profileFile.files.length > 0) {
    const file = profileFile.files[0];
    const uploadedURL = await uploadImageToImgBB(file);
    if (uploadedURL) profileURL = uploadedURL;
    else {
      statusMsg.textContent = "Image upload failed.";
      return;
    }
  }

  const userDoc = doc(db, "users", auth.currentUser.uid);
  await setDoc(userDoc, {
    username: usernameInput.value,
    profilePhotoURL: profileURL,
    email: auth.currentUser.email,
    createdAt: new Date()
  }, { merge: true });

  profilePic.src = profileURL;
  statusMsg.textContent = "Profile saved!";
});

// Wait for auth
auth.onAuthStateChanged(user => {
  if (!user) {
    window.location.href = "index.html";
  } else {
    loadProfile();
  }
});
