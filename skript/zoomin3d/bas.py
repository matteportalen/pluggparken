"""Gemensamt för tagningarna i Zooma in (Blender 5.2, Cycles). Körs:
   blender -b --factory-startup -P skript/zoomin3d/<tagning>.py -- <utmapp> <bredd> <samples> <start:slut | t1,t2,...>
   Tider = sekunder i hela filmen (24 bilder/s). Bilder som redan finns hoppas över, så en avbruten rendering kan fortsätta."""
import bpy,math,sys,os,time,json
import numpy as np
from mathutils import Vector,Euler,Matrix
FPS=24;HAR=os.path.dirname(os.path.abspath(__file__))
ARG=sys.argv[sys.argv.index('--')+1:]
UT,RX,SAMP=ARG[0],int(ARG[1]),int(ARG[2])
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;R=math.radians
# ---------- brus och kurvor ----------
def rnd(ix,iy,k):
    v=np.sin(ix*127.1+iy*311.7+k*74.7)*43758.5453;return v-np.floor(v)
def noise(x,y,k=0):
    ix,iy=np.floor(x),np.floor(y);f,g=x-ix,y-iy;f=f*f*(3-2*f);g=g*g*(3-2*g)
    return (rnd(ix,iy,k)*(1-f)+rnd(ix+1,iy,k)*f)*(1-g)+(rnd(ix,iy+1,k)*(1-f)+rnd(ix+1,iy+1,k)*f)*g
def fbm(x,y,o=4,k=0):
    r=0;a=.5
    for i in range(o):r=r+a*noise(x*2**i,y*2**i,k+i);a*=.5
    return r
def SM(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def kurva(*P):
    """mjuk, monoton kurva genom (tid, värde): landar mjukt, skjuter aldrig över"""
    X=[p[0] for p in P];Y=[p[1] for p in P];n=len(P);h=[X[i+1]-X[i] for i in range(n-1)];d=[(Y[i+1]-Y[i])/h[i] for i in range(n-1)]
    m=[d[0]]+[0 if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i]) for i in range(1,n-1)]+[d[-1]]
    def f(t):
        if t<=X[0]:return Y[0]+m[0]*(t-X[0])
        if t>=X[-1]:return Y[-1]+m[-1]*(t-X[-1])
        i=0
        while t>X[i+1]:i+=1
        u=(t-X[i])/h[i];return (2*u**3-3*u*u+1)*Y[i]+(u**3-2*u*u+u)*h[i]*m[i]+(3*u*u-2*u**3)*Y[i+1]+(u**3-u*u)*h[i]*m[i+1]
    return f
# ---------- material ----------
class Mat:
    def __init__(z,namn):
        z.m=bpy.data.materials.new(namn);z.m.use_nodes=True;z.T=z.m.node_tree;z.n=z.T.nodes;z.L=z.T.links.new;z.b=z.n['Principled BSDF'];z.ut=z.n['Material Output'];z.tc=None
    def obj(z):
        if z.tc is None:z.tc=z.n.new('ShaderNodeTexCoord').outputs['Object']
        return z.tc
    def attr(z,k,ut='Fac'):
        x=z.n.new('ShaderNodeAttribute');x.attribute_name=k;return x.outputs[ut]
    def satt(z,sock,v):
        if isinstance(v,(int,float,tuple,list)):sock.default_value=v
        else:z.L(v,sock)
    def M(z,op,x,y=0,c=False):
        q=z.n.new('ShaderNodeMath');q.operation=op;q.use_clamp=c;z.satt(q.inputs[0],x);z.satt(q.inputs[1],y);return q.outputs[0]
    def mix(z,f,x,y):
        q=z.n.new('ShaderNodeMix');q.data_type='RGBA';z.satt(q.inputs[0],f);z.satt(q.inputs[6],x);z.satt(q.inputs[7],y);return q.outputs[2]
    def noise(z,sc,det=4,vec=None,ut='Fac',dist=0):
        q=z.n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=det;q.inputs['Distortion'].default_value=dist;z.L(vec or z.obj(),q.inputs['Vector']);return q.outputs[ut]
    def bump(z,h,dist=1,st=1):
        q=z.n.new('ShaderNodeBump');q.inputs['Strength'].default_value=st;q.inputs['Distance'].default_value=dist;z.L(h,q.inputs['Height']);return q.outputs[0]
    def p(z,**k):
        for a,v in k.items():z.satt(z.b.inputs[a.replace('_',' ')],v)
        return z
    def facing(z,blend=.5):
        q=z.n.new('ShaderNodeLayerWeight');q.inputs['Blend'].default_value=blend;return q.outputs['Facing']
    def emis(z,c,st):
        q=z.n.new('ShaderNodeEmission');z.satt(q.inputs[0],c);z.satt(q.inputs[1],st);return q.outputs[0]
    def blanda(z,f,a,b):
        q=z.n.new('ShaderNodeMixShader');z.satt(q.inputs[0],f);z.L(a,q.inputs[1]);z.L(b,q.inputs[2]);return q.outputs[0]
    def klar(z):return z.n.new('ShaderNodeBsdfTransparent').outputs[0]
    def yta(z,sh):z.L(sh,z.ut.inputs['Surface'])
    def dimma(z,sh,farg,djup,start=None):
        """billig dimma: ytan tonar mot en färg med avståndet till kameran. Djupet styrs per bild med DIMMA."""
        cd=z.n.new('ShaderNodeCameraData').outputs['View Distance'];a=z.n.new('ShaderNodeAttribute');a.attribute_type='VIEW_LAYER';a.attribute_name='dimdjup'
        f=z.M('SUBTRACT',1,z.M('EXPONENT',z.M('MULTIPLY',z.M('POWER',z.M('DIVIDE',cd,z.M('MULTIPLY',a.outputs['Fac'],djup)),2),-1)),True)
        z.yta(z.blanda(f,sh,z.emis(farg,1)));return z
s['dimdjup']=1.
def bsdf(z):return z.b.outputs[0]
# ---------- geometri ----------
def mesh(namn,co,q,mat=None,attr={},loc=None):
    me=bpy.data.meshes.new(namn);co=np.asarray(co,'f4');q=np.asarray(q,'i4');k=q.shape[1]
    me.vertices.add(len(co));me.vertices.foreach_set('co',co.ravel());me.loops.add(q.size);me.loops.foreach_set('vertex_index',q.ravel());me.polygons.add(len(q));me.polygons.foreach_set('loop_start',np.arange(0,q.size,k));me.update(calc_edges=True);me.shade_smooth()
    for n,v in attr.items():
        v=np.asarray(v,'f4')
        if v.ndim==2:x=me.attributes.new(n,'FLOAT_COLOR','POINT');x.data.foreach_set('color',np.c_[v,np.ones(len(v))].astype('f4').ravel())
        else:x=me.attributes.new(n,'FLOAT','POINT');x.data.foreach_set('value',v)
    o=bpy.data.objects.new(namn,me);s.collection.objects.link(o)
    if mat:me.materials.append(mat.m if isinstance(mat,Mat) else mat)
    return o
def rutnat(n,m,loop=False):
    i=np.arange(n*m).reshape(n,m)
    if loop:j=np.roll(i,-1,1);return np.stack([i[:-1],j[:-1],j[1:],i[1:]],-1).reshape(-1,4)
    return np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
def sfar(sub=3):
    me=bpy.data.meshes.new('t');import bmesh;b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=sub,radius=1);b.to_mesh(me);b.free()
    co=np.array([v.co[:] for v in me.vertices]);f=np.array([p.vertices[:] for p in me.polygons]);bpy.data.meshes.remove(me);return co,f
def ram(P):
    """parallelltransporterad ram längs en punktlista (n,3)"""
    T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);N=np.zeros_like(P);a=np.array([.13,.2,.97]);N[0]=np.cross(T[0],a);N[0]/=np.linalg.norm(N[0])
    for i in range(1,len(P)):
        v=N[i-1]-T[i]*(N[i-1]@T[i]);N[i]=v/np.linalg.norm(v)
    return T,N,np.cross(T,N)
def ror(P,r,k=10):
    """rör längs P med radie r (tal eller lista) -> punkter, ytor"""
    T,N,B=ram(P);r=np.broadcast_to(r,len(P));a=np.arange(k)/k*2*np.pi
    co=P[:,None]+(np.cos(a)[None,:,None]*N[:,None]+np.sin(a)[None,:,None]*B[:,None])*r[:,None,None];return co.reshape(-1,3),rutnat(len(P),k,True)
def slaihop(D):
    """[(co,yta,{attr})] -> en enda modell"""
    C=[];F=[];A={};n=0
    if len({f.shape[1] for _,f,_ in D})>1:D=[(c,f if f.shape[1]==3 else np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]),a) for c,f,a in D]
    for co,f,at in D:
        C.append(co);F.append(f+n);n+=len(co)
        for k,v in at.items():A.setdefault(k,[]).append(np.broadcast_to(v,(len(co),)+np.shape(v)[1:]) if np.ndim(v) in(0,) else (np.tile(v,(len(co),1)) if np.ndim(v)==1 and len(v)==3 and len(co)!=3 else v))
    return np.concatenate(C),np.concatenate(F),{k:np.concatenate(v) for k,v in A.items()}
def kopia(o,loc=(0,0,0),rot=(0,0,0),sc=1):
    k=bpy.data.objects.new(o.name,o.data);k.location=loc;k.rotation_euler=rot;k.scale=(sc,)*3 if np.ndim(sc)==0 else sc;s.collection.objects.link(k);return k
# ---------- ljus, kamera, rendering ----------
def area(p,t,sz,e,c):
    l=bpy.data.lights.new('l','AREA');l.shape='DISK';l.size=sz;l.energy=e;l.color=c;x=bpy.data.objects.new('l',l);x.location=p;x.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(x);x.visible_camera=False;return x
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
def himmel(c1,c2=None):
    W=w.node_tree;bg=W.nodes['Background']
    if c2 is None:bg.inputs[0].default_value=(*c1,1);return
    g=W.nodes.new('ShaderNodeTexCoord');r=W.nodes.new('ShaderNodeValToRGB');sx=W.nodes.new('ShaderNodeSeparateXYZ');W.links.new(g.outputs['Window'],sx.inputs[0]);W.links.new(sx.outputs[0],r.inputs[0]);W.links.new(r.outputs[0],bg.inputs[0]);r.color_ramp.elements[0].color=(*c1,1);r.color_ramp.elements[1].color=(*c2,1)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(cam);s.camera=cam;LINS=40;cam.data.lens=LINS;cam.data.dof.use_dof=True
def kamera(mal,az,el,bredd,osk=.012,fokus=1,roll=0,skift=(.06,0)):
    """mal = punkt i mitten, az/el i grader, bredd = hur bred bilden är vid målet, osk = bländarradie som andel av avståndet"""
    d=bredd*LINS/36;v=Vector((math.cos(R(el))*math.cos(R(az)),math.cos(R(el))*math.sin(R(az)),math.sin(R(el))));mal=Vector(mal)
    cam.location=mal+v*d;cam.rotation_euler=((-v).to_track_quat('-Z','Y').to_matrix()@Matrix.Rotation(R(roll),3,'Z')).to_euler()
    cam.data.shift_x=-skift[0];cam.data.shift_y=skift[1];cam.data.clip_start=d*.004;cam.data.clip_end=d*400+1000
    cam.data.dof.focus_distance=d*fokus;cam.data.dof.aperture_fstop=LINS*.001/(2*max(osk*d*fokus,1e-9));return d
def skarmpunkt(p):
    from bpy_extras.object_utils import world_to_camera_view as f
    q=f(s,cam,Vector(p));return [round(q.x,4),round(1-q.y,4)]
def kor(pose,namn,studs=5,expo=0,genomsk=24):
    """pose(t) ställer kamera och saker för sekunden t och returnerar {'bredd':meter,'pkt':{etikett:(x,y,z)}}"""
    s.render.engine='CYCLES';p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='METAL';p.get_devices()
    for x in p.devices:x.use=x.type=='METAL'
    c=s.cycles;c.device='GPU';c.samples=SAMP;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_use_gpu=True;c.max_bounces=studs;c.diffuse_bounces=2;c.glossy_bounces=2;c.transmission_bounces=4;c.transparent_max_bounces=genomsk;c.volume_bounces=0;c.caustics_reflective=c.caustics_refractive=False;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
    s.render.use_persistent_data=True;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=expo
    s.render.resolution_x=RX;s.render.resolution_y=RX*9//16;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=96
    os.makedirs(f'{UT}/{namn}',exist_ok=True);a=ARG[3]
    if ':' in a:x,y,st=(list(map(float,a.split(':')))+[1])[:3];F=range(round(x*FPS),round(y*FPS),int(st))
    else:F=[round(float(q)*FPS) for q in a.split(',')]
    J=f'{UT}/{namn}/data-{F[0]}.json';data={}
    t0=time.time();n=0
    for f in F:
        t=f/FPS;r=pose(t);bpy.context.view_layer.update();data[f]={'b':r['bredd'],'p':{k:skarmpunkt(v) for k,v in r.get('pkt',{}).items()}}
        fil=f'{UT}/{namn}/{f:05d}.jpg'
        if os.path.exists(fil):continue
        c.seed=f;s.render.filepath=fil;bpy.ops.render.render(write_still=True);n+=1
    json.dump(data,open(J,'w'));print('KLAR',namn,n,'bilder',round((time.time()-t0)/max(n,1),2),'s/bild',flush=True)
