
    // ---------- Menu toggle ----------
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const overlay = document.getElementById('overlay');

    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
      overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navMenu.classList.remove('active');
      overlay.classList.remove('active');
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        overlay.classList.remove('active');
      });
    });

    // ---------- Loading logic ----------
    const loadingScreen = document.getElementById('loadingScreen');
    const loadingBar = document.getElementById('loadingBar');
    const progressTop = document.getElementById('progressTop');

    // Simula progresso durante o load (você pode remover simulação se preferir usar eventos reais)
    let loadProgress = 0;
    const simulateLoading = setInterval(() => {
      loadProgress += Math.random() * 12; // flutuação natural
      if (loadProgress >= 98) loadProgress = 98;
      loadingBar.style.width = loadProgress + '%';
    }, 2000);

    window.addEventListener('load', () => {
      // garante preenchimento final
      clearInterval(simulateLoading);
      loadingBar.style.width = '100%';

      // pequena espera para a animação ser percebida
      setTimeout(() => {
        loadingScreen.classList.add('hidden');
        loadingScreen.setAttribute('aria-hidden', 'true');

        // remove totalmente do fluxo após transição
        setTimeout(() => loadingScreen.style.display = 'none', 2000);

        // inicia o reveal (first pass)
        initReveal();
      }, 800); // ajuste se quiser mais/menos tempo
    });

    // ---------- Top progress bar (scroll) ----------
    function updateTopProgress() {
      const scrolled = window.scrollY || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = (scrolled / (height || 1)) * 100;
      progressTop.style.width = Math.min(Math.max(pct, 0), 100) + '%';
    }
    window.addEventListener('scroll', updateTopProgress, { passive: true });
    window.addEventListener('resize', updateTopProgress);

    // ---------- Scroll reveal (IntersectionObserver) ----------
    // Aplica efeito intenso (zoom + blur fade) em todos os elementos com data-reveal
    const revealElements = Array.from(document.querySelectorAll('[data-reveal]'));

    function initReveal() {
      // safety - if no elements, nothing to do
      if (!revealElements.length) return;

      const options = {
        root: null,
        rootMargin: '0px 0px -10% 0px',
        threshold: [0, 0.1, 0.2, 0.4]
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          const el = entry.target;
          if (entry.intersectionRatio > 0.12) {
            // adiciona classe com pequeno delay baseado na posição para stagger
            const delay = Math.min(Math.abs(entry.boundingClientRect.top) / 1200, 0.45);
            el.style.transitionDelay = (delay * 0.6) + 's';
            el.classList.add('revealed');
          } else {
            // remove para permitir animação reversível ao subir/descer
            el.classList.remove('revealed');
            el.style.transitionDelay = '';
          }
        });
      }, options);

      revealElements.forEach(el => {
        // aplica classe base .reveal se não existir (compatibilidade)
        if (!el.classList.contains('reveal')) el.classList.add('reveal');
        observer.observe(el);
      });
    }

    // Inicializa reveal imediato se load já ocorreu (caso de cache)
    if (document.readyState === 'complete') {
      setTimeout(() => {
        loadingBar.style.width = '100%';
        loadingScreen.classList.add('hidden');
        initReveal();
      }, 300);
    }

    // ---------- small enhancement: keyboard navigation between sections ----------
    document.addEventListener('keydown', function(e) {
      if (['ArrowDown','PageDown','ArrowUp','PageUp'].includes(e.key)) {
        const sections = Array.from(document.querySelectorAll('section, main, footer'));
        const scrollPos = window.scrollY;
        let currentIndex = 0;
        sections.forEach((s, i) => {
          if (s.offsetTop <= scrollPos + 120) currentIndex = i;
        });

        if (e.key === 'ArrowDown' || e.key === 'PageDown') {
          e.preventDefault();
          const next = sections[Math.min(currentIndex + 1, sections.length - 1)];
          if (next) next.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
          e.preventDefault();
          const prev = sections[Math.max(currentIndex - 1, 0)];
          if (prev) prev.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });

    // ---------- ensure top progress initialized ----------
    updateTopProgress();
  