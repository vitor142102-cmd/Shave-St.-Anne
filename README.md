# Shave St. Anne ✦ Barbearia e Visagismo: landing page

Site estático (HTML + CSS + JS puro). Dá para hospedar em qualquer lugar: Netlify, Vercel, Hostinger, GitHub Pages, cPanel. Basta subir a pasta inteira.

```
index.html              página única (todas as seções)
css/style.css           estilos (cores e fontes no topo, em :root)
js/main.js              interações e animações (GSAP + ScrollTrigger + SplitText + Lenis via CDN)
assets/fotos/           fotos originais (.jpg), logo.png, logo-branco.png, og-share.jpg
assets/fotos/opt/       versões otimizadas de cada foto: AVIF, WebP e JPG em 2 larguras
assets/fonts/           Instrument Serif + Inter Tight (locais, com preload)
assets/favicon*.png/ico favicons gerados a partir do logo
data/avaliacoes.json    avaliações reais (vazio = mostra só o bloco do Google)
```

## Ver no computador

Abra um terminal na pasta e rode `python -m http.server 5510`. Depois acesse `http://localhost:5510`.
Abrir o `index.html` direto (duplo clique) também funciona, mas as avaliações do JSON só carregam via servidor.

> **Testar as animações:** se o seu sistema estiver com "reduzir movimento" ligado, o site mostra a versão estática de propósito (acessibilidade). Para ver o motion completo mesmo assim, acesse `http://localhost:5510/?movimento=1`.
> O preloader roda só na 1ª visita da sessão. Para revê-lo, abra uma aba anônima.

---

## Como trocar…

### Links
Use "Localizar e substituir" no `index.html`:

| O quê | Valor atual |
|---|---|
| Agendar (App Shave / Avec), CTA principal | `https://agendamento.avec.beauty/?slug=shave-stanne` |
| WhatsApp (agendamento) | `https://wa.me/554796459086?text=...` |
| WhatsApp Cursos | `https://wa.me/554784924409?text=...` |
| Avaliar no Google | `https://www.google.com/maps/place//data=!4m3!3m2!1s0x94de95827863dfcd...` |
| Como chegar | `https://www.google.com/maps/search/?api=1&query=Shave+St.+Anne+...` |
| Instagram | `https://www.instagram.com/shavestanne.visagismojaragua/` |
| Facebook | `https://www.facebook.com/profile.php?id=61559972663357` |
| Linktree | `https://linktr.ee/shave.stanne` |

As mensagens do WhatsApp ficam no `?text=` já codificadas. Para gerar uma nova, cole no console do navegador:
`encodeURIComponent("Olá! Vim pelo site e ...")`.

### Preços
No `index.html`, procure `servico__preco` (serviços), `produto__preco` (produtos) e `convite__preco` (consultoria). Também atualize `priceRange` no bloco JSON-LD do `<head>` se o menor ou o maior preço mudar.

### Textos
Todos os textos estão no `index.html`, em ordem de seção (cada seção começa com um comentário `<!-- N. NOME -->`).

### Horário
Em dois lugares: a lista `<dl class="horario">` (seção Contato) e `openingHoursSpecification` no JSON-LD do `<head>`.

### Fotos
Cada foto aparece assim no HTML:

```html
<picture>
  <source type="image/avif" srcset="assets/fotos/opt/hero-01-480.avif 480w, assets/fotos/opt/hero-01-720.avif 720w" ...>
  <source type="image/webp" srcset="...webp">
  <img src="assets/fotos/opt/hero-01-720.jpg" srcset="...jpg" width="720" height="1280" alt="...">
</picture>
```

O jeito mais simples de trocar: gere as versões novas com o **mesmo nome** e substitua os arquivos em `assets/fotos/opt/` (ex.: `hero-01-480.avif`, `hero-01-720.avif`, `.webp`, `.jpg`). Dá para gerar AVIF/WebP grátis em https://squoosh.app. Se a proporção da foto mudar, atualize `width`/`height` do `<img>`, que evitam pulo de layout. O lightbox usa o arquivo grande em `assets/fotos/<nome>.jpg`.

### Antes & Depois
No fim da seção `#antes-depois` há um `<template data-caso-tpl="N">` por caso, com duas `<picture>` (antes e depois). Para adicionar um caso: copie um template, mude o número, e copie também um botão `<button class="ad__aba" data-caso="N">`. O 1º caso também está nas duas camadas do comparador (`comparador__camada--antes/--depois`).

### Avaliações
`data/avaliacoes.json` tem 3 avaliações reais e públicas do Google (Carlos Eduardo Gretter, Junior Prim e Douglas Rochimbach, todas 5 estrelas), com o texto original, copiadas em 01/12/2026. Elas aparecem acima do bloco "Avaliações no Google". Se o arquivo ficar vazio (`[]`), o site mostra só o bloco do Google. Formato:

```json
[
  { "nome": "Nome do cliente", "texto": "Texto exatamente como está no Google.", "nota": 5 }
]
```

Use apenas avaliações reais, com o texto original.

### Cores e fontes
Topo do `css/style.css` (`:root`). Verde Shave `#446D33` (amostrado do logo), verde-noite `#0E1711`, marfim `#F1ECE2`, sálvia `#C8CBBE`, champanhe `#C2A878` (só em fios e na ✦).

---

## O que ficou para preencher / confirmar

**[PREENCHER]**
1. **Domínio do site**: hoje é `shave-st-anne-five.vercel.app` (Vercel), usado em `canonical`, `og:url`, `og:image` e no JSON-LD. Se a barbearia tiver um domínio próprio, use "Localizar e substituir" no `index.html` trocando `shave-st-anne-five.vercel.app` pelo novo domínio.
2. **"Site por [MINHA EMPRESA]"** no rodapé.

**[CONFIRMAR] com o cliente**
3. **Equipe**: nomes e funções de **Keiti Padilha** e **Andrey Guterres** (hoje aparece `[CONFIRMAR função]`), e se há mais profissionais.
4. **Copy das 4 etapas do método** (seção "O que é visagismo") e do **Manifesto**: é copy sugerida. No manifesto, só a 1ª frase ("Cada trabalho começa muito antes da tesoura ou da máquina.") é do próprio Matheus, tirada da página da barbearia no Google.
5. **Copy da Consultoria** e dos **Cursos Shave**: escrita a partir do site antigo (Google Sites) e da bio do Instagram.
6. **Nota do Google** "5,0 · 171 avaliações" (hero e bloco de avaliações): dado real, conferido em 01/12/2026. Atualize de tempos em tempos (busque `171 avaliações` no HTML).
7. **Horário**: tirado do Google Maps (Seg 14h–21h · Ter–Sex 8h–21h · Sáb 9h–17h · Dom fechado). Confirmar.
8. **Facebook**: o link do Linktree (`profile.php?id=61559972663357`) redireciona para a página **do Matheus** (facebook.com/matheus.visagismo), não para uma página da barbearia. Confirmar qual usar.

**Fotos que faltam / que valem trocar**
9. **Shampoo Cuidados Especiais Shave**: sem foto do produto. Hoje é um bloco verde com ✦. Arquivo esperado: `produto-shampoo`.
10. **Retratos da Keiti e do Andrey**: hoje são blocos com a inicial. Arquivos esperados: `equipe-keiti`, `equipe-andrey`.
11. **Fotos em alta resolução**: quase todas as fotos de pessoas são frames de reels do Instagram (720×1280). Ficam nítidas no celular, mas no desktop o ideal é ter os originais da câmera, principalmente para: hero (`hero-01`), retrato do visagismo (`visagismo-01`), antes/depois (`antes-0X`/`depois-0X`) e Matheus (`equipe-matheus`).
12. **Logo vetorial (SVG/PDF)**: o `logo-branco.png` foi recortado do PNG de 600px do Linktree. Com o vetor, o header e o CTA final ficam mais nítidos.
13. **Autorização de imagem** dos clientes que aparecem nas fotos e no antes/depois. Todas vieram do Instagram público da barbearia, do Matheus e da equipe, mas vale confirmar.

### Origem das fotos
- Produtos (Cera, Óleo, Balm) e salão (`ambiente-01`): fotos originais publicadas no Linktree da Shave.
- Todas as outras: frames dos reels de @shavestanne.visagismojaragua, @matheus.visagismo, @keiti_padilha e @andreybarberr_.
- Nenhuma foto de banco de imagens.
