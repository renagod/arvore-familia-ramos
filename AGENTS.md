# Instruções para agentes — `renagod/arvore-familia-ramos`

Este repositório é **público** (GitHub Pages). Tudo o que for versionado fica acessível a qualquer pessoa.

## Regra de leitura e economia de cota
- **Nunca** execute `rg`, `cat` ou leitura em `codigo/dados.json`, `index.html` ou `codigo/index.html` (arquivos gerados e minificados). Use sempre os fontes legíveis em `codigo/` (`pessoas.txt`, `vidas.txt`, `lugares.txt`, `resumos.txt`).

## Onde está a pesquisa
- [pesquisa/REGRAS.md](pesquisa/REGRAS.md) — escala de prova por ligação, 5 travas obrigatórias e checklist de atualização do site.
- [pesquisa/FILA.md](pesquisa/FILA.md) — gargalos prioritários, os 9 documentos da §8 e os 7 conflitos da §7 do `README.md`.
- [pesquisa/DIARIO-BUSCAS.md](pesquisa/DIARIO-BUSCAS.md) — registro de buscas realizadas (incluindo resultados zerados).
- [pesquisa/FONTES.md](pesquisa/FONTES.md) — acervos focados em GO, BA (Ipirá / Santana do Camisão), DF (Novacap), PE (militar 1942), MG/SP e nacionais.
- [pesquisa/MODELO-DOSSIE.md](pesquisa/MODELO-DOSSIE.md) — modelo padrão para dossiês de antepassados falecidos.

## Privacidade
- Publique **somente antepassados falecidos**, no mesmo padrão do `README.md` (pessoas vivas ficam sem nome completo ou fora).
- Material bruto, certidões integrais, recortes, dados pessoais e referências a pastas privadas na nuvem ficam **apenas** em `pesquisa/privado/` (ignorado pelo git) e na skill privada `pesquisa-familia-ramos`. Nunca versione links ou identificadores de armazenamento privado.

## Visualizador e dados
- Não altere `codigo/bake.mjs`, `codigo/main.js`, `index.html` nem o formato separado por `|` de `codigo/pessoas.txt` sem pedido explícito.
- Ao atualizar dados genealógicos, siga o checklist em `pesquisa/REGRAS.md` (atenção aos IDs fixos de `MAO` em `codigo/bake.mjs` e ao conjunto `REL` em `codigo/main.js`).

## Verificação obrigatória
- Antes de qualquer commit ou push, rode `python3 codigo/auditar.py`.
- Ao alterar o auditor, rode também `python3 -m unittest codigo/teste_auditar.py`.
