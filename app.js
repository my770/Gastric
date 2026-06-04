const state = {
  route: "home",
  deferredPrompt: null,
};

const screens = document.querySelectorAll(".app-screen");
const navLinks = document.querySelectorAll("[data-route]");
const menuButton = document.getElementById("menuButton");
const mobileNav = document.getElementById("mobileNav");
const installButton = document.getElementById("installButton");
const themeToggle = document.getElementById("themeToggle");
const themeMetaDefault = document.querySelector(
  'meta[name="theme-color"]:not([media])',
);
const themeMetaLight = document.querySelector(
  'meta[name="theme-color"][media="(prefers-color-scheme: light)"]',
);
const themeMetaDark = document.querySelector(
  'meta[name="theme-color"][media="(prefers-color-scheme: dark)"]',
);
const offlineBanner = document.getElementById("offlineBanner");

const sunIcon = `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364 6.364l-1.414-1.414M6.05 6.05L4.636 4.636m12.728 0l-1.414 1.414M6.05 17.95l-1.414 1.414M12 8a4 4 0 100 8 4 4 0 000-8z"/></svg>`;
const moonIcon = `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`;

function applyTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  localStorage.setItem("theme", theme);

  if (themeMetaDefault) {
    themeMetaDefault.setAttribute(
      "content",
      theme === "dark" ? "#0f172a" : "#ffffff",
    );
  }

  if (themeMetaLight) {
    themeMetaLight.setAttribute(
      "content",
      theme === "dark" ? "#0f172a" : "#ffffff",
    );
  }

  if (themeMetaDark) {
    themeMetaDark.setAttribute("content", "#0f172a");
  }

  if (themeToggle) {
    themeToggle.innerHTML = theme === "dark" ? sunIcon : moonIcon;
    themeToggle.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
    );
  }
}

function initTheme() {
  const savedTheme = localStorage.getItem("theme");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  applyTheme(savedTheme || systemTheme);
}

function setRoute(route) {
  state.route = route || "home";

  screens.forEach((screen) => {
    screen.classList.toggle("active", screen.id === state.route);
  });

  navLinks.forEach((link) => {
    const isActive = link.dataset.route === state.route;
    link.classList.toggle("bg-slate-900", isActive);
    link.classList.toggle("text-white", isActive);
    link.classList.toggle("hover:bg-slate-100", isActive);
    link.classList.toggle("hover:text-slate-900", isActive);
    link.classList.toggle("text-slate-600", !isActive);
    link.classList.toggle("text-slate-500", !isActive);
    link.classList.toggle("hover:bg-slate-200", !isActive);
    link.classList.toggle("dark:hover:bg-slate-800", !isActive);
    link.setAttribute("aria-current", isActive ? "page" : "false");
  });

  mobileNav.classList.add("hidden");
  menuButton.setAttribute("aria-expanded", "false");

  if (state.route === "about") renderSaved();
}

// The app no longer uses the placeholder "places" UI. Removed redundant functions and listeners.

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    applyTheme(
      document.documentElement.classList.contains("dark") ? "light" : "dark",
    );
  });
}

window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", (event) => {
    if (!localStorage.getItem("theme")) {
      applyTheme(event.matches ? "dark" : "light");
    }
  });

if (menuButton) {
  menuButton.addEventListener("click", () => {
    const isHidden = mobileNav.classList.toggle("hidden");
    menuButton.setAttribute("aria-expanded", String(!isHidden));
  });
}

window.addEventListener("hashchange", () => {
  setRoute(location.hash.replace("#", "") || "home");
});

function updateOnlineStatus() {
  offlineBanner.classList.toggle("hidden", navigator.onLine);
}

window.addEventListener("online", updateOnlineStatus);
window.addEventListener("offline", updateOnlineStatus);

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  state.deferredPrompt = event;
  installButton.classList.remove("hidden");
});

if (installButton) {
  installButton.addEventListener("click", async () => {
    if (!state.deferredPrompt) return;
    state.deferredPrompt.prompt();
    await state.deferredPrompt.userChoice;
    state.deferredPrompt = null;
    installButton.classList.add("hidden");
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(console.error);
  });
}

// Perlas formula calculator
const perlasForm = document.getElementById("perlasForm");
const resultDiv = document.getElementById("result");
const volumeResult = document.getElementById("volumeResult");
const volumePerKg = document.getElementById("volumePerKg");
const riskStatus = document.getElementById("riskStatus");

if (perlasForm) {
  perlasForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const age = parseFloat(document.getElementById("age").value);
    const weight = parseFloat(document.getElementById("weight").value);
    const anteroposterior = parseFloat(
      document.getElementById("anteroposterior").value,
    );
    const craniocaudal = parseFloat(
      document.getElementById("craniocaudal").value,
    );

    // Calculate ACSA as an ellipse area (π × a × b where a and b are semi-axes)
    const acsa = Math.PI * (anteroposterior / 2) * (craniocaudal / 2);

    // Apply Perlas formula: Volume (mL) = 27 + (14.6 × ACSA) – (1.28 × age)
    const volume = 27 + 14.6 * acsa - 1.28 * age;

    // Calculate volume per kg and aspiration risk
    const mlPerKg = volume / weight;
    const isHighRisk = mlPerKg > 1.5;

    // Display result
    volumeResult.textContent = volume.toFixed(1) + " mL";
    volumePerKg.textContent = mlPerKg.toFixed(2) + " mL/kg";

    if (isHighRisk) {
      riskStatus.innerHTML =
        '<span class="text-red-400 font-bold">⚠️ High Aspiration Risk</span>';
      riskStatus.classList.remove("text-green-400");
      riskStatus.classList.add("text-red-400");
    } else {
      riskStatus.innerHTML =
        '<span class="text-green-400 font-bold">✓ Low Aspiration Risk</span>';
      riskStatus.classList.remove("text-red-400");
      riskStatus.classList.add("text-green-400");
    }

    resultDiv.classList.remove("hidden");
  });
}

initTheme();
setRoute(location.hash.replace("#", "") || "home");
renderPlaces();
renderSaved();
updateOnlineStatus();
