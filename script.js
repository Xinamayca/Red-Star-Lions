// =========================================================
// Red Star Lions — script
// =========================================================

// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Hero video: respect "reduce motion" ----------
const heroVideo = document.getElementById("heroVideo");
if (heroVideo && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  heroVideo.removeAttribute("autoplay");
  heroVideo.pause();
}

// ---------- Header background on scroll ----------
const header = document.getElementById("header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll);
onScroll();

// ---------- Mobile menu ----------
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  navToggle.classList.toggle("open", open);
  header.classList.toggle("menu-open", open);
  document.body.classList.toggle("no-scroll", open);
  navToggle.setAttribute("aria-expanded", open);
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

navToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

// ---------- Highlight the menu link for the section on screen ----------
const sectionLinks = [...navLinks.querySelectorAll('a[href^="#"]:not(.btn)')];
const linkFor = new Map(
  sectionLinks.map((a) => [document.querySelector(a.getAttribute("href")), a]).filter(([s]) => s)
);

function setActive(link) {
  sectionLinks.forEach((a) => {
    a.classList.toggle("active", a === link);
    if (a === link) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
}

// A section counts as "current" when it crosses the middle of the screen.
const spy = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(linkFor.get(e.target)); }),
  { rootMargin: "-45% 0px -54% 0px" }
);
linkFor.forEach((_, section) => spy.observe(section));

// Back at the top (hero): nothing selected.
const hero = document.getElementById("home");
if (hero) {
  new IntersectionObserver(
    ([e]) => { if (e.isIntersecting) setActive(null); },
    { rootMargin: "-45% 0px -54% 0px" }
  ).observe(hero);
}

// ---------- Class schedule ----------
// Edit this to match your real timetable.
const schedule = {
  mon: [
    { time: "6:00 AM", name: "Strength Foundations", coach: "Coach A" },
    { time: "12:00 PM", name: "Lunch HIIT", coach: "Coach B" },
    { time: "6:30 PM", name: "Class Name", coach: "Coach C" },
  ],
  tue: [
    { time: "6:00 AM", name: "HIIT Burn", coach: "Coach B" },
    { time: "5:30 PM", name: "Powerlifting", coach: "Coach A" },
    { time: "7:00 PM", name: "Mobility Flow", coach: "Coach D" },
  ],
  wed: [
    { time: "6:00 AM", name: "Strength Foundations", coach: "Coach A" },
    { time: "12:00 PM", name: "Lunch HIIT", coach: "Coach B" },
    { time: "6:30 PM", name: "Class Name", coach: "Coach C" },
  ],
  thu: [
    { time: "6:00 AM", name: "Conditioning", coach: "Coach B" },
    { time: "5:30 PM", name: "Olympic Lifting", coach: "Coach A" },
    { time: "7:00 PM", name: "Mobility Flow", coach: "Coach D" },
  ],
  fri: [
    { time: "6:00 AM", name: "Full Body Strength", coach: "Coach A" },
    { time: "5:30 PM", name: "Class Name", coach: "Coach C" },
  ],
  sat: [
    { time: "9:00 AM", name: "Team WOD", coach: "Coach B" },
    { time: "10:30 AM", name: "Recovery & Stretch", coach: "Coach D" },
  ],
};

const scheduleList = document.getElementById("scheduleList");
const tabs = document.querySelectorAll(".tab[data-day]");

function renderSchedule(day) {
  if (!scheduleList) return;
  scheduleList.innerHTML = schedule[day]
    .map(
      (c) => `
      <div class="class-row">
        <time>${c.time}</time>
        <strong>${c.name}</strong>
        <span class="coach">${c.coach}</span>
      </div>`
    )
    .join("");
}

tabs.forEach((tab) =>
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    renderSchedule(tab.dataset.day);
  })
);

renderSchedule("mon");

// ---------- Contact form (front-end only for now) ----------
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");

form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const email = form.email.value.trim();

  if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
    statusEl.textContent = "Please enter your name and a valid email.";
    statusEl.className = "form-status err";
    return;
  }

  // TODO: connect to a real backend or a form service (Formspree, Netlify Forms, etc.)
  statusEl.textContent = `Thanks, ${name}! We'll be in touch soon.`;
  statusEl.className = "form-status ok";
  form.reset();
});

// ---------- Membership payments (rsl-payments → Sentoo) ----------
// Set this after deploying rsl-payments to Vercel.
const PAYMENT_API = "https://YOUR-PROJECT.vercel.app/api/create-payment";

const payModal = document.getElementById("payModal");
const payForm = document.getElementById("payForm");
const payPlan = document.getElementById("payPlan");
const payStatus = document.getElementById("payStatus");
const paySubmit = document.getElementById("paySubmit");

document.querySelectorAll("[data-membership]").forEach((btn) =>
  btn.addEventListener("click", () => {
    payPlan.value = btn.dataset.membership;
    payStatus.textContent = "";
    payModal.showModal();
    payForm.name.focus();
  })
);

document.getElementById("payClose")?.addEventListener("click", () => payModal.close());
payModal?.addEventListener("click", (e) => { if (e.target === payModal) payModal.close(); });

payForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!payForm.reportValidity()) return;

  // Payment server not deployed yet: say so instead of a confusing error.
  if (PAYMENT_API.includes("YOUR-PROJECT")) {
    payStatus.textContent = "Online payments aren't set up yet. Please pay at the gym for now.";
    return;
  }

  paySubmit.disabled = true;
  paySubmit.textContent = "Redirecting…";
  payStatus.textContent = "";

  try {
    const res = await fetch(PAYMENT_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: payForm.name.value.trim(),
        email: payForm.email.value.trim(),
        membershipId: payPlan.value,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.paymentUrl) throw new Error(data.error || "No payment URL");
    window.location.href = data.paymentUrl; // hand off to Sentoo
  } catch (err) {
    console.error(err);
    payStatus.textContent = "Something went wrong. Please try again or contact the gym.";
    paySubmit.disabled = false;
    paySubmit.textContent = "Pay with Sentoo";
  }
});

// ---------- Reveal on scroll ----------
const revealEls = document.querySelectorAll(".section-head, .card, .plan, .trainer, .about-text, .about-stats, .hours-grid, .contact-info, .contact-form, .gallery-grid");
revealEls.forEach((el) => el.classList.add("reveal"));

const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    }),
  { threshold: 0.15 }
);
revealEls.forEach((el) => observer.observe(el));
