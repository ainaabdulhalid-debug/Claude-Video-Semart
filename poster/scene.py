"""Blender (pip install bpy) scene: semart POS printing the 2027 receipt.
Usage: python poster/scene.py <texture dir> <lang> <out.png> [scale %] [samples]
lang 'recap' leaves the paper out: src/Recap.tsx prints its own receipt.
1 unit = 110 px of the 1080 px poster. y=0 is the paper slot; x right, y up, z to the viewer."""
import bpy,bmesh,math,sys
from mathutils import Matrix
TX,LANG,OUT=sys.argv[1:4];SC=int(sys.argv[4]) if len(sys.argv)>4 else 100;SMP=int(sys.argv[5]) if len(sys.argv)>5 else 96
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;col=sc.collection
lin=lambda h:tuple(((c/255+.055)/1.055)**2.4 if c/255>.04045 else c/255/12.92 for c in bytes.fromhex(h))+(1,)
def mat(name,color,rough,coat=0,metal=0,bump=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(color);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
    if bump: # moulded-plastic grain
        t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=55;t.inputs['Detail'].default_value=3
        c=n.nodes.new('ShaderNodeTexCoord');n.links.new(c.outputs['Object'],t.inputs['Vector'])
        u=n.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.02
        n.links.new(t.outputs['Fac'],u.inputs['Height']);n.links.new(u.outputs['Normal'],b.inputs['Normal'])
    return m
RED=mat('red','E3211C',.42,.25,bump=.10);BLK=mat('black','15181a',.46,.05,bump=.16);GRY=mat('grey','33383b',.55,bump=.16)
GLS=mat('glass','030404',.06,1);MET=mat('metal','777c80',.3,metal=1);DRK=mat('dark','020202',.8)
dev=bpy.data.objects.new('device',None);col.objects.link(dev);dev.rotation_euler=(math.radians(-13),0,0)
def loft(name,rings,m,bevel,seg=6):
    """Stack of matching outlines [(points, z)] from back to front."""
    bm=bmesh.new();R=[[bm.verts.new((x,y,z)) for x,y in p] for p,z in rings];n=len(R[0])
    for a,b in zip(R,R[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bm.faces.new(R[-1]);bm.faces.new(R[0][::-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    for f in bm.faces: f.smooth=True
    me=bpy.data.meshes.new(name);bm.to_mesh(me);o=bpy.data.objects.new(name,me);col.objects.link(o);o.parent=dev;me.materials.append(m)
    if bevel:
        b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(12);b.harden_normals=True
    return o
def rrect(x0,x1,y0,y1,r,k=10):
    P=[]
    for cx,cy,a in((x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180),(x1-r,y0+r,270)):
        P+=[(cx+r*math.cos(math.radians(a+90*i/k)),cy+r*math.sin(math.radians(a+90*i/k))) for i in range(k+1)]
    return P
def inset(P,sx,sy,cy): return [(x*sx,cy+(y-cy)*sy) for x,y in P]
# phone slab
s=rrect(-4,4,-15,.55,.75);loft('slab',[(inset(s,.965,.985,-7),-1.55),(s,-1.25),(s,-.28),(inset(s,.985,.992,-7),-.06),(inset(s,.955,.978,-7),.02)],BLK,0)
loft('glass',[(rrect(-3.72,3.72,-14.55,-.32,.5),-.05),(rrect(-3.72,3.72,-14.55,-.32,.5),.045),(rrect(-3.69,3.69,-14.52,-.35,.48),.06)],GLS,0)
# printer housing (grey lower shell, black shell, red lid), faceted like the real unit
O=[(-3.8,.32),(3.8,.32),(4.12,1.25),(4.12,4.25),(3.35,5.2),(-3.35,5.2),(-4.12,4.25),(-4.12,1.25)]
loft('shell_low',[(inset(O,.9,.92,2.8),-4.2),(inset(O,1.0,1.0,2.8),-3.2),(inset(O,1.02,1.02,2.8),-1.9)],GRY,.22)
loft('shell',[(inset(O,1.02,1.02,2.8),-1.86),(inset(O,1.035,1.035,2.8),-.7),(inset(O,1.02,1.02,2.8),-.12)],BLK,.16)
loft('lid',[(inset(O,.995,.985,2.8),-.08),(inset(O,1.0,.99,2.8),.32),(inset(O,.83,.86,2.75),1.12)],RED,.2,8)
# slot, tear bar with teeth
loft('slot',[(rrect(-3.35,3.35,-.2,.42,.08),0),(rrect(-3.35,3.35,-.2,.42,.08),.07)],DRK,0)
loft('bar',[(rrect(-3.2,3.2,-.30,-.14,.06),.0),(rrect(-3.2,3.2,-.30,-.14,.06),.17)],MET,.03,3)
def image_mat(name,f,emit=0,rough=.7,coat=0,spec=.5):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];t=n.nodes.new('ShaderNodeTexImage')
    t.image=bpy.data.images.load(f);t.interpolation='Cubic';t.extension='EXTEND'
    n.links.new(t.outputs['Color'],b.inputs['Base Color']);n.links.new(t.outputs['Alpha'],b.inputs['Alpha'])
    b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.03;b.inputs['Specular IOR Level'].default_value=spec
    if emit: n.links.new(t.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emit;b.inputs['Base Color'].default_value=(0,0,0,1);n.links.remove(b.inputs['Base Color'].links[0])
    return m
def sheet(name,W,pts,m,parent=None,nx=24,wave=None):
    """Sheet following (y,z) points; v runs by arc length so print is not stretched."""
    A=[0]
    for a,b in zip(pts,pts[1:]): A.append(A[-1]+math.dist(a,b))
    bm=bmesh.new();uv=bm.loops.layers.uv.new();G=[]
    for j,(y,z) in enumerate(pts): G.append([bm.verts.new((W*(i/nx-.5),y,z+(wave(i/nx-.5,A[j]/A[-1]) if wave else 0))) for i in range(nx+1)])
    for j in range(len(pts)-1):
        for i in range(nx):
            f=bm.faces.new((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]));f.smooth=True
            for l,(a,b) in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))): l[uv].uv=(a/nx,A[b]/A[-1])
    me=bpy.data.meshes.new(name);bm.to_mesh(me);o=bpy.data.objects.new(name,me);col.objects.link(o);me.materials.append(m);o.parent=parent;print(name,'length',round(A[-1],2));return o
sheet('screen',7.12,[(-14.05,.064),(-.62,.064)],image_mat('scr',f'{TX}/screen-{LANG}.png',emit=.92,rough=.1,coat=.35,spec=.15),dev,1)
# paper: out of the slot, over the lid, rising toward the viewer with a soft curl at the top
P=[]
for i in range(161):
    y=.02+8.78*(i/160)**1.25;P.append((y,.0+1.72*(1-math.exp(-y/.42))+.16*math.sin(y*.75)-.0*y+ .55*max(0,(y-6.6)/2.2)**2))
if LANG!='recap': sheet('paper',5.82,P,image_mat("paper",f"{TX}/receipt-{LANG}.png",rough=.95,spec=.06),None,24,lambda u,v:.10*math.cos(u*math.pi)*v+.05*math.sin(v*7+u*2)*v)
# lights
def area(loc,size,power,color=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=power;l.color=color;l.size=size
    if sy: l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);col.objects.link(o);o.location=loc
    d=-(o.location-__import__('mathutils').Vector((0,1,0)));o.rotation_euler=d.to_track_quat('-Z','Y').to_euler();return o
area((-12,14,16),7,3500);area((15,5,10),3,900,(.92,.98,1),14);area((0,-9,20),12,330);area((-15,-3,4),2.5,520,(.7,1,.97),13);area((3,16,-3),8,900)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.72,.72,1);w.node_tree.nodes['Background'].inputs[1].default_value=.42
# camera: long lens; frame is 1080x2060 poster px, slot sits 1130 px from the top
c=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',c);col.objects.link(cam);D=46;cam.location=(0,0,D);c.sensor_fit='HORIZONTAL';c.sensor_width=36;c.lens=36*D/(1080/110)
c.shift_y=(1130-1030)/1080;sc.camera=cam
r=sc.render;r.engine='CYCLES';r.resolution_x=2160;r.resolution_y=4120;r.resolution_percentage=SC;r.film_transparent=True;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.filepath=OUT
sc.cycles.samples=SMP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.cycles.device='CPU';sc.view_settings.view_transform='Standard'
bpy.ops.render.render(write_still=True)
