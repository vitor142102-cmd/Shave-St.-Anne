/* ==========================================================================
   Shave St. Anne — v2
   Vídeos (play só quando visíveis), player com legenda, comparadores e a
   coreografia de rolagem (GSAP + ScrollTrigger + SplitText + Lenis).
   Sem JS, sem CDN ou com prefers-reduced-motion: tudo aparece, vídeos viram poster.
   ========================================================================== */
(function () {
  'use strict';

  var d = document, h = d.documentElement;
  var reduz = h.classList.contains('reduz-movimento');
  var ponteiroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var gsap = window.gsap;
  var temGSAP = !!(gsap && window.ScrollTrigger);
  var EASE = 'expo.out';
  var lenis = null;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  $$('[data-ano]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------------- smooth scroll ---------------- */
  if (!reduz && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    if (temGSAP) {
      lenis.on('scroll', window.ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  function rolarPara(alvo) {
    if (lenis) lenis.scrollTo(alvo, { offset: 0, duration: 1.6 });
    else alvo.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    var alvo = d.getElementById(a.getAttribute('href').slice(1));
    if (!alvo) return;
    e.preventDefault(); fecharMenu(); rolarPara(alvo);
    if (alvo.id === 'conteudo') { alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true }); }
  });

  /* ---------------- header, progresso, WhatsApp ---------------- */
  var topo = $('#topo'), barra = $('.progresso span'), zap = $('.zap'), hero = $('.hero');
  var ultimoY = window.scrollY, pedido = false, menuAberto = false;
  function aoRolar() {
    var y = window.scrollY, max = h.scrollHeight - window.innerHeight, delta = y - ultimoY;
    topo.classList.toggle('is-rolado', y > 40);
    if (Math.abs(delta) > 3 || y < 80) { topo.classList.toggle('is-oculto', delta > 0 && y > window.innerHeight * 0.6 && !menuAberto); ultimoY = y; }
    if (barra) barra.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    if (zap && hero) zap.classList.toggle('is-visivel', y > hero.offsetHeight * 0.9);
    pedido = false;
  }
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  topo.addEventListener('focusin', function () { topo.classList.remove('is-oculto'); });

  /* ---------------- menu mobile ---------------- */
  var botaoMenu = $('.topo__menu'), rotMenu = $('.topo__menu-rot'), menu = $('#menu-mobile');
  function abrirMenu() {
    menuAberto = true; menu.hidden = false;
    botaoMenu.setAttribute('aria-expanded', 'true'); botaoMenu.setAttribute('aria-label', 'Fechar menu'); rotMenu.textContent = 'Fechar';
    topo.classList.remove('is-oculto'); if (lenis) lenis.stop(); d.body.style.overflow = 'hidden';
    if (temGSAP && !reduz) {
      gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: EASE });
      gsap.fromTo($$('ol a', menu), { yPercent: 105 }, { yPercent: 0, duration: 1.1, stagger: 0.05, ease: EASE, delay: 0.1 });
    }
    $('ol a', menu).focus({ preventScroll: true });
  }
  function fecharMenu() {
    if (!menuAberto) return;
    menuAberto = false; botaoMenu.setAttribute('aria-expanded', 'false'); botaoMenu.setAttribute('aria-label', 'Abrir menu'); rotMenu.textContent = 'Menu';
    d.body.style.overflow = ''; if (lenis) lenis.start();
    if (temGSAP && !reduz) gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'expo.in', onComplete: function () { menu.hidden = true; } });
    else menu.hidden = true;
  }
  botaoMenu.addEventListener('click', function () { menuAberto ? fecharMenu() : abrirMenu(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuAberto) { fecharMenu(); botaoMenu.focus(); } });

  /* ---------------- vídeos: carregam antes de aparecer e tocam sozinhos quando visíveis ---------------- */
  var largura = function () { return window.innerWidth < 768 ? 540 : 720; };
  function prepararVideo(v) {
    if (v.dataset.pronto || !v.dataset.src) return;
    v.dataset.pronto = '1';
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.preload = 'auto';
    v.src = v.dataset.src + '-' + largura() + '.mp4';
  }
  var porPoster = function (v) { if (v.dataset.poster && !v.getAttribute('poster')) v.setAttribute('poster', v.dataset.poster); };
  var videosLoop = $$('video[data-src]');
  var visiveis = [];
  var heroVideo = $('.hero__video'), botaoPausa = $('[data-pausa-hero]');
  var rotuloPausa = function () {
    if (!botaoPausa || !heroVideo) return;
    var parado = heroVideo.paused;
    botaoPausa.textContent = parado ? 'Tocar vídeo' : 'Pausar vídeo';
    botaoPausa.setAttribute('aria-pressed', parado ? 'true' : 'false');
  };
  var tocar = function (v) {
    if (v.dataset.pausadoUsuario || d.hidden) return;
    prepararVideo(v);
    var p = v.play(); if (p && p.catch) p.catch(function () { if (v === heroVideo) rotuloPausa(); });
  };
  var tocarVisiveis = function () { visiveis.forEach(function (v) { if (v.paused) tocar(v); }); };
  // se o play falhou porque o vídeo ainda não tinha dados, tenta de novo quando ficar pronto
  videosLoop.forEach(function (v) {
    v.addEventListener('canplay', function () { if (v.paused && visiveis.indexOf(v) > -1) tocar(v); });
  });
  if ('IntersectionObserver' in window) {
    // 1) começa a baixar (vídeo e poster) ~1 tela antes de aparecer, para já entrar tocando
    var ioCarregar = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { porPoster(e.target); prepararVideo(e.target); ioCarregar.unobserve(e.target); } });
    }, { rootMargin: '700px 300px' });
    $$('video[data-poster], video[data-src]').forEach(function (v) { if (!v.closest('dialog')) ioCarregar.observe(v); });
    // 2) toca quando aparece, pausa quando sai (economiza bateria e CPU)
    var ioTocar = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { if (visiveis.indexOf(v) < 0) visiveis.push(v); tocar(v); }
        else { visiveis = visiveis.filter(function (x) { return x !== v; }); if (!v.paused) v.pause(); }
      });
    }, { threshold: 0.1 });
    videosLoop.forEach(function (v) { ioTocar.observe(v); });
  } else {
    videosLoop.forEach(function (v) { porPoster(v); visiveis.push(v); tocar(v); });
  }
  // aba em segundo plano: pausa; ao voltar, retoma os vídeos que estão na tela
  d.addEventListener('visibilitychange', function () {
    if (d.hidden) videosLoop.forEach(function (v) { v.pause(); });
    else tocarVisiveis();
  });
  window.addEventListener('pageshow', tocarVisiveis);
  // iPhone em Modo de Pouca Energia bloqueia o autoplay: cada toque/deslize (gesto do usuário) libera os vídeos visíveis
  ['touchend', 'pointerup', 'keydown'].forEach(function (t) {
    d.addEventListener(t, function (e) {
      if (e.target && e.target.closest && e.target.closest('[data-pausa-hero]')) return;
      tocarVisiveis();
    }, { capture: true, passive: true });
  });
  if (heroVideo && botaoPausa) {
    heroVideo.addEventListener('play', rotuloPausa);
    heroVideo.addEventListener('pause', rotuloPausa);
    botaoPausa.addEventListener('click', function (e) {
      e.stopPropagation();
      if (heroVideo.paused) { delete heroVideo.dataset.pausadoUsuario; prepararVideo(heroVideo); heroVideo.play().catch(function () {}); }
      else { heroVideo.dataset.pausadoUsuario = '1'; heroVideo.pause(); }
    });
  }

  /* ---------------- player do Matheus (som + legenda) ---------------- */
  var player = $('#player');
  if (player && player.showModal) {
    var pv = $('.player__video', player), fonte = $('source', pv), barraP = $('.player__barra', player), tempo = $('.player__tempo', player);
    var btPlay = $('[data-acao="play"]', player), btSom = $('[data-acao="som"]', player), btCC = $('[data-acao="legenda"]', player), btTela = $('[data-acao="tela"]', player);
    var fmt = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
    var legenda = function (on) { if (pv.textTracks[0]) pv.textTracks[0].mode = on ? 'showing' : 'hidden'; btCC.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    $$('[data-abre-player]').forEach(function (b) {
      b.addEventListener('click', function () {
        porPoster(pv);
        if (!fonte.src) { fonte.src = fonte.dataset.src; pv.load(); }
        player.showModal(); if (lenis) lenis.stop(); legenda(true);
        var p = pv.play(); if (p && p.catch) p.catch(function () {});
      });
    });
    btPlay.addEventListener('click', function () { pv.paused ? pv.play() : pv.pause(); });
    pv.addEventListener('click', function () { pv.paused ? pv.play() : pv.pause(); });
    pv.addEventListener('play', function () { btPlay.textContent = '❚❚'; btPlay.setAttribute('aria-label', 'Pausar'); });
    pv.addEventListener('pause', function () { btPlay.textContent = '▶'; btPlay.setAttribute('aria-label', 'Reproduzir'); });
    pv.addEventListener('timeupdate', function () { if (pv.duration) barraP.value = Math.round(pv.currentTime / pv.duration * 1000); tempo.textContent = fmt(pv.currentTime); });
    barraP.addEventListener('input', function () { if (pv.duration) pv.currentTime = barraP.value / 1000 * pv.duration; });
    btSom.addEventListener('click', function () { pv.muted = !pv.muted; btSom.textContent = pv.muted ? 'Mudo' : 'Som'; btSom.setAttribute('aria-label', pv.muted ? 'Ativar som' : 'Silenciar'); });
    btCC.addEventListener('click', function () { legenda(btCC.getAttribute('aria-pressed') !== 'true'); });
    btTela.addEventListener('click', function () {
      var alvo = $('.player__miolo', player);
      if (d.fullscreenElement) d.exitFullscreen();
      else if (alvo.requestFullscreen) alvo.requestFullscreen();
      else if (pv.webkitEnterFullscreen) pv.webkitEnterFullscreen();
    });
    $('.player__fechar', player).addEventListener('click', function () { player.close(); });
    player.addEventListener('click', function (e) { if (e.target === player) player.close(); });
    player.addEventListener('close', function () { pv.pause(); if (lenis) lenis.start(); });
  }

  /* ---------------- lightbox dos trabalhos ---------------- */
  var caixa = $('#caixa');
  if (caixa && caixa.showModal) {
    var cv = $('.caixa__video', caixa), ultimoBotao = null;
    $$('[data-video]').forEach(function (b) {
      b.addEventListener('click', function () {
        ultimoBotao = b;
        cv.src = b.dataset.video + '-720.mp4'; cv.poster = b.dataset.video + '-poster.webp';
        caixa.showModal(); if (lenis) lenis.stop();
        var p = cv.play(); if (p && p.catch) p.catch(function () {});
      });
    });
    $('.caixa__fechar', caixa).addEventListener('click', function () { caixa.close(); });
    caixa.addEventListener('click', function (e) { if (e.target === caixa) caixa.close(); });
    caixa.addEventListener('close', function () { cv.pause(); cv.removeAttribute('src'); cv.load(); if (lenis) lenis.start(); if (ultimoBotao) ultimoBotao.focus({ preventScroll: true }); });
  }

  /* ---------------- carta: foto do serviço (hover no desktop, gaveta no mobile) ---------------- */
  var hoverCarta = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
  var quadro = $('.carta__quadro'), quadroImg = quadro && $('img', quadro), quadroRot = quadro && $('figcaption', quadro);
  $$('.servico').forEach(function (item) {
    var linha = $('.servico__linha', item);
    linha.addEventListener('click', function (e) {
      if (hoverCarta.matches || item.classList.contains('is-aberto')) return;
      e.preventDefault();
      $$('.servico.is-aberto').forEach(function (o) { o.classList.remove('is-aberto'); $('.servico__linha', o).setAttribute('aria-expanded', 'false'); });
      item.classList.add('is-aberto'); linha.setAttribute('aria-expanded', 'true');
      var img = $('.servico__gaveta img', item); if (img) img.loading = 'eager';
      if (temGSAP && !reduz) gsap.fromTo($('.servico__gaveta', item), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: EASE });
      if (window.ScrollTrigger) setTimeout(function () { window.ScrollTrigger.refresh(); }, 80);
    });
    if (quadro) linha.addEventListener('mouseenter', function () {
      if (!hoverCarta.matches) return;
      var src = 'assets/fotos/opt/' + item.dataset.img + '-480.webp';
      if (quadroImg.getAttribute('src') === src) return;
      quadroImg.src = src; quadroRot.textContent = item.dataset.nome;
      if (temGSAP && !reduz) gsap.fromTo(quadroImg, { clipPath: 'inset(100% 0 0 0)', scale: 1.15 }, { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 0.9, ease: EASE });
    });
  });

  /* ---------------- comparador (mais casos) ---------------- */
  var comp = $('[data-comparador]');
  var alca = comp && $('.comparador__alca', comp), posAtual = 50;
  function definirPos(p) {
    posAtual = Math.max(0, Math.min(100, p));
    comp.style.setProperty('--pos', posAtual + '%');
    alca.setAttribute('aria-valuenow', Math.round(posAtual)); alca.setAttribute('aria-valuetext', Math.round(100 - posAtual) + '% depois');
  }
  if (comp) {
    var arrastando = false;
    var pos = function (e) { var r = comp.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
    comp.addEventListener('pointerdown', function (e) { arrastando = true; comp.classList.add('is-arrastando'); comp.setPointerCapture(e.pointerId); definirPos(pos(e)); });
    comp.addEventListener('pointermove', function (e) { if (arrastando) definirPos(pos(e)); });
    ['pointerup', 'pointercancel'].forEach(function (t) { comp.addEventListener(t, function () { arrastando = false; comp.classList.remove('is-arrastando'); }); });
    alca.addEventListener('keydown', function (e) {
      var passo = e.shiftKey ? 10 : 4, k = e.key;
      if (k === 'ArrowLeft' || k === 'ArrowDown') definirPos(posAtual - passo);
      else if (k === 'ArrowRight' || k === 'ArrowUp') definirPos(posAtual + passo);
      else if (k === 'Home') definirPos(0); else if (k === 'End') definirPos(100); else return;
      e.preventDefault();
    });
    var abas = $$('.ad__aba'), trocando = false;
    abas.forEach(function (aba) {
      aba.addEventListener('click', function () {
        if (trocando || aba.classList.contains('is-ativa')) return;
        var tpl = $('template[data-caso-tpl="' + aba.dataset.caso + '"]'); if (!tpl) return;
        var pics = tpl.content.querySelectorAll('picture');
        abas.forEach(function (a) { var on = a === aba; a.classList.toggle('is-ativa', on); a.setAttribute('aria-selected', on ? 'true' : 'false'); });
        var antes = $('.comparador__camada--antes', comp), depois = $('.comparador__camada--depois', comp);
        var aplicar = function () { antes.innerHTML = ''; depois.innerHTML = ''; antes.appendChild(pics[0].cloneNode(true)); depois.appendChild(pics[1].cloneNode(true)); $$('img', comp).forEach(function (i) { i.loading = 'eager'; }); };
        if (!temGSAP || reduz) { aplicar(); return; }
        trocando = true;
        var troca = d.createElement('div'); troca.style.cssText = 'position:absolute;inset:0;z-index:2;';
        var a2 = antes.cloneNode(false), d2 = depois.cloneNode(false);
        a2.appendChild(pics[0].cloneNode(true)); d2.appendChild(pics[1].cloneNode(true)); troca.appendChild(a2); troca.appendChild(d2);
        $$('img', troca).forEach(function (i) { i.loading = 'eager'; });
        comp.insertBefore(troca, alca);
        Promise.all($$('img', troca).map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(function () {
          gsap.fromTo(troca, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'expo.inOut', onComplete: function () { aplicar(); troca.remove(); trocando = false; } });
        });
      });
    });
  }

  /* ---------------- trabalhos: arrastar com o mouse ---------------- */
  var janela = $('.trabalhos__janela');
  if (janela && ponteiroFino) {
    var ini = 0, sl = 0, arr = false, moveu = false;
    janela.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; arr = true; moveu = false; ini = e.clientX; sl = janela.scrollLeft; });
    window.addEventListener('pointermove', function (e) { if (!arr) return; var dx = e.clientX - ini; if (Math.abs(dx) > 4) { moveu = true; janela.classList.add('is-arrastando'); } janela.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', function () { arr = false; janela.classList.remove('is-arrastando'); });
    janela.addEventListener('click', function (e) { if (moveu) { e.preventDefault(); e.stopPropagation(); moveu = false; } }, true);
  }

  /* ---------------- avaliações (data/avaliacoes.json) ---------------- */
  var listaAval = $('[data-avaliacoes]');
  if (listaAval && window.fetch) {
    fetch('data/avaliacoes.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : []; }).then(function (dados) {
      if (!Array.isArray(dados) || !dados.length) return;
      dados.forEach(function (a) {
        if (!a || !a.texto) return;
        var nota = Math.max(1, Math.min(5, parseInt(a.nota, 10) || 5));
        var art = d.createElement('article'); art.className = 'depo';
        var q = d.createElement('blockquote'); q.textContent = '“' + a.texto + '”';
        var pe = d.createElement('footer'); pe.className = 'mono';
        var c = d.createElement('cite'); c.textContent = a.nome || 'Cliente Shave'; c.style.fontStyle = 'normal';
        var est = d.createElement('span'); est.className = 'depo__estrelas'; est.textContent = '★★★★★'.slice(0, nota); est.setAttribute('aria-label', 'Nota ' + nota + ' de 5');
        pe.appendChild(c); pe.appendChild(est); art.appendChild(q); art.appendChild(pe); listaAval.appendChild(art);
      });
      listaAval.hidden = false;
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }).catch(function () {});
  }

  if (!temGSAP) return;
  var ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);

  /* ---------------- cursor contextual (desktop) ---------------- */
  if (ponteiroFino && !reduz) {
    h.classList.add('tem-cursor');
    var cur = $('.cursor'), ponto = $('.cursor__ponto', cur), anel = $('.cursor__anel', cur), rot = $('.cursor__rot', cur);
    var px = gsap.quickTo(ponto, 'x', { duration: 0.08 }), py = gsap.quickTo(ponto, 'y', { duration: 0.08 });
    var ax = gsap.quickTo(anel, 'x', { duration: 0.5, ease: 'power3' }), ay = gsap.quickTo(anel, 'y', { duration: 0.5, ease: 'power3' });
    window.addEventListener('mousemove', function (e) { px(e.clientX); py(e.clientY); ax(e.clientX); ay(e.clientY); cur.classList.remove('is-oculto'); }, { passive: true });
    d.addEventListener('mouseleave', function () { cur.classList.add('is-oculto'); });
    d.addEventListener('mouseover', function (e) {
      var comRot = e.target.closest('[data-cursor]'), link = e.target.closest('a, button, [role="slider"]');
      if (comRot) { rot.textContent = comRot.dataset.cursor; cur.classList.add('is-rotulo'); cur.classList.remove('is-link'); }
      else { cur.classList.remove('is-rotulo'); cur.classList.toggle('is-link', !!link); }
      cur.classList.toggle('is-oculto', !!e.target.closest('iframe, dialog'));
    });
  }

  if (reduz) return;

  /* ======================================================================
     Coreografia (um momento por seção; o resto é sutil)
     ====================================================================== */
  var mm = gsap.matchMedia();
  var split = function (el, tipo) { return window.SplitText ? window.SplitText.create(el, { type: tipo, mask: tipo === 'words' ? undefined : tipo }) : null; };
  var fontes = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();

  // estados iniciais que dependem de JS
  gsap.set('[data-hero-frase]', { autoAlpha: 0, y: 40 });
  var varr = $('[data-varredura]'), pctEl = $('[data-varredura-pct]');
  if (varr) varr.style.setProperty('--p', '0%');

  fontes.then(function () {

    /* ---- HERO ---- */
    mm.add('(min-width: 768px)', function () {
      var quadro = window.matchMedia('(min-aspect-ratio: 1/1)').matches;
      var palavra = split($('.hero__palavra'), 'chars');
      if (palavra) gsap.from(palavra.chars, { yPercent: 110, duration: 1.5, ease: EASE, stagger: 0.035, delay: 0.2 });
      gsap.to('[data-hero-frase]', { autoAlpha: 1, y: 0, duration: 1.4, ease: EASE, delay: 0.7 });
      gsap.from('[data-hero-some]', { autoAlpha: 0, y: 14, duration: 1.2, ease: EASE, stagger: 0.1, delay: 0.9 });
      if (quadro) {
        // o quadro do vídeo abre de baixo para cima; o fundo desfocado acende junto
        gsap.fromTo('.hero__video', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'expo.inOut', clearProps: 'clipPath' });
        gsap.from('.hero__fundo', { opacity: 0, duration: 2.2, ease: 'power2.out' });
        gsap.from('.hero__legenda', { autoAlpha: 0, y: 10, duration: 1, ease: EASE, delay: 1.4 });
        // rolagem: o quadro sobe um pouco mais devagar e o fundo se aproxima
        gsap.to('.hero__video, .hero__legenda', { y: function () { return -window.innerHeight * 0.12; }, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
        gsap.to('.hero__fundo', { scale: 1.25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      } else {
        gsap.from('.hero__video', { scale: 1.2, duration: 2.2, ease: EASE });
        gsap.to('.hero__video', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      }
    });
    mm.add('(max-width: 767px)', function () {
      // a palavra é o LCP no celular: fica visível desde o início; quem entra é o vídeo
      gsap.from('.hero__video', { scale: 1.2, duration: 2.2, ease: EASE });
      gsap.to('[data-hero-frase]', { autoAlpha: 1, y: 0, duration: 1.4, ease: EASE, delay: 0.6 });
      gsap.from('[data-hero-some]', { autoAlpha: 0, duration: 1.2, delay: 0.8 });
      gsap.to('.hero__video', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    });

    /* ---- títulos: linhas por trás de máscara (sutil) ---- */
    $$('[data-linhas]').forEach(function (el) {
      var s = split(el, 'lines'); if (!s) return;
      gsap.from(s.lines, { yPercent: 105, duration: 1.3, ease: EASE, stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    /* ---- 01 MANIFESTO: palavras acendem com a rolagem ---- */
    $$('[data-palavras]').forEach(function (el) {
      var s = window.SplitText ? window.SplitText.create(el, { type: 'words', wordsClass: 'palavra' }) : null; if (!s) return;
      gsap.fromTo(s.words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 40%', scrub: true } });
    });

    /* ---- fotos com revelação por máscara ---- */
    $$('[data-revela]').forEach(function (fig) {
      var img = $('img', fig);
      gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 85%', once: true } })
        .fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' })
        .fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.9, ease: EASE }, 0.1);
    });

    /* ---- 03 CONSULTORIA: análise facial desenhada pela rolagem ---- */
    var sec = $('.analise-sec'), grupos = $$('.analise g[data-etapa]'), etapas = $$('.etapa'), numEl = $('[data-etapa-num]');
    var ativar = function (i) { etapas.forEach(function (e, k) { e.classList.toggle('is-ativa', k === i); }); if (numEl) numEl.textContent = '0' + (i + 1); };
    var montarLinhas = function () {
      var tl = gsap.timeline();
      grupos.forEach(function (g, i) {
        var tr = $$('.traco', g), tx = $$('text', g);
        gsap.set(tr, { strokeDasharray: 1, strokeDashoffset: 1 }); gsap.set(tx, { opacity: 0 });
        if (tr.length) tl.to(tr, { strokeDashoffset: 0, duration: 0.7, stagger: 0.08, ease: 'power1.inOut' }, i);
        tl.to(tx, { opacity: 1, duration: 0.3, stagger: 0.05 }, i + 0.4);
      });
      return tl.to({}, { duration: 0.4 });
    };
    mm.add('(min-width: 1024px)', function () {
      sec.classList.add('is-pinado');
      var tl = montarLinhas();
      ST.create({ trigger: sec, start: 'top top', end: '+=300%', pin: true, scrub: 0.8, anticipatePin: 1, animation: tl,
        onUpdate: function (s) { ativar(Math.min(3, Math.floor(s.progress * 4 * 0.999))); } });
      return function () { sec.classList.remove('is-pinado'); };
    });
    mm.add('(max-width: 1023px)', function () {
      var tl = montarLinhas();
      ST.create({ trigger: '.analise-fig', start: 'top 75%', end: 'bottom 35%', scrub: 0.6, animation: tl,
        onUpdate: function (s) { if (numEl) numEl.textContent = '0' + Math.min(4, 1 + Math.floor(s.progress * 4 * 0.999)); } });
    });

    /* ---- 04 ANTES & DEPOIS: o "depois" varre o "antes" ---- */
    var aplicaVarredura = function (p) { varr.style.setProperty('--p', p.toFixed(1) + '%'); if (pctEl) pctEl.textContent = Math.round(p); };
    if (varr) {
      mm.add('(min-width: 1024px)', function () {
        var dest = $('.ad__destaque'); dest.classList.add('is-pinado');
        var st = ST.create({ trigger: dest, start: 'top top', end: '+=120%', pin: true, scrub: 0.6, anticipatePin: 1, onUpdate: function (s) { aplicaVarredura(s.progress * 100); } });
        return function () { dest.classList.remove('is-pinado'); st.kill(); };
      });
      mm.add('(max-width: 1023px)', function () {
        ST.create({ trigger: varr, start: 'top 80%', end: 'bottom 30%', scrub: 0.6, onUpdate: function (s) { aplicaVarredura(s.progress * 100); } });
      });
    }

    /* comparador: dica de arraste */
    if (comp) {
      var dica = { p: 50 }, aplica = function () { definirPos(dica.p); };
      ST.create({ trigger: comp, start: 'top 70%', once: true, onEnter: function () {
        gsap.timeline().to(dica, { p: 30, duration: 0.8, ease: 'power2.inOut', onUpdate: aplica }).to(dica, { p: 68, duration: 1, ease: 'power2.inOut', onUpdate: aplica }).to(dica, { p: 50, duration: 0.8, ease: 'power2.inOut', onUpdate: aplica });
      } });
    }

    /* ---- 06 ESPAÇO: cada imagem cresce de dentro da anterior ---- */
    mm.add('(min-width: 1024px)', function () {
      var esp = $('.espaco'); esp.classList.add('is-pinado');
      var qs = $$('.quadro', esp), legs = $$('.espaco__legendas li', esp);
      var tl = gsap.timeline();
      qs.forEach(function (q, i) {
        if (!i) return;
        gsap.set(q, { clipPath: 'inset(46% 38% 46% 38%)' });
        tl.to(q, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' }, i - 1)
          .fromTo(q.firstElementChild.tagName === 'PICTURE' ? $('img', q) : q.firstElementChild, { scale: 1.35 }, { scale: 1, duration: 1, ease: 'power2.out' }, i - 1);
      });
      ST.create({ trigger: esp, start: 'top top', end: '+=' + (qs.length * 70) + '%', pin: '.espaco__palco', scrub: 0.8, anticipatePin: 1, animation: tl,
        onUpdate: function (s) { var k = Math.min(qs.length - 1, Math.round(s.progress * (qs.length - 1))); legs.forEach(function (l, j) { l.classList.toggle('is-ativa', j === k); }); } });
      return function () { esp.classList.remove('is-pinado'); qs.forEach(function (q) { q.style.clipPath = ''; }); };
    });
    mm.add('(max-width: 1023px)', function () {
      $$('.quadro').forEach(function (q) {
        gsap.fromTo(q, { clipPath: 'inset(14% 10% 14% 10%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: q, start: 'top 95%', end: 'top 40%', scrub: true } });
      });
    });

    /* ---- CTA final ---- */
    gsap.fromTo('.final__logo', { scale: 0.7 }, { scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });

    ST.sort();
    ST.refresh();
  });
})();
