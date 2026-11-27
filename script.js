document.addEventListener('DOMContentLoaded', function () {
  var WHATSAPP_NUMBER = '5521972088173';
  var STORAGE_KEY = 'luan_tavares_cliente';

  // Menu mobile
  var menuToggle = document.getElementById('menuToggle');
  var navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Controle de som do vídeo principal
  var heroVideo = document.getElementById('heroVideo');
  var toggleSoundBtn = document.getElementById('toggleSoundBtn');

  if (heroVideo && toggleSoundBtn) {
    var syncSoundLabel = function () {
      toggleSoundBtn.textContent = heroVideo.muted ? 'Ativar som 🔇' : 'Silenciar 🔊';
    };

    syncSoundLabel();

    toggleSoundBtn.addEventListener('click', function () {
      heroVideo.muted = !heroVideo.muted;
      if (!heroVideo.muted && heroVideo.paused) {
        heroVideo.play().catch(function () {});
      }
      syncSoundLabel();
    });
  }

  // Animação de entrada nas seções
  var animItems = document.querySelectorAll('.anim-item');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    animItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    animItems.forEach(function (item) {
      item.classList.add('in-view');
    });
  }

  // Referências do formulário de agendamento
  var nomeClienteInput = document.getElementById('nomeCliente');
  var areaInteresseSelect = document.getElementById('areaInteresse');
  var modalidadeSelect = document.getElementById('modalidadeAtendimento');
  var bookingForm = document.getElementById('bookingForm');
  var bookingAlert = document.getElementById('bookingAlert');
  var bookingSavedNote = document.getElementById('bookingSavedNote');

  var bindPickAreaButtons = function (scope) {
    scope.querySelectorAll('.pick-area').forEach(function (btn) {
      if (btn.dataset.bound === 'true') return;
      btn.dataset.bound = 'true';

      btn.addEventListener('click', function () {
        var area = btn.getAttribute('data-area');
        if (areaInteresseSelect && area) {
          areaInteresseSelect.value = area;
        }
        var targetSection = document.getElementById('sec-09-agendamento');
        if (targetSection) {
          targetSection.scrollIntoView({ behavior: 'smooth' });
        }
        if (nomeClienteInput) {
          setTimeout(function () {
            nomeClienteInput.focus();
          }, 400);
        }
      });
    });
  };

  // Carrossel de áreas previdenciárias (loop infinito contínuo e fluido)
  var carouselBox = document.getElementById('carouselBox');
  var carouselSlides = document.getElementById('carouselSlides');
  var btnPrev = document.getElementById('btnPrev');
  var btnNext = document.getElementById('btnNext');
  var pagination = document.getElementById('carouselPagination');

  if (carouselBox && carouselSlides && btnPrev && btnNext && pagination) {
    var baseSlides = Array.prototype.slice.call(carouselSlides.querySelectorAll('.slide-card'));
    var totalBase = baseSlides.length;
    var scrollPos = 0;
    var lastPointerX = 0;
    var isDragging = false;
    var isHovered = false;
    var lastTime = null;
    var SPEED_PX_PER_SEC = 52;
    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (totalBase > 0) {
      baseSlides.forEach(function (card) {
        var clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        carouselSlides.appendChild(clone);
      });
    }

    bindPickAreaButtons(carouselSlides);

    var allSlides = Array.prototype.slice.call(carouselSlides.querySelectorAll('.slide-card'));

    var getStepWidth = function () {
      if (!allSlides.length) return 0;
      var cardWidth = allSlides[0].getBoundingClientRect().width;
      var gapStyle = window.getComputedStyle(carouselSlides).gap;
      var gap = parseFloat(gapStyle) || 24;
      return cardWidth + gap;
    };

    var getLoopWidth = function () {
      return getStepWidth() * totalBase;
    };

    var normalizePosition = function () {
      var loopWidth = getLoopWidth();
      if (loopWidth <= 0) return;
      while (scrollPos >= loopWidth) {
        scrollPos -= loopWidth;
      }
      while (scrollPos < 0) {
        scrollPos += loopWidth;
      }
    };

    var updatePaginationDots = function () {
      var step = getStepWidth();
      if (!step || !totalBase) return;
      var activeIndex = Math.round(scrollPos / step) % totalBase;
      var dots = pagination.querySelectorAll('button');
      dots.forEach(function (dot, idx) {
        dot.classList.toggle('active', idx === activeIndex);
      });
    };

    var renderPosition = function () {
      normalizePosition();
      carouselSlides.style.transition = 'none';
      carouselSlides.style.transform = 'translate3d(' + (-scrollPos) + 'px, 0, 0)';
      updatePaginationDots();
    };

    var buildPagination = function () {
      pagination.innerHTML = '';
      for (var i = 0; i < totalBase; i++) {
        (function (pageIndex) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.setAttribute('aria-label', 'Ir para área ' + (pageIndex + 1));
          if (pageIndex === 0) {
            dot.classList.add('active');
          }
          dot.addEventListener('click', function () {
            scrollPos = pageIndex * getStepWidth();
            renderPosition();
          });
          pagination.appendChild(dot);
        })(i);
      }
    };

    var animateLoop = function (timestamp) {
      if (lastTime === null) {
        lastTime = timestamp;
      }
      var dt = (timestamp - lastTime) / 1000;
      lastTime = timestamp;

      if (!prefersReducedMotion && !document.hidden && !isDragging && !isHovered && totalBase > 0) {
        scrollPos += SPEED_PX_PER_SEC * dt;
        renderPosition();
      }

      requestAnimationFrame(animateLoop);
    };

    btnPrev.addEventListener('click', function () {
      scrollPos -= getStepWidth();
      renderPosition();
    });

    btnNext.addEventListener('click', function () {
      scrollPos += getStepWidth();
      renderPosition();
    });

    carouselBox.addEventListener('pointerdown', function (e) {
      isDragging = true;
      lastPointerX = e.clientX;
    });

    carouselBox.addEventListener('pointermove', function (e) {
      if (!isDragging) return;
      var delta = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      scrollPos -= delta;
      renderPosition();
    });

    var endDrag = function () {
      isDragging = false;
    };

    carouselBox.addEventListener('pointerup', endDrag);
    carouselBox.addEventListener('pointercancel', endDrag);
    carouselBox.addEventListener('mouseenter', function () {
      isHovered = true;
    });
    carouselBox.addEventListener('mouseleave', function () {
      isHovered = false;
      isDragging = false;
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        lastTime = null;
      }
    });

    window.addEventListener('resize', function () {
      renderPosition();
    });

    buildPagination();
    renderPosition();
    requestAnimationFrame(animateLoop);
  }

  // Garante clique em qualquer botão .pick-area fora do carrossel também
  bindPickAreaButtons(document);

  // Recuperar dados salvos localmente
  try {
    var savedRaw = localStorage.getItem(STORAGE_KEY);
    if (savedRaw) {
      var savedData = JSON.parse(savedRaw);
      if (savedData && savedData.nome && nomeClienteInput) {
        nomeClienteInput.value = savedData.nome;
      }
      if (savedData && savedData.area && areaInteresseSelect) {
        areaInteresseSelect.value = savedData.area;
      }
      if (savedData && savedData.modalidade && modalidadeSelect) {
        modalidadeSelect.value = savedData.modalidade;
      }
      if (savedData && savedData.nome && bookingSavedNote) {
        bookingSavedNote.textContent = 'Último preenchimento salvo: ' + savedData.nome + '.';
        bookingSavedNote.classList.add('show');
      }
    }
  } catch (e) {}

  // Envio para WhatsApp
  if (bookingForm) {
    bookingForm.addEventListener('submit', function (event) {
      event.preventDefault();

      var nome = nomeClienteInput ? nomeClienteInput.value.trim() : '';
      var area = areaInteresseSelect ? areaInteresseSelect.value : 'Aposentadorias e Planejamento';
      var modalidade = modalidadeSelect ? modalidadeSelect.value : 'Presencial';

      if (!nome) {
        if (bookingAlert) {
          bookingAlert.textContent = 'Por favor, informe o seu nome para iniciar o atendimento no WhatsApp.';
          bookingAlert.classList.add('show');
        }
        if (nomeClienteInput) {
          nomeClienteInput.focus();
        }
        return;
      }

      if (bookingAlert) {
        bookingAlert.classList.remove('show');
      }

      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ nome: nome, area: area, modalidade: modalidade })
        );
      } catch (e) {}

      var texto =
        'Olá, Dr. Luan! Meu nome é ' +
        nome +
        ' e gostaria de atendimento previdenciário.\n' +
        '• Assunto: ' +
        area +
        '\n' +
        '• Modalidade: ' +
        modalidade;

      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto);
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }
});