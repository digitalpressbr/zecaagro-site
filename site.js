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

  /* topo sólido depois de rolar e barra do celular depois da primeira tela */
  var topo = $('#topo'), barra = $('#barra-cel');
  if (topo || barra) {
    var marcado = false, blocoAssina = $('#assinar');
    /* a barra some enquanto o bloco de assinatura está na tela: ali o botão que vale é o do pagamento */
    var assinaNaTela = function () {
      if (!blocoAssina) return false;
      var r = blocoAssina.getBoundingClientRect();
      var alt = window.innerHeight || document.documentElement.clientHeight || 0;
      return r.bottom > 0 && r.top < alt;
    };
    var aoRolar = function () {
      marcado = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (topo) topo.classList.toggle('solido', y > 40);
      if (barra) barra.classList.toggle('on', y > 560 && !assinaNaTela());
    };
    var pedeRolar = function () {
      if (marcado) return;
      marcado = true;
      if (window.requestAnimationFrame) window.requestAnimationFrame(aoRolar); else aoRolar();
    };
    window.addEventListener('scroll', pedeRolar, { passive: true });
    window.addEventListener('resize', pedeRolar);
    aoRolar();
  }

  /* com o teclado aberto num campo, a barra do celular sai da frente (vale também em navegador sem :has) */
  if (barra) {
    var raiz = document.documentElement;
    var emCampo = function (alvo) {
      return !!(alvo && alvo.closest && (alvo.closest('#assinar-form') || alvo.id === 'teste-valor'));
    };
    document.addEventListener('focusin', function (e) { raiz.classList.toggle('campo-ativo', emCampo(e.target)); });
    document.addEventListener('focusout', function (e) { if (!emCampo(e.relatedTarget)) raiz.classList.remove('campo-ativo'); });
  }

  /* "Teste agora": três jeitos de pedir a ficha; o botão é um link do WhatsApp com a mensagem pronta.
     O número e o começo do endereço são fixos aqui; o que a pessoa digita entra só como texto da mensagem. */
  var teste = $('#teste');
  if (teste) (function () {
    var WHATS = 'https://wa.me/556481308444?text=';
    var MODOS = {
      loc: { fixo: true, dica: 'Pelo clipe do WhatsApp', texto: 'Oi Zeca, vou mandar a localização da minha área' },
      coord: { fixo: false, dica: 'Ex.: -17.79, -50.92 ou UTM', texto: 'Oi Zeca, quero a ficha desta coordenada: ' },
      car: { fixo: false, dica: 'Ex.: GO-0000000-XXXX…', texto: 'Oi Zeca, quero a ficha deste CAR: ' }
    };
    var valor = $('#teste-valor', teste), envia = $('#teste-enviar', teste);
    var modos = $$('[data-modo]', teste), dicas = $$('[data-dica]', teste);
    if (!valor || !envia || !modos.length) return;
    var modo = 'loc';
    var limpa = function (v) {
      return String(v || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').replace(/^ | $/g, '').slice(0, 120);
    };
    var monta = function () {
      var m = MODOS[modo], v = limpa(valor.value);
      envia.href = WHATS + encodeURIComponent(m.fixo ? m.texto : (v ? m.texto + v : 'Oi Zeca'));
    };
    var troca = function (novo, foco) {
      if (!MODOS[novo]) return;
      modo = novo;
      var m = MODOS[modo];
      modos.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-modo') === modo)); });
      dicas.forEach(function (p) { p.hidden = p.getAttribute('data-dica') !== modo; });
      valor.value = '';
      valor.placeholder = m.dica;
      valor.readOnly = m.fixo;
      monta();
      if (foco && !m.fixo) valor.focus();
    };
    modos.forEach(function (b) {
      b.addEventListener('click', function () { troca(b.getAttribute('data-modo'), true); });
    });
    valor.addEventListener('input', monta);
    valor.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); envia.click(); }
    });
    /* campo de digitar vazio: o toque volta para o campo em vez de abrir a conversa sem o dado */
    envia.addEventListener('click', function (e) {
      monta();
      if (!MODOS[modo].fixo && !limpa(valor.value)) { e.preventDefault(); valor.focus(); }
    });
    troca('loc', false);
  })();

  /* assinatura pelo site: o navegador só pede o link; quem gera é o servidor da empresa.
     Travas: endereço da função e prefixo do Mercado Pago fixos aqui; nada vem de query string,
     hash, postMessage, cookie ou armazenamento local; só textContent; nenhuma chave Pix no site. */
  if ($('#assinar-form')) (function () {
    var FUNCAO = 'https://hadbqjgfqfokutltiqra.supabase.co/functions/v1/zeca-site/';
    var MERCADO_PAGO = 'https://www.mercadopago.com.br/';
    var TERMOS = '1.1';
    var HOSTS = ['zecaagro.com.br', 'www.zecaagro.com.br', 'localhost', '127.0.0.1'];
    var RE_NUMERO = /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[13-579]|8[1-9]|9[1-9])9[0-9]{8}$/;
    var RE_BILHETE = /^[0-9]{10,16}\.[0-9a-f]{64}$/;
    var RE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    var RE_SEGREDO = /^[0-9a-f]{64}$/;
    var TXT = {
      numero: 'Confira o número: DDD mais 9 dígitos, começando por 9.',
      aceite: 'Marque a caixa de aceite dos Termos e da Privacidade.',
      botao: 'Ir para o pagamento',
      gerando: 'Gerando seu link...',
      aguarde: 'Aguarde, estou gerando o link do Mercado Pago para ',
      aguardeFim: '. O acesso vai para este número.',
      abrindo: 'Abrindo o Mercado Pago...',
      toque: 'Se não abrir, toque aqui',
      whatsapp: 'Não deu para gerar o link por aqui agora. Conclua pelo WhatsApp, é rápido.',
      liberado: 'Este número já tem acesso liberado ao Zeca, sem cobrança. É só chamar no WhatsApp.',
      limite: 'Muitos pedidos em pouco tempo. Conclua pelo WhatsApp ou tente mais tarde.',
      outro: 'Não deu certo. Atualize a página e tente de novo.'
    };
    var ESPERA_MINIMA = 3500, BILHETE_VELHO = 90 * 60 * 1000, CONSULTAS = 20, PRAZO_REDE = 15000;
    var PRAZO_CONSULTA = 6000, PRAZO_TOTAL = 45000;   /* a espera pelo link acaba por TEMPO, com a rede boa ou ruim */

    var form = $('#assinar-form'), campo = $('#assinar-numero'), isca = $('#assinar-website');
    var aceite = $('#assinar-aceite'), botao = $('#assinar-enviar'), msg = $('#assinar-msg'), whats = $('#assinar-whats');
    if (!campo || !isca || !aceite || !botao || !msg) return;

    /* o formulário só aparece no endereço certo e fora de moldura; senão fica só o WhatsApp */
    var emMoldura = true;
    try { emMoldura = window.top !== window.self; } catch (e) { emMoldura = true; }
    if (emMoldura || typeof window.fetch !== 'function' || typeof window.URL !== 'function') return;
    if (HOSTS.indexOf(location.hostname) < 0) return;

    var bilhete = null, bilheteEm = 0, buscando = null, ocupado = false;

    /* só os 11 dígitos (DDD + número). Aceita o 55 na frente (13 dígitos) e o 0 do DDD (12).
       Texto que começa com "+" tem de ser +55 com os 13 dígitos completos: número cortado ou de outro país
       devolve vazio. Nunca se aproveita um pedaço, porque o pedaço pode ser o número de outra pessoa. */
    var digitos = function (v) {
      var t = String(v || '').replace(/^\s+/, '');
      var d = t.replace(/\D/g, '');
      if (t.charAt(0) === '+') return d.length === 13 && d.indexOf('55') === 0 ? d.slice(2) : '';
      if (d.length === 13 && d.indexOf('55') === 0) d = d.slice(2);
      if (d.length === 12 && d.charAt(0) === '0') d = d.slice(1);
      return d;
    };
    var formata = function (d) { return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7); };
    var meioMarcado = function () {
      var m = $('input[name=meio]:checked', form);
      return m && m.value === 'pix' ? 'pix' : 'cartao';
    };
    var mostraResumo = function () {
      var meio = meioMarcado();
      $$('[data-meio]', form).forEach(function (p) { p.hidden = p.getAttribute('data-meio') !== meio; });
    };
    var diz = function (texto, erro) {
      msg.textContent = texto;
      msg.classList.toggle('erro', !!erro);
    };
    var destacaWhats = function (sim) {
      if (!whats) return;
      whats.classList.toggle('bt-verde', sim);
      whats.classList.toggle('bt-branco', !sim);
    };
    var ocupa = function () {
      ocupado = true;
      botao.disabled = true;
      botao.textContent = TXT.gerando;
      form.setAttribute('aria-busy', 'true');
    };
    var libera = function () {
      ocupado = false;
      botao.disabled = false;
      botao.textContent = TXT.botao;
      form.removeAttribute('aria-busy');
    };
    var falha = function (texto) { libera(); diz(texto, true); destacaWhats(true); };
    var dorme = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms > 0 ? ms : 0); }); };

    /* uma chamada à função; devolve {status, corpo}. Rede fora ou resposta estranha = status 0 */
    var chama = function (rota, corpo, prazo) {
      var op = { method: corpo ? 'POST' : 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store', redirect: 'error' };
      if (corpo) { op.headers = { 'Content-Type': 'application/json' }; op.body = JSON.stringify(corpo); }
      var relogio = null;
      if (typeof window.AbortController === 'function') {
        var corta = new AbortController();
        op.signal = corta.signal;
        relogio = setTimeout(function () { corta.abort(); }, prazo || PRAZO_REDE);
      }
      return fetch(FUNCAO + rota, op).then(function (r) {
        return r.json().then(function (j) { return { status: r.status, corpo: j && typeof j === 'object' ? j : {} }; },
                             function () { return { status: r.status, corpo: {} }; });
      }, function () { return { status: 0, corpo: {} }; }).then(function (r) {
        if (relogio) clearTimeout(relogio);
        return r;
      });
    };

    var pedeBilhete = function () {
      if (buscando) return buscando;
      buscando = chama('bilhete', null).then(function (r) {
        buscando = null;
        if (r.status === 200 && r.corpo.ok === true && typeof r.corpo.bilhete === 'string' && RE_BILHETE.test(r.corpo.bilhete)) {
          bilhete = r.corpo.bilhete;
          bilheteEm = Date.now();
        }
        return r.status;
      });
      return buscando;
    };
    var garanteBilhete = function () {
      if (bilhete && Date.now() - bilheteEm < BILHETE_VELHO) return Promise.resolve(200);
      bilhete = null;
      return pedeBilhete();
    };

    /* o destino do pagamento só pode ser o Mercado Pago */
    var linkBom = function (link) {
      if (typeof link !== 'string' || link.length > 600 || link.indexOf(MERCADO_PAGO) !== 0) return false;
      if (/[\s\\\u0000-\u001f\u007f]/.test(link)) return false;
      try {
        var u = new URL(link);
        return u.protocol === 'https:' && u.hostname === 'www.mercadopago.com.br' && u.username === '' && u.password === '' && u.port === '';
      } catch (e) { return false; }
    };
    var abre = function (link) {
      diz(TXT.abrindo + ' ', false);
      var a = document.createElement('a');
      a.href = link;
      a.rel = 'noopener';
      a.textContent = TXT.toque;
      msg.appendChild(a);
      botao.textContent = TXT.botao;
      form.removeAttribute('aria-busy');
      setTimeout(function () { ocupado = false; botao.disabled = false; }, 8000);   /* se a página do Mercado Pago não abrir */
      location.assign(link);
    };

    /* até 20 consultas ou 45 s, o que vier primeiro. Toda recusa tem o mesmo texto: o site não diz a ninguém
       se um número já é assinante (quem assina fica sabendo na conversa, onde o número é dele de fato). */
    var consulta = function (id, segredo, n, inicio) {
      if (n > CONSULTAS || Date.now() - inicio > PRAZO_TOTAL) { falha(TXT.whatsapp); return; }
      dorme(n === 1 ? 1500 : 2000).then(function () {
        return chama('consulta', { id: id, segredo: segredo }, PRAZO_CONSULTA);
      }).then(function (r) {
        var c = r.corpo;
        if (r.status === 200 && c.ok === true) {
          if (c.status === 'pronto') { if (linkBom(c.link)) abre(c.link); else falha(TXT.whatsapp); return; }
          if (c.status === 'recusado' && c.codigo === 'liberado') { libera(); diz(TXT.liberado, false); destacaWhats(true); return; }
          if (c.status === 'recusado' || c.status === 'expirado') { falha(TXT.whatsapp); return; }
        }
        consulta(id, segredo, n + 1, inicio);
      }).catch(function () { falha(TXT.whatsapp); });
    };

    var porStatus = function (r) {
      if (r.status === 429) return TXT.limite;
      if (r.status === 400 || r.status === 403 || r.status === 413 || r.status === 415) return TXT.outro;
      return TXT.whatsapp;
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (ocupado) return;
      var numero = digitos(campo.value);
      if (!RE_NUMERO.test(numero)) {
        campo.setAttribute('aria-invalid', 'true');
        diz(TXT.numero, true);
        campo.focus();
        return;
      }
      campo.removeAttribute('aria-invalid');
      if (!aceite.checked) { diz(TXT.aceite, true); aceite.focus(); return; }
      var meio = meioMarcado();
      ocupa();
      destacaWhats(false);
      diz(TXT.aguarde + formata(numero) + TXT.aguardeFim, false);   /* a pessoa confere o número antes de pagar */
      garanteBilhete().then(function (st) {
        if (!bilhete) { falha(porStatus({ status: st })); return null; }
        return dorme(ESPERA_MINIMA - (Date.now() - bilheteEm)).then(function () {
          var b = bilhete;
          bilhete = null;   /* cada bilhete vale um envio só */
          return chama('pedido', { numero: numero, meio: meio, aceite: true, termos: TERMOS, bilhete: b, website: isca.value });
        });
      }).then(function (r) {
        if (!r) return;
        var c = r.corpo;
        if (r.status === 200 && c.ok === true && typeof c.id === 'string' && RE_ID.test(c.id) && typeof c.segredo === 'string' && RE_SEGREDO.test(c.segredo)) {
          consulta(c.id, c.segredo, 1, Date.now());
          return;
        }
        if (r.status === 400 && c.campo === 'numero') {
          falha(TXT.numero);
          destacaWhats(false);
          campo.setAttribute('aria-invalid', 'true');
          campo.focus();
          return;
        }
        falha(porStatus(r));
      }).catch(function () { falha(TXT.whatsapp); });
    });

    /* o bilhete é pedido no primeiro foco ou toque; o relógio do servidor mede o tempo de preenchimento */
    var aquecido = false;
    var aquece = function () { if (!aquecido) { aquecido = true; pedeBilhete(); } };
    form.addEventListener('focusin', aquece);
    form.addEventListener('pointerdown', aquece);
    form.addEventListener('touchstart', aquece, { passive: true });

    campo.addEventListener('input', function () {
      if (campo.hasAttribute('aria-invalid')) { campo.removeAttribute('aria-invalid'); if (!ocupado) diz('', false); }
    });
    campo.addEventListener('paste', function (e) {
      var area = e.clipboardData || window.clipboardData;
      var colado = area ? area.getData('text') : '';
      if (!colado) return;
      e.preventDefault();
      var d = digitos(colado);
      /* número completo entra limpo; qualquer outra coisa entra como veio, para a conferência acusar (cortar aqui
         poderia transformar o que foi colado no número de outra pessoa) */
      campo.value = d.length === 11 ? d : String(colado).replace(/[^0-9+() -]/g, '').slice(0, 22);
    });
    campo.addEventListener('blur', function () {
      var d = digitos(campo.value);
      if (RE_NUMERO.test(d)) campo.value = formata(d);
    });
    aceite.addEventListener('change', function () {
      if (aceite.checked && !ocupado && msg.textContent === TXT.aceite) diz('', false);
    });
    $$('input[name=meio]', form).forEach(function (r) { r.addEventListener('change', mostraResumo); });

    /* voltou do Mercado Pago pelo botão voltar: o formulário fica pronto de novo */
    window.addEventListener('pageshow', function (e) {
      mostraResumo();
      if (e.persisted) { libera(); diz('', false); destacaWhats(false); }
    });

    mostraResumo();
    destacaWhats(false);
    form.hidden = false;
  })();
})();
