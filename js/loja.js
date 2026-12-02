/**
 * LOJA DA TREVO TEAM (prévia para o navegador do Switch)
 * ======================================================
 * Monta a página a partir de TREVO_JOGOS (js/jogos.js).
 *
 * - Passar o cursor, o dedo ou o foco num card troca o jogo do destaque.
 * - Enter (ou toque/clique) no card abre o detalhe do jogo.
 *   O detalhe usa o endereço #slug, então o "voltar" do navegador
 *   (botão B no Switch) fecha o detalhe.
 * - Setas: ← → andam pelos cards; ↑ sobe para os botões; ↓ volta aos cards.
 * - Esc ou Backspace fecham o detalhe.
 *
 * Escrito em JavaScript "antigo" (ES5: var, function, sem arrow functions,
 * sem fetch) para funcionar no navegador do Switch.
 */

(function () {
  'use strict';

  var jogos = window.TREVO_JOGOS || [];
  var API = window.TREVO_API || '';
  var SITE = window.TREVO_SITE || '';
  var RAIZ = window.TREVO_RAIZ || ''; // pasta raiz do projeto, vista desta página

  var ativo = 0; // jogo que está no destaque
  var abertoPelaLoja = false; // true = o detalhe foi aberto daqui (dá para usar o "voltar" do navegador)
  var desejos = carregarDesejos(); // { slug: true }

  var elDestaque = document.getElementById('destaque');
  var elPrateleira = document.getElementById('prateleira');
  var elDetalhe = document.getElementById('detalhe');
  var elHora = document.getElementById('hora');
  var cartoes = []; // links dos cards (inclui o "ver todos" no fim)
  var lojaJaCarregada = false; // false = ainda abrindo a página

  // ===============================================
  // AJUDANTES
  // ===============================================

  /** Escapa texto para colocar dentro do HTML */
  function esc(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Endereço de uma imagem:
   * "/uploads/x.png"  -> servidor da API
   * "img/jogos/x.png" -> arquivo do repositório (com "../" na página /eshop/)
   */
  function imagem(caminho) {
    if (!caminho) return '';
    return caminho.indexOf('/uploads/') === 0 ? API + caminho : RAIZ + caminho;
  }

  /** Arco na cor do jogo com a arte do personagem em pé */
  function palcoHtml(jogo) {
    return '<div class="palco" aria-hidden="true">' +
        '<span class="palco-brilho"></span>' +
        '<span class="palco-arco"></span>' +
        (jogo.art ? '<img class="palco-arte" src="' + esc(imagem(jogo.art)) + '" alt="">' : '') +
      '</div>';
  }

  /** 'Livre' -> L | '10 anos' -> 10 */
  function classificacao(texto) {
    var numero = /(\d+)/.exec(texto || '');
    var idade = numero ? numero[1] : 'L';
    return {
      sigla: idade,
      classe: 'classif classif--' + idade,
      descricao: idade === 'L'
        ? 'Livre para todos os públicos'
        : 'Não recomendado para menores de ' + idade + ' anos'
    };
  }

  /** "Aventura, Cooperativo" -> ['Aventura', 'Cooperativo'] */
  function generos(texto) {
    var lista = String(texto || '').split(/\s*[,\/]\s*/);
    var saida = [];
    for (var i = 0; i < lista.length; i++) {
      if (lista[i]) saida.push(lista[i]);
    }
    return saida;
  }

  function plataformas(jogo) {
    return jogo.platforms.length ? jogo.platforms.join(' · ') : 'Jogo de tabuleiro';
  }

  /** Sobe pelos pais até achar um elemento com o atributo */
  function acharPai(el, atributo) {
    while (el && el !== document) {
      if (el.getAttribute && el.getAttribute(atributo) !== null) return el;
      el = el.parentNode;
    }
    return null;
  }

  // ===============================================
  // LISTA DE DESEJOS (fica salva no navegador, se der)
  // ===============================================

  function carregarDesejos() {
    try {
      return JSON.parse(window.localStorage.getItem('trevo-desejos')) || {};
    } catch (erro) {
      return {};
    }
  }

  function salvarDesejos() {
    try {
      window.localStorage.setItem('trevo-desejos', JSON.stringify(desejos));
    } catch (erro) {
      // Sem armazenamento (navegador antigo ou modo privado): vale só nesta visita
    }
  }

  var CORACAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" ' +
    'd="M12 21s-7.5-4.6-9.6-9.3C1 8.6 2.9 5 6.4 5c2 0 3.4 1.1 4.1 2.3h3C14.2 6.1 15.6 5 17.6 5 21.1 5 23 8.6 21.6 11.7 19.5 16.4 12 21 12 21z"/></svg>';

  function botaoDesejo(jogo) {
    var ligado = !!desejos[jogo.slug];
    return '<button type="button" class="botao botao--desejo' + (ligado ? ' is-on' : '') + '"' +
      ' data-desejo="' + esc(jogo.slug) + '" aria-pressed="' + ligado + '">' +
      CORACAO + (ligado ? 'Na lista de desejos' : 'Lista de desejos') + '</button>';
  }

  function trocarDesejo(slug) {
    if (desejos[slug]) {
      delete desejos[slug];
    } else {
      desejos[slug] = true;
    }
    salvarDesejos();

    // Atualiza os botões desse jogo (destaque e detalhe)
    var botoes = document.querySelectorAll('[data-desejo="' + slug + '"]');
    var jogo = jogos[indicePorSlug(slug)];
    for (var i = 0; i < botoes.length; i++) {
      var temp = document.createElement('div');
      temp.innerHTML = botaoDesejo(jogo);
      var novo = temp.firstChild;
      var tinhaFoco = document.activeElement === botoes[i];
      botoes[i].parentNode.replaceChild(novo, botoes[i]);
      if (tinhaFoco) novo.focus();
    }
  }

  function indicePorSlug(slug) {
    for (var i = 0; i < jogos.length; i++) {
      if (jogos[i].slug === slug) return i;
    }
    return -1;
  }

  // ===============================================
  // DESTAQUE
  // ===============================================

  function etiquetasHtml(jogo) {
    var c = classificacao(jogo.rating);
    var html = '<li class="' + c.classe + '" title="' + esc(c.descricao) + '" aria-label="' + esc(c.descricao) + '">' + esc(c.sigla) + '</li>';
    var g = generos(jogo.genre);
    for (var i = 0; i < g.length; i++) html += '<li>' + esc(g[i]) + '</li>';
    if (jogo.theme) html += '<li>' + esc(jogo.theme) + '</li>';
    return '<ul class="etiquetas">' + html + '</ul>';
  }

  function estudioHtml(jogo) {
    var logo = jogo.developer.logo
      ? '<img src="' + esc(imagem(jogo.developer.logo)) + '" alt="">'
      : '';
    return '<p class="estudio">' + logo + esc(jogo.developer.name) + '</p>';
  }

  function mostrarDestaque(i) {
    var jogo = jogos[i];
    elDestaque.className = 'destaque cor-' + jogo.color;
    elDestaque.innerHTML =
      palcoHtml(jogo) +
      '<div class="destaque-info">' +
        estudioHtml(jogo) +
        '<h1 class="destaque-nome">' + esc(jogo.title) + '</h1>' +
        '<p class="destaque-sub">' + esc(jogo.subtitle) + '</p>' +
        etiquetasHtml(jogo) +
        '<p class="destaque-texto">' + esc(jogo.description) + '</p>' +
        '<p class="destaque-plataformas">Plataformas: <b>' + esc(plataformas(jogo)) + '</b></p>' +
        '<div class="botoes">' +
          '<a class="botao botao--principal" href="#' + esc(jogo.slug) + '">Ver detalhes</a>' +
          botaoDesejo(jogo) +
        '</div>' +
      '</div>';
  }

  // ===============================================
  // PRATELEIRA
  // ===============================================

  function montarPrateleira() {
    var html = '';
    for (var i = 0; i < jogos.length; i++) {
      var jogo = jogos[i];
      html +=
        '<li><a class="cartao cor-' + esc(jogo.color) + '" href="#' + esc(jogo.slug) + '" data-indice="' + i + '">' +
          '<span class="cartao-img"><img src="' + esc(imagem(jogo.characterImage)) + '" alt=""></span>' +
          '<span class="cartao-nome">' + esc(jogo.title) + '</span>' +
        '</a></li>';
    }
    // Último card: todos os jogos no site principal
    html +=
      '<li><a class="cartao cartao--mais" href="' + esc(SITE) + '/jogo">' +
        '<span class="cartao-img"><span class="cartao-mais-texto">Ver todos os jogos no site &rarr;</span></span>' +
        '<span class="cartao-nome">Site da Trevo Team</span>' +
      '</a></li>';

    elPrateleira.innerHTML = html;
    cartoes = elPrateleira.getElementsByTagName('a');

    for (var j = 0; j < cartoes.length; j++) {
      cartoes[j].addEventListener('mouseover', escolherPeloCard);
      cartoes[j].addEventListener('focus', escolherPeloCard);
    }
  }

  function escolherPeloCard(evento) {
    var card = acharPai(evento.target, 'data-indice');
    if (card) escolher(Number(card.getAttribute('data-indice')));
  }

  /** Troca o jogo do destaque */
  function escolher(i) {
    if (i === ativo && elDestaque.innerHTML) return;
    ativo = i;
    for (var j = 0; j < jogos.length; j++) {
      cartoes[j].className = cartoes[j].className.replace(/\s*is-ativo/g, '') + (j === i ? ' is-ativo' : '');
    }
    mostrarDestaque(i);
  }

  // ===============================================
  // DETALHE (#slug)
  // ===============================================

  function abrirDetalhe(i) {
    var jogo = jogos[i];
    var c = classificacao(jogo.rating);
    var k;

    var personagens = '';
    for (k = 0; k < jogo.characters.length; k++) {
      var p = jogo.characters[k];
      personagens +=
        '<li class="personagem">' +
          '<span class="personagem-img"><img src="' + esc(imagem(p.image)) + '" alt=""></span>' +
          '<span class="personagem-nome">' + esc(p.name) + '</span>' +
        '</li>';
    }

    var imagens = '';
    for (k = 0; k < jogo.screenshots.length; k++) {
      imagens += '<li class="imagem"><img src="' + esc(imagem(jogo.screenshots[k])) + '" alt="Imagem ' + (k + 1) + ' de ' + esc(jogo.title) + '"></li>';
    }

    elDetalhe.innerHTML =
      '<div class="detalhe-dentro">' +
        '<div class="detalhe-topo">' +
          '<a class="botao botao--voltar" href="#" id="voltar">&larr; Voltar à loja</a>' +
          '<img class="topo-logo" src="img/logo-trevo.png" alt="Trevo Team">' +
        '</div>' +
        '<div class="detalhe-banner cor-' + esc(jogo.color) + '">' +
          palcoHtml(jogo) +
          '<div class="detalhe-banner-info">' +
            estudioHtml(jogo) +
            '<h1 class="detalhe-nome">' + esc(jogo.title) + '</h1>' +
            (jogo.quote ? '<p class="detalhe-frase">' + esc(jogo.quote) + '</p>' : '') +
            etiquetasHtml(jogo) +
          '</div>' +
        '</div>' +
        '<div class="detalhe-corpo">' +
          '<div class="detalhe-texto">' +
            '<h2>Sobre o jogo</h2>' +
            '<p class="detalhe-sobre">' + esc(jogo.about) + '</p>' +
            (personagens ? '<h2>Personagens</h2><ul class="fileira">' + personagens + '</ul>' : '') +
            (imagens ? '<h2>Imagens</h2><ul class="fileira">' + imagens + '</ul>' : '') +
          '</div>' +
          '<aside class="ficha" aria-label="Ficha do jogo">' +
            '<dl>' +
              '<dt>Estúdio</dt><dd>' + esc(jogo.developer.name) + '</dd>' +
              '<dt>Gênero</dt><dd>' + esc(generos(jogo.genre).join(', ')) + '</dd>' +
              '<dt>Tema</dt><dd>' + esc(jogo.theme) + '</dd>' +
              '<dt>Classificação</dt><dd><span class="' + c.classe + '">' + esc(c.sigla) + '</span>' + esc(c.descricao) + '</dd>' +
              '<dt>Plataformas</dt><dd>' + esc(plataformas(jogo)) + '</dd>' +
            '</dl>' +
            '<a class="botao botao--principal" href="' + esc(SITE) + '/jogo/' + esc(jogo.slug) + '">Ver no site da Trevo</a>' +
            botaoDesejo(jogo) +
          '</aside>' +
        '</div>' +
      '</div>';

    elDetalhe.hidden = false;
    elDetalhe.scrollTop = 0;
    document.body.className = 'tem-detalhe';
    escolher(i);

    var voltar = document.getElementById('voltar');
    if (voltar) voltar.focus();
  }

  function fecharDetalhe() {
    if (elDetalhe.hidden) return;
    elDetalhe.hidden = true;
    elDetalhe.innerHTML = '';
    document.body.className = '';
    if (cartoes[ativo]) cartoes[ativo].focus();
  }

  /** O endereço manda: #slug abre o detalhe, sem # fecha */
  function lerEndereco() {
    var slug = window.location.hash.replace(/^#/, '');
    var i = indicePorSlug(slug);
    if (i >= 0) {
      abertoPelaLoja = elDetalhe.hidden ? lojaJaCarregada : abertoPelaLoja;
      abrirDetalhe(i);
    } else {
      abertoPelaLoja = false;
      fecharDetalhe();
    }
  }

  function voltarParaLoja() {
    if (abertoPelaLoja && window.history.length > 1) {
      // Volta uma página no histórico: igual ao "voltar" do navegador
      window.history.back();
    } else if (window.location.hash) {
      // Abriu direto pelo endereço com #slug: só tira o #slug
      window.location.hash = '';
    } else {
      fecharDetalhe();
    }
  }

  // ===============================================
  // CONTROLE / TECLADO
  // ===============================================

  var TECLA = { esquerda: 37, cima: 38, direita: 39, baixo: 40, esc: 27, apagar: 8 };

  function indiceDoFoco(lista) {
    for (var i = 0; i < lista.length; i++) {
      if (lista[i] === document.activeElement) return i;
    }
    return -1;
  }

  function aoApertarTecla(evento) {
    var tecla = evento.keyCode;
    var alvo = document.activeElement;
    var digitando = alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA');

    // Detalhe aberto: Esc ou Backspace voltam para a loja
    if (!elDetalhe.hidden) {
      if (tecla === TECLA.esc || (tecla === TECLA.apagar && !digitando)) {
        evento.preventDefault();
        voltarParaLoja();
      }
      return;
    }

    var noCard = indiceDoFoco(cartoes);
    var botoesDestaque = elDestaque.querySelectorAll('.botao');
    var noBotao = indiceDoFoco(botoesDestaque);

    if (tecla === TECLA.esquerda || tecla === TECLA.direita) {
      var passo = tecla === TECLA.direita ? 1 : -1;
      evento.preventDefault();
      if (noBotao >= 0) {
        var b = noBotao + passo;
        if (b >= 0 && b < botoesDestaque.length) botoesDestaque[b].focus();
      } else {
        var atual = noCard >= 0 ? noCard : ativo;
        var proximo = Math.max(0, Math.min(cartoes.length - 1, atual + (noCard >= 0 ? passo : 0)));
        cartoes[proximo].focus();
      }
    } else if (tecla === TECLA.cima) {
      if (noCard >= 0 && botoesDestaque.length) {
        evento.preventDefault();
        botoesDestaque[0].focus();
      }
    } else if (tecla === TECLA.baixo) {
      if (noBotao >= 0 || noCard < 0) {
        evento.preventDefault();
        cartoes[ativo].focus();
      }
    }
  }

  // ===============================================
  // RELÓGIO DO TOPO
  // ===============================================

  function atualizarHora() {
    var agora = new Date();
    var h = agora.getHours();
    var m = agora.getMinutes();
    elHora.innerHTML = (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  // ===============================================
  // INÍCIO
  // ===============================================

  if (!jogos.length) {
    elDestaque.innerHTML = '<div class="destaque-info"><p>Nenhum jogo cadastrado.</p></div>';
    return;
  }

  montarPrateleira();
  ativo = -1;
  escolher(0);

  // Carrega as artes antes, para a troca de destaque ser rápida
  for (var a = 0; a < jogos.length; a++) {
    new Image().src = imagem(jogos[a].art);
  }

  // Lista de desejos: um ouvinte só para todos os botões
  document.addEventListener('click', function (evento) {
    var botao = acharPai(evento.target, 'data-desejo');
    if (botao) trocarDesejo(botao.getAttribute('data-desejo'));
    var voltar = acharPai(evento.target, 'id');
    if (voltar && voltar.id === 'voltar') {
      evento.preventDefault();
      voltarParaLoja();
    }
  });

  document.addEventListener('keydown', aoApertarTecla);
  window.addEventListener('hashchange', lerEndereco);

  atualizarHora();
  window.setInterval(atualizarHora, 20000);

  if (window.location.hash) {
    lerEndereco();
  } else {
    cartoes[0].focus();
  }
  lojaJaCarregada = true;
})();
