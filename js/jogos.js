/**
 * DADOS: jogos da loja
 * ====================
 * Cópia dos 3 jogos publicados no site da Trevo Team (vieram da API do
 * back-end em 02/12/2026). A loja não busca a API ao abrir, de propósito:
 * o navegador do Switch é antigo e a API só aceita pedidos do site principal.
 *
 * Imagens:
 * - "img/jogos/..." = arquivo dentro deste repositório (caminho a partir
 *   da raiz do projeto; a página /eshop/ completa com "../" sozinha)
 * - "/uploads/..."  = imagem que ainda está só no servidor da API
 *   (fotos do Never Lost e logos do Estúdio Orvalho e do Estúdio Bakkisu)
 * Se um jogo mudar no Painel, atualize aqui também.
 *
 * Campos:
 * - color:      'cyan' | 'green' | 'orange' (cor do card na prateleira)
 * - rating:     classificação indicativa, do jeito que está no Painel ('Livre', '10 anos'...)
 * - platforms:  lista de plataformas (vazia = jogo de tabuleiro, sem versão digital)
 * - screenshots: só as imagens que existem (as vazias do Painel foram tiradas)
 */

// Endereço do servidor onde estão as imagens
var TREVO_API = 'https://genuine-delight-production-d6da.up.railway.app';

// Página de cada jogo no site principal
var TREVO_SITE = 'https://trevo-team-tcc.vercel.app';

// Pasta das imagens dos jogos
var TREVO_IMG = 'img/jogos/';

var TREVO_JOGOS = [
  {
    slug: 'pequeno-guardiao',
    title: 'Pequeno Guardião',
    subtitle: 'Uma floresta de cristal precisa de cuidado',
    developer: { name: 'Trevo Team', logo: 'img/logo-trevo-icone.png' },
    characterImage: TREVO_IMG + 'pequeno-guardiao/card.png',
    art: TREVO_IMG + 'pequeno-guardiao/arte.png',
    color: 'cyan',
    description: 'O Pequeno Guardião é um jogo educativo que busca ajudar crianças e adolescentes a conhecerem e se protegerem das ameaças que o mundo digital traz.',
    about: 'O Pequeno Guardião é um jogo educativo que busca ajudar crianças e adolescentes a conhecerem e se protegerem das ameaças que o mundo digital traz. O Pequeno Guardião, aprendiz do Guardião do Mundo Digital, parte em uma jornada, acompanhado por Mira, sua assistente social, em busca de conhecimento. Durante o caminho, eles se deparam com diversas ameaças e cabe a eles e ao jogador passar pelos obstáculos enquanto aprendem lições de segurança digital.',
    quote: 'Todo futuro guardião precisa de um guia.',
    genre: 'Aventura',
    theme: 'Tecnologia e Segurança',
    rating: 'Livre',
    platforms: ['PC', 'Nintendo Switch', 'Mobile'],
    screenshots: [],
    characters: [
      { name: 'O Pequeno Guardião', image: TREVO_IMG + 'pequeno-guardiao/protagonista.png' },
      { name: 'Tory', image: TREVO_IMG + 'pequeno-guardiao/tory.png' }
    ]
  },
  {
    slug: 'never-lost',
    title: 'Never Lost Bunny',
    subtitle: 'Ajude Bunny a voltar para a sua casa',
    developer: { name: 'Estúdio Orvalho', logo: '/uploads/fd8cf6fe-df74-4878-9f2a-e2c5d925eec2.png' },
    characterImage: TREVO_IMG + 'never-lost/card.png',
    art: TREVO_IMG + 'never-lost/arte.png',
    color: 'green',
    description: 'Bunny se perde de seu dono e precisa chegar ao fim do Grande Jardim para o reencontrar.',
    about: 'Bunny se encontra em uma terra vasta e mágica chamada o Grande Jardim, lugar de fauna e flora, onde todos os brinquedos perdidos vão parar. Determinada a encontrar o caminho de volta para seu amigo, ela parte em uma jornada pelo reino do esquecimento, enfrentando diversos obstáculos, fazendo amigos e conhecendo mais sobre aquele lugar.',
    quote: 'Never Lost Bunny é uma história sobre a infância, memórias queridas e amizades.',
    genre: 'Exploração',
    theme: 'Magia e Ficção',
    rating: 'Livre',
    platforms: ['PC'],
    screenshots: [
      '/uploads/2a21d09c-c1c3-4794-a039-68ade4054331.png',
      '/uploads/ecd19d32-0bcb-43ad-b806-3d101da39261.png',
      '/uploads/8f976d2e-9278-4a3d-8390-7fbef83795a0.png'
    ],
    characters: [
      { name: 'Memory', image: TREVO_IMG + 'never-lost/card.png' },
      { name: 'Maria Fedida', image: TREVO_IMG + 'never-lost/maria-fedida.png' },
      { name: 'Guardião do Jardim', image: TREVO_IMG + 'never-lost/guardiao-do-jardim.png' },
      { name: 'Mosquito', image: TREVO_IMG + 'never-lost/mosquito.png' }
    ]
  },
  {
    slug: 'the-treasure-in-the-deep',
    title: 'The Treasure in the Deep',
    subtitle: 'Uma aventura de tabuleiro para 2 a 5 jogadores',
    developer: { name: 'Estúdio Bakkisu', logo: '/uploads/ceadb690-ef49-4c81-b8db-048e4ff01554.png' },
    characterImage: TREVO_IMG + 'the-treasure-in-the-deep/card.png',
    art: TREVO_IMG + 'the-treasure-in-the-deep/arte.png',
    color: 'orange',
    description: 'Um jogo de tabuleiro de aventura com estética de fantasia, para 2 a 5 jogadores, em que o grupo trabalha junto para que todos sobrevivam e cheguem ao fim do tabuleiro.',
    about: 'The Treasure in the Deep é um jogo de tabuleiro de aventura com estética de fantasia, para 2 a 5 jogadores, em que o grupo trabalha junto para que todos sobrevivam e cheguem ao fim do tabuleiro. Na sua vez, cada jogador rola o dado e anda pela trilha em espiral, em direção ao centro. Quem para numa casa de evento puxa uma das 18 cartas de evento, que podem trazer benefícios ou consequências para o grupo todo.',
    quote: 'Ninguém chega ao tesouro sozinho.',
    genre: 'Aventura, Cooperativo',
    theme: 'Fantasia',
    rating: '10 anos',
    platforms: [],
    screenshots: [],
    characters: [
      { name: 'Elfo', image: TREVO_IMG + 'the-treasure-in-the-deep/elfo.png' },
      { name: 'Humano', image: TREVO_IMG + 'the-treasure-in-the-deep/card.png' },
      { name: 'Anão', image: TREVO_IMG + 'the-treasure-in-the-deep/anao.png' },
      { name: 'Kobold', image: TREVO_IMG + 'the-treasure-in-the-deep/kobold.png' }
    ]
  }
];
