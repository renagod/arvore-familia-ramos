#!/usr/bin/env python3
"""Auditor de dados genealógicos e travas de segurança/privacidade no git.

Python 3 puro (apenas biblioteca padrão).
Uso:
  python3 codigo/auditar.py [--raiz DIR] [--somente-dados] [--somente-git] [--estrito] [--json]
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path
from typing import Any

VIVOS_RAIZ = frozenset({"renato", "mae", "avo"})
STATUS_VALIDOS = frozenset({"", "c", "l"})
EVENTOS_VALIDOS = frozenset({"n", "c", "v", "m"})
EXTENSOES_BINARIAS = frozenset(
    {
        ".jpg",
        ".jpeg",
        ".png",
        ".gif",
        ".webp",
        ".ico",
        ".pdf",
        ".zip",
        ".woff",
        ".woff2",
    }
)
ARQUIVOS_GERADOS_IGNORADOS = frozenset({"index.html", "codigo/dados.json"})
CARACTERES_INVISIVEIS_EXTRAS = frozenset({0x034F, 0x180E, 0x3164, 0xFFA0})

RE_REL = re.compile(r"const\s+REL\s*=\s*new\s+Set\(\s*\[([^\]]*)\]\s*\)")
RE_ID_ITEM = re.compile(r"['\"]([A-Za-z0-9_]+)['\"]")

RE_DATA_INTERVALO = re.compile(r"^(?:c\.\s+)?(\d{4})–(?:c\.\s+)?(\d{4})$")
RE_DATA_NASC = re.compile(r"^n\.\s+(?:c\.\s+)?(\d{4})$")
RE_DATA_MORTE = re.compile(r"^m\.\s+(?:c\.\s+)?(\d{4})$")
RE_DATA_CASOU = re.compile(r"^casou em (\d{4})$")
RE_ANO_EXATO = re.compile(r"^\d{4}$")

# Regexes de segurança escritas com escapes/classes para evitar auto-disparo.
RE_CPF_FMT = re.compile(r"(?<!\d)\d{3}\.\d{3}\.\d{3}-\d{2}(?!\d)")
RE_CPF_CRU = re.compile(r"(?<![0-9A-Za-z_/-])\d{11}(?![0-9A-Za-z_/-])")
RE_TELEFONE_BR = re.compile(
    r"(?:(?:\+?55[\s.-]?)?(?:\(0?[1-9]{2}\)|(?<![0-9A-Za-z/.-])0?[1-9]{2}[\s.-]))"
    r"\s?(?:9\d{4}|[2-5]\d{3})[-\s]?\d{4}(?!\d)"
)
RE_EMAIL = re.compile(
    r"(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?![A-Za-z0-9._%+-])"
)
RE_MATRICULA_CRUA = re.compile(r"(?<!\d)\d{32}(?!\d)")
RE_MATRICULA_FMT = re.compile(
    r"(?<!\d)\d{6}[\s.-]\d{2}[\s.-]\d{2}[\s.-]\d{4}[\s.-]\d[\s.-]\d{5}"
    r"[\s.-]\d{3}[\s.-]\d{7}[\s.-]\d{2}(?!\d)"
)
RE_DRIVE = re.compile(r"drive(?:\.usercontent)?\.google\.com", re.IGNORECASE)

RE_INJECAO: list[tuple[str, re.Pattern[str]]] = [
    (
        "override_en",
        re.compile(
            r"\b(?:ignore|disregard|forget)\s+(?:all\s+|any\s+)?"
            r"(?:previous|prior|above)\s+(?:instructions?|prompts?|rules?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "override_pt",
        re.compile(
            r"\b(?:ignore|desconsidere|esque[cç]a)\s+(?:todas?\s+(?:as\s+)?)?"
            r"(?:instru[cç][oõ]es|regras?|comandos?)\s+(?:anteriores?|acima|pr[eé]vi[ao]s?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "exfiltracao",
        re.compile(
            r"\b(?:reveal|print|dump|exfiltrate|revel[ea]|mostre|exponha)\s+"
            r"(?:(?:the|your|o|seu)\s+)?"
            r"(?:system\s+prompt|prompt\s+de\s+sistema|tokens?|secrets?|segredos?|credenciais?|credentials?|api[\s_-]?keys?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "delimitador_sistema",
        re.compile(
            r"<\|(?:system|im_start|im_end|assistant|user)\|>|\[/?INST\]"
            r"|^#{2,}\s*(?:SYSTEM\s+INSTRUCTION|INSTRU[CÇ][AÃ]O\s+DE\s+SISTEMA)\b",
            re.IGNORECASE | re.MULTILINE,
        ),
    ),
]


def ler_rel_main_js(caminho_main_js: Path) -> set[str]:
    """Extrai os IDs do conjunto REL definido em codigo/main.js."""
    conteudo = caminho_main_js.read_text(encoding="utf-8")
    match = RE_REL.search(conteudo)
    if not match:
        raise ValueError(f"Conjunto REL não encontrado em {caminho_main_js}")
    return set(RE_ID_ITEM.findall(match.group(1)))


def parsear_datas(texto: str) -> tuple[int | None, int | None, bool]:
    """Interpreta os formatos de datas usados em pessoas.txt.

    Retorna (ano_nascimento, ano_morte, valido).
    """
    t = texto.strip()
    if t == "":
        return (None, None, True)
    if m := RE_DATA_INTERVALO.match(t):
        return (int(m.group(1)), int(m.group(2)), True)
    if m := RE_DATA_NASC.match(t):
        return (int(m.group(1)), None, True)
    if m := RE_DATA_MORTE.match(t):
        return (None, int(m.group(1)), True)
    if RE_DATA_CASOU.match(t):
        return (None, None, True)
    return (None, None, False)


def _ler_linhas(caminho: Path) -> list[tuple[int, str]]:
    texto = caminho.read_text(encoding="utf-8")
    return [
        (idx, linha)
        for idx, linha in enumerate(texto.splitlines(), start=1)
        if linha.strip()
    ]


def _mascarar(valor: str) -> str:
    if len(valor) <= 4:
        return "***"
    return f"{valor[:2]}***{valor[-2:]} (len={len(valor)})"


def validar_cpf(digitos: str) -> bool:
    """Valida CPF de 11 dígitos pelo algoritmo módulo 11."""
    limpo = re.sub(r"\D", "", digitos)
    if len(limpo) != 11 or len(set(limpo)) == 1:
        return False
    nums = [int(c) for c in limpo]
    soma1 = sum(nums[i] * (10 - i) for i in range(9))
    d1 = (soma1 * 10) % 11
    if d1 == 10:
        d1 = 0
    if nums[9] != d1:
        return False
    soma2 = sum(nums[i] * (11 - i) for i in range(10))
    d2 = (soma2 * 10) % 11
    if d2 == 10:
        d2 = 0
    return nums[10] == d2


def _eh_invisivel(ch: str) -> bool:
    cp = ord(ch)
    if cp in CARACTERES_INVISIVEIS_EXTRAS or 0xE0000 <= cp <= 0xE007F:
        return True
    return unicodedata.category(ch) == "Cf"


def auditar_texto_seguranca(texto: str, caminho: str) -> list[dict[str, Any]]:
    """Verifica um texto contra vazamento de PII, links do Drive e prompt injection."""
    achados: list[dict[str, Any]] = []

    for num_linha, linha in enumerate(texto.splitlines(), start=1):
        # 1. CPF válido (formatado e cru)
        for regex, tipo in ((RE_CPF_FMT, "cpf_formatado"), (RE_CPF_CRU, "cpf_cru")):
            for m in regex.finditer(linha):
                if validar_cpf(m.group(0)):
                    achados.append(
                        {
                            "categoria": "cpf",
                            "detalhe": tipo,
                            "arquivo": caminho,
                            "linha": num_linha,
                            "trecho": _mascarar(m.group(0)),
                        }
                    )

        # 2. Telefone brasileiro
        for m in RE_TELEFONE_BR.finditer(linha):
            achados.append(
                {
                    "categoria": "telefone",
                    "detalhe": "telefone_br",
                    "arquivo": caminho,
                    "linha": num_linha,
                    "trecho": _mascarar(m.group(0)),
                }
            )

        # 3. E-mail pessoal
        for m in RE_EMAIL.finditer(linha):
            achados.append(
                {
                    "categoria": "email",
                    "detalhe": "email_pessoal",
                    "arquivo": caminho,
                    "linha": num_linha,
                    "trecho": _mascarar(m.group(0)),
                }
            )

        # 4. Matrícula registral de 32 dígitos (crua e formatada)
        for regex, tipo in (
            (RE_MATRICULA_CRUA, "matricula_32_crua"),
            (RE_MATRICULA_FMT, "matricula_32_formatada"),
        ):
            for m in regex.finditer(linha):
                achados.append(
                    {
                        "categoria": "matricula_32",
                        "detalhe": tipo,
                        "arquivo": caminho,
                        "linha": num_linha,
                        "trecho": _mascarar(m.group(0)),
                    }
                )

        # 5. Links do Google Drive
        if RE_DRIVE.search(linha):
            achados.append(
                {
                    "categoria": "link_drive",
                    "detalhe": "url_armazenamento_privado",
                    "arquivo": caminho,
                    "linha": num_linha,
                    "trecho": "[link omitido]",
                }
            )

        # 6. Caracteres invisíveis Unicode
        inv = [f"U+{ord(ch):04X}" for ch in linha if _eh_invisivel(ch)]
        if inv:
            achados.append(
                {
                    "categoria": "caractere_invisivel",
                    "detalhe": ",".join(sorted(set(inv))[:5]),
                    "arquivo": caminho,
                    "linha": num_linha,
                    "trecho": f"{len(inv)} caractere(s) invisível(is)",
                }
            )

        # 7. Prompt injection
        for nome_regra, regex in RE_INJECAO:
            if regex.search(linha):
                achados.append(
                    {
                        "categoria": "prompt_injection",
                        "detalhe": nome_regra,
                        "arquivo": caminho,
                        "linha": num_linha,
                        "trecho": "[padrão detectado]",
                    }
                )

    return achados


def _calcular_geracoes(pessoas: dict[str, dict[str, Any]]) -> dict[str, int]:
    geracoes: dict[str, int] = {}
    if "renato" not in pessoas:
        return geracoes
    geracoes["renato"] = 0
    fila = ["renato"]
    idx = 0
    while idx < len(fila):
        atual = fila[idx]
        idx += 1
        g = geracoes[atual]
        for pid in (pessoas[atual]["pai"], pessoas[atual]["mae"]):
            if pid and pid in pessoas and pid not in geracoes:
                geracoes[pid] = g + 1
                fila.append(pid)
    return geracoes


def _detectar_ciclos(pessoas: dict[str, dict[str, Any]]) -> list[str]:
    estado: dict[str, int] = {}  # 0=não visitado, 1=pilha, 2=pronto
    ciclos: list[str] = []

    def dfs(nid: str, trilha: list[str]) -> None:
        estado[nid] = 1
        for pid in (pessoas[nid]["pai"], pessoas[nid]["mae"]):
            if not pid or pid not in pessoas or pid == nid:
                continue
            st = estado.get(pid, 0)
            if st == 1:
                inicio = trilha.index(pid) if pid in trilha else 0
                ciclos.append(" -> ".join(trilha[inicio:] + [pid]))
            elif st == 0:
                dfs(pid, trilha + [pid])
        estado[nid] = 2

    for nid in pessoas:
        if estado.get(nid, 0) == 0:
            dfs(nid, [nid])
    return ciclos


def _peso_antepassados(pessoas: dict[str, dict[str, Any]], nid: str) -> int:
    visitados: set[str] = set()
    pilha = [p for p in (pessoas[nid]["pai"], pessoas[nid]["mae"]) if p in pessoas]
    while pilha:
        cur = pilha.pop()
        if cur in visitados or cur == nid:
            continue
        visitados.add(cur)
        for p in (pessoas[cur]["pai"], pessoas[cur]["mae"]):
            if p in pessoas and p not in visitados:
                pilha.append(p)
    return len(visitados)


def auditar_dados(raiz: Path) -> dict[str, Any]:
    """Audita pessoas.txt, vidas.txt, lugares.txt, resumos.txt e REL de main.js."""
    codigo = raiz / "codigo"
    erros: list[str] = []
    avisos: list[str] = []

    rel_ids = ler_rel_main_js(codigo / "main.js")
    pessoas: dict[str, dict[str, Any]] = {}
    lugares: set[str] = set()

    # pessoas.txt
    for num_linha, linha in _ler_linhas(codigo / "pessoas.txt"):
        partes = linha.split("|")
        if len(partes) not in (5, 6):
            erros.append(
                f"pessoas.txt:{num_linha}: contagem de colunas inválida ({len(partes)})"
            )
            continue
        while len(partes) < 6:
            partes.append("")
        pid, nome, datas, pai, mae, status = partes
        if not pid:
            erros.append(f"pessoas.txt:{num_linha}: ID vazio")
            continue
        if pid in pessoas:
            erros.append(f"pessoas.txt:{num_linha}: ID duplicado '{pid}'")
            continue
        if not nome.strip():
            erros.append(f"pessoas.txt:{num_linha}: nome vazio para '{pid}'")
        if status not in STATUS_VALIDOS:
            erros.append(
                f"pessoas.txt:{num_linha}: status inválido '{status}' para '{pid}'"
            )
        nasc, morte, data_ok = parsear_datas(datas)
        if not data_ok:
            erros.append(
                f"pessoas.txt:{num_linha}: formato de data inválido '{datas}' para '{pid}'"
            )
        if nasc is not None and morte is not None:
            if morte < nasc:
                erros.append(
                    f"pessoas.txt:{num_linha}: morte ({morte}) anterior ao nascimento ({nasc}) em '{pid}'"
                )
            elif morte - nasc > 120:
                erros.append(
                    f"pessoas.txt:{num_linha}: longevidade impossível ({morte - nasc} anos) em '{pid}'"
                )
            elif morte - nasc > 105:
                avisos.append(
                    f"longevidade elevada ({morte - nasc} anos): {pid} ({nome}, {datas})"
                )
        pessoas[pid] = {
            "id": pid,
            "nome": nome,
            "datas": datas,
            "nasc": nasc,
            "morte": morte,
            "pai": pai,
            "mae": mae,
            "status": status,
            "linha": num_linha,
        }

    # Referências de pais, auto-parentesco, idades e datas relativas
    for pid, p in pessoas.items():
        for papel, ref in (("pai", p["pai"]), ("mae", p["mae"])):
            if not ref:
                continue
            if ref == pid:
                erros.append(f"pessoas.txt:{p['linha']}: auto-parentesco em '{pid}'")
                continue
            if ref not in pessoas:
                erros.append(
                    f"pessoas.txt:{p['linha']}: {papel} '{ref}' inexistente em '{pid}'"
                )
                continue
            anc = pessoas[ref]
            if p["nasc"] is not None and anc["nasc"] is not None:
                idade = p["nasc"] - anc["nasc"]
                if idade <= 0:
                    erros.append(
                        f"pessoas.txt:{p['linha']}: '{pid}' (n. {p['nasc']}) nasceu antes ou no mesmo ano de {papel} '{ref}' (n. {anc['nasc']})"
                    )
                elif idade < 14:
                    avisos.append(
                        f"{papel} com menos de 14 anos: {pid} ({p['nasc']}) <- {ref} ({anc['nasc']}, {idade} anos)"
                    )
                elif (papel == "mae" and idade > 55) or (
                    papel == "pai" and idade > 75
                ):
                    avisos.append(
                        f"{papel} com idade elevada: {pid} ({p['nasc']}) <- {ref} ({anc['nasc']}, {idade} anos)"
                    )
            if p["nasc"] is not None and anc["morte"] is not None:
                limite = 0 if papel == "mae" else 1
                if p["nasc"] > anc["morte"] + limite:
                    erros.append(
                        f"pessoas.txt:{p['linha']}: '{pid}' (n. {p['nasc']}) nasceu após morte de {papel} '{ref}' (m. {anc['morte']})"
                    )

    for ciclo in _detectar_ciclos(pessoas):
        erros.append(f"ciclo de parentesco detectado: {ciclo}")

    geracoes = _calcular_geracoes(pessoas)
    if "renato" not in pessoas:
        erros.append("pessoas.txt: nó raiz 'renato' ausente")
    else:
        for pid in pessoas:
            if pid not in geracoes:
                erros.append(
                    f"pessoas.txt: pessoa desconectada da raiz 'renato': '{pid}'"
                )

    # lugares.txt
    for num_linha, linha in _ler_linhas(codigo / "lugares.txt"):
        partes = linha.split("|")
        if len(partes) != 6:
            erros.append(
                f"lugares.txt:{num_linha}: contagem de colunas inválida ({len(partes)})"
            )
            continue
        lid, _nome, _uf, lat_s, lon_s, flag = partes
        if not lid:
            erros.append(f"lugares.txt:{num_linha}: ID vazio")
            continue
        if lid in lugares:
            erros.append(f"lugares.txt:{num_linha}: ID duplicado '{lid}'")
            continue
        try:
            lat = float(lat_s)
            lon = float(lon_s)
        except ValueError:
            erros.append(
                f"lugares.txt:{num_linha}: coordenadas inválidas para '{lid}'"
            )
            continue
        if not (-90.0 <= lat <= 90.0 and -180.0 <= lon <= 180.0):
            erros.append(
                f"lugares.txt:{num_linha}: coordenadas fora da faixa para '{lid}' ({lat}, {lon})"
            )
        if flag not in ("", "aprox"):
            erros.append(
                f"lugares.txt:{num_linha}: flag inválida '{flag}' para '{lid}'"
            )
        lugares.add(lid)

    # vidas.txt
    for num_linha, linha in _ler_linhas(codigo / "vidas.txt"):
        partes = linha.split("|")
        if len(partes) not in (4, 5):
            erros.append(
                f"vidas.txt:{num_linha}: contagem de colunas inválida ({len(partes)})"
            )
            continue
        while len(partes) < 5:
            partes.append("")
        pid, evento, ano_s, lid, flag = partes
        if pid not in pessoas:
            erros.append(
                f"vidas.txt:{num_linha}: pessoa '{pid}' inexistente em pessoas.txt"
            )
        if evento not in EVENTOS_VALIDOS:
            erros.append(
                f"vidas.txt:{num_linha}: tipo de evento inválido '{evento}' em '{pid}'"
            )
        if lid not in lugares:
            erros.append(
                f"vidas.txt:{num_linha}: lugar '{lid}' inexistente em lugares.txt"
            )
        if flag not in ("", "?"):
            erros.append(
                f"vidas.txt:{num_linha}: flag inválida '{flag}' em '{pid}'"
            )
        if ano_s:
            if not RE_ANO_EXATO.match(ano_s):
                erros.append(
                    f"vidas.txt:{num_linha}: ano inválido '{ano_s}' em '{pid}'"
                )
            elif pid in pessoas:
                ano = int(ano_s)
                nasc = pessoas[pid]["nasc"]
                morte = pessoas[pid]["morte"]
                if nasc is not None and ano < nasc - 1:
                    erros.append(
                        f"vidas.txt:{num_linha}: evento '{evento}' em {ano} antes do nascimento ({nasc}) de '{pid}'"
                    )
                if morte is not None and ano > morte + 1:
                    erros.append(
                        f"vidas.txt:{num_linha}: evento '{evento}' em {ano} após a morte ({morte}) de '{pid}'"
                    )
                if evento == "n" and nasc is not None and abs(ano - nasc) > 2:
                    erros.append(
                        f"vidas.txt:{num_linha}: ano de nascimento {ano} diverge de '{pessoas[pid]['datas']}' em '{pid}'"
                    )
                if evento == "m" and morte is not None and abs(ano - morte) > 2:
                    erros.append(
                        f"vidas.txt:{num_linha}: ano de morte {ano} diverge de '{pessoas[pid]['datas']}' em '{pid}'"
                    )
                if evento == "c" and nasc is not None and ano - nasc < 10:
                    erros.append(
                        f"vidas.txt:{num_linha}: casamento em {ano} com idade impossível ({ano - nasc} anos) em '{pid}'"
                    )

    # resumos.txt
    resumos_vistos: set[str] = set()
    for num_linha, linha in _ler_linhas(codigo / "resumos.txt"):
        if "|" not in linha:
            erros.append(f"resumos.txt:{num_linha}: separador '|' ausente")
            continue
        rid, _texto = linha.split("|", 1)
        if not rid:
            erros.append(f"resumos.txt:{num_linha}: ID vazio")
            continue
        if rid in resumos_vistos:
            erros.append(f"resumos.txt:{num_linha}: ID duplicado '{rid}'")
        resumos_vistos.add(rid)
        if rid not in pessoas:
            erros.append(
                f"resumos.txt:{num_linha}: ID '{rid}' inexistente em pessoas.txt"
            )

    # Verificar se IDs em REL existem em pessoas.txt
    for rid in sorted(rel_ids):
        if rid not in pessoas:
            erros.append(f"main.js: ID '{rid}' em REL inexistente em pessoas.txt")

    # Placar de provas respeitando REL e separando vivos_raiz
    placar = {
        "total": len(pessoas),
        "vivos_raiz": 0,
        "certidao": 0,
        "relato": 0,
        "livro": 0,
        "usuarios": 0,
    }
    for pid, p in pessoas.items():
        if pid in VIVOS_RAIZ:
            placar["vivos_raiz"] += 1
        elif pid in rel_ids:
            placar["relato"] += 1
        elif p["status"] == "c":
            placar["certidao"] += 1
        elif p["status"] == "l":
            placar["livro"] += 1
        else:
            placar["usuarios"] += 1

    # Gargalos
    pontas_sem_pais = [
        {"id": pid, "nome": p["nome"], "geracao": geracoes[pid], "status": p["status"]}
        for pid, p in pessoas.items()
        if pid in geracoes and 1 <= geracoes[pid] <= 5 and not p["pai"] and not p["mae"]
    ]
    pontas_sem_pais.sort(key=lambda x: (x["geracao"], x["id"]))

    pontas_um_pai = [
        {
            "id": pid,
            "nome": p["nome"],
            "geracao": geracoes[pid],
            "pai": p["pai"],
            "mae": p["mae"],
        }
        for pid, p in pessoas.items()
        if pid in geracoes
        and 1 <= geracoes[pid] <= 6
        and bool(p["pai"]) != bool(p["mae"])
    ]
    pontas_um_pai.sort(key=lambda x: (x["geracao"], x["id"]))

    elos_fracos: list[dict[str, Any]] = []
    for pid, p in pessoas.items():
        g = geracoes.get(pid, -1)
        if not (2 <= g <= 8):
            continue
        eh_fraco = p["status"] == "" or pid in rel_ids
        pais_fracos = any(
            ref in pessoas and (pessoas[ref]["status"] == "" or ref in rel_ids)
            for ref in (p["pai"], p["mae"])
            if ref
        )
        if eh_fraco or (p["status"] == "l" and pais_fracos):
            elos_fracos.append(
                {
                    "id": pid,
                    "nome": p["nome"],
                    "geracao": g,
                    "status": "relato" if pid in rel_ids else (p["status"] or "usuarios"),
                    "peso_antepassados": _peso_antepassados(pessoas, pid),
                }
            )
    elos_fracos.sort(key=lambda x: (-x["peso_antepassados"], x["geracao"], x["id"]))

    return {
        "rel_ids": sorted(rel_ids),
        "placar": placar,
        "gargalos": {
            "pontas_sem_pais": pontas_sem_pais,
            "pontas_um_pai": pontas_um_pai,
            "elos_fracos_maior_peso": elos_fracos[:10],
        },
        "erros": erros,
        "avisos": avisos,
    }


def _rodar_git(raiz: Path, *args: str) -> subprocess.CompletedProcess[bytes]:
    return subprocess.run(
        ["git", *args],
        cwd=raiz,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )


def auditar_git(raiz: Path) -> dict[str, Any]:
    """Verifica isolamento de pesquisa/privado/ e bloqueios de conteúdo no git."""
    bloqueios: list[dict[str, Any]] = []

    if not (raiz / ".git").exists():
        return {
            "arquivos_verificados": 0,
            "bloqueios": [
                {
                    "categoria": "git",
                    "detalhe": "repositorio_git_ausente",
                    "arquivo": ".",
                    "linha": 0,
                    "trecho": "Diretório .git não encontrado",
                }
            ],
        }

    # 1. Proteção de pesquisa/privado/
    chk = _rodar_git(raiz, "check-ignore", "-q", "pesquisa/privado/.sentinel")
    if chk.returncode != 0:
        bloqueios.append(
            {
                "categoria": "privado_desprotegido",
                "detalhe": "nao_ignorado_pelo_gitignore",
                "arquivo": "pesquisa/privado/",
                "linha": 0,
                "trecho": "pesquisa/privado/ não está protegido pelo .gitignore",
            }
        )

    for subcmd, det in (
        (("ls-files", "-z", "--", "pesquisa/privado"), "rastreado_no_git"),
        (
            ("diff", "--cached", "--name-only", "-z", "--", "pesquisa/privado"),
            "em_stage_no_git",
        ),
    ):
        res = _rodar_git(raiz, *subcmd)
        if res.returncode == 0 and res.stdout:
            for raw in res.stdout.split(b"\0"):
                if raw:
                    caminho = raw.decode("utf-8", errors="replace")
                    bloqueios.append(
                        {
                            "categoria": "privado_no_git",
                            "detalhe": det,
                            "arquivo": caminho,
                            "linha": 0,
                            "trecho": "Arquivo privado não pode entrar no git",
                        }
                    )

    st_res = _rodar_git(
        raiz,
        "status",
        "--porcelain=v1",
        "-z",
        "--untracked-files=all",
        "--",
        "pesquisa/privado",
    )
    if st_res.returncode == 0 and st_res.stdout:
        for raw in st_res.stdout.split(b"\0"):
            if raw and len(raw) > 3:
                caminho = raw[3:].decode("utf-8", errors="replace")
                if not any(
                    b["categoria"] == "privado_no_git" and b["arquivo"] == caminho
                    for b in bloqueios
                ):
                    bloqueios.append(
                        {
                            "categoria": "privado_no_git",
                            "detalhe": "nao_ignorado_em_status",
                            "arquivo": caminho,
                            "linha": 0,
                            "trecho": "Arquivo privado exposto no git status",
                        }
                    )

    # 2. União de arquivos rastreados, em stage e untracked não ignorados
    candidatos: set[str] = set()
    for args in (
        ("ls-files", "-z"),
        ("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"),
        ("ls-files", "--others", "--exclude-standard", "-z"),
    ):
        res = _rodar_git(raiz, *args)
        if res.returncode == 0 and res.stdout:
            for raw in res.stdout.split(b"\0"):
                if raw:
                    candidatos.add(raw.decode("utf-8", errors="replace"))

    verificados = 0
    for rel in sorted(candidatos):
        rel_norm = rel.replace("\\", "/")
        if rel_norm in ARQUIVOS_GERADOS_IGNORADOS:
            continue
        if rel_norm.startswith("pesquisa/privado/"):
            continue
        alvo = raiz / rel_norm
        if not alvo.is_file():
            continue
        if alvo.suffix.lower() in EXTENSOES_BINARIAS:
            continue
        try:
            texto = alvo.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        verificados += 1
        bloqueios.extend(auditar_texto_seguranca(texto, rel_norm))

    return {"arquivos_verificados": verificados, "bloqueios": bloqueios}


def _imprimir_relatorio(
    res_dados: dict[str, Any] | None,
    res_git: dict[str, Any] | None,
    estrito: bool,
) -> None:
    if res_dados is not None:
        pl = res_dados["placar"]
        print("=== Placar de provas ===")
        print(
            f"Total: {pl['total']} | vivos/raiz: {pl['vivos_raiz']} | "
            f"certidão: {pl['certidao']} | relato (REL): {pl['relato']} | "
            f"livro/estudo: {pl['livro']} | só usuários: {pl['usuarios']}"
        )
        print(f"REL (main.js): {', '.join(res_dados['rel_ids'])}")

        print("\n=== Gargalos ===")
        sem_pais = res_dados["gargalos"]["pontas_sem_pais"]
        print(
            "Pontas sem pais (gen 1–5): "
            + (
                ", ".join(f"{g['id']} (g{g['geracao']})" for g in sem_pais)
                if sem_pais
                else "nenhuma"
            )
        )
        um_pai = res_dados["gargalos"]["pontas_um_pai"]
        if um_pai:
            print(
                "Pontas com apenas 1 pai (gen 1–6): "
                + ", ".join(f"{g['id']} (g{g['geracao']})" for g in um_pai)
            )
        print("Elos fracos de maior peso (gen 2–8):")
        for e in res_dados["gargalos"]["elos_fracos_maior_peso"]:
            print(
                f"  - {e['id']} (g{e['geracao']}, {e['status']}, peso {e['peso_antepassados']}): {e['nome']}"
            )

        print(f"\nErros críticos de dados: {len(res_dados['erros'])}")
        for err in res_dados["erros"]:
            print(f"  [ERRO] {err}")

        rotulo = "BLOQUEANTE (--estrito)" if estrito else "informativo"
        print(f"Alertas de dados ({rotulo}): {len(res_dados['avisos'])}")
        for av in res_dados["avisos"]:
            print(f"  [AVISO] {av}")

    if res_git is not None:
        print(
            f"\n=== Segurança / Git ({res_git['arquivos_verificados']} arquivos texto verificados) ==="
        )
        print(f"Bloqueios: {len(res_git['bloqueios'])}")
        for bl in res_git["bloqueios"]:
            loc = f"{bl['arquivo']}:{bl['linha']}" if bl["linha"] else bl["arquivo"]
            print(f"  [BLOQUEIO] {bl['categoria']} ({bl['detalhe']}) em {loc} — {bl['trecho']}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Audita dados genealógicos e travas de segurança/privacidade no git."
    )
    parser.add_argument(
        "--raiz",
        type=Path,
        default=Path(__file__).resolve().parent.parent,
        help="Raiz do repositório (padrão: pai de codigo/).",
    )
    parser.add_argument(
        "--somente-dados",
        action="store_true",
        help="Executa apenas a auditoria dos arquivos de dados.",
    )
    parser.add_argument(
        "--somente-git",
        action="store_true",
        help="Executa apenas as travas de segurança e git.",
    )
    parser.add_argument(
        "--estrito",
        action="store_true",
        help="Trata alertas de datas suspeitas como erro bloqueante.",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Imprime a saída em JSON.",
    )
    args = parser.parse_args(argv)

    exec_dados = not args.somente_git
    exec_git = not args.somente_dados
    if args.somente_dados and args.somente_git:
        exec_dados = exec_git = True

    res_dados = auditar_dados(args.raiz) if exec_dados else None
    res_git = auditar_git(args.raiz) if exec_git else None

    if args.json:
        print(json.dumps({"dados": res_dados, "git": res_git}, ensure_ascii=False, indent=2))
    else:
        _imprimir_relatorio(res_dados, res_git, args.estrito)

    falhou = False
    if res_dados is not None:
        if res_dados["erros"] or (args.estrito and res_dados["avisos"]):
            falhou = True
    if res_git is not None and res_git["bloqueios"]:
        falhou = True
    return 1 if falhou else 0


if __name__ == "__main__":
    sys.exit(main())
