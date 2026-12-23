#!/usr/bin/env python3
"""Gera as cenas de um arquivo de prompts usando Spaces grátis do Hugging Face.

    python3 gerar.py imagens prompts-segunda.md            # todas as imagens
    python3 gerar.py imagens prompts-segunda.md 1.1 1.2    # só essas cenas
    python3 gerar.py videos  prompts-segunda.md 1.1        # anima a imagem já gerada

Só precisa do Python 3. Pula o que já existe em saida/, então dá para parar e continuar.
A cota grátis é diária: 2 minutos de GPU sem conta, 5 com conta grátis do Hugging Face. Para usar
a conta, rode com a variável HF_TOKEN. O token vai para os dois Spaces, então crie um só para isso,
sem nenhuma permissão marcada. Nunca escreva o token neste arquivo.
"""
import json, os, re, sys, urllib.error, urllib.request, uuid

IMG = "https://tongyi-mai-z-image-turbo.hf.space"
VID = "https://lightricks-ltx-video-distilled.hf.space"
AQUI = os.path.dirname(os.path.abspath(__file__))
RUIM = "worst quality, inconsistent motion, blurry, jittery, distorted, text, watermark"
class Cota(Exception): pass

def pedir(url, dados=None, tipo="application/json", espera=240):
    cab = {"Content-Type": tipo} if dados is not None else {}
    if os.environ.get("HF_TOKEN"): cab["Authorization"] = "Bearer " + os.environ["HF_TOKEN"]
    try:
        with urllib.request.urlopen(urllib.request.Request(url, dados, cab), timeout=espera) as r: return r.read()
    except urllib.error.HTTPError as e:
        if e.code == 429: raise Cota("limite de pedidos")
        raise

def chamar(base, nome, entradas):
    u = f"{base}/gradio_api/call/{nome}"
    ident = json.loads(pedir(u, json.dumps({"data": entradas}).encode()))["event_id"]
    texto = pedir(f"{u}/{ident}").decode()
    ok = re.search(r"^event: complete\r?\ndata: (.+)$", texto, re.M)
    if ok: return json.loads(ok[1])
    if re.search(r"quota|rate.?limit", texto, re.I): raise Cota(texto.strip()[-300:])
    # Estes Spaces escondem o motivo do erro. Sem detalhe, quase sempre é a cota.
    if re.search(r"^event: error\r?\ndata: null", texto, re.M): raise Cota("o Space recusou sem dizer o motivo")
    raise RuntimeError(texto.strip()[-300:])

def baixar(base, arq, destino):
    if not arq["url"].startswith(base + "/"): raise RuntimeError("endereço inesperado: " + arq["url"])
    b = pedir(arq["url"])
    with open(destino, "wb") as f: f.write(b)

def enviar(caminho):
    lim = uuid.uuid4().hex
    corpo = (f'--{lim}\r\nContent-Disposition: form-data; name="files"; filename="cena.png"\r\n'
             "Content-Type: image/png\r\n\r\n").encode() + open(caminho, "rb").read() + f"\r\n--{lim}--\r\n".encode()
    return json.loads(pedir(VID + "/gradio_api/upload", corpo, "multipart/form-data; boundary=" + lim))[0]

def ler(arq):
    """[(id, prompt de imagem, prompt de movimento, segundos)]; referências viram ref-1, ref-2..."""
    t = open(arq, encoding="utf-8").read()
    refs = re.findall(r"^\*\*[^\n]+\*\*\n```text\n(.+?)\n```", t, re.M | re.S)
    cenas = re.findall(r"^### (\d+\.\d+) .*?cerca de (\d+) s.*?^Imagem\n```text\n(.+?)\n```\nMovimento\n```text\n(.+?)\n```", t, re.M | re.S)
    return [(f"ref-{i}", r, None, 0) for i, r in enumerate(refs, 1)] + [(c, im, mo, int(s)) for c, s, im, mo in cenas]

def main():
    if len(sys.argv) < 3 or sys.argv[1] not in ("imagens", "videos"): sys.exit(__doc__)
    modo, arq, quais = sys.argv[1], sys.argv[2], sys.argv[3:]
    pasta = os.path.join(AQUI, "saida", os.path.splitext(os.path.basename(arq))[0]); os.makedirs(pasta, exist_ok=True)
    for ident, im, mo, seg in ler(arq):
        if quais and ident not in quais: continue
        png, mp4 = (os.path.join(pasta, ident + x) for x in (".png", ".mp4"))
        try:
            if modo == "imagens":
                if os.path.exists(png): continue
                r = chamar(IMG, "generate", [im, "1024x1024 ( 1:1 )" if ident.startswith("ref") else "864x1536 ( 9:16 )", 42, 8, 3, False, []])
                baixar(IMG, r[0][0]["image"], png); print("ok", png, flush=True)
            elif mo and not os.path.exists(mp4):
                if not os.path.exists(png): print("falta a imagem", ident); continue
                foto = {"path": enviar(png), "meta": {"_type": "gradio.FileData"}}
                r = chamar(VID, "image_to_video", [mo, RUIM, foto, None, 1024, 576, "image-to-video", min(max(seg, 2), 5), 9, 42, False, 1, True])
                baixar(VID, r[0]["video"], mp4); print("ok", mp4, flush=True)
        except Cota as e: sys.exit(f"Parou em {ident}: a cota grátis provavelmente acabou. Rode de novo mais tarde: ele continua daqui.\n{e}")
        except Exception as e: print(f"ERRO {ident}: {e}", file=sys.stderr, flush=True)

if __name__ == "__main__": main()
