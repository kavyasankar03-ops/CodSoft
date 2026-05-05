/* =============================================
   NEXGEN LANDING PAGE — script.js
   CodSoft Internship Project
   Handles: Navbar, Scroll, Animations, Form
   ============================================= */

"use strict";

/* -----------------------------------------------
   1. NAVBAR — scroll effect + active link
----------------------------------------------- */
const navbar    = document.getElementById("navbar");
const navLinks  = document.querySelectorAll(".nav-link");
const sections  = document.querySelectorAll("section[id]");

window.addEventListener("scroll", () => {
  // Add 'scrolled' class for glass background
  navbar.classList.toggle("scrolled", window.scrollY > 60);

  // Back-to-top visibility
  backToTop.classList.toggle("show", window.scrollY > 400);

  // Update active nav link based on scroll position
  let current = "";
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
});

/* -----------------------------------------------
   2. MOBILE HAMBURGER MENU
----------------------------------------------- */
const hamburger = document.getElementById("hamburger");
const navMenu   = document.getElementById("nav-menu");

hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("open");
  navMenu.classList.toggle("open");
});

// Close menu when a link is clicked
navLinks.forEach(link => {
  link.addEventListener("click", () => {
    hamburger.classList.remove("open");
    navMenu.classList.remove("open");
  });
});

/* -----------------------------------------------
   3. SMOOTH SCROLL for all anchor links
----------------------------------------------- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", e => {
    const target = document.querySelector(anchor.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

/* -----------------------------------------------
   4. BACK TO TOP BUTTON
----------------------------------------------- */
const backToTop = document.getElementById("back-to-top");

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* -----------------------------------------------
   5. INTERSECTION OBSERVER — scroll animations
----------------------------------------------- */
const animateObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (!entry.isIntersecting) return;

    // Respect delay attribute for staggered cards
    const delay = entry.target.dataset.delay || 0;
    setTimeout(() => {
      entry.target.classList.add("visible");
    }, Number(delay));

    animateObserver.unobserve(entry.target); // Only animate once
  });
}, { threshold: 0.12 });

// Observe all elements with data-animate attribute
document.querySelectorAll("[data-animate]").forEach(el => {
  animateObserver.observe(el);
});

/* -----------------------------------------------
   6. SKILL BARS — animate on scroll
----------------------------------------------- */
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    entry.target.querySelectorAll(".skill-fill").forEach(bar => {
      bar.style.width = bar.dataset.width + "%";
    });

    skillObserver.unobserve(entry.target);
  });
}, { threshold: 0.3 });

const aboutSection = document.getElementById("about");
if (aboutSection) skillObserver.observe(aboutSection);

/* -----------------------------------------------
   7. CONTACT FORM — validation & submit
----------------------------------------------- */
const contactForm  = document.getElementById("contact-form");
const submitBtn    = document.getElementById("submit-btn");
const formSuccess  = document.getElementById("form-success");

contactForm.addEventListener("submit", e => {
  e.preventDefault();

  // Basic validation
  const name    = document.getElementById("name").value.trim();
  const email   = document.getElementById("email").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!name || !email || !subject || !message) {
    shakeForm();
    return;
  }

  if (!isValidEmail(email)) {
    document.getElementById("email").style.borderColor = "#f87171";
    setTimeout(() => {
      document.getElementById("email").style.borderColor = "";
    }, 2000);
    return;
  }

  // Simulate sending (replace with real API call)
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

  setTimeout(() => {
    submitBtn.innerHTML = '<i class="fas fa-check"></i> Sent!';
    formSuccess.classList.add("show");
    contactForm.reset();

    // Reset button after a moment
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
      formSuccess.classList.remove("show");
    }, 4000);
  }, 1500);
});

/* Email validator helper */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* Shake animation for empty form */
function shakeForm() {
  contactForm.style.animation = "shake 0.4s ease";
  setTimeout(() => { contactForm.style.animation = ""; }, 400);
}

// Add shake keyframes dynamically
const shakeStyle = document.createElement("style");
shakeStyle.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%       { transform: translateX(-8px); }
    40%       { transform: translateX(8px); }
    60%       { transform: translateX(-8px); }
    80%       { transform: translateX(8px); }
  }
`;
document.head.appendChild(shakeStyle);

/* -----------------------------------------------
   8. NEWSLETTER FORM
----------------------------------------------- */
const newsletterForm = document.getElementById("newsletter-form");

newsletterForm.addEventListener("submit", e => {
  e.preventDefault();
  const input = newsletterForm.querySelector("input");
  const btn   = newsletterForm.querySelector("button");

  if (!input.value || !isValidEmail(input.value)) {
    input.style.borderColor = "#f87171";
    setTimeout(() => { input.style.borderColor = ""; }, 2000);
    return;
  }

  btn.innerHTML = '<i class="fas fa-check"></i>';
  input.value = "";
  setTimeout(() => { btn.innerHTML = '<i class="fas fa-paper-plane"></i>'; }, 3000);
});

/* -----------------------------------------------
   9. TYPING EFFECT — Hero title (optional flair)
----------------------------------------------- */
function typeWriter(element, texts, speed = 80, pause = 2000) {
  let textIndex = 0;
  let charIndex  = 0;
  let isDeleting = false;

  function type() {
    const current = texts[textIndex];
    if (isDeleting) {
      element.textContent = current.substring(0, charIndex - 1);
      charIndex--;
    } else {
      element.textContent = current.substring(0, charIndex + 1);
      charIndex++;
    }

    if (!isDeleting && charIndex === current.length) {
      isDeleting = true;
      setTimeout(type, pause);
      return;
    }
    if (isDeleting && charIndex === 0) {
      isDeleting = false;
      textIndex = (textIndex + 1) % texts.length;
    }

    setTimeout(type, isDeleting ? speed / 2 : speed);
  }

  type();
}

// Uncomment to enable typing effect on a specific element:
// const typingEl = document.querySelector(".typing-target");
// if (typingEl) typeWriter(typingEl, ["Innovation", "Excellence", "The Future"]);

/* -----------------------------------------------
   10. CURSOR GLOW EFFECT (desktop only)
----------------------------------------------- */
if (window.innerWidth > 768) {
  const glow = document.createElement("div");
  glow.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(108,99,255,0.08) 0%, transparent 70%);
    pointer-events: none;
    transform: translate(-50%, -50%);
    transition: left 0.1s ease, top 0.1s ease;
    z-index: 0;
    mix-blend-mode: screen;
  `;
  document.body.appendChild(glow);

  document.addEventListener("mousemove", e => {
    glow.style.left = e.clientX + "px";
    glow.style.top  = e.clientY + "px";
  });
}

/* -----------------------------------------------
   11. SERVICE CARD — tilt effect on hover
----------------------------------------------- */
document.querySelectorAll(".service-card").forEach(card => {
  card.addEventListener("mousemove", e => {
    const rect   = card.getBoundingClientRect();
    const x      = e.clientX - rect.left - rect.width  / 2;
    const y      = e.clientY - rect.top  - rect.height / 2;
    const tiltX  = -(y / rect.height) * 8;
    const tiltY  =  (x / rect.width)  * 8;
    card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-8px)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

/* -----------------------------------------------
   12. PAGE LOAD — reveal hero with fade
----------------------------------------------- */
window.addEventListener("load", () => {
  document.body.style.opacity = "0";
  document.body.style.transition = "opacity 0.5s ease";
  requestAnimationFrame(() => {
    document.body.style.opacity = "1";
  });
});
