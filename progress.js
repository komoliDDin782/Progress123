// js/progress.js
import { auth, db } from "./firebase.js";
import { signOut } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  setDoc
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

/* ------------------------
   Elements
------------------------ */
const logoutBtn  = document.getElementById("logout-btn");
const levelBtns  = document.querySelectorAll(".level-btn");
const statusMsg  = document.getElementById("status-msg");
const heatmapDiv = document.getElementById("heatmap");

const progressRef = collection(db, "progress");

const LEVEL_COLORS = {
  1: "#ebedf0",
  2: "#9be9a8",
  3: "#40c463",
  4: "#30a14e",
  5: "#216e39"
};

/* ------------------------
   Logout
------------------------ */
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});

/* ------------------------
   Time Helpers (FIXED)
------------------------ */

// Format date safely (no timezone jump)
function formatDateLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Correct Uzbekistan time (UTC → UTC+5)
function getTodayUZT() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + 5 * 60 * 60 * 1000);
}

let today    = getTodayUZT();
let todayStr = formatDateLocal(today);

/* ------------------------
   Progress Add / Update
------------------------ */
levelBtns.forEach(btn => {
  btn.addEventListener("click", async () => {
    const user = auth.currentUser;
    if (!user) return;

    const level  = Number(btn.dataset.level);
    const userId = user.uid;

    try {
      const q = query(
        progressRef,
        where("userId", "==", userId),
        where("date", "==", todayStr)
      );

      const snapshot = await getDocs(q);
      const data = {
        userId,
        date: todayStr,
        level,
        timestamp: new Date()
      };

      if (snapshot.empty) {
        await addDoc(progressRef, data);
      } else {
        await setDoc(doc(progressRef, snapshot.docs[0].id), data);
      }
      updateTodayCell(level);
      renderHeatmap();

    } catch (err) {
      console.error(err);
      statusMsg.textContent = "Error saving progress.";
    }
  });
});

/* ------------------------
   Date Helpers
------------------------ */
function getDatesForMonth(year, month) {
  const days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: days }, (_, i) =>
    formatDateLocal(new Date(year, month, i + 1))
  );
}

/* ------------------------
   Render Heatmap
------------------------ */
async function renderHeatmap() {
  const user = auth.currentUser;
  if (!user) return;

  heatmapDiv.innerHTML = "";

  const q = query(progressRef, where("userId", "==", user.uid));
  const snapshot = await getDocs(q);

  const progressMap = {};
  const monthsSet = new Set();

  snapshot.forEach(d => {
    const { date, level } = d.data();
    progressMap[date] = level;

    const [y, m] = date.split("-").map(Number);
    monthsSet.add(`${y}-${m}`);
  });

  const months = [...monthsSet]
    .sort((a, b) => b.localeCompare(a))
    .slice(0, 6);

  const fragment = document.createDocumentFragment();

  months.forEach(key => {
    const [year, month] = key.split("-").map(Number);

    const label = document.createElement("div");
    label.textContent = new Date(year, month - 1)
      .toLocaleString("en-US", { month: "long" });
    label.style.margin = "15px 0 5px";
    label.style.fontWeight = "bold";

    const container = document.createElement("div");
    container.style.display = "flex";
    container.style.flexWrap = "wrap";
    container.style.gap = "3px";

    getDatesForMonth(year, month - 1).forEach(dateStr => {
      const cell  = document.createElement("div");
      const level = progressMap[dateStr] || 1;

      cell.className = "heatmap-cell";
      cell.dataset.date = dateStr;
      cell.style.background = LEVEL_COLORS[level];

      if (dateStr === todayStr) {
        cell.style.outline = "2px solid red";
        cell.style.outlineOffset = "1px";
      }

      container.appendChild(cell);
    });

    fragment.prepend(container);
    fragment.prepend(label);
  });

  heatmapDiv.appendChild(fragment);
}

/* ------------------------
   Update Today Cell
------------------------ */
function updateTodayCell(level) {
  const cell = heatmapDiv.querySelector(
    `.heatmap-cell[data-date="${todayStr}"]`
  );
  if (cell) cell.style.background = LEVEL_COLORS[level];
}

/* ------------------------
   Auto-update at Midnight UZT
------------------------ */
function scheduleNextDayUpdate() {
  const now = getTodayUZT();
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1
  );

  setTimeout(() => {
    today    = getTodayUZT();
    todayStr = formatDateLocal(today);
    renderHeatmap();
    scheduleNextDayUpdate();
  }, nextMidnight - now);
}

/* ------------------------
   Auth Listener
------------------------ */
auth.onAuthStateChanged(user => {
  if (!user) {
    window.location.href = "index.html";
  } else {
    renderHeatmap();
    scheduleNextDayUpdate();
  }
});
