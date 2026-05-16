/* ================================================================
   LF STUDIO — JavaScript principal
   Inspirado en Gensler.com — Arquitectura & Diseño
   ================================================================

   Módulos incluidos:
   1. Navbar — scroll behavior + menú hamburguesa
   2. Smooth scroll — navegación suave a secciones
   3. Reveal on scroll — animaciones de entrada (Intersection Observer)
   4. Hero fade-up — animación de entrada al cargar la página
   5. Parallax del hero — efecto de profundidad suave
   6. Contadores animados — cifras en la sección stats
   7. Nav link activo — resalta el link de la sección visible
   8. Newsletter — feedback visual al enviar el formulario

================================================================ */


/* ----------------------------------------------------------------
   1. NAVBAR
   - Añade clase 'scrolled' cuando el usuario hace scroll
   - Controla la apertura/cierre del menú móvil
   - Cierra el menú al hacer clic en un link o al redimensionar
---------------------------------------------------------------- */

(function initNavbar() {

    var navbar     = document.getElementById('navbar');
    var hamburger  = document.getElementById('hamburger');
    var mobileMenu = document.getElementById('mobileMenu');

    if (!navbar || !hamburger || !mobileMenu) return;

    var mobileLinks = mobileMenu.querySelectorAll('a');
    var isMenuOpen  = false;


    /* --- Scroll: clase 'scrolled' -------------------------------- */

    function handleScroll() {
        var scrolled = window.scrollY > 50;
        navbar.classList.toggle('scrolled', scrolled);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Ejecutar al cargar (por si la página ya tiene scroll)


    /* --- Abrir / cerrar menú móvil ------------------------------ */

    function openMenu() {
        isMenuOpen = true;
        mobileMenu.classList.add('open');
        hamburger.classList.add('active');
        hamburger.setAttribute('aria-expanded', 'true');
        mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Bloquear scroll del body
    }

    function closeMenu() {
        isMenuOpen = false;
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function toggleMenu() {
        if (isMenuOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    }

    hamburger.addEventListener('click', toggleMenu);


    /* --- Cerrar al hacer clic en un link del menú --------------- */

    mobileLinks.forEach(function (link) {
        link.addEventListener('click', closeMenu);
    });


    /* --- Cerrar al redimensionar a desktop ----------------------- */

    window.addEventListener('resize', function () {
        if (window.innerWidth > 768 && isMenuOpen) {
            closeMenu();
        }
    });


    /* --- Cerrar al presionar Escape ----------------------------- */

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && isMenuOpen) {
            closeMenu();
            hamburger.focus(); // Devolver foco al botón
        }
    });

})();


/* ----------------------------------------------------------------
   2. SMOOTH SCROLL
   Intercepta todos los clicks en links con href="#seccion" y
   hace scroll suave descontando la altura del navbar fijo.
---------------------------------------------------------------- */

(function initSmoothScroll() {

    var navHeight = parseInt(
        getComputedStyle(document.documentElement)
            .getPropertyValue('--nav-height'),
        10
    ) || 72;

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {

            var targetId = this.getAttribute('href');

            // Ignorar "#" solo (links vacíos)
            if (targetId === '#') return;

            var target = document.querySelector(targetId);
            if (!target) return;

            e.preventDefault();

            var offsetTop = target.getBoundingClientRect().top
                          + window.pageYOffset
                          - navHeight;

            window.scrollTo({
                top:      offsetTop,
                behavior: 'smooth'
            });
        });
    });

})();


/* ----------------------------------------------------------------
   3. REVEAL ON SCROLL
   Usa IntersectionObserver para añadir la clase 'visible' a los
   elementos con clase 'reveal' cuando entran en el viewport.

   Características:
   - Anima solo una vez (unobserve después de visible)
   - Stagger dinámico: cuando varios hermanos entran juntos,
     cada uno recibe un delay escalonado según su índice en el batch
   - Respeta prefers-reduced-motion: agrega .visible sin animación
---------------------------------------------------------------- */

(function initReveal() {

    var elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    /* Si el usuario prefiere menos movimiento: mostrar todo sin animar */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        elements.forEach(function (el) { el.classList.add('visible'); });
        return;
    }

    var STAGGER_MS = 80; /* ms de delay entre cada hermano en el mismo grupo */

    var observer = new IntersectionObserver(
        function (entries) {

            /*
             * Agrupar las entradas por elemento padre.
             * Cuando múltiples hermanos entran al viewport en el mismo
             * batch del observer, forman un grupo y reciben delays
             * escalonados (0ms, 80ms, 160ms…).
             * Un elemento solitario siempre recibe 0ms de delay.
             */
            var groups = new Map();

            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var parent = entry.target.parentElement;
                if (!groups.has(parent)) groups.set(parent, []);
                groups.get(parent).push(entry.target);
            });

            groups.forEach(function (targets) {
                targets.forEach(function (target, index) {
                    var delay = targets.length > 1 ? index * STAGGER_MS : 0;
                    target.style.transitionDelay = delay + 'ms';
                    target.classList.add('visible');
                    observer.unobserve(target);
                });
            });
        },
        {
            threshold:  0.08,   /* Activar cuando el 8% del elemento es visible */
            rootMargin: '0px 0px -40px 0px'
        }
    );

    elements.forEach(function (el) {
        observer.observe(el);
    });

})();


/* ----------------------------------------------------------------
   4. HERO FADE-UP
   Activa las clases 'fade-up' del hero con delays escalonados
   al cargar la página (sin esperar scroll).
   Respeta prefers-reduced-motion: muestra todo de inmediato.
---------------------------------------------------------------- */

(function initHeroFadeUp() {

    var fadeElements = document.querySelectorAll('.hero .fade-up');
    if (!fadeElements.length) return;

    /* Sin animación si el usuario lo prefiere */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        fadeElements.forEach(function (el) { el.classList.add('visible'); });
        return;
    }

    var BASE_DELAY = 300; /* ms antes del primer elemento */
    var STAGGER    = 180; /* ms entre cada elemento */

    fadeElements.forEach(function (el, index) {
        setTimeout(function () {
            el.classList.add('visible');
        }, BASE_DELAY + index * STAGGER);
    });

})();


/* ----------------------------------------------------------------
   5. PARALLAX DEL HERO
   Desplaza la imagen del hero a una velocidad menor al scroll,
   creando efecto de profundidad. Solo en dispositivos donde el
   usuario no haya solicitado reducción de movimiento.
---------------------------------------------------------------- */

(function initHeroParallax() {

    var heroImage = document.querySelector('.hero-video, .hero-image');
    var heroEl    = document.querySelector('.hero');

    if (!heroImage || !heroEl) return;

    // Respetar la preferencia de accesibilidad del sistema
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var PARALLAX_FACTOR = 0.28; // 0 = sin efecto, 0.5 = medio, 1 = mismo speed

    function applyParallax() {
        var scrollY  = window.pageYOffset;
        var heroH    = heroEl.offsetHeight;

        // Solo aplicar mientras el hero sea visible
        if (scrollY <= heroH) {
            heroImage.style.transform = 'translateY(' + (scrollY * PARALLAX_FACTOR) + 'px)';
        }
    }

    window.addEventListener('scroll', applyParallax, { passive: true });

})();


/* ----------------------------------------------------------------
   6. CONTADORES ANIMADOS
   Anima los números de la sección stats desde 0 hasta el valor
   en data-target usando easing ease-out y requestAnimationFrame.
   Se activa cuando el elemento entra en viewport.
---------------------------------------------------------------- */

(function initCounters() {

    var counters = document.querySelectorAll('.stat-number[data-target]');
    if (!counters.length) return;

    var DURATION = 1800; // ms que tarda la animación completa


    /* --- Función de easing: ease-out cúbico -------------------- */

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }


    /* --- Animar un solo contador ------------------------------- */

    function animateCounter(el) {
        var target    = parseInt(el.getAttribute('data-target'), 10);
        var startTime = null;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;

            var elapsed  = timestamp - startTime;
            var progress = Math.min(elapsed / DURATION, 1);
            var value    = Math.round(easeOutCubic(progress) * target);

            // Formato: número con separador de miles (locale español)
            el.textContent = value.toLocaleString('es-MX');

            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    }


    /* --- IntersectionObserver: activar al entrar en viewport --- */

    var observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.6 }
    );

    counters.forEach(function (counter) {
        observer.observe(counter);
    });

})();


/* ----------------------------------------------------------------
   7. NAV LINK ACTIVO
   Resalta el link de la sección que el usuario está viendo
   añadiendo/quitando la clase 'active' con IntersectionObserver.
---------------------------------------------------------------- */

(function initActiveNavLink() {

    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link:not(.nav-cta)');

    if (!sections.length || !navLinks.length) return;

    /* Leer el nav-height desde CSS para que respete el responsive */
    var navHeight = parseInt(
        getComputedStyle(document.documentElement)
            .getPropertyValue('--nav-height'),
        10
    ) || 72;


    function setActive(id) {
        navLinks.forEach(function (link) {
            var href = link.getAttribute('href');
            link.classList.toggle('active', href === '#' + id);
        });
    }

    var observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    setActive(entry.target.getAttribute('id'));
                }
            });
        },
        {
            threshold:  0.35,
            rootMargin: '-' + navHeight + 'px 0px 0px 0px'
        }
    );

    sections.forEach(function (section) {
        observer.observe(section);
    });

})();


/* ----------------------------------------------------------------
   8. NEWSLETTER
   Muestra feedback visual al enviar el formulario.
   En producción, aquí iría el fetch() a tu API o servicio de email.
---------------------------------------------------------------- */

(function initNewsletter() {

    var form = document.getElementById('newsletterForm');
    if (!form) return;

    var input = form.querySelector('.newsletter-input');
    var btn   = form.querySelector('.newsletter-btn');


    /* --- Validación básica de email ---------------------------- */

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }


    /* --- Estado de loading ------------------------------------- */

    function showLoading() {
        btn.textContent   = '…';
        btn.disabled      = true;
        btn.style.opacity = '0.55';
        input.disabled    = true;
    }


    /* --- Estado de éxito --------------------------------------- */

    function showSuccess() {
        btn.style.opacity         = '';
        btn.textContent           = '✓';
        btn.style.backgroundColor = '#22c55e';
        btn.style.color           = '#ffffff';
        btn.disabled              = true;

        input.value       = '';
        input.placeholder = '¡Gracias por suscribirte!';
        input.disabled    = true;

        setTimeout(function () {
            btn.textContent           = '→';
            btn.style.backgroundColor = '';
            btn.style.color           = '';
            btn.disabled              = false;
            input.placeholder         = 'Tu correo electrónico';
            input.disabled            = false;
        }, 4000);
    }


    /* --- Estado de error --------------------------------------- */

    function showError() {
        input.style.borderBottom = '2px solid #ef4444';
        input.focus();

        setTimeout(function () {
            input.style.borderBottom = '';
        }, 2000);
    }


    /* --- Submit handler ---------------------------------------- */

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        var email = input.value.trim();

        if (!isValidEmail(email)) {
            showError();
            return;
        }

        showLoading();

        /*
         * Reemplazar el setTimeout con fetch() real al integrar un backend:
         *
         * fetch('/api/newsletter', {
         *     method:  'POST',
         *     headers: { 'Content-Type': 'application/json' },
         *     body:    JSON.stringify({ email: email })
         * })
         * .then(function(res) { if (res.ok) showSuccess(); else showError(); })
         * .catch(function()   { showError(); });
         */

        setTimeout(showSuccess, 900);
    });

})();


/* ----------------------------------------------------------------
   9. FILTROS DE PROYECTOS
   Filtra las cards por categoría con animación fade.
   Pasos: fade-out de todo → reflow (display) → fade-in de los que coinciden.
---------------------------------------------------------------- */

(function initProjectFilters() {

    var filterBtns = document.querySelectorAll('.filter-btn');
    var cards      = document.querySelectorAll('.project-card[data-category]');

    if (!filterBtns.length || !cards.length) return;

    var FADE_OUT_MS = 220;   /* duración del fade-out antes de reflow */
    var STAGGER_MS  = 70;    /* delay entre cada card al entrar */

    /* Aplicar transición rápida a las cards (la del reveal ya disparó) */
    cards.forEach(function (card) {
        card.style.transition = 'opacity ' + FADE_OUT_MS + 'ms ease, transform ' + FADE_OUT_MS + 'ms ease';
    });


    function applyFilter(filter) {

        /* 1 — Desvanecer todas */
        cards.forEach(function (card) {
            card.style.opacity   = '0';
            card.style.transform = 'translateY(10px)';
        });

        /* 2 — Después del fade-out: reflow y fade-in de las que coinciden */
        setTimeout(function () {

            var showIndex = 0;

            cards.forEach(function (card) {
                var match = (filter === 'todos') || (card.dataset.category === filter);

                if (match) {
                    card.style.display = '';

                    /* Escalonar la entrada */
                    (function (delay) {
                        setTimeout(function () {
                            card.style.opacity   = '1';
                            card.style.transform = 'translateY(0)';
                        }, delay);
                    })(showIndex * STAGGER_MS);

                    showIndex++;
                } else {
                    card.style.display = 'none';
                }
            });

        }, FADE_OUT_MS + 20);
    }


    filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {

            /* Actualizar botón activo y aria-pressed */
            filterBtns.forEach(function (b) {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            this.classList.add('active');
            this.setAttribute('aria-pressed', 'true');

            applyFilter(this.dataset.filter);
        });
    });

})();


/* ----------------------------------------------------------------
   10. AÑO DINÁMICO EN EL FOOTER
   Actualiza span#currentYear con el año en curso.
---------------------------------------------------------------- */

(function initFooterYear() {
    var el = document.getElementById('currentYear');
    if (el) el.textContent = new Date().getFullYear();
})();


/* ----------------------------------------------------------------
   11. BOTÓN SCROLL AL TOPE
   Muestra el botón cuando el usuario baja 400px.
   Smooth-scroll al inicio al hacer clic.
---------------------------------------------------------------- */

(function initScrollTop() {

    var btn = document.getElementById('scrollTop');
    if (!btn) return;

    window.addEventListener('scroll', function () {
        btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    btn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

})();


/* ----------------------------------------------------------------
   12. CURSOR PERSONALIZADO
   Dot dorado que sigue el mouse en dispositivos con puntero fino.
   Se expande al entrar en elementos interactivos.
   Respeta prefers-reduced-motion: desactiva la transición de tamaño.
---------------------------------------------------------------- */

(function initCustomCursor() {

    /* Solo en dispositivos con mouse real */
    if (!window.matchMedia('(pointer: fine)').matches) return;

    /* Crear elemento cursor */
    var cursor = document.createElement('div');
    cursor.className = 'cursor';
    document.body.appendChild(cursor);
    document.body.classList.add('custom-cursor');

    /* Si el usuario prefiere menos movimiento: deshabilitar transiciones del cursor */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        cursor.style.transition = 'none';
    }


    /* --- Seguir el mouse ---------------------------------------- */

    document.addEventListener('mousemove', function (e) {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top  = e.clientY + 'px';
        cursor.classList.add('visible');
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
        cursor.classList.remove('visible');
    });


    /* --- Expandir en elementos interactivos -------------------- */

    var INTERACTIVE = [
        'a', 'button', 'input', 'label',
        '.project-card', '.service-item',
        '.filter-btn', '.insight-card', '.social-link',
        '.fa__tag', '.fa__share-btn'
    ].join(', ');

    document.querySelectorAll(INTERACTIVE).forEach(function (el) {
        el.addEventListener('mouseenter', function () { cursor.classList.add('hovered'); });
        el.addEventListener('mouseleave', function () { cursor.classList.remove('hovered'); });
    });

})();


/* ----------------------------------------------------------------
   13. ARTÍCULO DESTACADO — Sticky scroll fade
   Controla la opacidad de .fa según el progreso de scroll dentro
   del wrapper .fa-wrapper (200vh de recorrido, 100vh visible).

   Timing:
   - 0%  →  20%: fade-in    (0 → 1)
   - 20% →  72%: visible    (1)
   - 72% → 100%: fade-out   (1 → 0)

   Para cambiar el artículo: solo editar el HTML.
   Para ajustar timing: modificar FADE_IN_END y FADE_OUT_START.
---------------------------------------------------------------- */

(function initFeaturedArticle() {

    var wrapper = document.getElementById('featuredArticle');
    if (!wrapper) return;

    var article = wrapper.querySelector('.fa');
    if (!article) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        article.style.opacity = '1';
        return;
    }

    var FADE_IN_END    = 0.20;
    var FADE_OUT_START = 0.72;
    var ticking        = false;

    function getOpacity(progress) {
        if (progress <= 0)              return 0;
        if (progress < FADE_IN_END)     return progress / FADE_IN_END;
        if (progress < FADE_OUT_START)  return 1;
        if (progress >= 1)              return 0;
        return 1 - (progress - FADE_OUT_START) / (1 - FADE_OUT_START);
    }

    function update() {
        var wrapperH    = wrapper.offsetHeight;
        var vh          = window.innerHeight;
        var wrapperTop  = wrapper.getBoundingClientRect().top + window.scrollY;
        var scrollRange = wrapperH - vh;
        var scrolledIn  = window.scrollY - wrapperTop;
        var progress    = scrolledIn / scrollRange;

        var opacity = getOpacity(progress);
        article.style.opacity       = opacity;
        article.style.pointerEvents = (progress > 0.04 && progress < 0.97) ? '' : 'none';

        ticking = false;
    }

    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(update);
            ticking = true;
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    update();

})();


/* ----------------------------------------------------------------
   INIT COMPLETO
   Todos los módulos se inicializan automáticamente con IIFEs.
   No se requiere llamar a ninguna función global.
---------------------------------------------------------------- */
