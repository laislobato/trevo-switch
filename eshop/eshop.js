/**
 * LOJA NO ESTILO DE CONSOLE (endereço /eshop/)
 * ============================================
 * Monta as seções a partir de TREVO_JOGOS (../js/jogos.js):
 * - Destaques: banner que troca sozinho + cards dos jogos
 * - Lista de desejos: só os jogos marcados (salvos no navegador, os
 *   mesmos da página principal)
 * - Pesquisar: busca por nome, estúdio ou gênero
 * - Detalhe (#slug): imagem grande, miniaturas, ficha e botões
 *
 * Controle: as setas andam para o item mais perto naquela direção
 * (como no menu de um console). Enter abre. Esc ou Backspace voltam.
 * O "voltar" do navegador (botão B no Switch) fecha o detalhe.
 *
 * Escrito em ES5 (sem let/const, arrow functions ou fetch) para o
 * navegador do Switch.
 */

(function () {
  'use strict';

  var jogos = window.TREVO_JOGOS || [];
  var API = window.TREVO_API || '';
  var SITE = window.TREVO_SITE || '';
  var RAIZ = window.TREVO_RAIZ || ''; // pasta raiz do projeto, vista desta página

  var secao = 'destaques';
  var banner = 0; // jogo no banner
  var bannerTimer = null;
  var desejos = carregarDesejos();
  var abertoPelaLoja = false;
  var lojaJaCarregada = false;
  var focoAntesDoDetalhe = null;

  var elPainel = document.getElementById('painel');
  var elDetalhe = document.getElementById('detalhe');
  var elTitulo = document.getElementById('titulo-secao');
  var elHora = document.getElementById('hora');
  var elContaDesejos = document.getElementById('conta-desejos');

  var NOMES_SECAO = { destaques: 'Destaques', desejos: 'Lista de desejos', pesquisar: 'Pesquisar' };

  // ===============================================
  // AJUDANTES
  // ===============================================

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

  function fundo(caminho) {
    return caminho ? ' style="background-image:url(&quot;' + esc(imagem(caminho)) + '&quot;)"' : '';
  }

  function classificacao(texto) {
    var numero = /(\d+)/.exec(texto || '');
    var idade = numero ? numero[1] : 'L';
    return {
      sigla: idade,
      classe: 'classif classif--' + idade,
      descricao: idade === 'L' ? 'Livre para todos os públicos' : 'Não recomendado para menores de ' + idade + ' anos'
    };
  }

  function generos(texto) {
    var lista = String(texto || '').split(/\s*[,\/]\s*/);
    var saida = [];
    for (var i = 0; i < lista.length; i++) {
      if (lista[i]) saida.push(lista[i]);
    }
    return saida;
  }

  function plataformas(jogo) {
    return jogo.platforms.length ? jogo.platforms.join(', ') : 'Jogo de tabuleiro';
  }

  function acharPai(el, atributo) {
    while (el && el !== document) {
      if (el.getAttribute && el.getAttribute(atributo) !== null) return el;
      el = el.parentNode;
    }
    return null;
  }

  function indicePorSlug(slug) {
    for (var i = 0; i < jogos.length; i++) {
      if (jogos[i].slug === slug) return i;
    }
    return -1;
  }

  /** Tira acentos e deixa minúsculo (para a busca) */
  function simplificar(texto) {
    var de = 'áàâãäéèêëíìîïóòôõöúùûüçñ';
    var para = 'aaaaaeeeeiiiiooooouuuucn';
    var t = String(texto || '').toLowerCase();
    var saida = '';
    for (var i = 0; i < t.length; i++) {
      var pos = de.indexOf(t.charAt(i));
      saida += pos >= 0 ? para.charAt(pos) : t.charAt(i);
    }
    return saida;
  }

  // ===============================================
  // LISTA DE DESEJOS (mesma chave da página principal)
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
      // Sem armazenamento: vale só nesta visita
    }
  }

  function totalDesejos() {
    var n = 0;
    for (var slug in desejos) {
      if (desejos.hasOwnProperty(slug) && indicePorSlug(slug) >= 0) n++;
    }
    return n;
  }

  function atualizarContaDesejos() {
    var n = totalDesejos();
    elContaDesejos.innerHTML = n ? String(n) : '';
  }

  function botaoDesejo(jogo) {
    var ligado = !!desejos[jogo.slug];
    return '<button type="button" class="botao botao--laranja' + (ligado ? ' is-on' : '') + '" data-nav' +
      ' data-desejo="' + esc(jogo.slug) + '" aria-pressed="' + ligado + '">' +
      (ligado ? 'Na lista de desejos' : 'Adicionar à lista de desejos') + '</button>';
  }

  function trocarDesejo(slug) {
    if (desejos[slug]) {
      delete desejos[slug];
    } else {
      desejos[slug] = true;
    }
    salvarDesejos();
    atualizarContaDesejos();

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
    // Se a lista de desejos estiver aberta atrás do detalhe, ela muda junto
    if (secao === 'desejos') mostrarSecao('desejos', false);
  }

  // ===============================================
  // CARDS
  // ===============================================

  function cardsHtml(lista) {
    var html = '';
    for (var i = 0; i < lista.length; i++) {
      var jogo = lista[i];
      html +=
        '<li><a class="card cor-' + esc(jogo.color) + '" href="#' + esc(jogo.slug) + '" data-nav>' +
          '<span class="card-capa"><img src="' + esc(imagem(jogo.characterImage)) + '" alt=""></span>' +
          '<span class="card-nome">' + esc(jogo.title) + '</span>' +
          '<span class="card-estudio">' + esc(jogo.developer.name) + '</span>' +
          '<span class="card-preco">Em breve</span>' +
        '</a></li>';
    }
    return '<ul class="cards">' + html + '</ul>';
  }

  // ===============================================
  // SEÇÕES
  // ===============================================

  function bannerHtml() {
    var jogo = jogos[banner];
    var pontos = '';
    for (var i = 0; i < jogos.length; i++) {
      pontos += '<button type="button" class="ponto' + (i === banner ? ' is-ativo' : '') + '" data-ponto="' + i + '" data-nav' +
        ' aria-label="Mostrar ' + esc(jogos[i].title) + '"></button>';
    }
    return '<a class="banner cor-' + esc(jogo.color) + '" id="banner" href="#' + esc(jogo.slug) + '" data-nav>' +
        '<span class="banner-listras"></span>' +
        (jogo.art ? '<img class="banner-arte" src="' + esc(imagem(jogo.art)) + '" alt="">' : '') +
        '<span class="banner-info">' +
          '<span class="banner-selo">Em breve</span>' +
          '<span class="banner-nome">' + esc(jogo.title) + '</span>' +
          '<span class="banner-sub">' + esc(jogo.subtitle) + '</span>' +
        '</span>' +
      '</a>' +
      '<div class="pontos">' + pontos + '</div>';
  }

  function trocarBanner(i) {
    banner = (i + jogos.length) % jogos.length;
    var area = document.getElementById('area-banner');
    if (!area) return;
    var focoNoBanner = document.activeElement && acharPai(document.activeElement, 'data-ponto');
    var focoId = focoNoBanner ? focoNoBanner.getAttribute('data-ponto') : null;
    area.innerHTML = bannerHtml();
    if (focoId !== null) {
      var ponto = area.querySelector('[data-ponto="' + banner + '"]');
      if (ponto) ponto.focus();
    }
  }

  function ligarBanner() {
    desligarBanner();
    bannerTimer = window.setInterval(function () {
      // Não troca enquanto o banner estiver selecionado ou o detalhe aberto
      var b = document.getElementById('banner');
      if (!elDetalhe.hidden || (b && document.activeElement === b)) return;
      trocarBanner(banner + 1);
    }, 6000);
  }

  function desligarBanner() {
    if (bannerTimer) window.clearInterval(bannerTimer);
    bannerTimer = null;
  }

  function mostrarSecao(nome, focar) {
    secao = nome;
    elTitulo.innerHTML = esc(NOMES_SECAO[nome]);

    var itens = document.querySelectorAll('.menu-item');
    for (var i = 0; i < itens.length; i++) {
      var ativo = itens[i].getAttribute('data-secao') === nome;
      itens[i].className = 'menu-item' + (ativo ? ' is-ativo' : '');
    }

    if (nome === 'destaques') {
      elPainel.innerHTML =
        '<div id="area-banner">' + bannerHtml() + '</div>' +
        '<h2 class="secao-titulo">Jogos da Trevo Team</h2>' +
        cardsHtml(jogos);
      ligarBanner();
    } else if (nome === 'desejos') {
      desligarBanner();
      var marcados = [];
      for (var j = 0; j < jogos.length; j++) {
        if (desejos[jogos[j].slug]) marcados.push(jogos[j]);
      }
      elPainel.innerHTML = marcados.length
        ? cardsHtml(marcados)
        : '<p class="vazio">Sua lista de desejos está vazia.<br>Abra um jogo e escolha <b>Adicionar à lista de desejos</b>.</p>';
    } else {
      desligarBanner();
      elPainel.innerHTML =
        '<label class="secao-titulo" for="busca" style="display:block">Nome do jogo, estúdio ou gênero</label>' +
        '<input class="campo-busca" id="busca" type="search" autocomplete="off" placeholder="Ex.: aventura" data-nav>' +
        '<p class="busca-dica">Os resultados aparecem enquanto você digita.</p>' +
        '<div id="resultados">' + cardsHtml(jogos) + '</div>';
      var campo = document.getElementById('busca');
      campo.addEventListener('input', buscar);
      campo.addEventListener('keyup', buscar); // navegadores antigos sem "input"
    }

    if (focar) {
      var primeiro = elPainel.querySelector('[data-nav]');
      if (primeiro) primeiro.focus();
    }
  }

  function buscar() {
    var termo = simplificar(document.getElementById('busca').value).replace(/^\s+|\s+$/g, '');
    var achados = [];
    for (var i = 0; i < jogos.length; i++) {
      var j = jogos[i];
      var texto = simplificar([j.title, j.developer.name, j.genre, j.theme].join(' '));
      if (!termo || texto.indexOf(termo) >= 0) achados.push(j);
    }
    document.getElementById('resultados').innerHTML = achados.length
      ? cardsHtml(achados)
      : '<p class="vazio">Nenhum jogo encontrado.</p>';
  }

  // ===============================================
  // DETALHE (#slug)
  // ===============================================

  function abrirDetalhe(i) {
    var jogo = jogos[i];
    var c = classificacao(jogo.rating);
    var k;

    // Miniaturas: a arte e as imagens do jogo
    var fotos = [jogo.art].concat(jogo.screenshots);
    var miniaturas = '';
    for (k = 0; k < fotos.length; k++) {
      if (!fotos[k]) continue;
      miniaturas += '<button type="button" class="miniatura' + (k === 0 ? ' is-ativo' : '') + '" data-foto="' + esc(imagem(fotos[k])) + '" data-nav' +
        fundo(fotos[k]) + ' aria-label="Imagem ' + (k + 1) + '"></button>';
    }

    var personagens = '';
    for (k = 0; k < jogo.characters.length; k++) {
      personagens += '<li><span><img src="' + esc(imagem(jogo.characters[k].image)) + '" alt=""></span>' + esc(jogo.characters[k].name) + '</li>';
    }

    elDetalhe.innerHTML =
      '<div class="detalhe-dentro">' +
        '<div class="detalhe-topo">' +
          '<a class="botao botao--voltar" href="#" id="voltar" data-nav>&larr; Voltar</a>' +
          '<span>' + esc(NOMES_SECAO[secao]) + ' / ' + esc(jogo.title) + '</span>' +
        '</div>' +
        '<div class="detalhe-cima">' +
          '<div class="galeria">' +
            '<div class="galeria-grande cor-' + esc(jogo.color) + '" id="foto-grande"' + fundo(jogo.art) + ' role="img" aria-label="Arte de ' + esc(jogo.title) + '"></div>' +
            (miniaturas ? '<div class="miniaturas">' + miniaturas + '</div>' : '') +
          '</div>' +
          '<aside class="compra" aria-label="Lançamento">' +
            '<h1 class="compra-nome">' + esc(jogo.title) + '</h1>' +
            '<p class="compra-estudio">' + esc(jogo.developer.name) + '</p>' +
            '<p class="compra-linha"><span class="' + c.classe + '">' + esc(c.sigla) + '</span>' + esc(c.descricao) + '</p>' +
            '<p class="compra-preco"><small>Lançamento</small>Em breve</p>' +
            botaoDesejo(jogo) +
            '<a class="botao botao--cinza" href="' + esc(SITE) + '/jogo/' + esc(jogo.slug) + '" data-nav>Ver no site da Trevo</a>' +
          '</aside>' +
        '</div>' +
        '<div class="detalhe-baixo">' +
          '<div class="descricao">' +
            '<h2>Sobre o jogo</h2>' +
            (jogo.quote ? '<p class="frase">' + esc(jogo.quote) + '</p>' : '') +
            '<p>' + esc(jogo.about) + '</p>' +
            (personagens ? '<ul class="personagens">' + personagens + '</ul>' : '') +
          '</div>' +
          '<aside class="ficha" aria-label="Informações">' +
            '<h2>Informações</h2>' +
            '<dl>' +
              '<dt>Estúdio</dt><dd>' + esc(jogo.developer.name) + '</dd>' +
              '<dt>Distribuição</dt><dd>Trevo Team</dd>' +
              '<dt>Gênero</dt><dd>' + esc(generos(jogo.genre).join(', ')) + '</dd>' +
              '<dt>Tema</dt><dd>' + esc(jogo.theme) + '</dd>' +
              '<dt>Plataformas</dt><dd>' + esc(plataformas(jogo)) + '</dd>' +
              '<dt>Classificação</dt><dd>' + esc(c.descricao) + '</dd>' +
            '</dl>' +
          '</aside>' +
        '</div>' +
      '</div>';

    if (elDetalhe.hidden) focoAntesDoDetalhe = document.activeElement;
    elDetalhe.hidden = false;
    elDetalhe.scrollTop = 0;
    document.body.className = 'tem-detalhe';

    var voltar = document.getElementById('voltar');
    if (voltar) voltar.focus();
  }

  function fecharDetalhe() {
    if (elDetalhe.hidden) return;
    elDetalhe.hidden = true;
    elDetalhe.innerHTML = '';
    document.body.className = '';
    if (focoAntesDoDetalhe && document.body.contains(focoAntesDoDetalhe)) {
      focoAntesDoDetalhe.focus();
    } else {
      var primeiro = elPainel.querySelector('[data-nav]');
      if (primeiro) primeiro.focus();
    }
  }

  function lerEndereco() {
    var i = indicePorSlug(window.location.hash.replace(/^#/, ''));
    if (i >= 0) {
      abertoPelaLoja = elDetalhe.hidden ? lojaJaCarregada : abertoPelaLoja;
      abrirDetalhe(i);
    } else {
      abertoPelaLoja = false;
      fecharDetalhe();
    }
  }

  function voltar() {
    if (!elDetalhe.hidden) {
      if (abertoPelaLoja && window.history.length > 1) {
        window.history.back();
      } else if (window.location.hash) {
        window.location.hash = '';
      } else {
        fecharDetalhe();
      }
    } else if (secao !== 'destaques') {
      mostrarSecao('destaques', true);
    }
  }

  // ===============================================
  // NAVEGAÇÃO PELAS SETAS (o item mais perto na direção)
  // ===============================================

  function visivel(el) {
    return el.offsetWidth > 0 || el.offsetHeight > 0;
  }

  function itensNavegaveis() {
    var raiz = elDetalhe.hidden ? document.getElementById('tela') : elDetalhe;
    var todos = raiz.querySelectorAll('[data-nav]');
    var lista = [];
    for (var i = 0; i < todos.length; i++) {
      if (visivel(todos[i]) && (elDetalhe.hidden ? !acharPaiEl(todos[i], elDetalhe) : true)) lista.push(todos[i]);
    }
    return lista;
  }

  function acharPaiEl(el, pai) {
    while (el) {
      if (el === pai) return true;
      el = el.parentNode;
    }
    return false;
  }

  function centro(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r };
  }

  function navegar(direcao) {
    var itens = itensNavegaveis();
    if (!itens.length) return;
    var atual = document.activeElement;
    // Nada selecionado ainda: começa pelo primeiro card (ou o primeiro item)
    if (itens.indexOf(atual) < 0) {
      var card = elDetalhe.hidden ? elPainel.querySelector('.card') : null;
      (card || itens[0]).focus();
      return;
    }

    var a = centro(atual);
    var horizontal = direcao === 'esquerda' || direcao === 'direita';
    var melhor = null;
    var melhorNota = Infinity;

    for (var i = 0; i < itens.length; i++) {
      var el = itens[i];
      if (el === atual) continue;
      var b = centro(el);
      var dx = b.x - a.x;
      var dy = b.y - a.y;
      var principal, lateral;

      if (direcao === 'direita') { if (b.r.left < a.r.right - 4 && dx <= 4) continue; principal = dx; lateral = dy; }
      if (direcao === 'esquerda') { if (b.r.right > a.r.left + 4 && dx >= -4) continue; principal = -dx; lateral = dy; }
      if (direcao === 'baixo') { if (b.r.top < a.r.bottom - 4 && dy <= 4) continue; principal = dy; lateral = dx; }
      if (direcao === 'cima') { if (b.r.bottom > a.r.top + 4 && dy >= -4) continue; principal = -dy; lateral = dx; }
      if (principal <= 0) continue;

      // Item na mesma linha (← →) ou na mesma coluna (↑ ↓) ganha prioridade
      var alinhado = horizontal
        ? b.r.top < a.r.bottom && b.r.bottom > a.r.top
        : b.r.left < a.r.right && b.r.right > a.r.left;
      if (alinhado) lateral = 0;
      // Para a direita, só anda dentro da linha (no fim da linha, fica parado)
      if (direcao === 'direita' && !alinhado) continue;

      // Mais perto na direção, e o desvio para o lado pesa mais
      var nota = (alinhado ? 0 : 100000) + principal + Math.abs(lateral) * 2.5;
      if (nota < melhorNota) {
        melhorNota = nota;
        melhor = el;
      }
    }

    if (melhor) {
      melhor.focus();
      rolarAte(melhor);
    }
  }

  /** Garante que o item escolhido aparece na tela */
  function rolarAte(el) {
    var r = el.getBoundingClientRect();
    var altura = window.innerHeight || document.documentElement.clientHeight;
    var rodape = 60;
    if (r.top < 70 || r.bottom > altura - rodape) {
      if (el.scrollIntoView) el.scrollIntoView(r.top < 70);
    }
  }

  function aoApertarTecla(evento) {
    var tecla = evento.keyCode;
    var alvo = document.activeElement;
    var digitando = alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA');

    if (tecla === 27 || (tecla === 8 && !digitando)) {
      evento.preventDefault();
      voltar();
      return;
    }

    var direcoes = { 37: 'esquerda', 38: 'cima', 39: 'direita', 40: 'baixo' };
    var direcao = direcoes[tecla];
    if (!direcao) return;
    // No campo de busca, ← → mexem no texto
    if (digitando && (direcao === 'esquerda' || direcao === 'direita')) return;

    evento.preventDefault();
    navegar(direcao);
  }

  // ===============================================
  // CLIQUES (um ouvinte só para a página toda)
  // ===============================================

  document.addEventListener('click', function (evento) {
    var alvo = evento.target;

    var itemMenu = acharPai(alvo, 'data-secao');
    if (itemMenu) {
      evento.preventDefault();
      mostrarSecao(itemMenu.getAttribute('data-secao'), false);
      itemMenu.focus();
      return;
    }

    var desejo = acharPai(alvo, 'data-desejo');
    if (desejo) {
      trocarDesejo(desejo.getAttribute('data-desejo'));
      return;
    }

    var ponto = acharPai(alvo, 'data-ponto');
    if (ponto) {
      trocarBanner(Number(ponto.getAttribute('data-ponto')));
      ligarBanner(); // recomeça a contagem
      return;
    }

    var foto = acharPai(alvo, 'data-foto');
    if (foto) {
      document.getElementById('foto-grande').style.backgroundImage = 'url("' + foto.getAttribute('data-foto') + '")';
      var minis = elDetalhe.querySelectorAll('.miniatura');
      for (var i = 0; i < minis.length; i++) {
        minis[i].className = 'miniatura' + (minis[i] === foto ? ' is-ativo' : '');
      }
      return;
    }

    if (alvo && alvo.id === 'voltar') {
      evento.preventDefault();
      voltar();
    }
  });

  // ===============================================
  // RELÓGIO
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
    elPainel.innerHTML = '<p class="vazio">Nenhum jogo cadastrado.</p>';
    return;
  }

  atualizarContaDesejos();
  mostrarSecao('destaques', false);

  for (var p = 0; p < jogos.length; p++) {
    new Image().src = imagem(jogos[p].art);
  }

  document.addEventListener('keydown', aoApertarTecla);
  window.addEventListener('hashchange', lerEndereco);

  atualizarHora();
  window.setInterval(atualizarHora, 20000);

  if (window.location.hash) {
    lerEndereco();
  } else {
    var primeiroCard = elPainel.querySelector('.card');
    if (primeiroCard) primeiroCard.focus();
  }
  lojaJaCarregada = true;
})();
