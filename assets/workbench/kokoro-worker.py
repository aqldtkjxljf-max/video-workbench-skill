"""Persistent offline Kokoro inference. All paths to model files are local."""
import sys,json,wave,traceback
from pathlib import Path
import numpy as np
import sherpa_onnx
sys.stdin.reconfigure(encoding='utf-8')
sys.stdout.reconfigure(encoding='utf-8',line_buffering=True)
tts=None
for line in sys.stdin:
    request={}
    try:
        request=json.loads(line)
        if tts is None:
            config=sherpa_onnx.OfflineTtsConfig(
                model=sherpa_onnx.OfflineTtsModelConfig(
                    kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                        model='model.int8.onnx',voices='voices.bin',tokens='tokens.txt',
                        lexicon='lexicon-us-en.txt,lexicon-zh.txt'),
                    num_threads=2,provider='cpu'),
                rule_fsts='phone-zh.fst,date-zh.fst,number-zh.fst',max_num_sentences=1)
            if not config.validate():raise ValueError('Kokoro模型配置无效')
            tts=sherpa_onnx.OfflineTts(config)
        results=[]
        for segment in request['segments']:
            audio=tts.generate(segment['text'],sid=request['sid'],speed=request['speed'])
            pcm=(np.clip(audio.samples,-1,1)*32767).astype('<i2')
            if not len(pcm):raise ValueError('音色未生成有效音频')
            with wave.open(segment['output'],'wb') as out:
                out.setnchannels(1);out.setsampwidth(2);out.setframerate(audio.sample_rate);out.writeframes(pcm.tobytes())
            results.append({'duration':len(pcm)/audio.sample_rate})
        print(json.dumps({'id':request['id'],'segments':results}))
    except Exception as error:
        traceback.print_exc(file=sys.stderr)
        print(json.dumps({'id':request.get('id'),'error':str(error)},ensure_ascii=False))
