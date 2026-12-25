/**
 * ==========================================
 * PORTFOLIO - SCRIPT.JS
 * Interactions, animations, and behaviors
 * ==========================================
 */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // ---------- Helpers ----------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = () =>
    window.matchMedia("(hover: none), (pointer: coarse)").matches ||
    navigator.maxTouchPoints > 0;

  // ---------- Theme Toggle (with localStorage) ----------
  const themeToggle = $("#theme-toggle");
  const root = document.documentElement;

  const getStoredTheme = () => {
    try {
      return localStorage.getItem("portfolio-theme");
    } catch (e) {
      return null;
    }
  };

  const storeTheme = (theme) => {
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (e) {
      // localStorage may be unavailable (private mode/restrictions)
    }
  };

  const applyTheme = (theme) => {
    const safeTheme = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", safeTheme);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-pressed",
        safeTheme === "light" ? "true" : "false",
      );
      themeToggle.setAttribute(
        "aria-label",
        safeTheme === "light"
          ? "Switch to dark theme"
          : "Switch to light theme",
      );
    }
  };

  const initTheme = () => {
    const stored = getStoredTheme();
    if (stored) {
      applyTheme(stored);
      return;
    }
    // Default to dark (as requested). If you want system preference, uncomment below:
    // const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    // applyTheme(systemPrefersLight ? 'light' : 'dark');
    applyTheme("dark");
  };

  initTheme();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      storeTheme(next);
    });
  }

  // ---------- Navbar Scroll (glassmorphism) ----------
  const navbar = $("#navbar");
  const handleNavbarScroll = () => {
    if (!navbar) return;
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  };
  window.addEventListener("scroll", handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  // ---------- Mobile Menu ----------
  const hamburger = $("#hamburger");
  const navMenu = $("#nav-menu");
  const navLinks = $$(".nav-link");

  const openMenu = () => {
    if (!hamburger || !navMenu) return;
    hamburger.classList.add("active");
    navMenu.classList.add("open");
    hamburger.setAttribute("aria-expanded", "true");
    hamburger.setAttribute("aria-label", "Close menu");
    document.body.style.overflow = "hidden";
  };

  const closeMenu = () => {
    if (!hamburger || !navMenu) return;
    hamburger.classList.remove("active");
    navMenu.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Open menu");
    document.body.style.overflow = "";
  };

  if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
      const isOpen = navMenu.classList.contains("open");
      if (isOpen) closeMenu();
      else openMenu();
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        closeMenu();
      });
    });

    // Close on outside click
    document.addEventListener("click", (e) => {
      if (!navMenu.classList.contains("open")) return;
      const target = e.target;
      if (
        target instanceof Node &&
        !navMenu.contains(target) &&
        !hamburger.contains(target)
      ) {
        closeMenu();
      }
    });

    // Close on Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMenu.classList.contains("open")) {
        closeMenu();
        hamburger.focus();
      }
    });

    // Reset on resize to desktop
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860 && navMenu.classList.contains("open")) {
        closeMenu();
      }
    });
  }

  // ---------- Smooth Scroll for in-page links (enhanced) ----------
  $$('.nav-link, a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("#") || href === "#") return;
      const target = $(href);
      if (!target) return;
      e.preventDefault();
      const navHeight = navbar ? navbar.offsetHeight : 80;
      const top =
        target.getBoundingClientRect().top + window.scrollY - navHeight + 2;
      window.scrollTo({
        top: Math.max(top, 0),
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    });
  });

  // ---------- Active Nav Link on Scroll (Scroll Spy) ----------
  const sections = $$("section[id]");

  const updateActiveNav = () => {
    const scrollPos =
      window.scrollY + (navbar ? navbar.offsetHeight : 80) + 120;
    let currentId = "";

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.getAttribute("id") || "";
      }
    });

    // If at bottom of page, mark contact as active
    if (
      window.innerHeight + window.scrollY >=
      document.body.offsetHeight - 50
    ) {
      const last = sections[sections.length - 1];
      if (last) currentId = last.id;
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      const isMatch = href === `#${currentId}`;
      link.classList.toggle("active", isMatch);
    });
  };

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  window.addEventListener("load", updateActiveNav);
  updateActiveNav();
  // ---------- Typing Animation ----------
  const typingEl = $("#typing-text");
  const typingWords = ["Frontend Developer"];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingTimeout;

  const typeEffect = () => {
    if (!typingEl) return;

    if (prefersReducedMotion()) {
      typingEl.textContent = typingWords[0];
      return;
    }

    const currentWord = typingWords[wordIndex];
    const displayed = currentWord.substring(0, charIndex);
    typingEl.textContent = displayed;

    let delay = isDeleting ? 45 : 90;

    if (!isDeleting && charIndex === currentWord.length) {
      // Pause at end of word
      delay = 1800;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % typingWords.length;
      delay = 350;
    } else {
      charIndex += isDeleting ? -1 : 1;
    }

    typingTimeout = window.setTimeout(typeEffect, delay);
  };

  // Start typing
  if (typingEl) {
    if (prefersReducedMotion()) {
      typingEl.textContent = typingWords[0];
    } else {
      typingTimeout = window.setTimeout(typeEffect, 600);
    }
  }

  // ---------- Particles ----------
  const particlesContainer = $("#particles");

  const createParticles = () => {
    if (!particlesContainer) return;
    particlesContainer.innerHTML = "";

    if (prefersReducedMotion()) return;

    const isSmall = window.innerWidth < 768;
    const count = isSmall ? 10 : 26;

    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "particle";
      const size = Math.random() * 3 + 2;
      const left = Math.random() * 100;
      const duration = Math.random() * 18 + 12;
      const delay = Math.random() * 20;
      // subtle horizontal variance handled by keyframes

      p.style.width = size + "px";
      p.style.height = size + "px";
      p.style.left = left + "%";
      p.style.bottom = -10 - Math.random() * 30 + "px";
      p.style.animationDuration = duration + "s";
      p.style.animationDelay = -delay + "s";
      p.style.opacity = (Math.random() * 0.4 + 0.15).toFixed(2);
      particlesContainer.appendChild(p);
    }
  };

  createParticles();

  // Rebuild particles on resize (debounced) to reduce count on small screens
  let resizeTimer;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      createParticles();
    }, 250);
  });

  // ---------- Scroll Reveal (IntersectionObserver) ----------
  const revealElements = $$(".reveal-up, .reveal-left, .reveal-right");

  const showReveal = (el) => {
    el.classList.add("show");
  };

  if (prefersReducedMotion()) {
    revealElements.forEach(showReveal);
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            showReveal(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px",
      },
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback
    revealElements.forEach(showReveal);
  }

  // ---------- Staggered project cards ----------
  const projectCards = $$(".project-card[data-delay]");

  const applyProjectStagger = () => {
    projectCards.forEach((card) => {
      const delay = parseInt(card.getAttribute("data-delay") || "0", 10);
      // Only apply stagger when not revealed yet; keep gentle on mobile
      const step = window.innerWidth < 768 ? 0.08 : 0.15;
      card.style.transitionDelay = delay * step + "s";
    });
  };
  applyProjectStagger();
  window.addEventListener("resize", () => {
    // re-apply only for cards not shown yet
    projectCards.forEach((card) => {
      if (!card.classList.contains("show")) {
        const delay = parseInt(card.getAttribute("data-delay") || "0", 10);
        const step = window.innerWidth < 768 ? 0.08 : 0.15;
        card.style.transitionDelay = delay * step + "s";
      }
    });
  });

  // Clear transition delay after reveal so hover feels snappy
  projectCards.forEach((card) => {
    card.addEventListener("transitionend", (e) => {
      if (e.propertyName === "transform" && card.classList.contains("show")) {
        card.style.transitionDelay = "0s";
      }
    });
  });

  // ---------- Skills: progress bars + counters ----------
  const skillCards = $$(".skill-card");
  const counters = $$(".counter[data-target]");
  const progressBars = $$(".skill-progress[data-progress]");
  const animatedCounters = new WeakSet();
  const animatedBars = new WeakSet();

  const animateCounter = (counter) => {
    if (animatedCounters.has(counter)) return;
    animatedCounters.add(counter);

    const target = parseInt(counter.getAttribute("data-target") || "0", 10);
    if (prefersReducedMotion()) {
      counter.textContent = String(target);
      return;
    }

    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      counter.textContent = String(value);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        counter.textContent = String(target);
      }
    };

    requestAnimationFrame(tick);
  };

  const animateProgressBar = (bar) => {
    if (animatedBars.has(bar)) return;
    animatedBars.add(bar);
    const value = parseInt(bar.getAttribute("data-progress") || "0", 10);
    // small delay for nicer feel
    window.setTimeout(() => {
      bar.style.width = value + "%";
    }, 100);
  };

  const triggerSkillAnimations = (card) => {
    const counter = $(".counter", card);
    const bar = $(".skill-progress", card);
    if (counter) animateCounter(counter);
    if (bar) animateProgressBar(bar);
  };

  if (prefersReducedMotion()) {
    skillCards.forEach(triggerSkillAnimations);
  } else if ("IntersectionObserver" in window) {
    const skillsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            triggerSkillAnimations(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 },
    );

    skillCards.forEach((card) => skillsObserver.observe(card));
  } else {
    skillCards.forEach(triggerSkillAnimations);
  }
  // ---------- 3D Tilt Effect for Skill Cards ----------
  const tiltCards = $$(".tilt-card");

  const initTilt = () => {
    const canTilt =
      !isTouchDevice() && !prefersReducedMotion() && window.innerWidth > 860;

    tiltCards.forEach((card) => {
      // Reset any previous transform
      card.style.transform = "";
      card.style.transition =
        "box-shadow 0.35s ease, border-color 0.35s ease, transform 0.25s ease";

      // Remove old listeners by cloning? simpler: store handlers on element
      if (card._tiltHandlers) {
        card.removeEventListener("mousemove", card._tiltHandlers.move);
        card.removeEventListener("mouseleave", card._tiltHandlers.leave);
        card.removeEventListener("mouseenter", card._tiltHandlers.enter);
        card._tiltHandlers = null;
      }

      if (!canTilt) return;

      const handleEnter = () => {
        card.style.transition =
          "box-shadow 0.35s ease, border-color 0.35s ease, transform 0.08s linear";
      };

      const handleMove = (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        // Max rotation
        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;
        card.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
      };

      const handleLeave = () => {
        card.style.transition =
          "box-shadow 0.35s ease, border-color 0.35s ease, transform 0.5s ease";
        card.style.transform =
          "perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0)";
      };

      card.addEventListener("mouseenter", handleEnter);
      card.addEventListener("mousemove", handleMove);
      card.addEventListener("mouseleave", handleLeave);

      card._tiltHandlers = {
        enter: handleEnter,
        move: handleMove,
        leave: handleLeave,
      };
    });
  };

  initTilt();
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    // debounce tilt reinit separately
  });
  let tiltResizeTimer;
  window.addEventListener("resize", () => {
    window.clearTimeout(tiltResizeTimer);
    tiltResizeTimer = window.setTimeout(initTilt, 200);
  });

  // ---------- Contact Form Validation & Submission ----------
  const form = $("#contact-form");
  const nameInput = $("#name");
  const emailInput = $("#email");
  const subjectInput = $("#subject");
  const messageInput = $("#message");
  const nameError = $("#name-error");
  const emailError = $("#email-error");
  const subjectError = $("#subject-error");
  const messageError = $("#message-error");
  const submitBtn = $("#submit-btn");
  const formStatus = $("#form-status");
  const formStatusText = $("#form-status-text");

  const showError = (input, errorEl, message) => {
    if (input) input.classList.add("error");
    if (errorEl) errorEl.textContent = message;
  };

  const clearError = (input, errorEl) => {
    if (input) input.classList.remove("error");
    if (errorEl) errorEl.textContent = "";
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateName = () => {
    if (!nameInput) return true;
    const value = nameInput.value.trim();
    if (!value) {
      showError(nameInput, nameError, "Please enter your name.");
      return false;
    }
    if (value.length < 2) {
      showError(nameInput, nameError, "Name is a bit too short.");
      return false;
    }
    clearError(nameInput, nameError);
    return true;
  };

  const validateEmail = () => {
    if (!emailInput) return true;
    const value = emailInput.value.trim();
    if (!value) {
      showError(emailInput, emailError, "Please enter your email address.");
      return false;
    }
    if (!isValidEmail(value)) {
      showError(emailInput, emailError, "Please enter a valid email address.");
      return false;
    }
    clearError(emailInput, emailError);
    return true;
  };

  const validateSubject = () => {
    if (!subjectInput) return true;
    const value = subjectInput.value.trim();
    if (!value) {
      showError(subjectInput, subjectError, "Please enter a subject.");
      return false;
    }
    if (value.length < 3) {
      showError(subjectInput, subjectError, "Subject is a bit too short.");
      return false;
    }
    clearError(subjectInput, subjectError);
    return true;
  };

  const validateMessage = () => {
    if (!messageInput) return true;
    const value = messageInput.value.trim();
    if (!value) {
      showError(messageInput, messageError, "Please write a message.");
      return false;
    }
    if (value.length < 10) {
      showError(
        messageInput,
        messageError,
        "Please add a bit more detail (at least 10 characters).",
      );
      return false;
    }
    clearError(messageInput, messageError);
    return true;
  };

  if (nameInput) {
    nameInput.addEventListener("input", validateName);
    nameInput.addEventListener("blur", validateName);
  }
  if (emailInput) {
    emailInput.addEventListener("input", validateEmail);
    emailInput.addEventListener("blur", validateEmail);
  }
  if (subjectInput) {
    subjectInput.addEventListener("input", validateSubject);
    subjectInput.addEventListener("blur", validateSubject);
  }
  if (messageInput) {
    messageInput.addEventListener("input", validateMessage);
    messageInput.addEventListener("blur", validateMessage);
  }

  let statusTimer;
  const setFormStatus = (type, message) => {
    if (statusTimer) window.clearTimeout(statusTimer);
    if (formStatus) {
      formStatus.classList.remove("show", "is-success", "is-error");
      if (type)
        formStatus.classList.add(
          type === "success" ? "is-success" : "is-error",
        );
      if (message) formStatus.classList.add("show");
    }
    if (formStatusText) {
      formStatusText.textContent = message || "";
    }
  };

  const resetFormStatus = () => {
    if (statusTimer) window.clearTimeout(statusTimer);
    setFormStatus("", "");
  };

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      resetFormStatus();

      const okName = validateName();
      const okEmail = validateEmail();
      const okSubject = validateSubject();
      const okMessage = validateMessage();
      const isValid = okName && okEmail && okSubject && okMessage;

      if (!isValid) {
        if (!okName && nameInput) nameInput.focus();
        else if (!okEmail && emailInput) emailInput.focus();
        else if (!okSubject && subjectInput) subjectInput.focus();
        else if (!okMessage && messageInput) messageInput.focus();
        return;
      }

      const formData = {
        name: nameInput ? nameInput.value.trim() : "",
        email: emailInput ? emailInput.value.trim() : "",
        subject: subjectInput ? subjectInput.value.trim() : "",
        message: messageInput ? messageInput.value.trim() : "",
      };

      console.info(
        "Contact form submitted (no email service configured):",
        formData,
      );
      setFormStatus(
        "error",
        "Email sending is not configured yet. Please contact me directly by email.",
      );
    });
  }
  // ---------- Back to Top Button ----------
  const backToTop = $("#back-to-top");

  const handleBackToTopVisibility = () => {
    if (!backToTop) return;
    if (window.scrollY > 500) {
      backToTop.classList.add("show");
    } else {
      backToTop.classList.remove("show");
    }
  };

  window.addEventListener("scroll", handleBackToTopVisibility, {
    passive: true,
  });
  handleBackToTopVisibility();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    });
  }

  // ---------- Footer Year ----------
  const yearEl = $("#current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ---------- Image fallback safety (extra) ----------
  // In case inline onerror is stripped or fails in some contexts
  $$(".profile-image, .about-image").forEach((img) => {
    img.addEventListener("error", function handleErr() {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "true";
      img.src =
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=640&h=640&fit=crop&crop=face&auto=format&q=80";
    });
  });

  // ---------- Close mobile nav when clicking a hash link that is outside nav too ----------
  // (already handled, but also close on any in-page anchor click for safety)
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", () => {
      if (navMenu && navMenu.classList.contains("open")) closeMenu();
    });
  });

  // ---------- Accessibility: reduce motion live updates ----------
  const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handleMotionChange = () => {
    // If user toggles reduced motion, make sure reveals are visible
    if (prefersReducedMotion()) {
      revealElements.forEach(showReveal);
      progressBars.forEach((bar) => {
        bar.style.width = (bar.getAttribute("data-progress") || "0") + "%";
      });
      counters.forEach((counter) => {
        counter.textContent = counter.getAttribute("data-target") || "0";
      });
      if (typingEl) typingEl.textContent = typingWords[0];
      if (particlesContainer) particlesContainer.innerHTML = "";
    }
  };

  if (motionMedia.addEventListener) {
    motionMedia.addEventListener("change", handleMotionChange);
  } else if (motionMedia.addListener) {
    motionMedia.addListener(handleMotionChange);
  }
});

// Initialize EmailJS
emailjs.init({
  publicKey: "3WAzBjDSV7AiPwO24",
});

// Get form elements
const contactForm = document.getElementById("contact-form");
const submitBtn = document.getElementById("submit-btn");
const formStatus = document.getElementById("form-status");
const formStatusText = document.getElementById("form-status-text");

if (contactForm) {
  contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    submitBtn.disabled = true;
    submitBtn.querySelector(".btn-text").textContent = "Sending...";

    formStatus.classList.remove("success", "error");
    formStatusText.textContent = "";

    try {
      const response = await emailjs.sendForm(
        "service_xhxs1ki",
        "template_vd7lc4j",
        contactForm,
      );

      console.log("EmailJS Response:", response);

      if (response.status === 200) {
        formStatus.classList.add("success");
        formStatusText.textContent =
          "Message sent successfully! Thank you for contacting me.";

        contactForm.reset();
      }
    } catch (error) {
      console.error("EmailJS Error:", error);

      formStatus.classList.add("error");
      formStatusText.textContent =
        "Message could not be sent. Please try again.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector(".btn-text").textContent = "Send Message";
    }
  });
}
