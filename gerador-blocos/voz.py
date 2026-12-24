"""Narra o roteiro e grava nele os tempos. Uso: python voz.py PASTA_DA_VOZ saida.wav roteiro.json"""
import glob, json, sys, wave
import numpy as np, sherpa_onnx as so
d, saida, arq = sys.argv[1:4]
r = json.load(open(arq, encoding="utf-8")); partes, t = [], 0.0
nome, _, sid = r.get("narrador", "").partition(":")  # "supertonic:0" a "supertonic:9" ou "faber"; sem isso, a voz padrão
if nome == "supertonic":
    m = d + "/supertonic/"
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=2, supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=m + "duration_predictor.int8.onnx", text_encoder=m + "text_encoder.int8.onnx", vector_estimator=m + "vector_estimator.int8.onnx", vocoder=m + "vocoder.int8.onnx", tts_json=m + "tts.json", unicode_indexer=m + "unicode_indexer.bin", voice_style=m + "voice.bin"))))
    g = so.GenerationConfig(); g.sid, g.num_steps, g.speed = int(sid or 0), 12, 1.1; g.extra["lang"] = "pt"; fala = lambda x: tts.generate(x, g)
elif nome not in ("", "faber"):
    sys.exit(f"Narrador desconhecido: {nome}")
else:
    d += "/faber" if nome else ""
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=2, vits=so.OfflineTtsVitsModelConfig(model=glob.glob(d + "/*.onnx")[0], tokens=d + "/tokens.txt", data_dir=d + "/espeak-ng-data"))))
    fala = lambda x: tts.generate(x, sid=0, speed=1.16)
for i, c in enumerate(r["cenas"]):
    # "voz" é opcional: serve para escrever palavras em inglês como se fala
    a = fala(c.get("voz", c["fala"]).replace("*", "")); sr = a.sample_rate; x = np.array(a.samples, np.float32)
    k = np.where(np.abs(x) > 0.01)[0]; x = x[max(0, k[0] - 200):k[-1] + 800]; pausa = 0.7 if i == len(r["cenas"]) - 1 else 0.13
    y = np.zeros(int(max(len(x) / sr + pausa, 1.2) * sr), np.float32); y[:len(x)] = x / np.abs(x).max() * 0.9; partes.append(y)
    c["inicio"], c["fimFala"], c["fim"] = round(t, 3), round(t + len(x) / sr, 3), round(t + len(y) / sr, 3); t += len(y) / sr
json.dump(r, open(arq, "w", encoding="utf-8"), ensure_ascii=False)
with wave.open(saida, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.concatenate(partes) * 32767).astype("<i2").tobytes())
