# Fila de pesquisa — Família Ramos

Lista priorizada do que falta provar, buscar ou desempatar. Trabalhe em rodadas curtas (1 item por vez, ou no máximo 2 correlatos) e registre cada tentativa em [DIARIO-BUSCAS.md](DIARIO-BUSCAS.md).

---

## 1. Gargalos prioritários

### 1.1 Pontas sem pais (gerações 3 a 5)

| Geração | ID | Nome | Datas no site | Status atual | Por que é prioridade |
| --- | --- | --- | --- | --- | --- |
| 3 | `antsoares` | Antônio Soares da Silva | sem datas | Relato (`REL`) | Fecha a linha paterna da avó; óbito em Anápolis e possível ficha Novacap/DF. |
| 4 | `msn` | Maria de Souza Novaes | 1898–1971 | Certidão (nome nos docs dos filhos/marido) | Pais desconhecidos; nascimento em Ipameri (1898) e casamento (~1918) são as chaves. |
| 4 | `tertul` | Tertuliano José de Matos | sem datas | Relato (`REL`) | Avô materno da avó; chave é o registro de `analia` em Ipirá/Santana do Camisão (BA). |
| 4 | `mlina` | Maria Lina de Matos | sem datas | Relato (`REL`) | Avó materna da avó; mesma chave documental de `tertul`. |
| 5 | `josias` | Josias Rodrigues Siqueira | sem datas | Certidão (`leo`) | Conflito Josias vs. Tobias (ver §3.1); falta casamento ~1895 em Conquista (MG) ou Anápolis. |
| 5 | `mlou` | Maria Louzada Siqueira | sem datas | Certidão (`leo`) | Mesma chave de `josias`; nome completo possível: Maria Ferreira Louzada/Losada. |
| 5 | `jdpai` | Francisco Pires | sem datas | Certidão (`jdp`) | Citado só no óbito de `jdp` (1964); batismo de `jdp` em Catalão (~1889) deve avançar. |
| 5 | `jdmae` | Francisca Pires | sem datas | Certidão (`jdp`) | Mesma chave de `jdpai`; checar se “Dantas” vem da família materna. |

### 1.2 Ramo da avó ainda em relato (`REL` em `codigo/main.js`)
Todos os quatro antepassados falecidos do lado da avó (`antsoares`, `analia`, `tertul`, `mlina`) dependem de certidão primária para sair do conjunto `REL`.

### 1.3 Elos-ponte de alto impacto
- **`flora` → `balt` (Nível D):** ligação só de árvore de usuários; é a ponte que conecta Floro (e todo o lado Ramos) aos bandeirantes paulistas e ao cacique Tibiriçá (`tib`).
- **`floro` → `inacio`/`flora` e `isaura` → `zeca`/`fran` (Nível B):** confirmados em revista de 1954 e obituário de 1948, mas ainda sem imagem do termo original de casamento (1896) ou batismo.
- **`mpc` → `atc` e `mpf`/`mpfo` (Nível B/D):** elos intermediários no caminho de `fran` até Antônio Raposo Tavares (`art`); `mpc` (Maria da Penha Campos) não tem fonte anexada e os Pinheiro da Fonseca vêm de citação indireta (batismo de 1693).
- **`cor` → filha Ana (Nível B/D):** Cornélio de Arzão aparece em estudos, mas a ligação com a filha Ana ainda precisa de conferência documental.

---

## 2. Os 9 documentos da §8 do `README.md`

| # | Status | Documento | Pessoas / IDs | Lugar e época | Melhor trilha inicial |
| --- | --- | --- | --- | --- | --- |
| 1 | [ ] Pendente | Casamento de Floro e Isaura | `floro`, `isaura` | Anápolis (GO), 18/04/1896 | Cartório civil e paróquia de Anápolis; catálogo FamilySearch (modo links) |
| 2 | [ ] Pendente | Batismo de Floro | `floro`, `inacio`, `flora` | Jaraguá (GO), c. 1864 | Paróquia/Cúria de Jaraguá e registros paroquiais GO |
| 3 | [ ] Pendente | Batismo de Flora (confirmar filha de Baltazar) | `flora`, `balt`, `escv` | Jaraguá (GO), c. 1835 | Paróquia/Cúria de Jaraguá; confirmar se `balt` era pai e checar sobrenome Brito |
| 4 | [ ] Pendente | Casamento de Tobias (ou Josias) Rodrigues Siqueira e Maria Louzada | `josias`, `mlou`, `leo` | Conquista (MG) ou Anápolis (GO), c. 1895 | Cartórios e cúrias de Uberaba/Conquista (MG) e Anápolis (GO) |
| 5 | [ ] Pendente | Registro civil do casamento de Olga e Péricles Filho + nascimentos de Olga e Sebastião (trazem avós) | `perf`, `olga`, `sebastiao`, `jdp`, `msn` | Anápolis (dez/1946); Catalão (1921); Ipameri (1920) | Cartórios de Anápolis, Catalão e Ipameri (ou CRC pelo usuário) |
| 6 | [ ] Pendente | Óbitos de Antônio Soares da Silva e Anália Matos da Silva | `antsoares`, `analia` | Anápolis (GO) | Cartório de Registro Civil de Anápolis (confirmar datas e pais) |
| 7 | [ ] Pendente | Nascimento ou casamento de Anália (deve citar Tertuliano e Maria Lina) | `analia`, `tertul`, `mlina` | Ipirá, antiga Santana do Camisão (BA), c. 1927 | Cartório de Ipirá (BA), APEB e cúria diocesana correspondente |
| 8 | [ ] Pendente | Ficha funcional ou carteira de trabalho de Antônio (construção de Brasília) | `antsoares` | Brasília (DF), c. 1956–1965 | Arquivo Público do Distrito Federal (ArPDF — Fundo Novacap) |
| 9 | [ ] Pendente | Livro sobre habitantes de Anápolis e suas descendências citado pela avó (título desconhecido) | Ramo Ramos / Anápolis | Anápolis (GO) | Catálogos do IHGG, bibliotecas de GO, UEG e sebos/acervos digitais |

### Documentos complementares citados na §1 do `README.md`
- [ ] **Certificado de reservista / serviço militar de `perf`:** Recife (PE), 1942 (foto com data 26/12/1942 e dedicatória de colega "R.P.").
- [ ] **Batismo de `jdp` e casamento com `msn`:** Catalão (GO), c. 1889; casamento c. 1918 (também checar origem de `msn` em Ipameri, 1898).
- [ ] **Certidões dos irmãos falecidos de `was`:** Eurípedes e Euricles (gêmeos, c. 1946–1947) e Wellington.

---

## 3. Os 7 conflitos da §7 do `README.md`

| # | Status | Conflito | IDs envolvidos | Situação atual / ação |
| --- | --- | --- | --- | --- |
| 1 | [ ] Aberto | **Josias ou Tobias.** A certidão de `leo` diz *Josias Rodrigues Siqueira*. Dois registros de SP de Claudionor (n. GO, 1907) — casamento de 1930 e óbito — dão *Tobias Rodrigues [de Siqueira]* e *Maria Ferreira Losada*. | `josias`, `mlou`, `leo` | Buscar casamento ~1895 (doc. #4) ou nascimento/batismo de `leo` e Claudionor para provar se eram irmãos. |
| 2 | [x] Fora da árvore | **Bráulio Louzada.** O FamilySearch o liga como pai de `mlou`, mas ele nasceu em 1871 e a neta (`leo`) nasceu por volta de 1900. | `mlou`, `leo` | Mantido fora até surgir prova documental distinta. |
| 3 | [x] Fora da árvore | **João Ramalho e Bartira.** Caminho do FamilySearch via Ana Camacho contradiz artigo da ASBRAP que dá outros pais para ela. | — | Mantidos fora; só reabrir com fonte primária nova. |
| 4 | [x] Fora da árvore | **Rei Pedro I de Portugal e Inês de Castro.** Linha passa por homem nascido em 1450 cuja mãe teria nascido em 1511. | — | Mantidos fora junto com outros ramos medievais incompatíveis. |
| 5 | [ ] Aberto | **Mãe de Manoel de Brito Leme.** FamilySearch indica Maria Leme (`mleme`); o título do registro de casamento de 1737 indica Ana de Almeida. | `mbl`, `mleme` | Abrir a imagem original do casamento de 1737 e comparar com estudos da família Leme. |
| 6 | [ ] Aberto | **Idade de Efigênia.** `efi` aparece como n. c. 1820, com o pai (`jpl`) aos 15 anos e a mãe (`aes`) aos 13 anos. | `efi`, `jpl`, `aes` | Conferir batismos e datas de nascimento/casamento dos três no FamilySearch/arquivos de GO. |
| 7 | [x] Fora da árvore | **Pais de Anna Francisca de Jesus e de João de Matos.** Datas do FamilySearch são cronologicamente impossíveis (em `afj`, pais nascidos após 1870). | `afj`, `jmat` | Pais mantidos fora; só incluir com documento original válido. |

### Anomalias antigas de baixa prioridade (sinalizadas pelo auditor em `pessoas.txt`)
- [ ] Revisar datas antigas do FamilySearch (séculos XVI–XVIII) com mães/pais de 6 a 13 anos ou longevidade acima de 105 anos: `mcs` (`jrsi`/`icru`), `idp0` (`fdp0`), `maj` (1729–1837, 108 anos), `iab` (`agm`), `mvid` (`mesi`), `msp` (`mab`), `mped` (`anri`) e `sapm` (`mfer`).
