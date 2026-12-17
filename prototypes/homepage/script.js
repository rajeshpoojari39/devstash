(() => {
  "use strict";

  // 1. Dynamic Copyright Year
  const yearEl = document.getElementById("copyright-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Pricing Monthly / Yearly Toggle
  const billingToggle = document.getElementById("billing-toggle");
  const proPrice = document.getElementById("pro-price");
  const proPeriod = document.getElementById("pro-period");
  const proSubnote = document.getElementById("pro-subnote");
  const labelMonthly = document.getElementById("label-monthly");
  const labelYearly = document.getElementById("label-yearly");

  function syncPricingUI() {
    if (!billingToggle || !proPrice || !proPeriod || !proSubnote) return;
    const isYearly = billingToggle.checked;

    proPrice.textContent = isYearly ? "$72" : "$8";
    proPeriod.textContent = isYearly ? "/ year" : "/ month";
    proSubnote.textContent = isYearly
      ? "$6/mo billed yearly · Save $24"
      : "Billed monthly · Cancel anytime";

    if (labelMonthly) labelMonthly.classList.toggle("is-active", !isYearly);
    if (labelYearly) labelYearly.classList.toggle("is-active", isYearly);
  }

  if (billingToggle) {
    billingToggle.addEventListener("change", syncPricingUI);
    syncPricingUI();
  }

  // 3. Mobile Popover Auto-Close on Link Click
  const mobileMenu = document.getElementById("mobile-menu");
  if (mobileMenu) {
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (typeof mobileMenu.hidePopover === "function") {
          try {
            mobileMenu.hidePopover();
          } catch {
            // Ignore if already closed
          }
        }
      });
    });
  }

  // 4. Navbar Scroll Opacity Fallback
  const siteHeader = document.getElementById("site-header");
  const supportsScrollTimeline = CSS.supports(
    "(animation-timeline: scroll()) and (animation-range: 0% 100%)"
  );

  if (siteHeader && !supportsScrollTimeline) {
    const updateHeader = () => {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
  }

  // 5. Scroll Reveal Fallback (IntersectionObserver)
  const prefersNoMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsViewTimeline = CSS.supports(
    "(animation-timeline: view()) and (animation-range: entry)"
  );

  if (!supportsViewTimeline && !prefersNoMotion && "IntersectionObserver" in window) {
    const revealEls = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => {
      el.classList.add("reveal-pending");
      observer.observe(el);
    });
  }

  // 6. Chaos Container Physics Animation (requestAnimationFrame)
  const arena = document.getElementById("chaos-arena");
  const pauseBtn = document.getElementById("chaos-pause-btn");

  if (arena) {
    const iconEls = Array.from(arena.querySelectorAll(".chaos-icon"));
    const pointer = { x: -9999, y: -9999, active: false };
    let arenaWidth = arena.clientWidth;
    let arenaHeight = arena.clientHeight;
    let isPaused = prefersNoMotion;
    let rafId = null;

    const nodes = iconEls.map((el, index) => {
      const width = el.offsetWidth || 66;
      const height = el.offsetHeight || 62;
      const cols = 4;
      const col = index % cols;
      const row = Math.floor(index / cols);

      const cellW = Math.max(width + 12, (arenaWidth - 24) / cols);
      const cellH = Math.max(height + 12, (arenaHeight - 24) / 2);

      const x = Math.min(
        Math.max(12, 12 + col * cellW + (Math.random() * 18 - 9)),
        Math.max(12, arenaWidth - width - 12)
      );
      const y = Math.min(
        Math.max(12, 24 + row * cellH + (Math.random() * 18 - 9)),
        Math.max(12, arenaHeight - height - 12)
      );

      const speed = 0.45 + Math.random() * 0.45;
      const angle = Math.random() * Math.PI * 2;

      return {
        el,
        width,
        height,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rot: (Math.random() - 0.5) * 14,
        vRot: (Math.random() - 0.5) * 0.14,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.015,
      };
    });

    function renderNode(node, scale = 1) {
      node.el.style.transform = `translate3d(${node.x.toFixed(1)}px, ${node.y.toFixed(
        1
      )}px, 0) rotate(${node.rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    }

    // Initial render
    nodes.forEach((node) => renderNode(node, 1));

    function step() {
      if (isPaused) return;

      for (const node of nodes) {
        // Cursor repulsion
        if (pointer.active) {
          const cx = node.x + node.width / 2;
          const cy = node.y + node.height / 2;
          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const dist = Math.hypot(dx, dy);
          const repelRadius = 110;

          if (dist > 0 && dist < repelRadius) {
            const force = ((repelRadius - dist) / repelRadius) * 0.18;
            node.vx += (dx / dist) * force;
            node.vy += (dy / dist) * force;
          }
        }

        // Clamp max speed and apply gentle damping back toward natural drift
        const speed = Math.hypot(node.vx, node.vy);
        const maxSpeed = 1.65;
        if (speed > maxSpeed) {
          node.vx = (node.vx / speed) * maxSpeed;
          node.vy = (node.vy / speed) * maxSpeed;
        } else if (speed > 0.85) {
          node.vx *= 0.97;
          node.vy *= 0.97;
        }

        node.x += node.vx;
        node.y += node.vy;

        // Bounce off walls
        const maxX = Math.max(0, arenaWidth - node.width);
        const maxY = Math.max(0, arenaHeight - node.height);

        if (node.x <= 0) {
          node.x = 0;
          node.vx = Math.abs(node.vx);
        } else if (node.x >= maxX) {
          node.x = maxX;
          node.vx = -Math.abs(node.vx);
        }

        if (node.y <= 0) {
          node.y = 0;
          node.vy = Math.abs(node.vy);
        } else if (node.y >= maxY) {
          node.y = maxY;
          node.vy = -Math.abs(node.vy);
        }

        // Subtle rotation oscillation
        node.rot += node.vRot;
        if (node.rot > 12 || node.rot < -12) {
          node.vRot *= -1;
        }

        // Subtle scale pulsing
        node.pulsePhase += node.pulseSpeed;
        const scale = 1 + Math.sin(node.pulsePhase) * 0.045;

        renderNode(node, scale);
      }

      rafId = window.requestAnimationFrame(step);
    }

    function updatePauseButton() {
      if (!pauseBtn) return;
      pauseBtn.textContent = isPaused ? "Play" : "Pause";
      pauseBtn.setAttribute(
        "aria-label",
        isPaused ? "Play floating icons animation" : "Pause floating icons animation"
      );
    }

    if (pauseBtn) {
      updatePauseButton();
      pauseBtn.addEventListener("click", () => {
        isPaused = !isPaused;
        updatePauseButton();
        if (!isPaused) {
          rafId = window.requestAnimationFrame(step);
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
    }

    arena.addEventListener("pointermove", (e) => {
      const rect = arena.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    });

    arena.addEventListener("pointerleave", () => {
      pointer.active = false;
    });

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => {
        arenaWidth = arena.clientWidth;
        arenaHeight = arena.clientHeight;
        nodes.forEach((node) => {
          node.x = Math.min(node.x, Math.max(0, arenaWidth - node.width));
          node.y = Math.min(node.y, Math.max(0, arenaHeight - node.height));
          renderNode(node, 1);
        });
      });
      ro.observe(arena);
    }

    if (!isPaused) {
      rafId = window.requestAnimationFrame(step);
    }
  }
})();
