/* Zeca: demonstrações da página. Sem biblioteca, sem rastreador. */
(function () {
  'use strict';
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var temIO = 'IntersectionObserver' in window;

  /* gaveta do celular */
  var bt = $('.topo-menu'), gav = $('#gaveta'), fundo = $('.gaveta-fundo');
  if (bt && gav && fundo) {
    var fecha = function (devolveFoco) {
      gav.classList.remove('aberta');
      bt.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      document.documentElement.classList.remove('menu-aberto');
      fundo.hidden = true;
      setTimeout(function () { if (!gav.classList.contains('aberta')) gav.hidden = true; }, reduz ? 0 : 260);
      if (devolveFoco) bt.focus();
    };
    var abre = function () {
      gav.hidden = false; fundo.hidden = false;
      void gav.offsetWidth;
      gav.classList.add('aberta');
      bt.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      document.documentElement.classList.add('menu-aberto');
      $('.gaveta-x', gav).focus();
    };
    bt.addEventListener('click', function () { gav.classList.contains('aberta') ? fecha(true) : abre(); });
    $('.gaveta-x', gav).addEventListener('click', function () { fecha(true); });
    fundo.addEventListener('click', function () { fecha(false); });
    gav.addEventListener('click', function (e) { if (e.target.closest('a')) fecha(false); });
    document.addEventListener('keydown', function (e) {
      if (!gav.classList.contains('aberta')) return;
      if (e.key === 'Escape') fecha(true);
      if (e.key === 'Tab') {
        var f = $$('a,button', gav), pri = f[0], ult = f[f.length - 1];
        if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
        else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
      }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 900 && gav.classList.contains('aberta')) fecha(false); });
  }

  /* conversa animada no celular */
  var cel = $('#demo-conversa');
  if (cel) {
    var janela = $('.cel-janela', cel), rolo = $('.cel-rolo', cel), dig = $('[data-digitando]', cel);
    var msgs = $$('[data-m]', cel), btPausa = $('[data-pausa="demo-conversa"]');
    if (reduz || !temIO) {
      cel.classList.add('estatico');
      msgs.forEach(function (m) { m.classList.add('on'); });
      janela.tabIndex = 0;
      janela.setAttribute('aria-label', 'Conversa de exemplo, role para ler');
      if (btPausa) btPausa.hidden = true;
    } else {
      var i = 0, relogio = null, pausado = false, visivel = false;
      var rola = function (rapido) {
        rolo.style.transitionDuration = rapido ? '.25s' : '';
        var sobra = rolo.scrollHeight - janela.clientHeight;
        rolo.style.transform = 'translateY(' + (sobra > 0 ? -sobra : 0) + 'px)';
      };
      var espera = function (ms, f) { relogio = setTimeout(function () { relogio = null; f(); }, ms); };
      var zera = function () {
        msgs.forEach(function (m) { m.classList.remove('v', 'on'); });
        dig.classList.remove('v');
        rolo.style.transform = 'translateY(0)';
        i = 0;
      };
      var passo = function () {
        if (pausado || !visivel) return;
        if (i >= msgs.length) { zera(); espera(60, passo); return; }
        var m = msgs[i], t = +m.getAttribute('data-digita') || 0;
        var mostra = function () {
          dig.classList.remove('v');
          m.classList.add('v');
          if (m.hasAttribute('data-anima')) { void m.offsetWidth; m.classList.add('on'); }
          rola();
          i++;
          espera(+m.getAttribute('data-espera') || 1500, passo);
        };
        if (t) { dig.classList.add('v'); rola(true); espera(t, mostra); } else mostra();
      };
      new IntersectionObserver(function (es) {
        visivel = es[0].isIntersecting;
        if (visivel && !relogio && !pausado) passo();
      }, { threshold: 0.2 }).observe(cel);
      if (btPausa) btPausa.addEventListener('click', function () {
        pausado = !pausado;
        btPausa.setAttribute('aria-pressed', String(pausado));
        btPausa.textContent = pausado ? 'Continuar animação' : 'Pausar animação';
        if (!pausado && !relogio) passo();
      });
      window.addEventListener('resize', function () { rola(true); });
    }
  }

  /* mapa da chamada: o laço só roda quando está na tela */
  var mapa = $('#demo-mapa');
  if (mapa && temIO && !reduz) {
    var pecas = $$('.hm-cursor,.hm-anel,.hm-fill,.hm-cartao', mapa);
    new IntersectionObserver(function (es) {
      var st = es[0].isIntersecting ? 'running' : 'paused';
      pecas.forEach(function (p) { p.style.animationPlayState = st; });
    }, { threshold: 0.05 }).observe(mapa);
  }

  /* abas de exemplos, com troca automática a cada 6 segundos */
  var abas = $('#demo-abas');
  if (abas) {
    var tabs = $$('[role=tab]', abas), palco = $('.janela', abas);
    var atual = 0, auto = !reduz && temIO, noAr = false;
    var corre = function () {
      abas.classList.remove('corre'); void abas.offsetWidth;
      if (auto && noAr) abas.classList.add('corre');
    };
    var liga = function (n, foco) {
      atual = (n + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        var sel = k === atual;
        t.setAttribute('aria-selected', String(sel));
        t.tabIndex = sel ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', sel);
      });
      if (foco) tabs[atual].focus();
      corre();
    };
    var para = function () { auto = false; abas.classList.remove('corre'); };
    var mostraPalco = function () {
      var r = palco.getBoundingClientRect();
      if (r.top < 70 || r.top > window.innerHeight * 0.6) {
        window.scrollTo({ top: window.pageYOffset + r.top - 76, behavior: reduz ? 'auto' : 'smooth' });
      }
    };
    abas.addEventListener('animationend', function (e) { if (auto && e.animationName === 'barra') liga(atual + 1); });
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () {
        para(); liga(k);
        if (window.innerWidth <= 900) mostraPalco();
      });
      t.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
        if (e.key === 'Home') { e.preventDefault(); para(); liga(0, true); }
        else if (e.key === 'End') { e.preventDefault(); para(); liga(tabs.length - 1, true); }
        else if (d) { e.preventDefault(); para(); liga(atual + d, true); }
      });
    });
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) {
      abas.addEventListener(ev, function () { abas.classList.add('parada'); }, { passive: true });
    });
    ['mouseleave', 'focusout'].forEach(function (ev) {
      abas.addEventListener(ev, function () { abas.classList.remove('parada'); });
    });
    if (temIO) new IntersectionObserver(function (es) {
      noAr = es[0].isIntersecting;
      if (noAr) { if (auto && !abas.classList.contains('corre')) corre(); }
      else abas.classList.remove('corre');
    }, { threshold: 0.3 }).observe(abas);

    /* "Ver exemplo" da grade de funções abre a aba certa */
    $$('[data-aba]').forEach(function (a) {
      a.addEventListener('click', function () {
        var k = tabs.indexOf(document.getElementById(a.getAttribute('data-aba')));
        if (k >= 0) { para(); liga(k); }
      });
    });
  }

  /* perguntas: o botão mostra as demais */
  var ver = $('.faq-ver'), mais = $('#faq-mais');
  if (ver && mais) ver.addEventListener('click', function () {
    var abriu = mais.classList.toggle('aberta');
    ver.setAttribute('aria-expanded', String(abriu));
    ver.firstChild.nodeValue = abriu ? 'Mostrar menos perguntas ' : 'Ver todas as perguntas ';
    if (abriu) { var p = $('summary', mais); if (p) p.focus(); }
  });

  /* botão flutuante: some no celular enquanto há um botão grande de chamar na tela */
  var flu = $('.flutua'), alvos = $$('.heroi .acoes, .final-acoes');
  if (flu && temIO && alvos.length) {
    var naTela = 0;
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { naTela += e.isIntersecting ? 1 : (e.target._viu ? -1 : 0); e.target._viu = e.isIntersecting; });
      flu.classList.toggle('some', naTela > 0);
    }, { threshold: 0.3 });
    alvos.forEach(function (a) { obs.observe(a); });
  }

  /* perguntas: abrir uma fecha a outra */
  var faq = $$('.faq details');
  faq.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faq.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
})();
