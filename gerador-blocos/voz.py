"""Narra o roteiro e grava nele os tempos. Uso: python voz.py PASTA_DA_VOZ saida.wav roteiro.json"""
import glob, json, os, subprocess, sys, wave
import numpy as np, sherpa_onnx as so
d, saida, arq = sys.argv[1:4]
r = json.load(open(arq, encoding="utf-8")); partes, t = [], 0.0
pasta = r.get("narracao")  # opcional: pasta com 01.mp3, 02.mp3... uma fala gravada por cena
tts = None if pasta else so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=2, vits=so.OfflineTtsVitsModelConfig(model=glob.glob(d + "/*.onnx")[0], tokens=d + "/tokens.txt", data_dir=d + "/espeak-ng-data"))))
for i, c in enumerate(r["cenas"]):
    if not c.get("fala"):  # cena sem fala: "mudo" é a duração em segundos
        sr = locals().get("sr", 44100); y = np.zeros(int(c["mudo"] * sr), np.float32); partes.append(y)
        c["inicio"] = c["fimFala"] = round(t, 3); t += len(y) / sr; c["fim"] = round(t, 3); continue
    if pasta:
        sr = 44100; f = os.path.join(pasta, f"{i + 1:02d}.mp3")
        x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], check=True, stdout=subprocess.PIPE).stdout, np.float32)
    else:  # "voz" é opcional: serve para escrever palavras em inglês como se fala
        a = tts.generate(c.get("voz", c["fala"]).replace("*", ""), sid=0, speed=1.16); sr = a.sample_rate; x = np.array(a.samples, np.float32)
    k = np.where(np.abs(x) > 0.01)[0]; x = x[max(0, k[0] - 200):k[-1] + 800]; pausa = c.get("pausa", 0.7 if i == len(r["cenas"]) - 1 else 0.13)
    y = np.zeros(int(max(len(x) / sr + pausa, 1.2) * sr), np.float32); y[:len(x)] = x / np.abs(x).max() * 0.9; partes.append(y)
    c["inicio"], c["fimFala"], c["fim"] = round(t, 3), round(t + len(x) / sr, 3), round(t + len(y) / sr, 3); t += len(y) / sr
json.dump(r, open(arq, "w", encoding="utf-8"), ensure_ascii=False)
with wave.open(saida, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.concatenate(partes) * 32767).astype("<i2").tobytes())
