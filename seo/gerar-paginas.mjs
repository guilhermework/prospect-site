// Gera todas as páginas de servicos/: serviços, segmentos, página local e a página /servicos.
// Os textos ficam aqui. Para mudar uma página, edite este arquivo e rode:
//
//   npm run seo:paginas
//
// Depois confira o resultado em servicos/ e rode npm run build.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'servicos')
const publicDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
mkdirSync(out, { recursive: true })

const WA = '5561995662684'
const IG = 'https://www.instagram.com/prospect.work/'
const wa = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`
const LOCAL = { slug: 'agencia-de-marketing-valparaiso-de-goias', name: 'Valparaíso de Goiás' }

const STEPS = [
  ['Descoberta', 'Entender o negócio, seus objetivos, público e desafios.'],
  ['Estratégia', 'Definir a direção, a estrutura, o design e a experiência.'],
  ['Desenvolvimento', 'Construir, testar, refinar e implementar a solução.'],
  ['Lançamento', 'Entregar e preparar o projeto para crescer.'],
]

// ---------------------------------------------------------------- services
const services = [
  {
    slug: 'criacao-de-sites',
    name: 'Criação de sites',
    image: ['services/sites', 1600, 1000],
    title: 'Criação de sites para empresas | Prospect Work',
    description: 'Criação de sites para empresas: design e desenvolvimento pensados para comunicar valor, passar credibilidade e gerar oportunidades. Fale com a Prospect Work.',
    h1: 'Criação de sites para empresas',
    lead: 'Muitas vezes o site é o primeiro contato de alguém com o seu negócio. A Prospect Work desenha e desenvolve sites pensados para comunicar valor, construir credibilidade e gerar oportunidades.',
    card: 'Design e desenvolvimento de sites que apresentam a empresa e geram oportunidades.',
    message: 'Olá, Prospect Work! Quero criar um site.',
    body: () => `
      <h2>O que entregamos</h2>
      <ul class="list">
        <li><strong>Design do site.</strong> A estrutura das páginas, a organização dos textos e a identidade visual da marca aplicada em cada tela.</li>
        <li><strong>Desenvolvimento do site.</strong> O site construído, testado e entregue pronto para ir ao ar.</li>
      </ul>

      <h2>Para quem é</h2>
      <p>Para quem está abrindo uma empresa e precisa estar na internet, e para quem já tem um negócio e quer um site que mostre melhor o que faz. Se a marca ainda não tem uma cara definida, dá para fazer a <a href="/servicos/identidade-visual">identidade visual</a> junto com o site.</p>

      <h2>Sites por segmento</h2>
      <p>Cada tipo de negócio pede um site diferente. Veja o que um site precisa ter no seu segmento:</p>
      <ul class="list">
${niches().map((n) => `        <li><a href="/servicos/${n.slug}">${n.name}</a></li>`).join('\n')}
      </ul>

      <h2>Site ou landing page?</h2>
      <p>O site apresenta a empresa inteira: quem vocês são, o que fazem e como falar com vocês. A <a href="/servicos/landing-pages">landing page</a> é uma página só, com um objetivo só, como vender um produto ou receber contatos de uma campanha. Quem vai rodar <a href="/servicos/anuncios">anúncios</a> costuma precisar das duas.</p>`,
    faq: [
      ['O site é feito sob medida?', 'Sim. O design e o desenvolvimento são feitos pela Prospect Work a partir do seu negócio, depois de uma etapa de Descoberta.'],
      ['Vocês também fazem a identidade visual?', 'Sim. A identidade visual pode ser criada junto com o site, para que os dois saiam iguais desde o começo.'],
      ['Como começo?', 'Mande uma mensagem pelo WhatsApp contando sobre o seu negócio e o que você precisa.'],
    ],
  },
  {
    slug: 'landing-pages',
    name: 'Landing pages',
    image: ['services/landing', 1600, 1000],
    title: 'Criação de landing pages | Prospect Work',
    description: 'Criação de landing pages: páginas focadas em uma ação só, como comprar, pedir um orçamento ou deixar um contato. Design e desenvolvimento pela Prospect Work.',
    h1: 'Criação de landing pages',
    lead: 'Uma landing page tem um objetivo só. A Prospect Work cria experiências focadas, desenhadas para conduzir o visitante a uma ação específica.',
    card: 'Páginas focadas em uma ação: comprar, pedir orçamento ou deixar um contato.',
    message: 'Olá, Prospect Work! Quero criar uma landing page.',
    body: () => `
      <h2>O que entregamos</h2>
      <ul class="list">
        <li><strong>Design da landing page.</strong> A ordem do conteúdo, os textos e os botões organizados para levar o visitante até a ação que importa.</li>
        <li><strong>Desenvolvimento da landing page.</strong> A página construída, testada e entregue pronta para receber visitas.</li>
      </ul>

      <h2>Quando usar uma landing page</h2>
      <ul class="list">
        <li>Para lançar um produto ou um serviço novo.</li>
        <li>Para ser o destino de uma campanha de <a href="/servicos/anuncios">anúncios</a>.</li>
        <li>Para receber contatos ou pedidos de orçamento.</li>
        <li>Para divulgar um evento ou uma oferta com prazo.</li>
      </ul>

      <h2>Landing page ou site?</h2>
      <p>Se a ideia é apresentar a empresa inteira, o caminho é um <a href="/servicos/criacao-de-sites">site</a>. Se a ideia é fazer uma pessoa tomar uma decisão, a landing page funciona melhor, porque não tira a atenção dela com outros assuntos.</p>`,
    faq: [
      ['Qual a diferença entre landing page e site?', 'O site apresenta a empresa inteira. A landing page tem um objetivo só e leva o visitante direto a uma ação.'],
      ['Dá para usar a landing page com anúncios?', 'Sim, esse é um dos usos mais comuns. A Prospect Work também roda os anúncios, com a mesma identidade visual da página.'],
      ['Como começo?', 'Mande uma mensagem pelo WhatsApp contando o que você quer divulgar.'],
    ],
  },
  {
    slug: 'sistemas-sob-medida',
    name: 'Sistemas sob medida',
    image: ['services/systems', 1600, 1000],
    title: 'Sistemas sob medida para empresas | Prospect Work',
    description: 'Sistemas sob medida: plataformas, painéis e ferramentas construídos em torno das necessidades do seu negócio. Conte o problema para a Prospect Work.',
    h1: 'Sistemas sob medida para empresas',
    lead: 'Quando uma ferramenta pronta não resolve, a Prospect Work constrói plataformas, painéis e ferramentas sob medida, em torno das necessidades do negócio.',
    card: 'Plataformas, painéis e ferramentas feitos para o jeito que o seu negócio funciona.',
    message: 'Olá, Prospect Work! Quero conversar sobre um sistema sob medida.',
    body: () => `
      <h2>O que entregamos</h2>
      <ul class="list">
        <li><strong>Plataformas.</strong> Sistemas usados pela sua equipe ou pelos seus clientes.</li>
        <li><strong>Painéis.</strong> Informações e números do negócio reunidos em um só lugar.</li>
        <li><strong>Ferramentas sob medida.</strong> Soluções para tarefas específicas que hoje tomam tempo.</li>
      </ul>

      <h2>Começa pelo problema, não pelo código</h2>
      <p>Antes de construir qualquer coisa, a Prospect Work entende como o seu negócio funciona hoje e onde está a dificuldade. A definição do sistema sai dessa conversa, na etapa de Estratégia. Você não precisa chegar sabendo exatamente o que quer.</p>`,
    faq: [
      ['Preciso saber exatamente o que quero?', 'Não. Conte o problema que você quer resolver. Definir o sistema faz parte do trabalho.'],
      ['O sistema pode ter a cara da minha marca?', 'Sim. A Prospect Work também cuida de identidade visual e aplica a mesma linguagem nas telas do sistema.'],
      ['Como começo?', 'Mande uma mensagem pelo WhatsApp contando como o seu negócio funciona e o que está difícil hoje.'],
    ],
  },
  {
    slug: 'identidade-visual',
    name: 'Identidade visual',
    image: ['services/identity', 1600, 1000],
    title: 'Identidade visual para empresas | Prospect Work',
    description: 'Identidade visual para empresas, aplicada ao site, ao Instagram, ao TikTok e a onde mais a marca aparecer. Para quem está começando ou quer se organizar.',
    h1: 'Identidade visual para empresas',
    lead: 'A Prospect Work cria a identidade visual da empresa inteira e aplica essa identidade ao site, ao Instagram, ao TikTok e a onde mais a marca aparecer.',
    card: 'A cara da sua marca, igual no site, nas redes e onde mais ela aparecer.',
    message: 'Olá, Prospect Work! Quero criar a identidade visual da minha empresa.',
    body: () => `
      <h2>O que entregamos</h2>
      <ul class="list">
        <li><strong>Identidade da empresa.</strong> A linguagem visual que faz a marca ser reconhecida.</li>
        <li><strong>Identidade do site.</strong> A mesma linguagem aplicada às telas do site.</li>
        <li><strong>Identidade para redes sociais.</strong> A mesma linguagem nos perfis e nas publicações.</li>
      </ul>

      <h2>A mesma marca em todo lugar</h2>
      <p>Uma marca é reconhecida quando aparece igual onde quer que esteja. Por isso a identidade é pensada desde o começo para funcionar no <a href="/servicos/criacao-de-sites">site</a>, nas redes sociais e nos <a href="/servicos/anuncios">anúncios</a>.</p>

      <h2>Para quem é</h2>
      <p>Para quem quer abrir uma empresa e não sabe por onde começar: a identidade costuma ser o primeiro passo. E para quem já tem um negócio e quer organizar a forma como ele aparece.</p>`,
    faq: [
      ['Ainda não abri a empresa. Vocês ajudam?', 'Sim. A Prospect Work ajuda desde o começo, tanto na criação quanto na identidade visual.'],
      ['A identidade já sai aplicada no site e nas redes?', 'A identidade do site e a identidade para redes sociais fazem parte do serviço.'],
      ['Como começo?', 'Mande uma mensagem pelo WhatsApp contando sobre o seu negócio ou a sua ideia.'],
    ],
  },
  {
    slug: 'marketing-digital',
    name: 'Marketing digital',
    image: ['services/marketing', 1600, 1000],
    title: 'Marketing digital para empresas | Prospect Work',
    description: 'Marketing digital no Instagram, no TikTok ou em qualquer canal em que o seu negócio queira aparecer, com a mesma identidade visual em todos eles.',
    h1: 'Marketing digital para empresas',
    lead: 'A Prospect Work faz marketing no Instagram, no TikTok ou em qualquer outro canal em que o seu negócio queira aparecer, com a mesma identidade em todos eles.',
    card: 'Instagram, TikTok e outros canais, com a mesma identidade em todos.',
    message: 'Olá, Prospect Work! Quero conversar sobre marketing para a minha empresa.',
    body: () => `
      <h2>Onde trabalhamos</h2>
      <ul class="list">
        <li><strong>Instagram.</strong></li>
        <li><strong>TikTok.</strong></li>
        <li><strong>Outros canais</strong> em que o seu público esteja.</li>
      </ul>

      <h2>Uma marca só em todos os canais</h2>
      <p>Cada rede tem o seu formato, mas a marca precisa ser reconhecida em todas. O marketing da Prospect Work usa a mesma <a href="/servicos/identidade-visual">identidade visual</a> do site e dos <a href="/servicos/anuncios">anúncios</a>, para que quem encontra a empresa em um lugar a reconheça no outro.</p>`,
    faq: [
      ['Em quais redes vocês trabalham?', 'Instagram, TikTok e outros canais em que o seu negócio queira aparecer. Conte onde está o seu público.'],
      ['Preciso ter identidade visual antes?', 'Não. Se a marca ainda não tiver uma, a Prospect Work cria a identidade visual junto.'],
      ['Como começo?', 'Mande uma mensagem pelo WhatsApp contando sobre o seu negócio e as redes que você usa hoje.'],
    ],
  },
  {
    slug: 'anuncios',
    name: 'Anúncios',
    image: ['services/ads', 1600, 1000],
    title: 'Anúncios online para empresas | Prospect Work',
    description: 'A Prospect Work roda anúncios para promover a sua empresa, com a mesma identidade visual do site e das redes sociais. Fale pelo WhatsApp e conte o seu objetivo.',
    h1: 'Anúncios online para empresas',
    lead: 'A Prospect Work roda anúncios para promover a sua empresa, com a mesma identidade visual do site e das redes.',
    card: 'Anúncios para promover a sua empresa, com a identidade do site e das redes.',
    message: 'Olá, Prospect Work! Quero anunciar a minha empresa.',
    body: () => `
      <h2>O que entregamos</h2>
      <ul class="list">
        <li><strong>Anúncios.</strong> Criação e veiculação dos anúncios da sua empresa.</li>
        <li><strong>Promoção da marca.</strong> Campanhas para que mais gente conheça o seu negócio.</li>
      </ul>

      <h2>O anúncio é só o começo do caminho</h2>
      <p>Quem clica em um anúncio precisa chegar a algum lugar. Por isso os anúncios conversam com o resto da marca: a mesma <a href="/servicos/identidade-visual">identidade visual</a>, e um destino preparado para receber a visita, seja um <a href="/servicos/criacao-de-sites">site</a> ou uma <a href="/servicos/landing-pages">landing page</a>.</p>`,
    faq: [
      ['Preciso ter um site para anunciar?', 'O anúncio precisa levar a algum lugar. Se ainda não houver site ou landing page, a Prospect Work pode criar.'],
      ['Os anúncios seguem a identidade da marca?', 'Sim. Os anúncios usam a mesma identidade visual do site e das redes sociais.'],
      ['Como começo?', 'Mande uma mensagem pelo WhatsApp contando o que você quer promover.'],
    ],
  },
]

// ---------------------------------------------------------------- niches (the eight showcase concepts)
const NOT_CLIENT = (logo) => [`${logo} é um cliente da Prospect Work?`, `Não. ${logo} é uma marca fictícia, criada pela Prospect Work como conceito demonstrativo para mostrar o que pode construir.`]
const ANYWHERE = (who) => [`Vocês atendem ${who} de outras cidades?`, 'Sim. A Prospect Work fica em Valparaíso de Goiás e atende o Brasil todo. A conversa começa pelo WhatsApp.']

function niches() {
  return [
    {
      slug: 'site-para-construtora',
      name: 'Site para construtora e arquitetura',
      image: ['showcase/arch-1', 1600, 1069],
      title: 'Site para construtora e arquitetura | Prospect Work',
      description: 'Site para construtora e escritório de arquitetura, com portfólio de obras, projetos em destaque e pedido de orçamento. Veja o conceito MONOLITO, da Prospect Work.',
      h1: 'Site para construtora e escritório de arquitetura',
      lead: 'Em construção e arquitetura, o trabalho entregue é o que convence. Um bom site coloca as obras e os projetos no centro e deixa claro como pedir um orçamento.',
      card: 'Portfólio de obras e projetos, com pedido de orçamento.',
      message: 'Olá, Prospect Work! Quero um site para a minha construtora.',
      needs: [
        ['Portfólio de obras e projetos', 'com fotos grandes, porque quem contrata quer ver o que já foi feito.'],
        ['Uma página para cada projeto', 'com o tipo de obra, a localização e o que foi entregue.'],
        ['Quem está por trás', ': a história, a equipe e o jeito de trabalhar da empresa.'],
        ['Pedido de orçamento', 'fácil de achar em qualquer página.'],
      ],
      concept: ['MONOLITO', 'uma construtora', 'Construindo um futuro melhor.', 'Ver projetos', 'O botão principal leva direto às obras, que são o argumento mais forte de uma construtora.'],
      faq: [['Vocês fazem também a identidade visual da construtora?', 'Sim. A identidade visual pode ser criada junto com o site.'], ANYWHERE('construtoras e escritórios'), NOT_CLIENT('MONOLITO')],
    },
    {
      slug: 'site-para-imobiliaria',
      name: 'Site para imobiliária',
      image: ['showcase/estate-1', 1600, 1067],
      title: 'Site para imobiliária e corretores | Prospect Work',
      description: 'Site para imobiliária e corretores de imóveis: busca de imóveis, página de cada imóvel e contato direto pelo WhatsApp. Veja o conceito Altavista, da Prospect Work.',
      h1: 'Site para imobiliária e corretores de imóveis',
      lead: 'Quem procura imóvel quer filtrar rápido, ver boas fotos e falar com alguém sem esperar. O site da imobiliária precisa facilitar esses três passos.',
      card: 'Busca de imóveis, página de cada imóvel e contato direto.',
      message: 'Olá, Prospect Work! Quero um site para a minha imobiliária.',
      needs: [
        ['Busca de imóveis', 'por tipo, região e faixa de valor.'],
        ['Uma página para cada imóvel', 'com fotos, características e localização.'],
        ['Contato direto', 'pelo WhatsApp a partir do imóvel que a pessoa está vendo.'],
        ['Destaques e lançamentos', 'na página inicial.'],
      ],
      concept: ['Altavista', 'uma imobiliária', 'Viva o extraordinário.', 'Buscar imóveis', 'A busca aparece logo no início, porque é o que o visitante veio fazer.'],
      extra: '<p>Se a imobiliária precisa de um cadastro próprio para gerenciar os imóveis, isso entra em <a href="/servicos/sistemas-sob-medida">sistemas sob medida</a>.</p>',
      faq: [['O site pode ter a busca de imóveis?', 'Sim, a busca é parte central de um site de imobiliária. Na conversa inicial a Prospect Work entende como vocês organizam os imóveis hoje.'], ANYWHERE('imobiliárias'), NOT_CLIENT('Altavista')],
    },
    {
      slug: 'site-para-barbearia',
      name: 'Site para barbearia',
      image: ['showcase/barber-1', 1600, 1067],
      title: 'Site para barbearia | Prospect Work',
      description: 'Site para barbearia com botão de agendar sempre à vista, serviços, fotos do espaço, endereço e horário. Veja o conceito OFÍCIO, criado pela Prospect Work.',
      h1: 'Site para barbearia',
      lead: 'Na barbearia, o site tem um trabalho principal: fazer a pessoa marcar o horário. Todo o resto, das fotos aos serviços, existe para chegar nesse botão.',
      card: 'Agendamento à vista, serviços, fotos e endereço.',
      message: 'Olá, Prospect Work! Quero um site para a minha barbearia.',
      needs: [
        ['Botão de agendar à vista', 'em qualquer tela, levando ao WhatsApp ou à agenda online da barbearia.'],
        ['Serviços', 'apresentados com clareza.'],
        ['Fotos do espaço e dos cortes', ', que mostram o estilo da casa.'],
        ['Endereço, horário e mapa', 'para quem vai pela primeira vez.'],
        ['Link para o Instagram', ', onde a barbearia mostra o dia a dia.'],
      ],
      concept: ['OFÍCIO', 'uma barbearia', 'Mais que um corte.', 'Agendar horário', 'O agendamento é o botão principal, do primeiro ao último momento da página.'],
      faq: [['O site pode ter a mesma identidade do Instagram da barbearia?', 'Sim. A Prospect Work cuida da identidade visual do site e das redes sociais.'], ANYWHERE('barbearias'), NOT_CLIENT('OFÍCIO')],
    },
    {
      slug: 'site-para-restaurante',
      name: 'Site para restaurante',
      image: ['showcase/food-1', 1600, 1065],
      title: 'Site para restaurante | Prospect Work',
      description: 'Site para restaurante com cardápio fácil de ler no celular, reservas, fotos dos pratos, endereço e horário. Veja o conceito Éter, criado pela Prospect Work.',
      h1: 'Site para restaurante',
      lead: 'Antes de sair de casa, as pessoas olham o cardápio, as fotos e o horário. O site do restaurante precisa responder isso em poucos segundos, no celular.',
      card: 'Cardápio no celular, reservas, fotos e endereço.',
      message: 'Olá, Prospect Work! Quero um site para o meu restaurante.',
      needs: [
        ['Cardápio fácil de ler no celular', ', sem arquivo para baixar.'],
        ['Reserva de mesa', 'ou o caminho para o delivery, se houver.'],
        ['Fotos dos pratos e do ambiente', ', que abrem o apetite.'],
        ['Endereço, horário e como chegar', 'em destaque.'],
      ],
      concept: ['Éter', 'um restaurante', 'Além do paladar.', 'Reservar mesa', 'A reserva fica a um toque de distância, porque é a decisão que o site quer provocar.'],
      faq: [['O cardápio pode ficar no próprio site?', 'Sim. Um cardápio legível no celular é uma das partes mais importantes de um site de restaurante.'], ANYWHERE('restaurantes'), NOT_CLIENT('Éter')],
    },
    {
      slug: 'site-para-clinica-de-estetica',
      name: 'Site para clínica de estética',
      image: ['showcase/clinic-1', 1600, 1067],
      title: 'Site para clínica de estética | Prospect Work',
      description: 'Site para clínica de estética com procedimentos explicados, profissionais, ambiente e agendamento de avaliação. Veja o conceito luma, criado pela Prospect Work.',
      h1: 'Site para clínica de estética',
      lead: 'Quem procura uma clínica quer entender o procedimento e confiar em quem vai fazer. O site precisa transmitir cuidado antes mesmo da primeira consulta.',
      card: 'Procedimentos, profissionais e agendamento de avaliação.',
      message: 'Olá, Prospect Work! Quero um site para a minha clínica de estética.',
      needs: [
        ['Procedimentos explicados com clareza', ', em linguagem simples.'],
        ['Os profissionais', 'e a formação de cada um.'],
        ['O ambiente da clínica', 'em boas fotos.'],
        ['Agendamento de avaliação', 'fácil de encontrar.'],
      ],
      concept: ['luma', 'uma clínica de estética', 'Realce o seu melhor.', 'Agendar avaliação', 'O convite é para uma avaliação, o primeiro passo natural de quem ainda está decidindo.'],
      extra: '<p>Fotos de antes e depois e a forma de divulgar procedimentos seguem as regras do conselho profissional da área. O site é pensado dentro delas.</p>',
      faq: [['O site pode mostrar fotos de antes e depois?', 'Isso depende das regras do conselho profissional da área. O site segue o que for permitido para a clínica.'], ANYWHERE('clínicas'), NOT_CLIENT('luma')],
    },
    {
      slug: 'site-para-academia',
      name: 'Site para academia',
      image: ['showcase/fitness-2', 1600, 1067],
      title: 'Site para academia e estúdio fitness | Prospect Work',
      description: 'Site para academia e estúdio fitness com modalidades, horários, planos, estrutura e aula experimental. Veja o conceito FORJA, criado pela Prospect Work.',
      h1: 'Site para academia e estúdio fitness',
      lead: 'Para quem ainda não treina na sua academia, a aula experimental é a porta de entrada. O site precisa mostrar a estrutura, os horários e abrir essa porta.',
      card: 'Modalidades, horários, planos e aula experimental.',
      message: 'Olá, Prospect Work! Quero um site para a minha academia.',
      needs: [
        ['Modalidades e horários das aulas', 'fáceis de consultar.'],
        ['Planos', 'apresentados com clareza.'],
        ['Estrutura e equipamentos', 'em fotos.'],
        ['Professores', 'e o que cada um ensina.'],
        ['Aula experimental', 'como chamada principal.'],
      ],
      concept: ['FORJA', 'uma academia', 'Supere seus limites.', 'Aula experimental', 'A chamada principal é a aula experimental, que tira o peso da decisão de quem ainda não é aluno.'],
      faq: [['O site pode mostrar a grade de horários?', 'Sim. Horários e modalidades são das informações mais procuradas em um site de academia.'], ANYWHERE('academias e estúdios'), NOT_CLIENT('FORJA')],
    },
    {
      slug: 'site-para-concessionaria',
      name: 'Site para concessionária e loja de veículos',
      image: ['showcase/auto-1', 1600, 714],
      title: 'Site para concessionária e loja de carros | Prospect Work',
      description: 'Site para concessionária e loja de veículos com estoque, ficha de cada veículo, test drive e contato direto. Veja o conceito VÉRTICE, da Prospect Work.',
      h1: 'Site para concessionária e loja de veículos',
      lead: 'Quem compra um carro pesquisa muito antes de ir à loja. O site precisa mostrar o estoque com detalhes e levar a pessoa a agendar uma visita ou um test drive.',
      card: 'Estoque, ficha de cada veículo e test drive.',
      message: 'Olá, Prospect Work! Quero um site para a minha loja de veículos.',
      needs: [
        ['Estoque de veículos', 'com fotos e filtros.'],
        ['Ficha de cada veículo', 'com as informações que o comprador compara.'],
        ['Agendamento de test drive', 'ou de visita.'],
        ['Contato direto', 'pelo WhatsApp a partir do veículo.'],
      ],
      concept: ['VÉRTICE', 'uma marca automotiva', 'Performance em cada detalhe.', 'Agendar test drive', 'O test drive é a chamada principal, o passo que leva o comprador da tela para a loja.'],
      extra: '<p>Se a loja precisa de um sistema para cadastrar e atualizar o estoque, isso entra em <a href="/servicos/sistemas-sob-medida">sistemas sob medida</a>.</p>',
      faq: [['O site pode mostrar o estoque de veículos?', 'Sim. Na conversa inicial a Prospect Work entende como vocês controlam o estoque hoje e define a melhor forma de mostrar no site.'], ANYWHERE('lojas de veículos'), NOT_CLIENT('VÉRTICE')],
    },
    {
      slug: 'site-para-loja-de-roupas',
      name: 'Site para loja de roupas e moda',
      image: ['showcase/fashion-2', 1600, 1067],
      title: 'Site para loja de roupas e marcas de moda | Prospect Work',
      description: 'Site para loja de roupas e marcas de moda com coleções, lookbook e ligação com o Instagram e o TikTok. Veja o conceito SOMBRA, criado pela Prospect Work.',
      h1: 'Site para loja de roupas e marcas de moda',
      lead: 'Em moda, a imagem vende. O site da marca precisa ter a mesma força visual das redes sociais e mostrar a coleção do jeito que ela merece.',
      card: 'Coleções, lookbook e a mesma identidade das redes.',
      message: 'Olá, Prospect Work! Quero um site para a minha marca de roupas.',
      needs: [
        ['Coleções', 'com fotos que mostram o caimento e os detalhes.'],
        ['Lookbook', 'para contar o conceito de cada coleção.'],
        ['Ligação com o Instagram e o TikTok', ', onde a marca já conversa com o público.'],
        ['Um caminho claro para comprar', 'ou falar com a loja.'],
      ],
      concept: ['SOMBRA', 'uma marca de moda', 'Estilo que transcende.', 'Ver coleção', 'A coleção é a chamada principal, porque em moda é a peça que faz a venda.'],
      extra: '<p>Se você quer vender direto pelo site, conte na conversa inicial: isso muda o projeto.</p>',
      faq: [['O site pode ter a mesma identidade das redes sociais?', 'Sim. A Prospect Work cuida da identidade visual do site, do Instagram e do TikTok.'], ANYWHERE('marcas de moda'), NOT_CLIENT('SOMBRA')],
    },
  ]
}
const NICHES = niches()

// ---------------------------------------------------------------- templates
// The text lives in the HTML (for search engines). /src/subpage.tsx then adds the home's 3D,
// menu, footer, cursor and motion; the plain header and footer stay for visitors without JS.
const head = ({ title, description, path, ld }) => `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta name="theme-color" content="#050505" />
    <meta name="color-scheme" content="dark" />
    <link rel="icon" href="/favicon.ico" sizes="48x48" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <!--abs--><link rel="canonical" href="%SITE_URL%${path}" /><meta property="og:url" content="%SITE_URL%${path}" /><!--/abs-->
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Prospect Work" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="%SITE_URL%/og.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">
${JSON.stringify(ld, null, 2).replace(/^/gm, '      ')}
    </script>
    <link rel="stylesheet" href="/src/styles/subpage.css" />
  </head>
  <body data-page="sub">
    <a class="skip-link" href="#main">Pular para o conteúdo</a>
    <div id="nav-root"></div>
    <header class="bar static-chrome">
      <a class="brand" href="/"><img src="/favicon.svg" alt="" width="28" height="28" />Prospect Work</a>
      <a class="btn btn--solid" href="${wa('Olá, Prospect Work! Quero iniciar um projeto.')}" rel="noopener noreferrer">Iniciar um projeto</a>
    </header>
`

const foot = `
    <div id="foot-root"></div>
    <footer class="sp-static-foot static-chrome">
      <nav aria-label="Serviços">
        <a href="/servicos">Serviços</a>
${services.map((s) => `        <a href="/servicos/${s.slug}">${s.name}</a>`).join('\n')}
        <a href="/servicos#segmentos">Sites por segmento</a>
      </nav>
      <nav aria-label="Prospect Work">
        <a href="/">Início</a>
        <a href="https://wa.me/${WA}" rel="noopener noreferrer">WhatsApp +55 61 99566-2684</a>
        <a href="${IG}" rel="noopener noreferrer">Instagram @prospect.work</a>
        <a href="/servicos/${LOCAL.slug}">Valparaíso de Goiás</a>
        <a href="/privacidade">Privacidade</a>
      </nav>
      <p>© 2026 Prospect Work. Estúdio digital independente em Valparaíso de Goiás, atendendo todo o Brasil.</p>
    </footer>
    <script type="module" src="/src/subpage.tsx"></script>
  </body>
</html>
`

const org = { '@id': '%SITE_URL%/#organization' }
const BRASIL = { '@type': 'Country', name: 'Brasil' }
const crumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `%SITE_URL%${path}` })),
})
const faqLd = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })

/** First screen: breadcrumb, title, lead and the two calls. */
const hero = ({ crumbsList, h1, lead, message }) => `    <main id="main" class="sp">
      <section class="sp-hero" id="top">
        <nav class="crumbs" aria-label="Você está em" data-reveal>
          <ol>
${crumbsList.map(([name, href]) => (href ? `            <li><a href="${href}">${name}</a></li>` : `            <li aria-current="page">${name}</li>`)).join('\n')}
          </ol>
        </nav>
        <h1 class="sp-title">${h1}</h1>
        <p class="sp-lead" data-reveal>${lead}</p>
        <div class="sp-ctas" data-reveal>
          <a class="btn btn--solid" href="${wa(message)}" rel="noopener noreferrer">Iniciar um projeto</a>
          <a class="btn btn--line" href="#saiba-mais">Saiba mais</a>
        </div>
      </section>
`
/** The colour version (hover burn reveal) exists only for the service photos, not for the showcase ones. */
const colour = (src) => (existsSync(join(publicDir, `${src}-color.webp`)) ? ` data-color="/${src}-color.webp"` : '')
const photo = ([src, w, h]) => `      <figure class="sp-plate" aria-hidden="true">
        <img src="/${src}.webp" srcset="/${src}-sm.webp 800w, /${src}.webp 1600w" sizes="100vw" alt="" width="${w}" height="${h}" loading="lazy" decoding="async" data-liquid=""${colour(src)} />
        <span class="svc-shutter"></span>
      </figure>
`
/** Turns "<h2>Title</h2> text…" blocks into the home's two-column sections. */
const sections = (html, firstId) =>
  html
    .split(/\s*<h2>/)
    .filter((b) => b.trim())
    .map((b, i) => {
      const [title, rest] = b.split('</h2>')
      const body = rest.trim().replace(/class="list"/g, 'class="sp-list"')
      return `      <section class="sp-sec"${i === 0 && firstId ? ` id="${firstId}"` : ''}>
        <h2>${title}</h2>
        <div class="sp-body" data-reveal>
          ${body.replace(/\n\s*/g, '\n          ')}
        </div>
      </section>
`
    })
    .join('')
const steps = () => `      <section class="sp-sec sp-sec--wide">
        <h2>Como funciona</h2>
        <ol class="sp-steps" data-reveal>
${STEPS.map(([n, d]) => `          <li><strong>${n}</strong>${d}</li>`).join('\n')}
        </ol>
      </section>
`
const faqHtml = (faq) => `      <section class="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Perguntas frequentes</h2>
        <div data-reveal>
${faq.map(([q, a]) => `          <details>\n            <summary>${q}</summary>\n            <p>${a}</p>\n          </details>`).join('\n')}
        </div>
      </section>
`
const cta = (message, title = 'Vamos conversar sobre o seu projeto.') => `      <section class="fin sp-cta" aria-labelledby="cta-title">
        <h2 class="fin-title" id="cta-title">${title}</h2>
        <p class="fin-sub" data-reveal>A conversa começa pelo WhatsApp. Conte sobre o seu negócio e o que você precisa.</p>
        <a class="btn btn--solid btn--big" href="${wa(message)}" rel="noopener noreferrer" data-reveal>Iniciar um projeto</a>
      </section>
`
const links = (title, list, id) => `      <section class="sp-sec"${id ? ` id="${id}"` : ''}>
        <h2>${title}</h2>
        <ul class="sp-links">
${list.map((o) => `          <li><a href="/servicos/${o.slug}"><strong>${o.name}</strong><span>${o.card}</span></a></li>`).join('\n')}
        </ul>
      </section>
`
const write = (slug, html) => writeFileSync(join(out, `${slug}.html`), html)
const report = []

// ---------------------------------------------------------------- service pages
for (const s of services) {
  const path = `/servicos/${s.slug}`
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Service', '@id': `%SITE_URL%${path}#service`, name: s.name, serviceType: s.name, description: s.description, url: `%SITE_URL%${path}`, provider: org, areaServed: BRASIL },
      crumbs([['Início', '/'], ['Serviços', '/servicos'], [s.name, path]]),
      faqLd(s.faq),
    ],
  }
  write(
    s.slug,
    head({ title: s.title, description: s.description, path, ld }) +
      hero({ crumbsList: [['Início', '/'], ['Serviços', '/servicos'], [s.name]], h1: s.h1, lead: s.lead, message: s.message }) +
      photo(s.image) +
      sections(s.body(), 'saiba-mais') +
      steps() +
      faqHtml(s.faq) +
      cta(s.message) +
      links('Outros serviços', services.filter((o) => o !== s)) +
      '    </main>\n' +
      foot,
  )
  report.push([s.slug, s.title.length, s.description.length])
}

// ---------------------------------------------------------------- niche pages
for (const n of NICHES) {
  const path = `/servicos/${n.slug}`
  const [logo, kind, headline, button, why] = n.concept
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Service', '@id': `%SITE_URL%${path}#service`, name: n.name, serviceType: 'Criação de sites', description: n.description, url: `%SITE_URL%${path}`, provider: org, areaServed: BRASIL },
      crumbs([['Início', '/'], ['Serviços', '/servicos'], [n.name, path]]),
      faqLd(n.faq),
    ],
  }
  const body = `
      <h2>O que o site precisa ter</h2>
      <ul class="list">
${n.needs.map(([b, rest]) => `        <li><strong>${b}</strong>${/^[,:]/.test(rest) ? '' : ' '}${rest}</li>`).join('\n')}
      </ul>
${n.extra ? `      ${n.extra}\n` : ''}
      <h2>O conceito ${logo}</h2>
      <p>Para mostrar como seria o site de ${kind}, a Prospect Work criou o conceito <strong>${logo}</strong>. A página abre com a frase “${headline}” e o botão principal é “${button}”. ${why}</p>
      <p class="note">${logo} é uma marca fictícia. É um conceito demonstrativo, não um cliente.</p>

      <h2>Feito com a sua identidade</h2>
      <p>O site sai com a <a href="/servicos/identidade-visual">identidade visual</a> da sua marca, a mesma das redes sociais. Se a marca ainda não tem uma, a Prospect Work cria junto. Para trazer mais visitas, o site pode ser o destino de <a href="/servicos/anuncios">anúncios</a> e do seu <a href="/servicos/marketing-digital">marketing digital</a>.</p>`
  write(
    n.slug,
    head({ title: n.title, description: n.description, path, ld }) +
      hero({ crumbsList: [['Início', '/'], ['Serviços', '/servicos'], [n.name]], h1: n.h1, lead: n.lead, message: n.message }) +
      photo(n.image) +
      sections(body, 'saiba-mais') +
      steps() +
      faqHtml(n.faq) +
      cta(n.message) +
      links('Sites para outros segmentos', NICHES.filter((o) => o !== n)) +
      '    </main>\n' +
      foot,
  )
  report.push([n.slug, n.title.length, n.description.length])
}

// ---------------------------------------------------------------- local page
{
  const path = `/servicos/${LOCAL.slug}`
  const title = 'Agência de marketing em Valparaíso de Goiás | Prospect Work'
  const description = 'Agência de marketing e sites em Valparaíso de Goiás: sites, identidade visual, marketing digital e anúncios. Atendemos o Entorno do DF e todo o Brasil.'
  const faq = [
    ['A Prospect Work fica em Valparaíso de Goiás?', 'Sim. A Prospect Work é um estúdio digital de Valparaíso de Goiás, no Entorno do Distrito Federal.'],
    ['Vocês atendem Brasília e outras cidades?', 'Sim. A Prospect Work atende o Brasil todo. A conversa começa pelo WhatsApp, de onde você estiver.'],
    ['Quero abrir um negócio e não sei por onde começar. Vocês ajudam?', 'Sim. A Prospect Work ajuda desde o começo, tanto na criação quanto na identidade visual.'],
  ]
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `%SITE_URL%${path}#service`,
        name: 'Agência de marketing e sites em Valparaíso de Goiás',
        serviceType: 'Marketing digital e criação de sites',
        description,
        url: `%SITE_URL%${path}`,
        provider: org,
        areaServed: [{ '@type': 'City', name: 'Valparaíso de Goiás' }, { '@type': 'State', name: 'Goiás' }, BRASIL],
      },
      crumbs([['Início', '/'], ['Serviços', '/servicos'], ['Valparaíso de Goiás', path]]),
      faqLd(faq),
    ],
  }
  const message = 'Olá, Prospect Work! Sou de Valparaíso de Goiás e quero iniciar um projeto.'
  const body = `
      <h2>Da cidade para o Brasil todo</h2>
      <p>Estar em Valparaíso de Goiás coloca a Prospect Work perto de quem empreende no Entorno e em Brasília. Mas o trabalho não depende de distância: a conversa começa pelo WhatsApp, e atendemos empresas de qualquer cidade do país.</p>

      <h2>Para quem está começando</h2>
      <p>Muita gente chega sem saber por onde começar. Tudo bem: a primeira etapa do trabalho é justamente entender o seu negócio. Depois a Prospect Work indica o primeiro passo, que pode ser a <a href="/servicos/identidade-visual">identidade visual</a>, um <a href="/servicos/criacao-de-sites">site</a> ou o <a href="/servicos/marketing-digital">marketing nas redes</a>.</p>`
  write(
    LOCAL.slug,
    head({ title, description, path, ld }) +
      hero({
        crumbsList: [['Início', '/'], ['Serviços', '/servicos'], ['Valparaíso de Goiás']],
        h1: 'Agência de marketing e sites em Valparaíso de Goiás',
        lead: 'A Prospect Work é um estúdio digital de Valparaíso de Goiás, no Entorno do Distrito Federal. Criamos sites, identidade visual, marketing e anúncios para empresas da cidade e de todo o Brasil.',
        message,
      }) +
      links('O que fazemos', services, 'saiba-mais') +
      sections(body) +
      steps() +
      faqHtml(faq) +
      cta(message) +
      links('Sites por segmento', NICHES) +
      '    </main>\n' +
      foot,
  )
  report.push([LOCAL.slug, title.length, description.length])
}

// ---------------------------------------------------------------- hub
{
  const path = '/servicos'
  const title = 'Serviços de sites, identidade e marketing | Prospect Work'
  const description = 'Serviços da Prospect Work: criação de sites, landing pages, sistemas sob medida, identidade visual, marketing digital e anúncios para empresas de todo o Brasil.'
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `%SITE_URL%${path}#page`,
        name: title,
        url: `%SITE_URL%${path}`,
        about: org,
        hasPart: [...services, ...NICHES].map((s) => ({ '@id': `%SITE_URL%/servicos/${s.slug}#service` })),
      },
      crumbs([['Início', '/'], ['Serviços', path]]),
    ],
  }
  write(
    'index',
    head({ title, description, path, ld }) +
      hero({
        crumbsList: [['Início', '/'], ['Serviços']],
        h1: 'Serviços da Prospect Work',
        lead: `Do site aos anúncios, um mesmo método: entender o negócio antes de desenhar a primeira tela. A Prospect Work é um estúdio digital independente de <a href="/servicos/${LOCAL.slug}">Valparaíso de Goiás</a> e atende todo o Brasil.`,
        message: 'Olá, Prospect Work! Quero iniciar um projeto.',
      }) +
      links('O que fazemos', services, 'saiba-mais') +
      links('Sites por segmento', NICHES, 'segmentos') +
      steps() +
      cta('Olá, Prospect Work! Quero iniciar um projeto.', 'Não sabe por onde começar? A gente ajuda.') +
      '    </main>\n' +
      foot,
  )
  report.push(['index', title.length, description.length])
}

for (const [slug, t, d] of report) console.log(`${slug.padEnd(42)} title=${t}${t > 60 ? ' LONG' : ''} desc=${d}${d > 160 || d < 70 ? ' BAD' : ''}`)
