import sys,os,subprocess,numpy as np,imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe()
load=lambda f:np.frombuffer(subprocess.run([FF,'-loglevel','error','-i',f,'-ar','16000','-ac','1','-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
from faster_whisper import WhisperModel
from concurrent.futures import ProcessPoolExecutor as P
D='clips/'
def run(fs):
    m=WhisperModel('base.en',device='cpu',compute_type='int8',cpu_threads=1);o=[]
    for f in fs:
        s,i=m.transcribe(load(D+f),beam_size=1,language='en',word_timestamps=True,condition_on_previous_text=False);s=list(s);w=[x for q in s for x in q.words]
        g=[round(b.start-a.end,1) for a,b in zip(w,w[1:]) if b.start-a.end>.25]
        o.append(f'{f[:-4]:18}{i.duration:5.1f}s  {" ".join(q.text.strip() for q in s)}   gaps{g}')
    return o
if __name__=='__main__':
    fs=sorted(os.listdir(D))
    with P(4) as p:print('\n'.join(sorted(x for r in p.map(run,[fs[i::4] for i in range(4)]) for x in r)))
