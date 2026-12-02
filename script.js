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
// From the gym's AM Club / PM Club / Specialty Class flyers.
const weekday = [
  { time: "5:00 – 6:00 AM", name: "CrossFit All Levels", tag: "AM Club" },
  { time: "6:00 – 7:00 AM", name: "CrossFit All Levels", tag: "AM Club" },
  { time: "8:00 – 9:00 AM", name: "CrossFit All Levels", tag: "AM Club" },
  { time: "9:00 – 10:00 AM", name: "CrossFit All Levels", tag: "AM Club" },
  { time: "4:30 – 5:30 PM", name: "CrossFit All Levels", tag: "PM Club" },
  { time: "5:30 – 6:30 PM", name: "CrossFit All Levels", tag: "PM Club" },
  { time: "6:30 – 7:30 PM", name: "CrossFit All Levels", tag: "PM Club" },
  { time: "7:30 – 8:30 PM", name: "CrossFit All Levels", tag: "PM Club" },
];
const schedule = {
  mon: weekday, tue: weekday, wed: weekday, thu: weekday, fri: weekday,
  sat: [
    { time: "8:00 – 9:00 AM", name: "CrossFit All Levels", tag: "Specialty Class" },
    { time: "9:00 – 10:00 AM", name: "Weightlifting", tag: "Specialty Class" },
    { time: "10:00 – 11:00 AM", name: "Gymnastics", tag: "Specialty Class" },
    { time: "11:00 – 12:00 PM", name: "Open Gym", tag: "Specialty Class" },
  ],
  sun: [
    { time: "8:00 – 9:00 AM", name: "Mobility", tag: "Specialty Class" },
    { time: "9:00 – 10:00 AM", name: "Open Gym", tag: "Specialty Class" },
  ],
};

const scheduleList = document.getElementById("scheduleList");
const tabs = document.querySelectorAll(".tab[data-day]");

// One card per group (AM Club, PM Club, Specialty Class), in the order they appear.
function renderSchedule(day) {
  if (!scheduleList) return;
  const groups = [];
  schedule[day].forEach((c) => {
    let g = groups.find((x) => x.tag === c.tag);
    if (!g) groups.push((g = { tag: c.tag, classes: [] }));
    g.classes.push(c);
  });
  scheduleList.innerHTML = groups
    .map(
      (g) => `
      <div class="sched-card">
        <h3>${g.tag === "Specialty Class" ? "Specialty Classes" : g.tag}</h3>
        ${g.classes
          .map(
            (c) => `
        <div class="class-row">
          <time>${c.time}</time>
          <strong>${c.name}</strong>
        </div>`
          )
          .join("")}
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

// Open on today's tab.
const today = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date().getDay()];
document.querySelector(`.tab[data-day="${today}"]`)?.click();

// ---------- Trainer flip cards (click / tap / Enter) ----------
document.querySelectorAll(".trainer-flip").forEach((btn) => {
  const card = btn.closest(".trainer");
  const name = card.querySelector(".trainer-front h3").textContent;
  btn.addEventListener("click", () => {
    const flipped = card.classList.toggle("flipped");
    btn.setAttribute("aria-expanded", flipped);
    btn.setAttribute("aria-label", flipped ? `Show photo: ${name}` : `Show bio: ${name}`);
  });
});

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

