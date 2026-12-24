#!/usr/bin/env python3
"""Mäter röstfilerna i ljud/<film>/ och uppdaterar specialare/rosttid.js. Kör i roten: python3 skript/rosttid.py vasa hajar …  (kräver ffprobe)"""
import glob,json,os,re,subprocess,sys
P='specialare/rosttid.js'
T=json.loads(re.search(r'=(\{.*\});',open(P).read(),re.S)[1]) if os.path.exists(P) else {}
for m in sys.argv[1:]:
    L=[]
    for g in glob.glob(f'ljud/{m}/s*-*.mp3'):
        i,k=map(int,re.search(r's(\d+)-(\d+)',g).groups())
        v=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',g],capture_output=True,text=True).stdout)
        while len(L)<=i:L.append({})
        L[i][k]=round(v,2)
    T[m]=[[x[k] for k in sorted(x)] for x in L]
open(P,'w').write('/* Hur lång varje replik är i sekunder, per film och scen. Filmmotorn (../svarthal.js) lägger texten och bilden efter rösten.\n   Skapas med: python3 skript/rosttid.py <film…> när röstfiler byts. */\nwindow.MPRostTid={\n'+',\n'.join(f'"{k}":{json.dumps(T[k],separators=(",",":"))}' for k in sorted(T))+'\n};\n')
