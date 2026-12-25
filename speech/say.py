import base64,sys,subprocess,numpy as np,soundfile as sf,json,os,re,warnings
warnings.filterwarnings('ignore')
import pyworld as pw
from concurrent.futures import ProcessPoolExecutor as Pool
import imageio_ffmpeg;FF=imageio_ffmpeg.get_ffmpeg_exe()
OUT='clips';os.makedirs(OUT,exist_ok=True)
Q={'talk':'What brought you in today?','rep1':'Repeat after me. No ifs, ands, or buts.','rep2':'Repeat after me. Today is a sunny day in Gotham.','name':'What is this called?','easy':'Close your eyes.','hard':'Point to the ceiling, then to the floor.','amr':'Say puh tuh kuh, puh tuh kuh, as fast as you can.'}
R1='No ifs, ands, or buts.';R2='Today is a sunny day in Gotham.';D='My speech went funny this morning. I know what I want to say.';AMR='puh tuh kuh, puh tuh kuh, puh tuh kuh.'
OK1,OK2='Closes both eyes at once.','Points up, then down.'
# lines: list of [text, pause after s]; shown text defaults to the joined text
A={}
def P(id,g,n,les,why,row,**k):A[id]=dict(g=g,n=n,les=les,why=why,row=row,l=k)
X='kept';Y='impaired';Z='poor'
P('normal','Reference','Normal speech','No lesion','For comparison. Same voice, same phrases.',['Normal','Kept','Kept','Kept','Kept','Kept'],
 talk=[['It came on suddenly this morning, so my wife called the ambulance.',0]],rep1=[[R1,0]],rep2=[[R2,0]],name=[['A watch.',0]],amr=[[AMR,0]],easy=(1,OK1),hard=(1,OK2))
P('global','Aphasia','Global aphasia','Whole perisylvian region: complete left MCA (M1) or carotid occlusion','Everything fails. A single recurring syllable, often said with real intonation, may be all that is left.',['Nearly absent','Poor','Poor','Poor','Poor','Poor'],
 talk=[['tan',.9],['tan tan.',.5],['tan.',0]],rep1=[['tan',.7],['tan.',0]],rep2=[['uh',1.0],['tan tan tan.',0]],name=[['tan.',0]],easy=(0,'Looks at you. May copy if you show the action, which is not comprehension.'),hard=(0,'No response.'))
P('broca','Aphasia','Broca aphasia','Left inferior frontal gyrus with underlying white matter: MCA superior division','Content words survive, grammar does not. Effortful, halting, with misshapen sounds (apraxia of speech). The patient hears the errors and is frustrated.',['Non-fluent, effortful','Mostly kept','Poor','Impaired','Impaired, worse aloud','Impaired'],
 talk=[['uh',.7],['wife.',.9],['car.',.6],['uh, hos',.5],['hospital.',.9],['arm.',.6],['no good.',0]],rep1=[['no',.8],['if.',.9],['uh',.6],['but.',0]],rep2=[['day',.8],['sun',.5],['sunny.',.9],['uh, goth',.5],['gotham.',0]],name=[['wuh',.5],['wuh',.5],['watch.',0]],easy=(1,OK1),hard=(.5,'Points up, then stops. Long or grammatically complex commands are where comprehension breaks.'))
P('wernicke','Aphasia','Wernicke aphasia','Left posterior superior temporal gyrus: MCA inferior division','Normal melody and speed, no meaning. Real words in the wrong place, plus invented ones. The patient does not notice.',['Fluent, empty, paraphasic','Poor','Poor','Poor','Poor','Poor'],
 talk=[['Well, I was over by the trimmer, and the other one came round, so I flammed it, you know, and they were all tellering the best of it.',0]],rep1=[['Oh yes, the ibs were in the butter, all of them.',0]],rep2=[['Right, the sunder went to the gothers, and today it was fine.',0]],name=[["That's the tacker, the one you tick it round with.",0]],easy=(0,'Keeps talking. "Yes, that was Tuesday."'),hard=(0,'Smiles and nods, does nothing.'))
P('conduction','Aphasia','Conduction aphasia','Left supramarginal gyrus, superior temporal gyrus and the white matter under them: distal MCA inferior division','Repetition is much worse than speech or comprehension. The patient hears each slip and homes in on the word, step by step.',['Fluent, with sound errors and self-correction','Kept','Poor, out of proportion','Impaired','Kept for meaning, errors aloud','Often misspelt'],
 talk=[['I was in the kitchen, and my hand went nung.',.35],['nump.',.3],['numb.',.4],['So my wife called the amblits.',.35],['amblience.',.35],['ambulance.',0]],rep1=[['no its.',.4],['no ifs, and, or',.4],['bups.',.4],['or bufs.',.5],['no. I know it.',0]],rep2=[['today is a funny.',.4],['a sunny day in goffam.',.4],['goth.',.3],['gotham.',0]],name=[['a wotch.',.35],['a watts.',.35],['a watch.',0]],easy=(1,OK1),hard=(1,OK2))
P('tcm','Aphasia','Transcortical motor aphasia','Left medial or dorsolateral frontal lobe: left ACA, or ACA-MCA watershed','Hardly any spontaneous speech, then a perfect repetition. The gap between the two makes the diagnosis.',['Non-fluent, long delays','Kept','Kept','Slow, often correct','Kept','Sparse'],
 talk=[['',2.6],['arm.',1.6],['weak.',0]],rep1=[[R1,0]],rep2=[[R2,0]],name=[['',1.6],['watch.',0]],easy=(1,'Closes them after a pause.'),hard=(1,'Points up, waits, then points down.'))
P('tcs','Aphasia','Transcortical sensory aphasia','Left temporo-parieto-occipital junction, outside Wernicke area: MCA-PCA watershed or PCA','Sounds like Wernicke aphasia until you ask for repetition, which is perfect and not understood.',['Fluent, vague, empty','Poor','Kept, sometimes echoing','Poor','Aloud, without understanding','Poor'],
 talk=[['The thing was there with the thing, and we did the thing with the people, you know, for the thing.',0]],rep1=[[R1,0]],rep2=[[R2,0]],name=[["That's the thing, for the thing.",0]],easy=(0,'Echoes "Close your eyes" and keeps them open.',[['Close your eyes.',0]]),hard=(0,'Repeats the command, does nothing.'))
P('mixed','Aphasia','Mixed transcortical aphasia','Watershed cortex around an intact perisylvian island: carotid occlusion or global low flow','"Isolation of the speech area." No speech of their own, no comprehension, but they echo you.',['Absent, except echoing','Poor','Kept','Poor','Poor','Poor'],
 talk=[['What brought you in today.',0]],rep1=[[R1,0]],rep2=[[R2,0]],name=[['What is this called.',0]],easy=(0,'Echoes the words, eyes stay open.',[['Close your eyes.',0]]),hard=(0,'No response.'))
P('anomic','Aphasia','Anomic aphasia','Poorly localising: anywhere in the language network. Common as other aphasias recover','Fluent, grammatical speech that stalls at nouns and talks around them.',['Fluent, word-finding pauses','Kept','Kept','Impaired','Mostly kept','Word-finding gaps'],
 talk=[['I was getting the.',.8],["oh, what's it called.",.5],['the thing you boil water in. And I dropped it.',0]],rep1=[[R1,0]],rep2=[[R2,0]],name=[["it's a.",.7],['you wear it on your wrist. It tells the time.',0]],easy=(1,OK1),hard=(1,OK2))
dn=['Fluent','Kept','Words correct, sounds distorted','Kept','Kept','Kept']
def dys(id,n,les,why):P(id,'Dysarthria',n,les,why,dn,talk=[[D,0]],rep1=[[R1,0]],rep2=[[R2,0]],name=[['A watch.',0]],amr=[[AMR,0]],easy=(1,OK1),hard=(1,OK2))
dys('umn','Unilateral upper motor neuron dysarthria','One corticobulbar tract: motor cortex, corona radiata, genu, peduncle or base of the pons','Slow and slurred, consonants blunted, a little strained and quiet. Usually mild, with a central facial droop.')
dys('spastic','Spastic dysarthria (pseudobulbar)','Both corticobulbar tracts: bilateral lacunes, or a second stroke on the other side','Very slow, low, strained and effortful, with little pitch change. Look for a brisk jaw jerk and emotional lability.')
dys('ataxic','Ataxic dysarthria','Superior cerebellum (SCA territory) or its outflow','Scanning: each syllable gets equal weight, but length and loudness jump about. Rapid syllables lose their rhythm.')
dys('flaccid','Flaccid dysarthria, vagal','Nucleus ambiguus or vagus nerve: lateral medulla','Hoarse, breathy and wet, with air through the nose. B drifts toward M, and D toward N.')
dys('labial','Dysarthria from facial palsy','Facial nucleus or fascicle: lateral or caudal pons','Lip sounds fail (P, B, M). In puh-tuh-kuh, the "puh" is the weak one. Voice is normal.')
dys('lingual','Dysarthria from tongue weakness','Hypoglossal nucleus or fascicle: medial medulla','Tongue sounds fail (T, D, L, S, K). In puh-tuh-kuh, the "puh" stays crisp. Voice is normal.')
P('aprosodia','Other','Motor aprosodia','Right inferior frontal region: right MCA superior division','Words and grammar are intact, but the melody is gone. Families may say the patient sounds cold or depressed.',['Fluent, flat','Kept, may miss tone of voice','Words kept, melody lost','Kept','Kept','Kept'],
 talk=[["I am fine. There is nothing wrong with my arm. I am so happy to see you.",0]],rep1=[[R1,0]],rep2=[[R2,0]],name=[['A watch.',0]],amr=[[AMR,0]],easy=(1,OK1),hard=(1,OK2))
P('mute','Other','Anarthria (locked-in)','Both corticobulbar tracts in the base of the pons','No sound at all, with language fully intact. Ask yes or no questions and agree an eye code first.',['No speech','Kept, answers with the eyes','No speech','By spelling with an eye code','Kept','Not possible without an aid'],talk=None,rep1=None,rep2=None,name=None,easy=(1,'Closes both eyes. Blinking is spared.'),hard=(1,'Looks up, then down.'))
# Natural voices: Kokoro-82M (Apache 2.0). Speech errors are put in as phonemes, so the voice itself stays human.
SR=24000;K=None
DOC,PAT=('af_bella',.76),'am_fenrir'
SPEED=dict(normal=.66,broca=.6,wernicke=.72,conduction=.66,tcm=.62,tcs=.67,mixed=.65,anomic=.66,umn=.54,spastic=.5,ataxic=.64,flaccid=.56,labial=.62,lingual=.58,aprosodia=.64,alexia=.66,gerstmann=.66,drowsy=.55,drowsyvis=.55)
SPEED['global']=.62
S3=[('tʃ','ʃ'),('dʒ','ʒ'),('ʧ','ʃ'),('ʤ','ʒ')]
P('alexia','Other','Alexia without agraphia','Left occipital lobe with the splenium or posterior fusiform gyrus','Speech is normal. Reading fails on single words, and writing is kept.',['Normal','Kept','Kept','Kept, colours may fail','Fails on single words','Kept'],
 talk=[["I can write, but I can't read it back. The words don't look like words.",0]],rep1=[[R1,0]],rep2=[[R2,0]],name=[['A watch.',0]],amr=[[AMR,0]],easy=(1,OK1),hard=(1,OK2))
P('gerstmann','Other','Agraphia of Gerstmann syndrome','Left angular gyrus and the white matter under it','Speech is normal in the pure form. Writing and arithmetic fail, and reading is kept.',['Normal','Kept','Kept','Kept, except fingers','Kept when pure','Impaired'],
 talk=[["I can't work out my change, and I can't write my own name.",0]],rep1=[[R1,0]],rep2=[[R2,0]],name=[['A watch.',0]],amr=[[AMR,0]],easy=(1,OK1),hard=(1,OK2))
dz=['Sparse, drifts off','Untestable at this level of arousal','Not reliable, trails off','Not reliable','Not testable','Not testable']
for i,n,t in(('drowsy','Drowsy patient',[['uh',1.2],["I'm at my sister's.",0]]),('drowsyvis','Drowsy patient with hallucinations',[['there are children',.9],['on the curtain.',0]])):
    P(i,'Other',n,'Paramedian thalami or rostral midbrain','Attention fails before language can be judged. Rouse the patient and retest before calling it aphasia.',dz,
     talk=t,rep1=[['no ifs',1.1],['and',0]],rep2=[['today is',1.3],['sunny.',0]],name=[['',1.5],['watch.',0]],easy=(.5,'They were already closing. Not a reliable answer.'),hard=(0,'Rouses, then sleeps. Not evidence of aphasia.'))
MAP={'umn':S3+[('s','ʃ'),('z','ʒ'),('θ','f')],
'spastic':S3+[('s','ʃ'),('z','ʒ'),('θ','f'),('ð','v'),('t','d'),('p','b'),('k','ɡ'),('ɹ','w'),('l','w')],
'flaccid':[('dʒ','nʒ'),('ʤ','nʒ'),('b','m'),('d','n'),('ɾ','n'),('ɡ','ŋ')],
'labial':[('p','f'),('b','v')],
'lingual':[('tʃ','θ'),('dʒ','ð'),('ʧ','θ'),('ʤ','ð'),('t','θ'),('d','ð'),('ɾ','ð'),('s','θ'),('z','ð'),('ʃ','θ'),('ʒ','ð'),('l','w'),('ɹ','w'),('k','x'),('ɡ','ɣ')]}
IPA={'puh':'pˈʌ','tuh':'tˈʌ','kuh':'kˈʌ','wuh':'wˈʌ'}
def phon(t,prof):
    t=re.sub(r'\b(puh|tuh|kuh|wuh)\b',lambda m:'@'+m[1],t);o=[]
    for bit in re.split(r'(@\w+)',t):
        if bit[:1]=='@':o.append(IPA[bit[1:]])
        elif re.search(r'\w',bit):o.append(K.tokenizer.phonemize(bit.strip(),'en-us')+(' ' if bit[-1]==' ' else ''))
        else:o.append(bit)
    p=''.join(o)
    for x,y in MAP.get(prof,[]):p=p.replace(x,y)
    return p
def init():
    global K
    from kokoro_onnx import Kokoro;import onnxruntime as ort
    q=ort.SessionOptions();q.intra_op_num_threads=1;q.inter_op_num_threads=1
    K=Kokoro.from_session(ort.InferenceSession('model/model.onnx',q),'model/voices.bin')
def trim(x):
    i=np.where(abs(x)>.012*abs(x).max())[0];return x[max(0,i[0]-480):i[-1]+1400]
def tts(p,voice,speed):
    x,_=K.create(p,voice=voice,speed=speed,is_phonemes=True,trim=False);return trim(np.asarray(x,float))
def speak(segs,prof,voice,speed):
    # Each stretch between pauses is rendered on its own; all but the last end on a continuing tone.
    o=[]
    for i,(t,p) in enumerate(segs):
        if t:o.append(tts(phon(t,prof).strip(' .,')+('.' if i==len(segs)-1 or t[-1]=='.' and p>.85 else ','),voice,speed))
        o.append(np.zeros(int(p*SR)))
    return np.concatenate(o)
def world(x,prof,seed):
    r=np.random.default_rng(seed);x=np.ascontiguousarray(x,dtype=np.float64);f0,t=pw.harvest(x,SR,f0_floor=60,f0_ceil=350,frame_period=5);sp=pw.cheaptrick(x,f0,t,SR);ap=pw.d4c(x,f0,t,SR)
    v=f0>0;m=np.median(f0[v]);n=len(f0);F=np.arange(sp.shape[1])*SR/2/(sp.shape[1]-1)
    flat,scale,breath,nas={'spastic':(.35,.88,.12,.3),'ataxic':(.7,1,0,0),'flaccid':(.65,.95,.5,.85),'aprosodia':(.06,.97,0,0)}[prof]
    f0=np.where(v,m*scale*np.exp(flat*np.log(np.maximum(f0,1)/m)),0);warp=np.ones(n);amp=np.ones(n);warp*=1.25 if prof=='spastic' else 1;k=np.hanning(15);k/=k.sum();sm=lambda a:np.convolve(np.pad(a,7,'edge'),k,'valid')
    if prof=='ataxic':
        e=sm(np.sqrt(sp[:,:200].sum(1)));cuts=[0]+[i for i in range(8,n-8) if e[i]==e[i-8:i+9].min() and e[i]<.6*e.max()]+[n]
        for a,b in zip(cuts,cuts[1:]):warp[a:b]=r.choice([.8,1.1,1.5,1.9]);amp[a:b]=r.choice([.5,.8,1.2,1.6]);f0[a:b]*=r.choice([.86,.96,1.08,1.2])
        amp=sm(amp);warp=sm(warp);f0=np.where(v,f0,0)
    if prof=='spastic':amp*=1+.12*np.sin(np.arange(n)*.05);f0*=1+.012*sm(r.standard_normal(n))*3
    if prof=='flaccid':f0*=1+.02*sm(r.standard_normal(n))*3;amp*=1+.22*np.sin(np.arange(n)*2*np.pi*.005*23)*(np.sin(np.arange(n)*.02)>.2)
    if nas:sp=sp*np.maximum(1+nas*(1.8*np.exp(-((F-270)/110)**2)-.7*np.exp(-((F-850)/260)**2)-.4*(1-np.exp(-(np.maximum(F-1500,0)/1800)**2))),.1)**2
    if prof=='spastic':sp=sp*(1+1.2*np.exp(-((F-2600)/900)**2))
    ap=np.clip(ap+(1-ap)*breath*np.clip(F/2500,.1,1),0,1)
    j=np.clip(np.round(np.interp(np.arange(0,warp.sum()),np.cumsum(warp)-warp[0],np.arange(n))).astype(int),0,n-1)
    y=pw.synthesize(np.ascontiguousarray(f0[j]),np.ascontiguousarray(sp[j]),np.ascontiguousarray(ap[j]),SR,5)
    return y*np.interp(np.arange(len(y))/(SR*.005),np.arange(len(j)),amp[j])
def room(y,seed):
    # Same quiet consulting room for both speakers, so pauses are not digital silence.
    r=np.random.default_rng(seed);n=int(.22*SR);h=r.standard_normal(n)*np.exp(-np.arange(n)/(.045*SR));h=np.convolve(h,np.ones(5)/5,'same');h/=np.sqrt((h**2).sum())
    w=np.convolve(y,h)[:len(y)];b=np.convolve(r.standard_normal(len(y)),np.ones(24)/24,'same');return y+.09*w+.0022*b
def make(job):
    k,segs,prof,voice=job
    if voice=='doc':
        segs=[[a.strip(),.4] for a in re.findall(r'[^.?]+[.?]',segs[0][0])] if k.startswith('ask-rep') else segs
        x=speak([[segs[0][0],.55],[' '.join(s[0] for s in segs[1:]),0]] if len(segs)>1 else segs,None,*DOC)
    else:
        x=speak(segs,prof,PAT,SPEED[prof])
        if prof in('spastic','ataxic','flaccid','aprosodia'):x=world(x,prof,len(k)+7)
    y=np.concatenate([np.zeros(int(.12*SR)),x,np.zeros(int(.3*SR))]);loud=y[abs(y)>.05*abs(y).max()];y*=(.085 if prof in('flaccid','umn') else .11)/np.sqrt(np.mean(loud**2))
    h=SR//20;e=[np.sqrt(np.mean(y[i:i+h]**2)) for i in range(0,len(y),h)];y=np.tanh(room(y,len(k))*1.05)
    w=f'/tmp/o{k}.wav';sf.write(w,y,SR);subprocess.run([FF,'-y','-loglevel','error','-i',w,'-b:a','56k',f'{OUT}/{k}.mp3'],check=True)
    return k,''.join(str(min(9,int(q*50))) for q in e)
if __name__=='__main__':
    jobs=[(f'ask-{k}',[[t,0]],None,'doc') for k,t in Q.items()]
    for a,d in A.items():
        for k,v in d['l'].items():
            segs=(v[2] if len(v)>2 and isinstance(v,tuple) else None) if k in('easy','hard') else v
            if segs:jobs.append((f'{a}-{k}',segs,a,'pat'))
    # name profiles or clips on the command line to remake only those
    old=json.loads(re.search(r'SPEECH=(.*);',open('../site/speech.js').read(),re.S)[1])['env'] if sys.argv[1:] else {}
    if sys.argv[1:]:jobs=[j for j in jobs if j[0] in sys.argv[1:] or j[2] in sys.argv[1:]]
    with Pool(4,initializer=init) as p: env={**old,**dict(p.map(make,jobs))}
    for a,d in A.items():
        L={}
        for k,v in d['l'].items():
            if k in('easy','hard'):L[k]=dict(ok=v[0],r=v[1])
            elif v:L[k]=dict(t=re.sub(r'\s+',' ',' … '.join(s[0] for s in v if s[0])) if len(v)>1 else v[0][0])
            else:L[k]=dict(t='')
        d['l']=L
    B="My speech went funny this morning. I know what I want to say."
    T={'drowsy':dict(talk="Uh… I'm at my sister's…",rep1='No ifs… and…',rep2='Today is… sunny.',name='(pause) Watch.'),'drowsyvis':dict(talk='There are children… on the curtain.',rep1='No ifs… and…',rep2='Today is… sunny.',name='(pause) Watch.'),
    'broca':dict(talk='Uh… wife. Car. Uh, hos… hospital. Arm… no good.',rep1='No… if. Uh… but.',rep2='Day… sun… sunny. Uh, Goth… Gotham.',name='W… w… watch.'),
    'global':dict(talk='Tan… tan tan. Tan.',rep1='Tan… tan.',rep2='Uh… tan tan tan.',name='Tan.'),
    'conduction':dict(talk='I was in the kitchen, and my hand went nung… nump… numb. So my wife called the amblits… amblience… ambulance.',rep1='No its… no ifs, and, or… bups… or bufs… No. I know it.',rep2='Today is a funny… a sunny day in Goffam… Goth… Gotham.',name='A wotch… a watts… a watch.'),
    'tcm':dict(talk='(several seconds pass) Arm… weak.',name='(pause) Watch.'),'tcs':{},'mixed':dict(talk='What brought you in today.',name='What is this called.'),
    'anomic':dict(talk="I was getting the… oh, what's it called… the thing you boil water in. And I dropped it.",name="It's a… you wear it on your wrist. It tells the time."),
    'umn':dict(rep1='No ifsh, andzh, or butsh.',rep2='Today izh a shunny day in Gofam.',name='A wash.'),
    'spastic':dict(rep1='No ifsh, andzh, ow budsh. (slow, strained)',rep2='Doday izh a shunny day in Gofam. (slow, strained)',name='A wash. (slow, strained)'),
    'ataxic':dict(rep1='NO ifs… ANDS, or… BUTS. (uneven length and loudness)',rep2='To-DAY is… a SUN-ny… DAY in GO-tham. (uneven length and loudness)',name='A… WATCH.'),
    'flaccid':dict(rep1='No ifs, anz, or muts. (hoarse, breathy)',rep2='Tonay is a sunny nay in Ngotham. (hoarse, breathy)',name='A watch. (hoarse, breathy)'),
    'labial':dict(rep1='No iths, ands, or vuts.',rep2='Today is a sunny day in Gotham. (few lip sounds, so nearly normal)'),
    'lingual':dict(rep1='No ifth, andth, ow buth.',rep2='Thothay ith a thunny thay in Ghotham.',name='A wath.')}
    for a,o in T.items():
        for k,t in o.items():A[a]['l'][k]['t']=t
    for a in A:
        for k in('amr',):
            if k in A[a]['l']:A[a]['l'][k]['t']={'umn':'Puh-tuh-kuh, puh-tuh-kuh. Slow but regular.','spastic':'Buh… duh… guh. Very slow, regular.','ataxic':'PUH-tuh… kuh, puh-TUH-kuh. The rhythm is uneven.','flaccid':'Puh-tuh-kuh, puh-tuh-kuh. Weak, breathy, air through the nose.','labial':'Fuh-tuh-kuh. Only "puh" fails.','lingual':'Puh-thuh-khuh. "Puh" stays crisp.'}.get(a,'Puh-tuh-kuh, puh-tuh-kuh, puh-tuh-kuh. Quick and even.')
    json.dump(dict(q=Q,p=A,env=env),open('speech.json','w'),ensure_ascii=False)
    open('../site/speech.js','w').write('// Generated speech lab data: prompts, profiles and loudness envelopes (20 per second) for lip movement.\nconst SPEECH='+json.dumps(dict(q=Q,p=A,env=env),ensure_ascii=False,indent=0)+';\n')
    json.dump({f[:-4]:base64.b64encode(open(f'{OUT}/{f}','rb').read()).decode() for f in sorted(os.listdir(OUT)) if f.endswith('.mp3')},open('../site/voices.json','w'))
    print(len(jobs),sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))/1e6,{k:len(v)/20 for k,v in env.items() if k.endswith('rep2')})
