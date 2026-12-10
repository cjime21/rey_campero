/**
 * ==========================================================================
 * MEZCAL REY CAMPERO — EDICIÓN ESPECIAL DÍA DE MUERTOS
 * Age Gate, botella 3D protagonista con parallax, inclinación 3D en tarjetas,
 * sellos circulares rotatorios con scroll, galería Lightbox y modal de reserva
 * ==========================================================================
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  /* ------------------------------------------------------------------------
     GALERÍA FOTOGRÁFICA (6 FOTOGRAFÍAS LIMPIAS)
     ------------------------------------------------------------------------ */
  const ALBUM_PHOTOS = [
    {
      src: 'img/IMG_6072.jpg',
      alt: 'Botella Mezcal Rey Campero Edición Especial Día de Muertos en altar de piedra con caballitos y flores',
      caption: 'Altar de piedra y flor de ofrenda'
    },
    {
      src: 'img/IMG_6094.jpg',
      alt: 'Botella Mezcal Rey Campero sobre el pasto con reflejo dorado en el lago',
      caption: 'Ocaso sobre el agua quieta'
    },
    {
      src: 'img/IMG_6104.jpg',
      alt: 'Mezcal Rey Campero Edición Día de Muertos en el bosque',
      caption: 'Sombra y silencio del bosque'
    },
    {
      src: 'img/IMG_6083.jpg',
      alt: 'Mezcal Rey Campero sobre madera frente al lago',
      caption: 'Madera envejecida a la orilla'
    },
    {
      src: 'img/IMG_6089.jpg',
      alt: 'Mezcal Rey Campero sobre tierra húmeda y hojas secas',
      caption: 'Tierra húmeda y hoja seca'
    },
    {
      src: 'img/_DSC9362.jpg',
      alt: 'Mezcal Rey Campero sobre roca rodeado de flores de Día de Muertos',
      caption: 'Roca florida de ofrenda'
    }
  ];

  /* ------------------------------------------------------------------------
     0. RESILIENCIA DE EXTENSIÓN (.png <-> .jpg) PARA JAGUARES Y ETIQUETA
     ------------------------------------------------------------------------ */
  function initExtensionFallback() {
    document.querySelectorAll('img[data-fallback-ext]').forEach(function (img) {
      img.addEventListener('error', function () {
        if (img.dataset.fallbackTried === 'true') return;
        img.dataset.fallbackTried = 'true';
        const altExt = img.dataset.fallbackExt;
        const current = img.getAttribute('src') || '';
        const nextSrc = current.replace(/\.[a-zA-Z0-9]+$/, altExt);
        if (nextSrc !== current) {
          img.setAttribute('src', nextSrc);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     1. VERIFICACIÓN DE EDAD (+18) EN PAPEL PERGAMINO
     ------------------------------------------------------------------------ */
  function initAgeGate(onUnlock) {
    const gate = document.getElementById('age-gate');
    const btnConfirm = document.getElementById('btn-age-confirm');
    const btnExit = document.getElementById('btn-age-exit');
    const btnRetry = document.getElementById('btn-age-retry');
    const actionsBox = document.getElementById('age-gate-actions');
    const deniedBox = document.getElementById('age-gate-denied');

    if (!gate) {
      document.body.classList.remove('is-locked');
      onUnlock();
      return;
    }

    const STORAGE_KEY = 'reycampero_botanical_age_ok';

    function enterBroadsheet(skipAnim) {
      document.body.classList.remove('is-locked');
      if (skipAnim) {
        gate.style.display = 'none';
        gate.setAttribute('aria-hidden', 'true');
        onUnlock();
        return;
      }

      gate.classList.add('is-hidden');
      gate.setAttribute('aria-hidden', 'true');
      window.setTimeout(function () {
        gate.style.display = 'none';
      }, 780);
      onUnlock();
    }

    try {
      if (sessionStorage.getItem(STORAGE_KEY) === 'true') {
        enterBroadsheet(true);
        return;
      }
    } catch (e) {
      // Continuar mostrando el modal
    }

    if (btnConfirm) {
      btnConfirm.addEventListener('click', function () {
        try {
          sessionStorage.setItem(STORAGE_KEY, 'true');
        } catch (e) {
          // Ignorar
        }
        enterBroadsheet(false);
      });
    }

    if (btnExit && actionsBox && deniedBox) {
      btnExit.addEventListener('click', function () {
        actionsBox.hidden = true;
        deniedBox.hidden = false;
      });
    }

    if (btnRetry && actionsBox && deniedBox) {
      btnRetry.addEventListener('click', function () {
        deniedBox.hidden = true;
        actionsBox.hidden = false;
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. NAVEGACIÓN Y MENÚ MÓVIL
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const toggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const links = document.querySelectorAll('.site-nav__link');

    if (toggle && mobileNav) {
      function setOpen(open) {
        toggle.setAttribute('aria-expanded', String(open));
        mobileNav.hidden = !open;
      }

      toggle.addEventListener('click', function () {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
      });

      mobileNav.querySelectorAll('a, button').forEach(function (el) {
        el.addEventListener('click', function () { setOpen(false); });
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !mobileNav.hidden) {
          setOpen(false);
        }
      });
    }

    if ('IntersectionObserver' in window && links.length) {
      const sections = ['infografia', 'guardianes', 'cronica']
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);

      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              const target = '#' + entry.target.id;
              links.forEach(function (link) {
                link.classList.toggle('is-active', link.getAttribute('href') === target);
              });
            }
          });
        },
        { rootMargin: '-38% 0px -45% 0px', threshold: 0.05 }
      );

      sections.forEach(function (sec) { observer.observe(sec); });
    }
  }

  /* ------------------------------------------------------------------------
     3. RELIEVE 3D AMORTIGUADO (BOTELLA HERO, ETIQUETA, JAGUARES Y FOTOS)
     ------------------------------------------------------------------------ */
  function initPostcardTilt() {
    if (isTouchDevice || prefersReducedMotion) return;

    const cards = document.querySelectorAll('[data-card-tilt]');
    cards.forEach(function (card) {
      const state = { tx: 0, ty: 0, cx: 0, cy: 0, raf: null };
      const isHeroBottle = card.classList.contains('hero-bottle-tilt');
      const MAX_DEG = isHeroBottle ? 7.5 : 5.0;

      function tick() {
        state.cx += (state.tx - state.cx) * 0.08;
        state.cy += (state.ty - state.cy) * 0.08;

        card.style.transform =
          'rotateX(' + state.cx.toFixed(3) + 'deg) rotateY(' + state.cy.toFixed(3) + 'deg)';

        const done =
          Math.abs(state.tx - state.cx) < 0.01 &&
          Math.abs(state.ty - state.cy) < 0.01;

        if (!done) {
          state.raf = window.requestAnimationFrame(tick);
        } else {
          state.raf = null;
        }
      }

      function kick() {
        if (!state.raf) state.raf = window.requestAnimationFrame(tick);
      }

      const listenTarget = isHeroBottle ? (card.closest('.hero-bottle-stage') || card) : card;

      listenTarget.addEventListener('pointermove', function (e) {
        const rect = listenTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        state.ty = nx * (MAX_DEG * 2);
        state.tx = -ny * (MAX_DEG * 2);
        kick();
      });

      listenTarget.addEventListener('pointerleave', function () {
        state.tx = 0;
        state.ty = 0;
        kick();
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. LIGHTBOX DE GALERÍA (6 FOTOGRAFÍAS CON SUBTÍTULO EDITORIAL)
     ------------------------------------------------------------------------ */
  function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lb-img');
    const lbCaption = document.getElementById('lb-caption');
    const btnPrev = document.getElementById('lb-prev');
    const btnNext = document.getElementById('lb-next');
    const albumBtns = document.querySelectorAll('[data-album-index]');
    const closeBtns = document.querySelectorAll('[data-close-lightbox]');

    if (!lightbox || !lbImg) return;

    let index = 0;

    function renderAlbum(i) {
      index = (i + ALBUM_PHOTOS.length) % ALBUM_PHOTOS.length;
      const item = ALBUM_PHOTOS[index];
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      if (lbCaption) lbCaption.textContent = item.caption;

      if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
        gsap.fromTo(lbImg, { opacity: 0.25 }, { opacity: 1, duration: 0.45, ease: 'power2.out' });
      }
    }

    function open() {
      lightbox.hidden = false;
      document.body.classList.add('modal-open');
    }

    function close() {
      lightbox.hidden = true;
      document.body.classList.remove('modal-open');
    }

    albumBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderAlbum(parseInt(btn.dataset.albumIndex || '0', 10));
        open();
      });
    });

    closeBtns.forEach(function (el) { el.addEventListener('click', close); });

    if (btnPrev) btnPrev.addEventListener('click', function () { renderAlbum(index - 1); });
    if (btnNext) btnNext.addEventListener('click', function () { renderAlbum(index + 1); });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') renderAlbum(index - 1);
      if (event.key === 'ArrowRight') renderAlbum(index + 1);
    });
  }

  /* ------------------------------------------------------------------------
     5. MODAL DE SOLICITUD DE EDICIÓN LIMITADA
     ------------------------------------------------------------------------ */
  function initReserveModal() {
    const modal = document.getElementById('reserve-modal');
    const openBtns = document.querySelectorAll('[data-open-reserve]');
    const closeBtns = document.querySelectorAll('[data-close-modal]');
    const formWrap = document.getElementById('reserve-form-wrap');
    const form = document.getElementById('reserve-form');
    const doneWrap = document.getElementById('reserve-done-wrap');
    const doneText = document.getElementById('reserve-done-text');

    if (!modal) return;

    function open() {
      if (formWrap) formWrap.hidden = false;
      if (doneWrap) doneWrap.hidden = true;
      modal.hidden = false;
      document.body.classList.add('modal-open');
      const firstInput = modal.querySelector('input');
      if (firstInput) window.setTimeout(function () { firstInput.focus(); }, 60);
    }

    function close() {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
    }

    openBtns.forEach(function (btn) { btn.addEventListener('click', open); });
    closeBtns.forEach(function (btn) { btn.addEventListener('click', close); });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !modal.hidden) close();
    });

    if (form && formWrap && doneWrap && doneText) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const name = (document.getElementById('f-name')?.value || '').trim();
        const email = (document.getElementById('f-email')?.value || '').trim();
        const qty = document.getElementById('f-qty')?.value || '1';
        const city = (document.getElementById('f-city')?.value || '').trim();

        const bottles = qty === '1' ? '1 botella' : qty + ' botellas';

        doneText.textContent =
          'Gracias, ' + name + '. Registramos tu solicitud de ' + bottles +
          ' de Mezcal Rey Campero Edición Especial Día de Muertos (Espadín Joven · 700 ml · 38% Alc. Vol. · Lote L 004 26) hacia ' +
          city + '. Recibirás confirmación en ' + email + '.';

        formWrap.hidden = true;
        doneWrap.hidden = false;
        form.reset();
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. SCROLL EDITORIAL (GSAP + SCROLLTRIGGER):
        Parallax en botella Hero, rotación de sellos circulares y apariciones
     ------------------------------------------------------------------------ */
  function initEditorialScroll() {
    if (typeof gsap === 'undefined' || prefersReducedMotion) return;

    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Parallax flotante suave sobre img/producto.png al hacer scroll
    const heroBottleWrap = document.querySelector('[data-hero-bottle-parallax]');
    if (heroBottleWrap && !isTouchDevice) {
      gsap.to(heroBottleWrap, {
        y: -36,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.9
        }
      });
    }

    // Aparición suave de bloques
    gsap.utils.toArray('.reveal-up').forEach(function (el) {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 1.0,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 87%',
          once: true
        }
      });
    });

    // Galería escalonada
    const albumCards = gsap.utils.toArray('.reveal-card');
    if (albumCards.length) {
      gsap.from(albumCards, {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.album-grid',
          start: 'top 86%',
          once: true
        }
      });
    }

    // Sellos circulares vintage que rotan lentamente con el scroll
    gsap.utils.toArray('[data-scroll-spin]').forEach(function (stamp) {
      const dir = parseFloat(stamp.dataset.scrollSpin || '1');
      gsap.to(stamp, {
        rotation: 95 * dir,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9
        }
      });
    });

    // Parallax delicado en el díptico del ritual
    if (!isTouchDevice) {
      gsap.utils.toArray('[data-parallax-y]').forEach(function (el) {
        const dy = parseFloat(el.dataset.parallaxY || '0');
        gsap.to(el, {
          y: dy,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.0
          }
        });
      });
    }
  }

  function playHeroReveal() {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
    if (typeof gsap === 'undefined' || prefersReducedMotion) return;

    gsap.from('.reveal-hero', {
      y: 22,
      opacity: 0,
      duration: 1.05,
      stagger: 0.12,
      ease: 'power2.out',
      clearProps: 'transform'
    });
  }

  /* ------------------------------------------------------------------------
     7. ANIMACIÓN DE JAGUARES GUARDIANES AL ENTRAR CADA TARJETA (img/video_1.mp4)
        - Recorte en tiempo real de fondo negro puro (r,g,b < 18 -> alpha = 0)
        - Disparo desde 0s al entrar en viewport y pausa en el último fotograma
        - Máximo 1 video activo a la vez para óptimo rendimiento
     ------------------------------------------------------------------------ */
  function initJaguarVideoCrests() {
    const stages = Array.from(document.querySelectorAll('[data-jaguar-video]'));
    if (!stages.length) return;

    const MAX_CANVAS_W = window.innerWidth < 768 ? 480 : 760;
    let activeController = null;

    const controllers = stages.map(function (stage) {
      const video = stage.querySelector('.jaguar-stage__video');
      const canvas = stage.querySelector('.jaguar-stage__canvas');
      const ctx = canvas ? canvas.getContext('2d', { willReadFrequently: true }) : null;
      const sectionCard = stage.closest('.section') || stage;

      const ctrl = {
        stage: stage,
        sectionCard: sectionCard,
        video: video,
        canvas: canvas,
        ctx: ctx,
        rafId: null,
        fallbackMode: !ctx,
        unavailable: false,
        sized: false
      };

      if (!video) {
        ctrl.unavailable = true;
        stage.classList.add('is-unavailable');
        return ctrl;
      }

      video.muted = true;
      video.playsInline = true;
      video.loop = false;

      video.addEventListener('error', function () {
        ctrl.unavailable = true;
        stopLoop(ctrl);
        stage.classList.add('is-unavailable');
      });

      video.addEventListener('loadedmetadata', function () {
        sizeCanvas(ctrl);
      });

      video.addEventListener('ended', function () {
        // Dibujar el último fotograma simétrico y pausar sin loop
        if (!ctrl.fallbackMode) {
          renderKeyedFrame(ctrl);
        }
        stopLoop(ctrl);
        if (activeController === ctrl) {
          activeController = null;
        }
      });

      return ctrl;
    });

    function sizeCanvas(ctrl) {
      if (ctrl.sized || !ctrl.canvas || !ctrl.video.videoWidth || !ctrl.video.videoHeight) {
        return;
      }
      const ratio = ctrl.video.videoHeight / ctrl.video.videoWidth;
      const targetW = Math.min(ctrl.video.videoWidth, MAX_CANVAS_W);
      const targetH = Math.max(1, Math.round(targetW * ratio));
      ctrl.canvas.width = targetW;
      ctrl.canvas.height = targetH;
      ctrl.sized = true;
    }

    function stopLoop(ctrl) {
      if (ctrl.rafId) {
        window.cancelAnimationFrame(ctrl.rafId);
        ctrl.rafId = null;
      }
    }

    function pauseController(ctrl) {
      if (!ctrl || ctrl.unavailable) return;
      stopLoop(ctrl);
      if (!ctrl.video.paused) {
        ctrl.video.pause();
      }
      if (activeController === ctrl) {
        activeController = null;
      }
    }

    function renderKeyedFrame(ctrl) {
      if (ctrl.fallbackMode || !ctrl.ctx || ctrl.video.readyState < 2) return;
      sizeCanvas(ctrl);
      if (!ctrl.sized) return;

      const w = ctrl.canvas.width;
      const h = ctrl.canvas.height;
      ctrl.ctx.drawImage(ctrl.video, 0, 0, w, h);

      try {
        const frame = ctrl.ctx.getImageData(0, 0, w, h);
        const data = frame.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          if (r < 18 && g < 18 && b < 18) {
            data[i + 3] = 0;
          } else {
            const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
            if (maxC < 34) {
              data[i + 3] = Math.round(((maxC - 18) / 16) * 255);
            }
          }
        }

        ctrl.ctx.putImageData(frame, 0, 0);
      } catch (securityErr) {
        // Respaldo elegante automático si el navegador bloquea lectura de píxeles en file://
        ctrl.fallbackMode = true;
        ctrl.stage.classList.add('is-fallback-vignette');
        stopLoop(ctrl);
      }
    }

    function drawLoop(ctrl) {
      if (ctrl.unavailable || ctrl.fallbackMode || ctrl.video.paused || ctrl.video.ended) {
        ctrl.rafId = null;
        return;
      }
      if (!document.hidden) {
        renderKeyedFrame(ctrl);
      }
      ctrl.rafId = window.requestAnimationFrame(function () {
        drawLoop(ctrl);
      });
    }

    function playController(ctrl) {
      if (!ctrl || ctrl.unavailable) return;

      // Garantizar que solo se reproduzca el video de la tarjeta visible
      if (activeController && activeController !== ctrl) {
        pauseController(activeController);
      }

      ctrl.stage.classList.add('is-visible');

      // Si el usuario prefiere movimiento reducido, mostrar el fotograma final simétrico
      if (prefersReducedMotion) {
        const showFinalFrame = function () {
          if (ctrl.video.duration && isFinite(ctrl.video.duration)) {
            ctrl.video.currentTime = Math.max(0, ctrl.video.duration - 0.05);
          }
          ctrl.video.addEventListener('seeked', function onSeeked() {
            ctrl.video.removeEventListener('seeked', onSeeked);
            if (!ctrl.fallbackMode) renderKeyedFrame(ctrl);
          });
        };
        if (ctrl.video.readyState >= 1) {
          showFinalFrame();
        } else {
          ctrl.video.addEventListener('loadedmetadata', showFinalFrame, { once: true });
        }
        return;
      }

      activeController = ctrl;
      stopLoop(ctrl);

      try {
        ctrl.video.currentTime = 0;
      } catch (e) {
        // Si aún no termina de cargar metadatos, comenzará desde 0 al reproducir
      }

      const playPromise = ctrl.video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(function () {
            if (!ctrl.fallbackMode) {
              drawLoop(ctrl);
            }
          })
          .catch(function () {
            // Fallo silencioso si el navegador restringe autoplay
          });
      } else if (!ctrl.fallbackMode) {
        drawLoop(ctrl);
      }
    }

    if ('IntersectionObserver' in window) {
      const cardObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            const ctrl = controllers.find(function (c) { return c.sectionCard === entry.target; });
            if (!ctrl || ctrl.unavailable) return;

            if (entry.isIntersecting) {
              playController(ctrl);
            } else {
              pauseController(ctrl);
            }
          });
        },
        { threshold: 0.22 }
      );

      controllers.forEach(function (ctrl) {
        if (!ctrl.unavailable) {
          cardObserver.observe(ctrl.sectionCard);
        }
      });
    } else {
      controllers.forEach(playController);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden && activeController) {
        pauseController(activeController);
      }
    });
  }

  /* ------------------------------------------------------------------------
     INICIALIZACIÓN
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initExtensionFallback();
    initNavigation();
    initPostcardTilt();
    initLightbox();
    initReserveModal();
    initEditorialScroll();

    initAgeGate(function () {
      playHeroReveal();
      initJaguarVideoCrests();
    });
  });
})();
