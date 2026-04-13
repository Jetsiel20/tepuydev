(function () {
  var WA_PHONE = '5549999834528';

  function buildWaUrl(message) {
    return 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(message || 'Hola Veltrix, quiero informacion');
  }

  function wireWhatsappButtons() {
    var nodes = document.querySelectorAll('[data-wa]');
    nodes.forEach(function (node) {
      var msg = node.getAttribute('data-wa');
      node.setAttribute('href', buildWaUrl(msg));
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
    });
  }

  function closeMenuOnClick() {
    var links = document.querySelectorAll('.navbar .nav-link');
    var menu = document.getElementById('menu');
    if (!menu) return;

    links.forEach(function (link) {
      link.addEventListener('click', function () {
        if (menu.classList.contains('show')) {
          bootstrap.Collapse.getOrCreateInstance(menu).hide();
        }
      });
    });
  }

  function moveMetricsToNav() {
    var navList = document.querySelector('.navbar-nav');
    var metricNodes = document.querySelectorAll('#resultados .vx-metric');
    if (!navList || !metricNodes.length) return;

    if (navList.querySelector('.vx-nav-metrics-item')) return;

    var metricsItem = document.createElement('li');
    metricsItem.className = 'nav-item d-none d-xl-flex align-items-center vx-nav-metrics-item';

    var metricsWrap = document.createElement('div');
    metricsWrap.className = 'vx-nav-metrics';

    Array.prototype.slice.call(metricNodes, 0, 3).forEach(function (metric) {
      var valueNode = metric.querySelector('strong');
      var labelNode = metric.querySelector('span');
      if (!valueNode || !labelNode) return;

      var chip = document.createElement('div');
      chip.className = 'vx-nav-metric-chip';
      chip.innerHTML =
        '<strong>' + valueNode.textContent.trim() + '</strong>' +
        '<small>' + labelNode.textContent.trim() + '</small>';
      metricsWrap.appendChild(chip);
    });

    if (!metricsWrap.children.length) return;

    metricsItem.appendChild(metricsWrap);

    var ctaItem = navList.querySelector('.btn-vx-primary');
    var ctaNavItem = ctaItem ? ctaItem.closest('.nav-item') : null;
    if (ctaNavItem) {
      navList.insertBefore(metricsItem, ctaNavItem);
    } else {
      navList.appendChild(metricsItem);
    }
  }

  function initMetricsCounter() {
    var metricValues = document.querySelectorAll('#resultados .vx-metric strong');
    if (!metricValues.length) return;

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    function animateValue(node, delayMs) {
      var raw = (node.textContent || '').trim();
      var match = raw.match(/^([+-]?)(\d+)([^\d]*)$/);
      if (!match) return;

      var sign = match[1] || '';
      var target = parseInt(match[2], 10);
      var suffix = match[3] || '';
      var duration = 2200;
      var startTime = null;

      function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
      }

      function step(timestamp) {
        if (startTime === null) startTime = timestamp;
        var elapsed = timestamp - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var eased = easeOutCubic(progress);
        var value = Math.round(target * eased);

        if (sign === '+') {
          node.textContent = '+' + value + suffix;
        } else if (sign === '-') {
          node.textContent = '-' + value + suffix;
        } else {
          node.textContent = value + suffix;
        }

        if (progress < 1) {
          requestAnimationFrame(step);
        }
      }

      setTimeout(function () {
        requestAnimationFrame(step);
      }, delayMs || 0);
    }

    function runAllCounters() {
      metricValues.forEach(function (node, index) {
        animateValue(node, index * 180);
      });
    }

    if (!('IntersectionObserver' in window)) {
      runAllCounters();
      return;
    }

    var section = document.getElementById('resultados');
    if (!section) {
      runAllCounters();
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runAllCounters();
            observer.disconnect();
          }
        });
      },
      {
        threshold: 0.35,
        rootMargin: '0px 0px -6% 0px'
      }
    );

    observer.observe(section);
  }

  function initScrollReveal() {
    var nodes = document.querySelectorAll(
      '#inicio .row, #servicios .row, #servicesCarousel, #solucion .vx-card, #resultados .vx-metric, #procesos .vx-step, #contacto .container, footer .container'
    );

    if (!nodes.length) return;

    nodes.forEach(function (node, index) {
      node.classList.add('vx-reveal');
      node.style.transitionDelay = Math.min((index % 6) * 70, 350) + 'ms';
    });

    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (node) {
        node.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (entry.target.matches && entry.target.matches('#procesos .vx-step')) {
              setTimeout(function () {
                entry.target.classList.add('is-visible');
              }, 360);
            } else {
              entry.target.classList.add('is-visible');
            }
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.28,
        rootMargin: '0px 0px -2% 0px'
      }
    );

    nodes.forEach(function (node) {
      observer.observe(node);
    });
  }

  function initCookieNotice() {
    var STORAGE_KEY = 'vx_cookie_choice';
    var existingChoice = null;

    try {
      existingChoice = window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      existingChoice = null;
    }

    if (existingChoice === 'accepted' || existingChoice === 'rejected') return;

    var banner = document.createElement('aside');
    banner.className = 'vx-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', 'Preferencias de cookies');

    banner.innerHTML =
      '<p>Usamos cookies para mejorar tu experiencia, analizar rendimiento y optimizar conversiones. ' +
      '<a href="cookies.html">Ver política de cookies</a>.</p>' +
      '<div class="vx-cookie-actions">' +
      '<button type="button" class="btn btn-vx-outline vx-cookie-btn" data-cookie="reject">Rechazar</button>' +
      '<button type="button" class="btn btn-vx-primary vx-cookie-btn" data-cookie="accept">Aceptar</button>' +
      '</div>';

    function hideBanner() {
      banner.classList.remove('is-visible');
      setTimeout(function () {
        if (banner.parentNode) {
          banner.parentNode.removeChild(banner);
        }
      }, 260);
    }

    banner.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || !target.getAttribute) return;

      var action = target.getAttribute('data-cookie');
      if (action !== 'accept' && action !== 'reject') return;

      try {
        window.localStorage.setItem(STORAGE_KEY, action === 'accept' ? 'accepted' : 'rejected');
      } catch (e) {
      }

      hideBanner();
    });

    setTimeout(function () {
      document.body.appendChild(banner);
      requestAnimationFrame(function () {
        banner.classList.add('is-visible');
      });
    }, 6000);
  }

  document.addEventListener('DOMContentLoaded', function () {
    wireWhatsappButtons();
    closeMenuOnClick();
    moveMetricsToNav();
    initMetricsCounter();
    initScrollReveal();
    initCookieNotice();
  });
})();