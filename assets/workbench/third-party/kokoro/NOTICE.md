# Local open-source voice engine

- Model: hexgrad/Kokoro-82M-v1.1-zh, Apache-2.0.
- Model card: https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh
- ONNX conversion/runtime: k2-fsa/sherpa-onnx, Apache-2.0; installed Python runtime 2.0.3.
- Model archive: https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-int8-multi-lang-v1_1.tar.bz2
- Verified archive SHA256: 259c9c8bc906d6078e4e0570421885dabb68b539c2f970fcbb890a58eeaf3e9c
- Official speaker IDs: https://k2-fsa.github.io/sherpa/onnx/tts/all/Chinese-English/kokoro-multi-lang-v1_1.html

The workbench uses the existing pretrained speaker IDs without renaming them as real people or inventing personality claims. The model includes 55 Chinese female speakers, 45 Chinese male speakers and 3 English female speakers. Audio generation runs locally on CPU after download; no paid TTS API or voice cloning is used. Model/license files are retained under .workbuddy/models/kokoro-int8-multi-lang-v1_1; the model's license is also copied here.

Dependencies are isolated in .workbuddy/tools/voice-python, installed from PyPI: sherpa-onnx==2.0.3 and numpy==2.5.5. Windows' own system voices remain available separately and are not described as open-source model voices.
