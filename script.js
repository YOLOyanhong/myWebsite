"use strict";

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = document.querySelectorAll("[data-reveal]");

  /* 入场动画 */
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -7% 0px"
    });

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* 导航高亮与头部状态 */
  const header = document.querySelector(".site-header");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const navSections = navLinks
    .map((link) => {
      const section = document.querySelector(link.getAttribute("href"));
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  let ticking = false;

  const updateScrollState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);

    const marker = window.scrollY + window.innerHeight * 0.35;
    let activeId = "";

    navSections.forEach(({ section }) => {
      const top = section.offsetTop;
      if (marker >= top && marker < top + section.offsetHeight) {
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    ticking = false;
  };

  const requestScrollUpdate = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollState);
    }
  };

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  updateScrollState();

  /* 头像加载失败时显示字母占位 */
  const avatarImage = document.querySelector(".avatar img");
  if (avatarImage) {
    const markBroken = () => avatarImage.classList.add("is-broken");
    avatarImage.addEventListener("error", markBroken);
    if (avatarImage.complete && avatarImage.naturalWidth === 0) {
      markBroken();
    }
  }

  /* 头像轻微跟随鼠标，增加一点呼吸感 */
  const stage = document.querySelector(".avatar-stage");
  const visual = document.querySelector(".hero-visual");

  if (stage && visual && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    let frame = null;

    visual.addEventListener("pointermove", (event) => {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        const rect = visual.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        stage.style.transform = `translate3d(${x * 10}px, ${y * 10}px, 0)`;
        frame = null;
      });
    });

    visual.addEventListener("pointerleave", () => {
      stage.style.transform = "translate3d(0, 0, 0)";
    });
  }

  /* 点击联系方式复制 */
  const toast = document.querySelector(".toast");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2200);
  };

  const legacyCopy = (text) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        legacyCopy(text);
      }
      showToast(`已复制 · ${text}`);
    } catch (error) {
      try {
        legacyCopy(text);
        showToast(`已复制 · ${text}`);
      } catch (fallbackError) {
        showToast("复制失败，请手动选择文本");
      }
    }
  };

  document.querySelectorAll("[data-copy]").forEach((item) => {
    item.addEventListener("click", (event) => {
      event.preventDefault();
      const text = item.getAttribute("data-copy");
      if (text) copyText(text);
    });
  });
});
