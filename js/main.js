/* ==========================================================================
   Shave St. Anne — interações e motion
   GSAP + ScrollTrigger + SplitText + Lenis (CDN). Tudo degrada bem:
   sem JS / sem CDN / com prefers-reduced-motion o conteúdo aparece direto.
   ========================================================================== */
(function () {
  'use strict';

  var d = document;
  var h = d.documentElement;
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]movimento=1/.test(location.search);
  var ponteiroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var gsap = window.gsap;
  var temGSAP = !!(gsap && window.ScrollTrigger);
  var lenis = null;

  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------------- ano no rodapé ---------------- */
  $$('[data-ano]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------------- smooth scroll (Lenis) ---------------- */
  if (!reduz && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    if (temGSAP) {
      lenis.on('scroll', window.ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  function rolarPara(alvo) {
    if (!alvo) return;
    if (lenis) lenis.scrollTo(alvo, { offset: 0, duration: 1.4 });
    else alvo.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var alvo = d.getElementById(id.slice(1));
    if (!alvo) return;
    e.preventDefault();
    fecharMenu();
    rolarPara(alvo);
    if (id === '#conteudo') { alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true }); }
  });

  /* ---------------- header, progresso e WhatsApp ---------------- */
  var topo = $('#topo');
  var barra = $('.progresso span');
  var zap = $('.zap');
  var hero = $('.hero');
  var ultimoY = window.scrollY;
  var pedido = false;
  function aoRolar() {
    var y = window.scrollY;
    var max = d.documentElement.scrollHeight - window.innerHeight;
    var delta = y - ultimoY;
    topo.classList.toggle('is-rolado', y > 40);
    if (Math.abs(delta) > 3 || y < 80) {
      topo.classList.toggle('is-oculto', delta > 0 && y > window.innerHeight * 0.6 && !menuAberto);
      ultimoY = y;
    }
    if (barra) barra.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    if (zap && hero) zap.classList.toggle('is-visivel', y > hero.offsetHeight * 0.75);
    pedido = false;
  }
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  topo.addEventListener('focusin', function () { topo.classList.remove('is-oculto'); });

  /* ---------------- menu mobile ---------------- */
  var botaoMenu = $('.topo__menu');
  var menu = $('#menu-mobile');
  var menuAberto = false;
  function abrirMenu() {
    menuAberto = true;
    menu.hidden = false;
    botaoMenu.setAttribute('aria-expanded', 'true');
    botaoMenu.setAttribute('aria-label', 'Fechar menu');
    topo.classList.remove('is-oculto');
    if (lenis) lenis.stop();
    d.body.style.overflow = 'hidden';
    if (temGSAP && !reduz) {
      gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'expo.out' });
      gsap.fromTo($$('ol a', menu), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'expo.out', delay: 0.12 });
      gsap.fromTo($('.menu-mobile__pe', menu), { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.4 });
    }
    var primeiro = $('ol a', menu);
    if (primeiro) primeiro.focus({ preventScroll: true });
  }
  function fecharMenu() {
    if (!menuAberto) return;
    menuAberto = false;
    botaoMenu.setAttribute('aria-expanded', 'false');
    botaoMenu.setAttribute('aria-label', 'Abrir menu');
    d.body.style.overflow = '';
    if (lenis) lenis.start();
    if (temGSAP && !reduz) {
      gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.5, ease: 'expo.in', onComplete: function () { menu.hidden = true; } });
    } else menu.hidden = true;
  }
  botaoMenu.addEventListener('click', function () { menuAberto ? fecharMenu() : abrirMenu(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuAberto) { fecharMenu(); botaoMenu.focus(); } });

  /* ---------------- comparador antes & depois ---------------- */
  var comp = $('[data-comparador]');
  var alca = comp && $('.comparador__alca', comp);
  var posAtual = 50;
  function definirPos(p) {
    posAtual = Math.max(0, Math.min(100, p));
    comp.style.setProperty('--pos', posAtual + '%');
    alca.setAttribute('aria-valuenow', Math.round(posAtual));
    alca.setAttribute('aria-valuetext', Math.round(100 - posAtual) + '% depois');
  }
  if (comp) {
    var arrastando = false;
    var posDoEvento = function (e) { var r = comp.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
    comp.addEventListener('pointerdown', function (e) {
      arrastando = true; comp.classList.add('is-arrastando');
      comp.setPointerCapture(e.pointerId); definirPos(posDoEvento(e));
    });
    comp.addEventListener('pointermove', function (e) { if (arrastando) definirPos(posDoEvento(e)); });
    var soltar = function () { arrastando = false; comp.classList.remove('is-arrastando'); };
    comp.addEventListener('pointerup', soltar);
    comp.addEventListener('pointercancel', soltar);
    alca.addEventListener('keydown', function (e) {
      var passo = e.shiftKey ? 10 : 4;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { definirPos(posAtual - passo); e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { definirPos(posAtual + passo); e.preventDefault(); }
      if (e.key === 'Home') { definirPos(0); e.preventDefault(); }
      if (e.key === 'End') { definirPos(100); e.preventDefault(); }
    });

    // troca de caso com transição de máscara
    var abas = $$('.ad__aba');
    var numCaso = $('[data-caso-num]');
    var trocando = false;
    abas.forEach(function (aba) {
      aba.addEventListener('click', function () {
        if (trocando || aba.classList.contains('is-ativa')) return;
        var n = aba.getAttribute('data-caso');
        var tpl = $('template[data-caso-tpl="' + n + '"]');
        if (!tpl) return;
        var pics = tpl.content.querySelectorAll('picture');
        abas.forEach(function (a) { var on = a === aba; a.classList.toggle('is-ativa', on); a.setAttribute('aria-selected', on ? 'true' : 'false'); });
        if (numCaso) numCaso.textContent = ('0' + n).slice(-2);
        var antes = $('.comparador__camada--antes', comp);
        var depois = $('.comparador__camada--depois', comp);
        var aplicar = function () {
          antes.innerHTML = ''; depois.innerHTML = '';
          antes.appendChild(pics[0].cloneNode(true)); depois.appendChild(pics[1].cloneNode(true));
          $$('img', comp).forEach(function (i) { i.loading = 'eager'; });
        };
        if (!temGSAP || reduz) { aplicar(); return; }
        trocando = true;
        var troca = d.createElement('div');
        troca.className = 'comparador__troca';
        troca.style.cssText = 'position:absolute;inset:0;z-index:1;';
        var a2 = antes.cloneNode(false), d2 = depois.cloneNode(false);
        a2.appendChild(pics[0].cloneNode(true)); d2.appendChild(pics[1].cloneNode(true));
        troca.appendChild(a2); troca.appendChild(d2);
        $$('img', troca).forEach(function (i) { i.loading = 'eager'; });
        comp.insertBefore(troca, alca);
        var imgs = $$('img', troca);
        Promise.all(imgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : Promise.resolve(); })).then(function () {
          gsap.fromTo(troca, { clipPath: 'inset(0% 0% 0% 100%)' }, {
            clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut',
            onComplete: function () { aplicar(); troca.remove(); trocando = false; }
          });
          gsap.fromTo(imgs, { scale: 1.12 }, { scale: 1, duration: 1.3, ease: 'expo.out' });
        });
      });
    });
  }

  /* ---------------- carta de serviços ---------------- */
  var modoHoverCarta = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');
  var flutuante = $('.carta__flutuante');
  var flutuanteInner = flutuante && $('.carta__flutuante-inner', flutuante);
  $$('.servico').forEach(function (item) {
    var linha = $('.servico__linha', item);
    linha.addEventListener('click', function (e) {
      if (modoHoverCarta.matches) return; // desktop: vai direto para o agendamento
      if (!item.classList.contains('is-aberto')) {
        e.preventDefault();
        $$('.servico.is-aberto').forEach(function (o) { o.classList.remove('is-aberto'); $('.servico__linha', o).setAttribute('aria-expanded', 'false'); });
        item.classList.add('is-aberto');
        linha.setAttribute('aria-expanded', 'true');
        var img = $('.servico__gaveta img', item);
        if (img) img.loading = 'eager';
        if (window.ScrollTrigger) setTimeout(function () { window.ScrollTrigger.refresh(); }, 60);
      }
    });
    if (flutuante) {
      linha.addEventListener('mouseenter', function () {
        if (!modoHoverCarta.matches) return;
        var nome = item.getAttribute('data-img');
        flutuanteInner.style.backgroundImage = 'url(assets/fotos/opt/' + nome + '-480.webp)';
        flutuante.classList.add('is-visivel');
      });
      linha.addEventListener('mouseleave', function () { flutuante.classList.remove('is-visivel'); });
    }
  });
  if (flutuante) {
    var fx = temGSAP ? gsap.quickTo(flutuante, 'x', { duration: 0.6, ease: 'power3' }) : null;
    var fy = temGSAP ? gsap.quickTo(flutuante, 'y', { duration: 0.6, ease: 'power3' }) : null;
    $('.carta').addEventListener('mousemove', function (e) {
      var x = e.clientX + 28, y = e.clientY - 150;
      if (x + 260 > window.innerWidth) x = e.clientX - 268;
      if (fx) { fx(x); fy(y); } else flutuante.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    });
  }

  /* ---------------- lightbox ---------------- */
  var caixa = $('#caixa');
  var botoesFoto = $$('[data-lightbox]');
  var idxFoto = 0;
  function mostrarFoto(i) {
    idxFoto = (i + botoesFoto.length) % botoesFoto.length;
    var b = botoesFoto[idxFoto];
    var img = $('.caixa__img', caixa);
    img.src = 'assets/fotos/' + b.getAttribute('data-lightbox') + '.jpg';
    img.alt = ($('img', b) || {}).alt || '';
    if (temGSAP && !reduz) gsap.fromTo(img, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' });
  }
  if (caixa && caixa.showModal) {
    botoesFoto.forEach(function (b, i) {
      b.addEventListener('click', function () { mostrarFoto(i); caixa.showModal(); if (lenis) lenis.stop(); });
    });
    $('.caixa__fechar', caixa).addEventListener('click', function () { caixa.close(); });
    $('.caixa__nav--ant', caixa).addEventListener('click', function () { mostrarFoto(idxFoto - 1); });
    $('.caixa__nav--prox', caixa).addEventListener('click', function () { mostrarFoto(idxFoto + 1); });
    caixa.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') mostrarFoto(idxFoto - 1);
      if (e.key === 'ArrowRight') mostrarFoto(idxFoto + 1);
    });
    caixa.addEventListener('click', function (e) { if (e.target === caixa) caixa.close(); });
    caixa.addEventListener('close', function () { if (lenis) lenis.start(); botoesFoto[idxFoto].focus({ preventScroll: true }); });
  }

  /* ---------------- avaliações (data/avaliacoes.json) ---------------- */
  var listaAval = $('[data-avaliacoes]');
  if (listaAval && window.fetch) {
    fetch('data/avaliacoes.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (dados) {
        if (!Array.isArray(dados) || !dados.length) return;
        dados.forEach(function (a) {
          if (!a || !a.texto) return;
          var nota = Math.max(1, Math.min(5, parseInt(a.nota, 10) || 5));
          var art = d.createElement('article'); art.className = 'depo';
          var est = d.createElement('span'); est.className = 'depo__estrelas';
          est.textContent = '★★★★★'.slice(0, nota); est.setAttribute('aria-label', 'Nota ' + nota + ' de 5');
          var q = d.createElement('blockquote'); q.textContent = '“' + a.texto + '”';
          var c = d.createElement('cite'); c.textContent = a.nome || 'Cliente Shave';
          art.appendChild(est); art.appendChild(q); art.appendChild(c);
          listaAval.appendChild(art);
        });
        listaAval.hidden = false;
        if (temGSAP) window.ScrollTrigger.refresh();
      })
      .catch(function () { /* sem arquivo: fica só o bloco do Google */ });
  }

  /* ---------------- sem GSAP: para aqui ---------------- */
  var preloader = $('#preloader');
  function marcarVisto() { try { sessionStorage.setItem('shave-visto', '1'); } catch (e) {} }
  if (!temGSAP) {
    if (preloader) preloader.remove();
    marcarVisto();
    return;
  }

  var ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);
  var temSplit = !!window.SplitText;

  /* ---------------- cursor customizado ---------------- */
  if (ponteiroFino && !reduz) {
    h.classList.add('tem-cursor');
    var cur = $('.cursor');
    var ponto = $('.cursor__ponto', cur), anel = $('.cursor__anel', cur), rot = $('.cursor__rot', cur);
    var px = gsap.quickTo(ponto, 'x', { duration: 0.08 }), py = gsap.quickTo(ponto, 'y', { duration: 0.08 });
    var ax = gsap.quickTo(anel, 'x', { duration: 0.45, ease: 'power3' }), ay = gsap.quickTo(anel, 'y', { duration: 0.45, ease: 'power3' });
    window.addEventListener('mousemove', function (e) { px(e.clientX); py(e.clientY); ax(e.clientX); ay(e.clientY); cur.classList.remove('is-oculto'); }, { passive: true });
    d.addEventListener('mouseleave', function () { cur.classList.add('is-oculto'); });
    d.addEventListener('mouseover', function (e) {
      var comRot = e.target.closest('[data-cursor]');
      var link = e.target.closest('a, button, [role="slider"]');
      if (comRot) { rot.textContent = comRot.getAttribute('data-cursor'); cur.classList.add('is-rotulo'); cur.classList.remove('is-link'); }
      else { cur.classList.remove('is-rotulo'); cur.classList.toggle('is-link', !!link); }
      cur.classList.toggle('is-oculto', !!e.target.closest('iframe'));
    });
  }

  /* ---------------- botões magnéticos e tilt ---------------- */
  if (ponteiroFino && !reduz) {
    $$('[data-magnetic]').forEach(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
      var my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.28);
        my((e.clientY - r.top - r.height / 2) * 0.36);
      });
      el.addEventListener('mouseleave', function () { mx(0); my(0); });
    });
    var inclinar = function (el, forca) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - 0.5) * -forca;
        var ry = ((e.clientX - r.left) / r.width - 0.5) * forca;
        gsap.to(el, { rotationX: rx, rotationY: ry, transformPerspective: 900, duration: 0.5, ease: 'power3' });
      });
      el.addEventListener('mouseleave', function () { gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.8, ease: 'elastic.out(1, .5)' }); });
    };
    $$('[data-tilt]').forEach(function (el) { inclinar(el, 8); });
    $$('[data-tilt3d]').forEach(function (el) { inclinar(el, 14); });
  }

  /* ---------------- marquee: velocidade reage ao scroll ---------------- */
  var trilho = $('.faixa__trilho');
  if (trilho && !reduz) {
    var item = trilho.firstElementChild;
    var larg = item.offsetWidth;
    var xFaixa = 0, dirFaixa = 1, extra = 0;
    window.addEventListener('resize', function () { larg = item.offsetWidth; });
    if (lenis) lenis.on('scroll', function (l) {
      if (l.direction) dirFaixa = l.direction;
      extra = Math.min(14, Math.abs(l.velocity) * 0.6);
    });
    else {
      var yAnt = window.scrollY;
      window.addEventListener('scroll', function () { var y = window.scrollY; dirFaixa = y >= yAnt ? 1 : -1; extra = Math.min(14, Math.abs(y - yAnt) * 0.3); yAnt = y; }, { passive: true });
    }
    gsap.ticker.add(function (t, dt) {
      var v = (0.9 + extra) * dirFaixa * (dt / 16.67);
      xFaixa -= v;
      extra *= 0.92;
      if (xFaixa <= -larg) xFaixa += larg;
      if (xFaixa > 0) xFaixa -= larg;
      trilho.style.transform = 'translate3d(' + xFaixa + 'px,0,0)';
    });
  }

  if (reduz) { if (preloader) preloader.remove(); marcarVisto(); return; }

  /* ======================================================================
     Motion de entrada e scroll (sem reduced-motion)
     ====================================================================== */
  var mm = gsap.matchMedia();

  // Esconde o que o hero vai revelar (só com JS + motion)
  gsap.set('.hero [data-entra]', { opacity: 0, y: 18 });
  gsap.set('.hero__titulo', { opacity: 0 });
  var curva = $('.espiral__curva');
  gsap.set(curva, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set('.espiral__grade', { opacity: 0 });
  gsap.set('.hero__medida', { opacity: 0 });

  function entradaHero(atraso) {
    var tl = gsap.timeline({ delay: atraso || 0 });
    tl.fromTo('.hero__img', { scale: 1.16 }, { scale: 1, duration: 2.2, ease: 'expo.out' }, 0);
    if (temSplit) {
      var st = window.SplitText.create('.hero__titulo', { type: 'lines,words', mask: 'lines', linesClass: 'linha-split' });
      tl.set('.hero__titulo', { opacity: 1 }, 0.1);
      tl.from(st.words, { yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.045 }, 0.15);
    } else tl.to('.hero__titulo', { opacity: 1, duration: 1 }, 0.15);
    tl.to('.hero [data-entra]', { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.55);
    tl.to(curva, { strokeDashoffset: 0.62, duration: 2.4, ease: 'power2.inOut' }, 0.3);
    tl.to('.espiral__grade', { opacity: 1, duration: 1.6, ease: 'power1.out' }, 0.9);
    tl.to('.hero__medida', { opacity: 1, duration: 1, stagger: 0.2 }, 1.4);
    return tl;
  }

  // espiral termina de se desenhar conforme o scroll
  ST.create({
    trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: 0.8,
    onUpdate: function (s) { if (s.progress > 0.001) gsap.set(curva, { strokeDashoffset: 0.62 * (1 - s.progress) }); }
  });

  /* ---------------- preloader ---------------- */
  function quandoFontes(fn) {
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(fn); else fn();
  }
  function iniciarPagina() { quandoFontes(montarScroll); }
  if (preloader && !h.classList.contains('sem-preloader')) {
    if (lenis) lenis.stop();
    var cont = { v: 0 };
    var num = $('[data-contador]', preloader);
    var tlp = gsap.timeline({
      onComplete: function () { preloader.remove(); if (lenis) lenis.start(); marcarVisto(); }
    });
    tlp.fromTo('.preloader__estrela', { scale: 0, rotation: -90 }, { scale: 1, rotation: 90, duration: 0.55, ease: 'expo.out' }, 0)
      .to(cont, { v: 100, duration: 1.05, ease: 'power2.inOut', onUpdate: function () { num.textContent = ('00' + Math.round(cont.v)).slice(-3); } }, 0)
      .to('.preloader__estrela', { y: -64, duration: 0.45, ease: 'expo.inOut' }, 0.35)
      .to('.preloader__logo', { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'expo.inOut' }, 0.4)
      .to('.preloader__estrela', { scale: 40, rotation: 180, opacity: 0, duration: 0.5, ease: 'expo.in' }, 0.95)
      .to('.preloader__logo, .preloader__contador, .preloader__rodape', { opacity: 0, duration: 0.25 }, 1.0)
      .to(preloader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.45, ease: 'expo.inOut' }, 1.05);
    quandoFontes(function () { entradaHero(0.95); });
    iniciarPagina();
  } else {
    if (preloader) preloader.remove();
    quandoFontes(function () { entradaHero(0.05); });
    iniciarPagina();
  }

  /* ---------------- tudo que depende de layout (após fontes) ---------------- */
  function montarScroll() {

    // títulos: linhas sobem por trás de uma máscara
    if (temSplit) {
      $$('[data-split]').forEach(function (el) {
        if (el.classList.contains('hero__titulo')) return;
        var s = window.SplitText.create(el, { type: 'lines', mask: 'lines' });
        gsap.from(s.lines, {
          yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
      $$('[data-split-chars]').forEach(function (el) {
        var s = window.SplitText.create(el, { type: 'chars', mask: 'chars' });
        gsap.from(s.chars, {
          yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.035,
          scrollTrigger: { trigger: el, start: 'top 85%', once: true }
        });
      });
    }

    // transição de seção com clip-path (seções claras e sálvia)
    $$('[data-clip]').forEach(function (sec) {
      gsap.fromTo(sec, { clipPath: 'inset(5% 4% 0% 4% round 28px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 20%', scrub: true }
      });
    });

    // comparador: dica de arraste ao entrar
    if (comp) {
      var dica = { p: 50 };
      ST.create({
        trigger: comp, start: 'top 70%', once: true,
        onEnter: function () {
          gsap.timeline().to(dica, { p: 32, duration: 0.7, ease: 'power2.inOut', onUpdate: function () { definirPos(dica.p); } })
            .to(dica, { p: 66, duration: 0.9, ease: 'power2.inOut', onUpdate: function () { definirPos(dica.p); } })
            .to(dica, { p: 50, duration: 0.7, ease: 'power2.inOut', onUpdate: function () { definirPos(dica.p); } });
        }
      });
    }

    // linhas da régua dos cursos e mira do mapa: desenham ao entrar
    $$('.cursos__regua path').forEach(function (p) {
      p.setAttribute('pathLength', '1');
      gsap.fromTo(p, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: '.cursos', start: 'top 70%', once: true } });
    });

    /* ----- desktop: pins, parallax e scroll horizontal ----- */
    mm.add('(min-width: 1024px)', function () {

      // parallax do hero
      gsap.to('.hero__foto-inner', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      // VISAGISMO — pin + linhas de análise + troca de etapas
      var vis = $('.visagismo');
      vis.classList.add('is-pinado');
      var etapas = $$('.etapa', vis);
      var numEl = $('[data-etapa-num]', vis);
      var grupos = $$('.analise__g', vis);
      grupos.forEach(function (g) {
        $$('.traco', g).forEach(function (p) { gsap.set(p, { strokeDasharray: 1, strokeDashoffset: 1 }); });
        gsap.set($$('text', g), { opacity: 0 });
      });
      var ativa = -1;
      function ativar(i) {
        if (i === ativa) return;
        ativa = i;
        etapas.forEach(function (e, k) { e.classList.toggle('is-ativa', k === i); });
        if (numEl) numEl.textContent = '0' + (i + 1);
      }
      ativar(0);
      var tlv = gsap.timeline({
        scrollTrigger: {
          trigger: vis, start: 'top top', end: '+=320%', pin: '.visagismo__pin', scrub: 0.8, anticipatePin: 1,
          onUpdate: function (s) { ativar(Math.min(3, Math.floor(s.progress * 4 * 0.999))); }
        }
      });
      grupos.forEach(function (g, i) {
        var t0 = i;
        var tracosG = $$('.traco', g);
        if (tracosG.length) tlv.to(tracosG, { strokeDashoffset: 0, duration: 0.7, stagger: 0.08, ease: 'power1.inOut' }, t0 + 0.05);
        tlv.to($$('text', g), { opacity: 1, duration: 0.3, stagger: 0.05 }, t0 + 0.45);
        if (i > 0 && i < 3) tlv.to($$('.traco', grupos[i - 1]), { opacity: 0.35, duration: 0.4 }, t0 + 0.1);
      });
      tlv.to($$('.traco', vis), { opacity: 1, duration: 0.4 }, 3.2);
      tlv.to({}, { duration: 0.6 });
      gsap.fromTo('.visagismo__img', { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: vis, start: 'top top', end: '+=320%', scrub: true } });

      // GALERIA — scroll horizontal pinado com parallax interno
      var gal = $('.galeria');
      gal.classList.add('is-horizontal');
      var trilhoG = $('.galeria__trilho', gal);
      var distancia = function () { return Math.max(0, trilhoG.scrollWidth - window.innerWidth); };
      var horiz = gsap.to(trilhoG, {
        x: function () { return -distancia(); }, ease: 'none',
        scrollTrigger: { trigger: gal, start: 'top top', end: function () { return '+=' + distancia(); }, pin: '.galeria__pin', scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 }
      });
      $$('.peca__img', gal).forEach(function (img) {
        gsap.fromTo(img, { xPercent: -6 }, {
          xPercent: 6, ease: 'none',
          scrollTrigger: { trigger: img.closest('.peca'), containerAnimation: horiz, start: 'left right', end: 'right left', scrub: true }
        });
      });

      // equipe e cursos: leve parallax nas fotos
      $$('.fundador__foto img, .cursos__foto img, .consultoria__foto--a img').forEach(function (img) {
        gsap.fromTo(img, { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: 'none', scrollTrigger: { trigger: img.closest('figure'), start: 'top bottom', end: 'bottom top', scrub: true } });
      });

      return function () {
        vis.classList.remove('is-pinado');
        gal.classList.remove('is-horizontal');
        etapas.forEach(function (e, k) { e.classList.toggle('is-ativa', k === 0); });
      };
    });

    /* ----- mobile/tablet: versões leves ----- */
    mm.add('(max-width: 1023px)', function () {
      var fig = $('.visagismo__retrato');
      var tracos = $$('.analise .traco');
      gsap.set(tracos, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set($$('.analise text'), { opacity: 0 });
      gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 65%', once: true } })
        .to(tracos, { strokeDashoffset: 0, duration: 1.1, stagger: 0.12, ease: 'power1.inOut' })
        .to($$('.analise text'), { opacity: 1, duration: 0.4, stagger: 0.05 }, '-=0.6');
    });

    ST.refresh();
  }
})();
