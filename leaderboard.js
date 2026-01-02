// js/leaderboard.js
import { auth, db } from "./firebase.js";
import { signOut } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

// Elements
const logoutBtn = document.getElementById("logout-btn");
const leaderboardTableBody = document.querySelector("#leaderboard-table tbody");

// Logout
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});

// Helper: Get ISO week number
function getWeekNumber(date) {
  const tempDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayNum = tempDate.getUTCDay() || 7;
  tempDate.setUTCDate(tempDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tempDate.getUTCFullYear(),0,1));
  return Math.ceil((((tempDate - yearStart) / 86400000) + 1)/7);
}

// Render leaderboard
async function renderLeaderboard() {
  if (!auth.currentUser) return;

  const usersSnapshot = await getDocs(collection(db, "users"));
  const progressSnapshot = await getDocs(collection(db, "progress"));

  // Build user map: { uid: { username, profilePhotoURL } }
  const usersMap = {};
  usersSnapshot.forEach(doc => {
    const data = doc.data();
    usersMap[doc.id] = {
      username: data.username || data.email,
      profilePhotoURL: data.profilePhotoURL || "assets/default-avatar.png"
    };
  });

  // Get current week
  const now = new Date();
  const currentWeek = getWeekNumber(now);
  const currentYear = now.getFullYear();

  // Calculate weekly score per user
  const weeklyScores = {};

  progressSnapshot.forEach(doc => {
    const data = doc.data();
    const dateObj = new Date(data.date);
    const week = getWeekNumber(dateObj);
    const year = dateObj.getFullYear();

    if (week === currentWeek && year === currentYear) {
      if (!weeklyScores[data.userId]) weeklyScores[data.userId] = 0;
      weeklyScores[data.userId] += data.level || 1;
    }
  });

  // Ensure all users appear even if no progress (auto low score)
  Object.keys(usersMap).forEach(uid => {
    if (!weeklyScores[uid]) weeklyScores[uid] = 0; // 0 = no entries
  });

  // Sort by score descending
  const sortedUsers = Object.keys(weeklyScores).sort((a,b) => weeklyScores[b] - weeklyScores[a]);

  // Clear table
  leaderboardTableBody.innerHTML = "";

  // Populate table
  sortedUsers.forEach((uid, index) => {
    const tr = document.createElement("tr");
    if (uid === auth.currentUser.uid) tr.classList.add("highlight");

    const rankTd = document.createElement("td");
    rankTd.textContent = index + 1;

    const profileTd = document.createElement("td");
    const img = document.createElement("img");
    img.src = usersMap[uid].profilePhotoURL;
    img.classList.add("profile-pic");
    profileTd.appendChild(img);

    const usernameTd = document.createElement("td");
    usernameTd.textContent = usersMap[uid].username;

    const scoreTd = document.createElement("td");
    scoreTd.textContent = weeklyScores[uid];

    tr.appendChild(rankTd);
    tr.appendChild(profileTd);
    tr.appendChild(usernameTd);
    tr.appendChild(scoreTd);

    leaderboardTableBody.appendChild(tr);
  });
}

// Wait for auth
auth.onAuthStateChanged(user => {
  if (!user) {
    window.location.href = "index.html";
  } else {
    renderLeaderboard();
  }
});
