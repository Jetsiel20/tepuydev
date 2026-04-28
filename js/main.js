(function () {
  'use strict';

  const WA_PHONE = '5549999834528';
  const WA_DEFAULT_MSG = 'Hola TepuyDev, vi la web y quiero información';

  // 1. Cierra menú móvil al hacer clic
  function closeMenuOnClick() {
    const links = document.querySelectorAll('.navbar .nav-link');
    const menu = document.getElementById('menu');
    if (!menu) return;
    
    links.forEach(link => {
      link.addEventListener('click', () => {
        if (menu.classList.contains('show')) {
          bootstrap.Collapse.getOrCreateInstance(menu).hide();
        }
      });
    });
  }

  // 2. Copia métricas a la navbar (desktop)
  function moveMetricsToNav() {
    const navList = document.querySelector('.navbar-nav');
    const metrics = document.querySelectorAll('#resultados .vx-metric');
    if (!navList || !metrics.length || navList.querySelector('.vx-nav-metrics-item')) return;

    const item = document.createElement('li');
    item.className = 'nav-item d-none d-xl-flex align-items-center vx-nav-metrics-item';
    
    const wrap = document.createElement('div');
    wrap.className = 'vx-nav-metrics';

    [...metrics].slice(0, 3).forEach(m => {
      const val = m.querySelector('strong')?.textContent.trim();
      const label = m.querySelector('span')?.textContent.trim();
      if (!val || !label) return;
      
      const chip = document.createElement('div');
      chip.className = 'vx-nav-metric-chip';
      chip.innerHTML = `<strong>${val}</strong><small>${label}</small>`;
      wrap.appendChild(chip);
    });

    if (!wrap.children.length) return;
    item.appendChild(wrap);

    const cta = navList.querySelector('.btn-vx-primary')?.closest('.nav-item');
    cta ? navList.insertBefore(item, cta) : navList.appendChild(item);
  }

  // 3. Anima contadores de métricas
  function initMetricsCounter() {
    const values = document.querySelectorAll('#resultados .vx-metric strong');
    if (!values.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const animate = (node, delay = 0) => {
      const match = node.textContent.trim().match(/^([+-]?)(\d+)(.*)$/);
      if (!match) return;
      
      const [, sign, target, suffix] = match;
      const duration = 2200;
      let start = null;

      const step = (t) => {
        if (!start) start = t;
        const p = Math.min((t - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        node.textContent = sign + Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      setTimeout(() => requestAnimationFrame(step), delay);
    };

    const run = () => values.forEach((n, i) => animate(n, i * 250));
    const section = document.getElementById('resultados');

    if (!section || !('IntersectionObserver' in window)) return run();

    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        run();
        obs.disconnect();
      }
    }, { threshold: 0.35 }).observe(section);
  }

  // 4. Reveal on scroll
  function initScrollReveal() {
    const nodes = document.querySelectorAll(
      '#inicio .row, #servicios .row, #servicesCarousel, #solucion .vx-card, #resultados .vx-metric, #procesos .vx-step, #contacto .container, footer .container'
    );
    if (!nodes.length) return;

    nodes.forEach((n, i) => {
      n.classList.add('vx-reveal');
      n.style.transitionDelay = Math.min((i % 6) * 60, 300) + 'ms';
    });

    if (!('IntersectionObserver' in window)) {
      nodes.forEach(n => n.classList.add('is-visible'));
      return;
    }

    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.25 });

    nodes.forEach(n => obs.observe(n));
  }

  // 5. Botón flotante WhatsApp
  function initWhatsapp() {
    const btn = document.querySelector('.vx-whatsapp-float');
    if (!btn) return;
    btn.href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(WA_DEFAULT_MSG)}`;
    btn.target = '_blank';
    btn.rel = 'noopener';
  }

  // 6. Banner cookies
  function initCookieNotice() {
    const KEY = 'vx_cookie_choice';
    try { if (localStorage.getItem(KEY)) return; } catch {}

    const banner = document.createElement('aside');
    banner.className = 'vx-cookie-banner';
    banner.innerHTML = `
      <p>Usamos cookies esenciales. <a href="cookies.html">Ver política</a></p>
      <div class="vx-cookie-actions">
        <button class="btn btn-vx-outline vx-cookie-btn" data-cookie="reject">Rechazar</button>
        <button class="btn btn-vx-primary vx-cookie-btn" data-cookie="accept">Aceptar</button>
      </div>`;

    banner.addEventListener('click', e => {
      const action = e.target.dataset.cookie;
      if (!action) return;
      try { localStorage.setItem(KEY, action); } catch {}
      banner.classList.remove('is-visible');
      setTimeout(() => banner.remove(), 250);
    });

    setTimeout(() => {
      document.body.appendChild(banner);
      requestAnimationFrame(() => banner.classList.add('is-visible'));
    }, 5000);
  }

  // Init
  document.addEventListener('DOMContentLoaded', () => {
    closeMenuOnClick();
    moveMetricsToNav();
    initMetricsCounter();
    initScrollReveal();
    initWhatsapp();
    initCookieNotice();
  });

})();