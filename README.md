# Shave St. Anne ✦ Barbearia e Visagismo — landing page (v2)

Site estático (HTML + CSS + JS puro), hospedável em qualquer lugar (hoje na Vercel).
A v1 está guardada na tag git `v1` (`git checkout v1` para ver). Prints lado a lado em `_comparacao/`.

```
index.html               página única
css/style.css            estilos (cores, fontes e tamanhos no topo, em :root)
js/main.js               vídeos, player, comparadores e coreografia
js/vendor/               GSAP 3.13 + ScrollTrigger + SplitText e Lenis 1.3.4 (hospedados no próprio site, sem CDN)
vercel.json              cache na Vercel: fontes 1 ano, js/vendor 30 dias, fotos e vídeos 1 dia
assets/fonts/            Fraunces (títulos) · Satoshi (texto) · Geist Mono (medidas) — locais, woff2
assets/espaco/           vídeo do hero, tour do espaço (vídeos + foto do salão)
assets/consultoria/      vídeo completo do Matheus (com som), loop mudo, legenda .vtt, rosto da análise
assets/barbeiros/        retratos e loops dos 3 barbeiros
assets/antes-depois/     7 casos (caso-0X-antes / caso-0X-depois)
assets/trabalhos/        6 vídeos de trabalhos (t01–t06)
assets/fotos/            fotos da v1 ainda usadas (serviços, produtos, salão, logo, og-share)
assets/novas-midias/     brutos recebidos (fora do git; não sobem para o site)
data/avaliacoes.json     avaliações reais do Google
```

## Ver no computador
`python -m http.server 5510` na pasta e abra `http://localhost:5510`.
Com "reduzir movimento" ligado no sistema o site fica estático e os vídeos viram poster (acessibilidade);
para ver o motion mesmo assim: `http://localhost:5510/?movimento=1`.

## Estrutura da v2
Hero (celular: vídeo em tela cheia; PC: "Visagismo" à esquerda e o vídeo vertical inteiro num quadro, com fundo desfocado) · 01 Manifesto · 02 Carta de serviços · 03 Consultoria (vídeo do Matheus + análise facial) · 04 Antes & Depois · 05 Barbeiros · 06 O espaço · 07 Trabalhos em vídeo · 08 Linha Shave · 09 Cursos · 10 Avaliações · 11 Localização · CTA final.

## Como trocar…

**Links** — "Localizar e substituir" no `index.html`: agendamento `https://agendamento.avec.beauty/?slug=shave-stanne`; WhatsApp `https://wa.me/554796459086?text=...`; Cursos `https://wa.me/554784924409?text=...`; Instagrams dos barbeiros; Google; Facebook; Linktree. Mensagens do WhatsApp ficam no `?text=` (gere com `encodeURIComponent("...")` no console do navegador).

**Preços** — procure `servico__preco` e `produto__preco`; o R$ 500 da consultoria está em `consultoria__preco`. Atualize também `priceRange` no JSON-LD do `<head>`.

**Nomes e especialidades dos barbeiros** — seção `<!-- 05 OS 3 BARBEIROS -->`: `barbeiro__nome`, `barbeiro__cargo` e o texto do botão "Agendar com…". Hoje Andrey e Felipe estão com `[PREENCHER especialidade]`.

**Vídeos** — cada vídeo é um `<video data-src="assets/pasta/nome">`: o site escolhe sozinho `nome-720.mp4` (desktop) ou `nome-540.mp4` (celular) e mostra `nome-poster.webp` antes de tocar. Para trocar, gere os 3 arquivos com o mesmo nome. Receita (ffmpeg):
```
ffmpeg -ss INICIO -t 8 -i bruto.mp4 -vf scale=720:-2,fps=30 -an -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart nome-720.mp4
ffmpeg -ss INICIO -t 8 -i bruto.mp4 -vf scale=540:-2,fps=30 -an -c:v libx264 -preset slow -crf 29 -pix_fmt yuv420p -movflags +faststart nome-540.mp4
ffmpeg -ss INICIO -i bruto.mp4 -frames:v 1 -vf scale=720:-2 nome-poster.webp
```
Loops decorativos: sem áudio, 6–12 s, < 2,5 MB. Começam a baixar ~1 tela antes de aparecer e tocam sozinhos quando entram na tela (pausam ao sair, para poupar bateria). Tocam mesmo com "reduzir movimento" ligado; no iPhone em Modo de Pouca Energia, o 1º toque na tela libera.

**Cache** — fotos e vídeos ficam 1 dia em cache no navegador. Ao trocar um arquivo mantendo o mesmo nome, quem já visitou pode ver o antigo por até 1 dia; para trocar na hora, use um nome novo (ex.: `t01b`).

**Legenda do vídeo da consultoria** — `assets/consultoria/matheus-consultoria.vtt` (texto editável; transcrito com whisper e revisado à mão).

**Fotos** — cada foto tem versões AVIF/WebP/JPG com o mesmo nome e largura no fim (ex.: `caso-02-depois-600.avif`, `-1125.avif`). Gere com o mesmo nome (https://squoosh.app) e, se mudar a proporção, ajuste `width`/`height` no `<img>`.

**Antes & Depois** — o caso 01 é o da varredura por rolagem. Os outros ficam em `<template data-caso-tpl="N">` + um botão `data-caso="N"`.

**Avaliações** — `data/avaliacoes.json` (`nome`, `texto`, `nota`). Só avaliações reais, com o texto original.

## Mapa de mídia (de onde veio cada arquivo)
| Arquivo no site | Origem | Uso |
|---|---|---|
| espaco/hero-loop | v01 (Matheus na janela panorâmica), 13–21 s | vídeo dentro de "VISAGISMO" |
| espaco/tour-drone | v03 (vídeo da barbearia), 0–4 s | tour 01 |
| espaco/salao (foto) | foto do salão enviada | tour 02 |
| espaco/tour-salao | v03, 3 trechos sem pessoas | tour 04 |
| consultoria/matheus-consultoria | v09 "Um pouco sobre a consultoria", completo, com áudio | player |
| consultoria/matheus-loop | v09, 43–50 s, mudo | loop "Assistir" |
| consultoria/rosto | depois do caso 02 | base da análise facial |
| barbeiros/matheus · andrey · felipe | frames e trechos de v09/v07, v12, v13 | seção 05 |
| antes-depois/caso-01…07 | 7 fotos antes/depois enviadas | seção 04 |
| trabalhos/t01…t06 | v05, v06, v04, v01, v10, v14 | seção 07 |

Descartados: v08 (360p, legenda queimada, rostos de banco de imagem), v11 (imagens de banco/IA e legenda queimada), v15 (cópia do v01), selfie do Matheus em outro local (logo "RMM" na parede).
Manifesto: falas reais do Matheus (vídeo "imagem pessoal", v08). Citação da consultoria: fala dele no v09.

## O que ainda falta / confirmar
1. **Especialidades** de Andrey Guterres e Felipe Matos (`[PREENCHER especialidade]`) e confirmar a grafia "Felipe Matos" (tirada do nome do arquivo).
2. **Keiti Padilha** saiu do site (não está entre os 3 barbeiros). Confirmar.
3. **Agendar com [nome]**: os botões levam ao agendamento geral do Avec. Se o Avec tiver link direto por profissional, troque cada um.
4. **Vídeos em 1080p**: todos os brutos são 720p (Reels). Com os originais da câmera, o hero e o tour ficam mais nítidos no desktop.
5. **Foto do Shampoo Cuidados Especiais** (hoje só texto).
6. **Etapas 03 e 04 da consultoria**: escritas a partir do vídeo e do "Projeto de Imagem" mostrado no Instagram — confirmar com o Matheus.
7. **"Site por [MINHA EMPRESA]"** no rodapé.
8. **Facebook**: o link do Linktree abre a página do Matheus, não a da barbearia.
9. **Nota do Google (5,0 · 171)**: conferida em 01/12/2026; atualizar de tempos em tempos.
10. **Autorização de imagem** dos clientes do antes/depois e dos vídeos.

## Qualidade (medido localmente, Lighthouse mobile)
Desempenho 89 · Acessibilidade 97 (com 2 ajustes feitos depois da medição) · Boas práticas 100 · SEO 100 · CLS 0,001 · 505 KB no carregamento inicial.
