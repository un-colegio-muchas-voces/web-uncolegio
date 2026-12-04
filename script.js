/* =========================================================
   UN COLEGIO, MUCHAS VOCES
   Interacciones de la landing page
   - Navbar fija, menú móvil y navegación activa
   - Acordeón accesible del programa
   - Modal de presentación de candidaturas
   - Aparición progresiva de contenidos
   - Validación del formulario de contacto
   ========================================================= */

(function () {
  'use strict';

  /* -----------------------------
     Utilidades
  ----------------------------- */
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const header = $('#site-header');
  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');
  const navLinks = $$('.nav-link[data-section]');

  /* -----------------------------
     Año actual del footer
  ----------------------------- */
  const year = $('#current-year');
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  /* -----------------------------
     Navbar: sombra al hacer scroll
     y enlace activo según sección
  ----------------------------- */
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  function setActiveLink(sectionId) {
    navLinks.forEach((link) => {
      const isActive = link.dataset.section === sectionId;
      link.classList.toggle('is-active', isActive);

      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateActiveSection() {
    if (!sections.length) return;

    const headerHeight = header ? header.offsetHeight : 0;
    const referencePoint = window.scrollY + headerHeight + 120;
    let activeSection = '';

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      if (sectionTop <= referencePoint) {
        activeSection = section.id;
      }
    });

    setActiveLink(activeSection);
  }

  let scrollTicking = false;

  function handleScroll() {
    if (scrollTicking) return;
    scrollTicking = true;

    window.requestAnimationFrame(() => {
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      }
      updateActiveSection();
      scrollTicking = false;
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', updateActiveSection);
  handleScroll();

  /* -----------------------------
     Menú móvil
  ----------------------------- */
  function closeMobileMenu() {
    if (!header || !menuToggle) return;

    header.classList.remove('menu-open');
    menuToggle.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
  }

  if (menuToggle && header && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = header.classList.toggle('menu-open');

      menuToggle.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    });

    // Cierra el menú al elegir una sección.
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Cierra el menú con la tecla Escape.
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMobileMenu();
      }
    });

    // Cierra el menú al tocar fuera de la cabecera.
    document.addEventListener('click', (event) => {
      if (header.classList.contains('menu-open') && !header.contains(event.target)) {
        closeMobileMenu();
      }
    });

    // Cierra el menú si la ventana pasa a escritorio.
    const desktopQuery = window.matchMedia('(min-width: 768px)');
    const onDesktopChange = (event) => {
      if (event.matches) closeMobileMenu();
    };

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', onDesktopChange);
    } else {
      desktopQuery.addListener(onDesktopChange);
    }
  }

  /* -----------------------------
     Acordeón del programa
  ----------------------------- */
  const programItems = $$('[data-accordion]');

  function setProgramItemState(item, isOpen) {
    const trigger = $('.program-trigger', item);
    const panel = $('.program-panel', item);

    item.classList.toggle('is-open', isOpen);

    if (trigger) {
      trigger.setAttribute('aria-expanded', String(isOpen));
    }

    if (panel) {
      panel.setAttribute('aria-hidden', String(!isOpen));
    }
  }

  programItems.forEach((item) => {
    const trigger = $('.program-trigger', item);

    // Sincroniza el estado inicial con el HTML.
    setProgramItemState(item, item.classList.contains('is-open'));

    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');

      // Comportamiento de acordeón: solo un eje abierto a la vez.
      programItems.forEach((otherItem) => {
        if (otherItem !== item) setProgramItemState(otherItem, false);
      });

      setProgramItemState(item, willOpen);
    });
  });

  /* -----------------------------
     Modal de candidaturas
  ----------------------------- */
  const modal = $('#candidate-modal');

  if (modal) {
    const modalName = $('#modal-candidate-name');
    const modalRole = $('#modal-candidate-role');
    const modalImage = $('#modal-image');
    const modalCloseButton = $('.modal-close', modal);
    const candidateCards = $$('.candidate-card[data-candidate]');
    const pageRegions = $$('header, main, footer, .skip-link');

    let lastFocusedElement = null;
    let isModalOpen = false;

    function getFocusableElements() {
      return $$(
        'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        modal
      ).filter((element) => element.getClientRects().length > 0);
    }

    function openCandidateModal(card) {
      lastFocusedElement = card;

      const candidateName = card.dataset.name || 'Candidatura';
      const candidateRole = card.dataset.role || 'Consejero/a nacional';
      const candidateImage = card.dataset.image || '';
      const candidateAlt = $('img', card)?.alt || `${candidateName}, ${candidateRole}`;

      if (modalName) modalName.textContent = candidateName;
      if (modalRole) modalRole.textContent = candidateRole;

      if (modalImage && candidateImage) {
        modalImage.src = candidateImage;
        modalImage.alt = candidateAlt;
      }

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      pageRegions.forEach((region) => region.setAttribute('inert', ''));

      isModalOpen = true;

      // Espera al siguiente frame para que el elemento ya sea visible y pueda recibir foco.
      window.requestAnimationFrame(() => {
        if (modalCloseButton) {
          modalCloseButton.focus();
        }
      });
    }

    function closeCandidateModal() {
      if (!isModalOpen) return;

      isModalOpen = false;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      pageRegions.forEach((region) => region.removeAttribute('inert'));

      // Devuelve el foco a la tarjeta que abrió el modal.
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus({ preventScroll: true });
      }
    }

    candidateCards.forEach((card) => {
      card.addEventListener('click', () => openCandidateModal(card));
    });

    // Botón de cierre, botón inferior y clic en el fondo.
    modal.addEventListener('click', (event) => {
      if (event.target.closest('[data-modal-close]')) {
        closeCandidateModal();
      }
    });

    // Cierre con Escape.
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isModalOpen) {
        event.preventDefault();
        closeCandidateModal();
      }
    });

    // Retención del foco dentro del modal.
    modal.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || !isModalOpen) return;

      const focusableElements = getFocusableElements();
      if (!focusableElements.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    });
  }

  /* -----------------------------
     Aparición progresiva al scroll
  ----------------------------- */
  const revealElements = $$('.reveal');

  if (revealElements.length) {
    if ('IntersectionObserver' in window && !reduceMotion.matches) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.06,
          rootMargin: '0px 0px -40px 0px'
        }
      );

      revealElements.forEach((element) => {
        // Lo que ya está en pantalla aparece de inmediato.
        if (element.getBoundingClientRect().top < window.innerHeight * 0.95) {
          element.classList.add('is-visible');
        } else {
          revealObserver.observe(element);
        }
      });
    } else {
      // Sin IntersectionObserver o con movimiento reducido: todo visible.
      revealElements.forEach((element) => element.classList.add('is-visible'));
    }
  }

  /* -----------------------------
     Formulario de contacto
  ----------------------------- */
  const form = $('#contact-form');

  if (form) {
    const status = $('#form-status');
    const statusText = $('#form-status-text');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const fields = [
      {
        input: $('#name'),
        error: $('#name-error'),
        validate: (value) => value.trim().length >= 3 ? '' : 'Ingresa tu nombre (mínimo 3 caracteres).'
      },
      {
        input: $('#email'),
        error: $('#email-error'),
        validate: (value) => {
          if (!value.trim()) return 'Ingresa tu correo electrónico.';
          return emailPattern.test(value.trim()) ? '' : 'Ingresa un correo electrónico válido.';
        }
      },
      {
        input: $('#message'),
        error: $('#message-error'),
        validate: (value) => value.trim().length >= 10 ? '' : 'Escribe un mensaje de al menos 10 caracteres.'
      }
    ].filter((field) => field.input && field.error);

    function showFieldError(field, message) {
      field.input.classList.add('is-invalid');
      field.input.setAttribute('aria-invalid', 'true');
      field.error.textContent = message;
      field.error.classList.add('is-visible');
    }

    function clearFieldError(field) {
      field.input.classList.remove('is-invalid');
      field.input.removeAttribute('aria-invalid');
      field.error.textContent = '';
      field.error.classList.remove('is-visible');
    }

    function validateField(field) {
      const message = field.validate(field.input.value);

      if (message) {
        showFieldError(field, message);
        return false;
      }

      clearFieldError(field);
      return true;
    }

    fields.forEach((field) => {
      // Valida al salir del campo si ya tiene contenido.
      field.input.addEventListener('blur', () => {
        if (field.input.value.trim() !== '') {
          validateField(field);
        }
      });

      // Corrige el error en cuanto la persona empieza a escribir.
      field.input.addEventListener('input', () => {
        if (field.input.classList.contains('is-invalid')) {
          validateField(field);
        }

        if (status) status.hidden = true;
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (status) status.hidden = true;

      const results = fields.map((field) => validateField(field));
      const firstInvalidIndex = results.findIndex((isValid) => !isValid);

      if (firstInvalidIndex !== -1) {
        fields[firstInvalidIndex].input.focus();
        return;
      }

      const name = $('#name')?.value.trim() || 'periodista';

      // Confirmación en la interfaz. No hay envío real a un servidor.
      if (status && statusText) {
        statusText.textContent = `¡Gracias, ${name}! Tu mensaje fue enviado correctamente.`;
        status.hidden = false;
        status.focus({ preventScroll: true });
      }

      form.reset();
      fields.forEach(clearFieldError);
    });
  }

  /* -----------------------------
     Actualización si cambia la preferencia
     de movimiento durante la sesión
  ----------------------------- */
  const handleMotionPreference = (event) => {
    if (event.matches) {
      $$('.reveal').forEach((element) => element.classList.add('is-visible'));
    }
  };

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', handleMotionPreference);
  } else {
    reduceMotion.addListener(handleMotionPreference);
  }
})();
