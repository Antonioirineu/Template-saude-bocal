/**
 * Lumina Odontologia Especializada — Template de Portfólio
 * Script principal de interatividade, acessibilidade e configuração centralizada.
 */
(() => {
  'use strict';

  /**
   * Configuração centralizada para personalização rápida do template.
   * Altere apenas os valores abaixo para adaptar para outra clínica.
   */
  const CLINIC_CONFIG = {
    clinicName: 'Lumina Odontologia Especializada',
    whatsappPhone: '5511999999999',
    defaultMessage:
      'Olá! Gostaria de agendar minha avaliação na Lumina Odontologia Especializada.',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Av.+Brigadeiro+Faria+Lima+2450+Jardim+Paulistano+Sao+Paulo+SP'
  };

  /**
   * Constrói a URL oficial do WhatsApp com mensagem codificada.
   * @param {string} message
   * @returns {string}
   */
  function buildWhatsAppUrl(message) {
    const cleanPhone = CLINIC_CONFIG.whatsappPhone.replace(/\D/g, '');
    const text = encodeURIComponent(message || CLINIC_CONFIG.defaultMessage);
    return `https://wa.me/${cleanPhone}?text=${text}`;
  }

  /**
   * Hidrata links de WhatsApp e Google Maps a partir de CLINIC_CONFIG.
   */
  function hydrateDynamicLinks() {
    document.querySelectorAll('[data-wa-message]').forEach((link) => {
      const customMessage = link.getAttribute('data-wa-message');
      link.setAttribute('href', buildWhatsAppUrl(customMessage));
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });

    document.querySelectorAll('[data-maps-link]').forEach((link) => {
      link.setAttribute('href', CLINIC_CONFIG.mapsUrl);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });
  }

  /**
   * Atualiza o estado elevado do cabeçalho fixo ao rolar a página.
   */
  function initStickyHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const updateHeaderState = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };

    updateHeaderState();
    window.addEventListener('scroll', updateHeaderState, { passive: true });
  }

  /**
   * Controla o menu de navegação móvel com suporte a teclado e resize.
   */
  function initMobileMenu() {
    const toggleBtn = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (!toggleBtn || !mobileMenu) return;

    const setMenuOpen = (isOpen) => {
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute(
        'aria-label',
        isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
      );
      mobileMenu.hidden = !isOpen;
    };

    toggleBtn.addEventListener('click', () => {
      const isCurrentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isCurrentlyOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        setMenuOpen(false);
        toggleBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && !mobileMenu.hidden) {
        setMenuOpen(false);
      }
    });
  }

  /**
   * Destaca o item correspondente na navegação desktop conforme a seção visível.
   */
  function initActiveNavigation() {
    const navLinks = Array.from(document.querySelectorAll('.site-nav .nav-link'));
    if (!navLinks.length) return;

    const sectionPairs = navLinks
      .map((link) => {
        const targetId = link.getAttribute('href');
        const section = targetId && targetId.startsWith('#')
          ? document.querySelector(targetId)
          : null;
        return section ? { link, section } : null;
      })
      .filter(Boolean);

    if (!sectionPairs.length) return;

    const updateActiveLink = () => {
      const scrollMarker = window.scrollY + 140;
      let activePair = sectionPairs[0];

      for (const pair of sectionPairs) {
        if (pair.section.offsetTop <= scrollMarker) {
          activePair = pair;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;
      if (nearBottom) {
        activePair = sectionPairs[sectionPairs.length - 1];
      }

      sectionPairs.forEach(({ link }) => {
        link.classList.toggle('is-active', link === activePair.link);
      });
    };

    updateActiveLink();
    window.addEventListener('scroll', updateActiveLink, { passive: true });
  }

  /**
   * Anima suavemente a entrada dos blocos conforme entram no campo de visão.
   */
  function initScrollReveal() {
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!elements.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const revealElement = (el) => {
      const delay = Number(el.getAttribute('data-reveal-delay') || 0);
      if (delay > 0) {
        el.style.transitionDelay = `${delay}ms`;
      }
      el.classList.add('is-visible');
    };

    document.body.classList.add('js-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealElement(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    elements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportHeight * 0.94) {
        revealElement(el);
      } else {
        observer.observe(el);
      }
    });

    // Garantia de segurança para nunca manter conteúdo oculto
    window.setTimeout(() => {
      elements.forEach((el) => {
        if (!el.classList.contains('is-visible')) {
          revealElement(el);
          observer.unobserve(el);
        }
      });
    }, 3500);
  }

  /**
   * Atualiza o ano do rodapé automaticamente.
   */
  function updateCopyrightYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    hydrateDynamicLinks();
    initStickyHeader();
    initMobileMenu();
    initActiveNavigation();
    initScrollReveal();
    updateCopyrightYear();
  });
})();
