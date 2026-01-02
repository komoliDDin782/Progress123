// Hamburger menu toggle
const hamburger = document.getElementById("hamburger");
const navList = document.getElementById("nav-list");

if (hamburger) {
  hamburger.addEventListener("click", () => {
    navList.classList.toggle("show");
  });
}
