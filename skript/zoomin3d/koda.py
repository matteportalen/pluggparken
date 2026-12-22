"""Bilder -> mp4 (H.264, utan ljud). blender -b --factory-startup -P koda.py -- <bildmapp> <ut.mp4> <bredd> <kbit/s> [steg]"""
import bpy,sys,os
A=sys.argv[sys.argv.index('--')+1:];M,UT,BR,KB=os.path.abspath(A[0]),os.path.abspath(A[1]),int(A[2]),int(A[3]);ST=int(A[4]) if len(A)>4 else 1
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;F=sorted(f for f in os.listdir(M) if f.endswith('.jpg'));s.sequence_editor_create();ed=s.sequence_editor
q=(ed.strips if hasattr(ed,'strips') else ed.sequences).new_image('f',M+'/'+F[0],1,1)
for f in F[1:]:q.elements.append(f)
s.frame_start=1;s.frame_end=len(F);q.frame_final_duration=len(F);r=s.render;r.fps=24//ST;r.resolution_x=BR;r.resolution_y=BR*9//16;r.resolution_percentage=100
s.view_settings.view_transform='Standard';s.view_settings.look='None';s.sequencer_colorspace_settings.name='sRGB'
i=r.image_settings
if hasattr(i,'media_type'):i.media_type='VIDEO'
i.file_format='FFMPEG';g=r.ffmpeg;g.format='MPEG4';g.codec='H264';g.audio_codec='NONE';g.constant_rate_factor='NONE';g.video_bitrate=KB;g.maxrate=KB*2;g.minrate=0;g.buffersize=KB*3;g.gopsize=24//ST;g.ffmpeg_preset='BEST'
r.use_sequencer=True;r.filepath=UT;r.use_file_extension=False;bpy.ops.render.render(animation=True);print('VIDEO',os.path.getsize(UT)//1024,'kB',len(F))
# flytta innehållsförteckningen (moov) först i filen, så att filmen kan börja spela innan allt är hämtat
import struct
d=open(UT,'rb').read();B=[];p=0
while p<len(d):
    n,t=struct.unpack('>I4s',d[p:p+8]);n=struct.unpack('>Q',d[p+8:p+16])[0] if n==1 else n or len(d)-p;B.append((t,d[p:p+n]));p+=n
T=[t for t,_ in B]
if T.index(b'moov')>T.index(b'mdat'):
    m=bytearray(dict(B)[b'moov']);l=len(m)
    def flytta(a,b):
        while a<b:
            n,t=struct.unpack('>I4s',m[a:a+8])
            if t in(b'trak',b'mdia',b'minf',b'stbl'):flytta(a+8,a+n)
            elif t in(b'stco',b'co64'):
                f,s=('>I',4) if t==b'stco' else ('>Q',8)
                for i in range(struct.unpack('>I',m[a+12:a+16])[0]):
                    q=a+16+i*s;m[q:q+s]=struct.pack(f,struct.unpack(f,m[q:q+s])[0]+l)
            a+=n
    flytta(8,l);R=[x for t,x in B if t!=b'moov'];i=[t for t,_ in B if t!=b'moov'].index(b'ftyp')+1
    open(UT,'wb').write(b''.join(R[:i])+bytes(m)+b''.join(R[i:]));print('moov först')
