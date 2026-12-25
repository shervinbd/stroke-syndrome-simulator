"""Download the Kokoro-82M voice model (Apache 2.0) into model/ and pack the two voices used."""
import os
import urllib.request

import numpy as np

BASE = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/"
VOICES = ["af_bella", "am_fenrir"]

os.makedirs("model", exist_ok=True)
urllib.request.urlretrieve(BASE + "onnx/model.onnx", "model/model.onnx")
packed = {}
for name in VOICES:
    path = f"model/{name}.bin"
    urllib.request.urlretrieve(BASE + f"voices/{name}.bin", path)
    packed[name] = np.fromfile(path, "<f4").reshape(-1, 1, 256)
np.savez("model/voices.npz", **packed)
os.replace("model/voices.npz", "model/voices.bin")
