(() => {
  const root = document.documentElement;
  const preloader = document.querySelector(".preloader");
  const themeButton = document.querySelector(".theme-toggle");
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#site-nav");
  const progress = document.querySelector(".reading-progress span");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Theme: use the saved preference, otherwise follow the device setting.
  let savedTheme = null;
  try { savedTheme = localStorage.getItem("portfolio-theme"); } catch (_) {}
  const preferredTheme = savedTheme || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  root.dataset.theme = preferredTheme;
  updateThemeButton();

  function updateThemeButton() {
    const isLight = root.dataset.theme === "light";
    themeButton.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    themeButton.querySelector(".theme-icon").textContent = isLight ? "☾" : "☼";
  }

  themeButton.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("portfolio-theme", root.dataset.theme); } catch (_) {}
    updateThemeButton();
  });

  // Intro screen is brief and never blocks the page if motion is reduced.
  const hideLoader = () => preloader.classList.add("is-done");
  if (reduceMotion) hideLoader();
  else window.addEventListener("load", () => window.setTimeout(hideLoader, 650), { once: true });
  window.setTimeout(hideLoader, 1800);

  // Mobile navigation.
  function closeNavigation() {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  }
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    navigation.classList.toggle("open", open);
  });
  navigation.querySelectorAll("a").forEach(link => link.addEventListener("click", closeNavigation));
  window.addEventListener("resize", () => { if (window.innerWidth > 680) closeNavigation(); });

  // Scroll progress and active section.
  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...navigation.querySelectorAll('a[href^="#"]')];
  let ticking = false;
  function updateScrollUI() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (maxScroll > 0 ? window.scrollY / maxScroll * 100 : 0) + "%";
    const marker = window.scrollY + window.innerHeight * .35;
    let active = "home";
    sections.forEach(section => { if (section.offsetTop <= marker) active = section.id; });
    navLinks.forEach(link => {
      const current = link.getAttribute("href") === "#" + active;
      if (current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
      link.classList.toggle("active", current);
    });
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { window.requestAnimationFrame(updateScrollUI); ticking = true; }
  }, { passive: true });
  window.addEventListener("resize", updateScrollUI);
  updateScrollUI();

  // Reveal content as it enters the viewport.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add("is-visible"));

  // Custom cursor and magnetic movement are desktop-only enhancements.
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer && !reduceMotion) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    let pointerX = 0, pointerY = 0, ringX = 0, ringY = 0;
    window.addEventListener("pointermove", event => {
      pointerX = event.clientX; pointerY = event.clientY;
      dot.style.opacity = "1"; ring.style.opacity = "1";
      dot.style.transform = `translate3d(${pointerX - 2.5}px,${pointerY - 2.5}px,0)`;
    }, { passive: true });
    function animateCursor() {
      ringX += (pointerX - ringX) * .16;
      ringY += (pointerY - ringY) * .16;
      ring.style.transform = `translate3d(${ringX - 17}px,${ringY - 17}px,0)`;
      window.requestAnimationFrame(animateCursor);
    }
    animateCursor();
    document.querySelectorAll("a,button,.project-card").forEach(item => {
      item.addEventListener("pointerenter", () => ring.classList.add("is-hover"));
      item.addEventListener("pointerleave", () => ring.classList.remove("is-hover"));
    });
    document.querySelectorAll(".magnetic").forEach(item => {
      item.addEventListener("pointermove", event => {
        const rect = item.getBoundingClientRect();
        const dx = event.clientX - rect.left - rect.width / 2;
        const dy = event.clientY - rect.top - rect.height / 2;
        item.style.transform = `translate(${dx * .08}px,${dy * .08}px)`;
      });
      item.addEventListener("pointerleave", () => { item.style.transform = ""; });
    });
  }

  document.querySelector("#year").textContent = new Date().getFullYear();
})();