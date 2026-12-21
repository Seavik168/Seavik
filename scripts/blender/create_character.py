"""Build Spider-Man in Blender 4.5. Run with bpy and numpy, or blender -b -t 1 -P this_file.
Artist units here are centimetres, +Y up, +Z facing the camera. Export in metres.
"""
from math import sin, cos, pi, exp
from pathlib import Path
import json
import subprocess
import tempfile
import sys

import bpy
from mathutils import Quaternion, Vector
import numpy as np

PROJECT = Path(__file__).resolve().parents[2]
OUT = PROJECT / "public/models/character.glb"
mobile = '--mobile' in sys.argv
if mobile:
    OUT = OUT.with_name("character-mobile.glb")
bpy.ops.wm.read_factory_settings(use_empty=True)


def xyz(p):
    x, y, z = p
    return Vector((x, -z, y)) * .01


def smooth(x):
    x = max(0, min(1, x))
    return x*x*(3-2*x)


def bell(x):
    return exp(-x*x)


# Store longitudinal skin envelopes independently of tessellation.
def blend(value, keys):
    if value <= keys[0][0]:
        return {keys[0][1]: 1}
    for (a, left), (b, right) in zip(keys, keys[1:]):
        if value <= b:
            t = smooth((value-a)/(b-a))
            return {left: 1-t, right: t}
    return {keys[-1][1]: 1}


def add_influence(weights, bone, amount):
    return {**{k: v*(1-amount) for k, v in weights.items()}, bone: amount}


# Garment dyes, linearized below before writing glTF vertex colors.
INK = '11182c'
NAVY = '153267'
SLATE = '194990'
RED = 'c41a2d'
FLAME = 'e52632'
RUST = '991229'
RUBBER = '100e19'


def fabric_maps():
    """Bake the reference's webbing into the weave, with separate UV regions
    for the mask, torso, gauntlets and plain stretch panels."""
    width,height = (768,384) if mobile else (1280,640)
    y,x = np.mgrid[0:height,0:width]
    u,v = (x+.5)/width, (y+.5)/height
    def threads(x,y):
        # Curved connecting threads between radial spokes.
        f = x-np.floor(x)
        d = y-.29*4*f*(1-f)
        return np.minimum(np.abs(x-np.round(x)),np.abs(d-np.round(d)))
    # Polar coordinates about the bridge of the mask. Equal surface distances
    # keep the ribs the same width around the cheeks and over the crown.
    az = (u-.25)/.496*2*pi
    lat = (v-.5)*pi
    hx,hy = np.cos(lat)*np.sin(az),np.sin(lat)
    spoke = np.arctan2(hy,hx)*6/pi
    rad = np.arccos(np.clip(np.cos(lat)*np.cos(az),-1,1))
    arc = rad*9/pi
    f = spoke-np.floor(spoke)
    arc += .22*4*f*(1-f)*np.sin(rad)
    mask = np.minimum(np.abs(arc-np.round(arc)),
                      np.abs(spoke-np.round(spoke))*np.maximum(.26,1.5*np.sin(rad)))
    chest = threads((u-.64)/.276*14,v*10)
    arms = threads((u-.782)/.1535*7,v*11)
    dist = np.select([u<.50, u<.78, u<.9375],[mask,chest,arms],1.)
    thread = np.exp(-(dist/.037)**2)
    # Black chest insignia. Coordinates follow the cylindrical torso UV.
    X,Y = np.abs((u-.64)/.276*111), v*80-46
    badge = np.maximum(1-(X/2.23)**2-((Y+1.3)/4.55)**2,1-(X/1.65)**2-((Y-3.1)/1.9)**2)
    for leg in [[(1,2),(5.8,5.8),(5,10)],[(1,1),(7.6,3.6),(9.6,8.4)],
                [(1,-.3),(7.9,-1.3),(10,-6.7)],[(1,-1),(5.4,-4.1),(5.6,-10)]]:
        for j,((a,b),(c,d)) in enumerate(zip(leg,leg[1:])):
            t = np.clip(((X-a)*(c-a)+(Y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1)
            badge = np.maximum(badge, (1.07-.43*(j+t))-np.hypot(X-a-(c-a)*t,Y-b-(d-b)*t))
    badge = np.clip(badge*6+.45,0,1)
    grain = np.cos(x*pi/2)*np.sin(y*pi/2)*.26 + np.cos((x-y)*pi/4)*.13
    relief = grain + thread*1.52 + badge*2.3
    dx,dy = [(np.roll(relief,1,axis=i)-np.roll(relief,-1,axis=i))*.14 for i in (1,0)]
    norm = np.sqrt(1+dx*dx+dy*dy)
    white = np.ones_like(norm)
    def image(name, channels, data=True):
        tex = bpy.data.images.new(name,width,height,alpha=False,is_data=data)
        tex.pixels.foreach_set(np.clip(np.stack([*channels,white],-1),0,1).astype('f').ravel())
        tex.pack()
        return tex
    dye = (.962 + grain*.13)*(1-.59*thread)*(1-.982*badge)
    return (image('Web silk',[dye,dye,dye+.18*thread],False),
            image('Raised threads',[(1+q/norm)*.5 for q in (dx,dy,white)]),
            image('Woven ORM',[.98-.14*thread,.64-.22*thread+.04*grain,white*0]))


def surface(name, visor=False):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get('Principled BSDF')
    if visor:
        shader.inputs['Roughness'].default_value = .29
        shader.inputs['Metallic'].default_value = .06
        return mat

    def sample(im, x, y):
        n = nodes.new('ShaderNodeTexImage')
        n.location = (x, y)
        n.image = im
        return n.outputs['Color']

    base, normal, orm = fabric_maps()
    links.new(sample(base, -680, 620), shader.inputs['Base Color'])
    bump = nodes.new('ShaderNodeNormalMap')
    bump.location = (-350, -400)
    links.new(sample(normal, -700, -400), bump.inputs['Color'])
    links.new(bump.outputs['Normal'], shader.inputs['Normal'])
    separate = nodes.new('ShaderNodeSeparateColor')
    separate.location = (-400, 100)
    links.new(sample(orm, -750, 170), separate.inputs[0])
    links.new(separate.outputs[1], shader.inputs['Roughness'])
    links.new(separate.outputs[2], shader.inputs['Metallic'])
    settings = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    settings.interface.new_socket(name='Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    output = nodes.new('ShaderNodeGroup')
    output.node_tree = settings
    output.location = (-100, 330)
    links.new(separate.outputs[0], output.inputs[0])
    return mat


vertices, weights, faces, uvs, dyes, materials = [], [], [], [], [], []
joints = {}
smile = {}


def joint(name, parent, head, tail):
    joints[name] = (parent, xyz(head), xyz(tail))


def vertex(p, skin):
    vertices.append(xyz(p))
    w = {k: v for k, v in skin.items() if v > .001}
    assert 0 < len(w) <= 4
    weights.append({k: v/sum(w.values()) for k, v in w.items()})
    return len(vertices)-1


def face(ids, coords, color, mat=0):
    faces.append(ids)
    uvs.extend(coords)
    dyes.extend([color]*len(ids) if isinstance(color, str) else color)
    materials.append(mat)


def interpolate(rows, i, t):
    a, b, c, d = rows[max(0, i-1)], rows[i], rows[i+1], rows[min(i+2, len(rows)-1)]
    return [v + .5*t*((w-u)+t*((2*u-5*v+4*w-z)+t*(3*(v-w)+z-u)))
            for u, v, w, z in zip(a, b, c, d)]


def loft(rows, n, shape, skin, dye, steps=2, panel=None):
    """Wrapped quad strips with a single rear UV seam. Rows ordered foot to crown."""
    if mobile:
        n = {48:32,32:20,28:16,10:8}[n]
        if panel == 'torso': steps = 2
    rings, mask_v = [], {}
    for i in range((len(rows)-1)*steps+1):
        row = interpolate(rows, i//steps, (i%steps)/steps) if i < (len(rows)-1)*steps else rows[-1]
        ring = []
        for k in range(n):
            a = (k/n-.5)*2*pi
            p = shape(row, a)
            ring.append(vertex(p, skin(p, a, row)))
            if panel == 'mask':
                mask_v[ring[-1]] = .5+row[0]/pi
        rings.append(ring)
    for lower, upper in zip(rings,rings[1:]):
        for k in range(n):
            h = (k+1) % n
            ids = [lower[k], lower[h], upper[h], upper[k]]
            center = sum((vertices[j] for j in ids), Vector())*25
            color = dye(center.x, center.z, -center.y, ((k+.5)/n-.5)*2*pi)
            if color in (RED,FLAME,RUST) and panel != 'glove':
                start,span = {'torso':(.5,.28),'mask':(0,.5)}.get(panel,(.78,.1575))
                u,nu = [start + .002 + (span-.004)*i/n for i in (k,k+1)]
            else:
                u,nu = [.94+.057*i/n for i in (k,k+1)]
            origin,length = {'torso':(84,80)}.get(panel,(0,76))
            coords = [(q, (vertices[idx].z*100-origin)/length) for q,idx in zip((u,nu,nu,u),ids)]
            if panel == 'mask':
                coords = [(q, mask_v[idx]) for q,idx in zip((u,nu,nu,u),ids)]
            face(ids,coords,color)
    for ring, reverse in ((rings[0], True), (rings[-1], False)):
        ids = ring[::-1] if reverse else ring
        p = sum((vertices[j] for j in ids), Vector())/n
        mid = vertex((100*p.x, 100*p.z, -100*p.y), weights[ids[0]])
        for i, j in zip(ids, ids[1:]+ids[:1]):
            face([i, j, mid], [(.969+vertices[k].x*.05, vertices[k].y/.24) for k in (i,j,mid)],
                 dye(100*p.x, 100*p.z, -100*p.y, pi))


def body():
    spine = [('Root',0),('Pelvis',94),('Spine_01',103),('Spine_02',111),
             ('Spine_03',119),('Chest',128),('UpperChest',138),('Neck',147),('Head',154)]
    parent = None
    for (name, y), (_, end) in zip(spine, spine[1:]+[('',212)]):
        joint(name, parent, (0,y,0), (0,end,0))
        parent = name

    def anatomy(row, a):
        y, rx, rz, offset = row
        front = max(0, cos(a))
        x = rx*sin(a)
        # Smooth ribcage with a soft taper into the belt and rounded hips.
        z = offset + rz*cos(a) + front*(.86*bell((y-135)/6)*bell((abs(x)-8)/7)
                                      + .43*bell((y-116)/9) - .21*bell(x/2))
        return (x*(1.07+.15*bell((y-110)/13)), y, z*1.17)

    def jersey(x,y,z,a):
        if y<98: return NAVY
        if y<104: return RED
        if y>145: return RUST
        if y>126 or abs(a)<.62: return FLAME
        return NAVY if abs(a)>1.25 else SLATE

    def core(p,a,r):
        w = blend(p[1], [(94,'Pelvis'), (107,'Spine_01'), (115,'Spine_02'), (123,'Spine_03'),
                         (133,'Chest'), (145,'UpperChest'), (155,'Neck')])
        return add_influence(w, 'Clavicle_'+('L' if p[0]>0 else 'R'), smooth((abs(p[0])-9)/8)*smooth((p[1]-134)/10)*.88)

    loft([(84,4,4,0),(86,10,8,-1),(90,14.5,11,-1.1),(95,16,11.5,-1),(99,15.7,10.8,-.6),
          (100,16,11.3,-.6),(103.6,15.6,10.8,-.4),(104.3,14.5,10,0),(110,13.7,9.9,0),
          (117,14.6,10.4,.1),(123,16.5,11,0),(129,18,11.3,0),(132,18.6,11.6,0),
          (136,19.2,11.8,0),(140,19.8,11,0),(144,20,9.4,0),(148,19.4,8.8,-.6),
          (151,12.8,7.6,-.4),(153.1,7.8,6.5,0),(154,6.4,6,0),(159,6.2,6.1,.6),(162,5,5,1)],
         48, anatomy, core, jersey, 3, panel="torso")
    mask()


def mask():
    """Rounded cloth hood and two compound lenses, all rigid to the head."""
    head = lambda *_: {'Head':1}
    cy, ry = 180, 33.5

    def profile(v):
        # A fuller brow, flattened cheeks and a slightly narrower chin.
        lat = max(.00001,1-v*v)
        return 40.6*lat**.41*(1+.047*v), 34.2*lat**.43, 1.7-v*1.85

    def hood(row, angle):
        v = sin(row[0])
        w, d, z = profile(v)
        return w*sin(angle), cy+ry*v, z+d*cos(angle)

    rows = 34 if mobile else 54
    angles = [(-pi/2+.014+(pi-.028)*i/rows,) for i in range(rows+1)]
    loft(angles,48,hood,head,lambda *_:FLAME,1,panel='mask')

    # Trace the gasket in projection, then evaluate each vertex on the hood.
    # The outer edge is buried in the cloth and the inner lip catches the key.
    outline = [(1.36,-2.4),(3.2,7.9),(9.3,15.2),(19.5,19.2),
               (28.5,20.9),(33.1,18.6),(37.4,9.2),(37.7,-1.4),
               (34.1,-10.5),(27.3,-17.6),(17.4,-20.4),(9.5,-19.1),(3.8,-13.2)]
    contour = [outline[-1],*outline,*outline[:2]]
    segments = len(outline)*(3 if mobile else 6)
    # radius, distance above cloth, material tint
    trims = [(1,-.82,'240d1b'),(.995,.12,'0e0a17'),(.978,.86,'10162a'),
             (.945,1.22,'060819'),(.87,1.33,'060819'),(.852,1.26,'182336'),
             (.83,1.02,'060817'),(.818,1.18,'8192a7')]
    cx, dy = 19.6, -.45
    for side in (-1,1):
        def on_hood(x, y, h):
            w,d,z = profile(y/ry)
            depth = z+d*(max(.001,1-(x/w)**2))**.5
            return side*x,cy+y,depth+h
        def glass(x, y, h):
            idx = vertex(on_hood(x,y,h),head())
            # Lift the bottom edges of the eyepieces into a friendly arc.
            # Solve depth again so the frames follow the curved fabric.
            lid = y*.60+7-9*((x-cx)/19)**2
            smile[idx] = xyz(on_hood(x,lid,h))
            return idx
        loops,shades = [],[]
        count = 7 if mobile else 12
        pearl = [(.805*(1-i/count),1.47+2.2*(1-(1-i/count)**2),None) for i in range(count)]
        for radius, relief, tint in trims + pearl:
            ring = []
            for i in range(segments):
                t = i*len(outline)/segments
                px, py = interpolate(contour,1+int(t),t%1)
                x, y = cx+(px-cx)*radius,dy+(py-dy)*radius
                idx = glass(x,y,relief)
                # Cool falloff inside the pearl-white lens, especially at the
                # beveled perimeter. Preserve the highlight under warm lights.
                if tint is None:
                    fade = (radius/.81)**4
                    value = 1-.15*fade-.046*max(0,-y/18)
                    color = bytes([int(249*value),int(253*value),int(255*(.5+.5*value))]).hex()
                else:
                    color = tint
                shades.append(color)
                ring.append(idx)
            loops.append(ring)
        center = glass(cx,dy,3.67)
        shades.append('f9fdff')
        for i in range(segments):
            j = (i+1)%segments
            for k,ring in enumerate(loops):
                ids = [ring[i],ring[j]]
                ids += [center] if k==len(loops)-1 else [loops[k+1][j],loops[k+1][i]]
                if side==1: ids.reverse()
                face(ids,[(vertices[q].x,vertices[q].z) for q in ids],
                     [shades[q-loops[0][0]] for q in ids],1)


def arm(s, side):
    x = s*22.6
    suffix = '_'+side
    def bone(name, parent, y, end):
        joint(name+suffix, parent+suffix, (x,y,0), (x,end,0))
    joint('Clavicle'+suffix, 'UpperChest', (s*4,145,0), (s*18,146,0))
    joint('Shoulder'+suffix, 'Clavicle'+suffix, (s*18,146,0), (x,146,0))
    bone('UpperArm','Shoulder',146,115)
    bone('UpperArmTwist','UpperArm',132,115)
    bone('Elbow','UpperArm',115,111)
    bone('Forearm','UpperArm',115,88)
    bone('ForearmTwist','Forearm',102,88)
    bone('Hand','Forearm',88,79)
    keys = [(84,'Hand'),(91,'ForearmTwist'),(108,'Forearm'),(115,'Elbow'),
            (122,'UpperArmTwist'),(136,'UpperArm'),(148,'Shoulder')]
    def skin(p,a,r):
        w = blend(min(136,p[1]),[(y,n+suffix) for y,n in keys])
        return add_influence(w,'Shoulder'+suffix,.06*smooth((p[1]-139)/11))
    def sleeve(px,y,z,a):
        if y<82: return RUST
        if y<108: return RED if z<0 else FLAME
        if y<110: return INK
        if y>132 or s*sin(a)>.79: return FLAME
        return NAVY
    def shape(r,a):
        y,w,d,offset = r
        fullness = 1.46-.25*smooth((y-120)/20)
        return (x+sin(a)*w*fullness, y, offset+cos(a)*d*fullness)
    loft([(78,3.6,1.4,0),(79.2,4.35,1.72,0),(82,4.45,2.2,0),(85,3.9,2.3,0),
          (87,3.15,2.5,0),(88,3.1,2.5,0),(89,3.52,2.96,0),(91,3.45,3,0),
          (96,3.75,3.5,.25),(102,4.75,4.7,.7),(106,5,5,.6),(109,4.84,4.68,.4),
          (112,4.25,4.34,0),(114,4.15,4.45,-.52),(115,4.12,4.62,-.62),
          (116.5,4.2,4.65,-.55),(119,4.29,4.67,-.15),(124,5.1,5.6,.3),
          (129,5.66,6,.32),(134,5.72,5.9,0),(136,5.96,6.12,0),(140,6.48,6.74,0),
          (145,6.7,7.1,0),(148,6.47,6.45,0),(151,4.2,4.68,0),(152.3,1.7,2.1,0)],
         28,shape,skin,sleeve)

    for k,(name,length) in enumerate(zip(['Index','Middle','Ring','Pinky','Thumb'],[8,8.65,8.1,6.55,6.9])):
        thumb = k == 4
        base = 83.6 if thumb else (79.7 if k==3 else 79.3)
        fx = x + s*(5.06 if thumb else (1.5-k)*2.89)
        def finger(t):
            return (fx+s*t*(.53 if thumb else (1.5-k)*.035),base-t, t*.27 if thumb else .12)
        parts = [0,.45*length,.75*length,length]
        parent = 'Hand'+suffix
        links = []
        for i, (a,b) in enumerate(zip(parts,parts[1:])):
            label = name+f'_{i+1:02d}'+suffix
            joint(label, parent, finger(a), finger(b))
            links.append(((a+b)*.5, label))
            parent = label
        def point(r,a):
            px,y,z = finger(-r[0])
            radius = r[1]*1.48*(1.1 if thumb else (.90 if k==3 else 1))
            return (px+radius*sin(a), y, z+1.11*radius*cos(a))
        loft([(-length*t,w) for t,w in [(1,.35),(.96,.74),(.88,.81),(.75,.87),
              (.63,.86),(.46,.97),(.33,.93),(.12,1.01),(0,1.04),(-.11,.84)]],10,point,
             lambda p,a,r: blend(-r[0],[(-.65,'Hand'+suffix),(.76,links[0][1]),*links[1:]]),
             lambda px,y,z,a: RED if z<0 else FLAME, 1, panel="glove")


def leg(s,side):
    x = 9.85*s
    suffix = '_'+side
    joint('Thigh'+suffix,'Pelvis',(x,94,0),(x,50,0))
    joint('ThighTwist'+suffix,'Thigh'+suffix,(x,73,0),(x,50,0))
    joint('Knee'+suffix,'Thigh'+suffix,(x,50,0),(x,44,0))
    joint('Shin'+suffix,'Thigh'+suffix,(x,50,0),(x,8.5,0))
    joint('Foot'+suffix,'Shin'+suffix,(x,8.5,0),(x,4,12))
    joint('Toe'+suffix,'Foot'+suffix,(x,4,12),(x,3,19))
    keys = [(7,'Foot'),(13,'Shin'),(42,'Shin'),(50,'Knee'),(58,'ThighTwist'),
            (71,'ThighTwist'),(86,'Thigh'),(101,'Thigh')]
    def skin(p,a,r):
        if p[1] < 9:
            return blend(p[2],[(8,'Foot'+suffix),(16,'Toe'+suffix)])
        w = blend(p[1],[(y,n+suffix) for y,n in keys])
        return add_influence(w,'Pelvis',smooth((p[1]-89)/13)*.62)

    def pants(px,y,z,a):
        if y<2.15: return RUBBER
        if y<30: return RED if cos(a)<.1 else FLAME
        if y<32: return INK
        return SLATE if cos(a)>.2 else NAVY

    def shape(r,a):
        y,w,d,offset = r
        ridge = .65*bell((y-51)/3.8)*max(cos(a),0)**4
        fullness = 1.75-.26*smooth((y-26)/23)-.29*smooth((y-54)/27)
        depth = 1.28+.22*smooth((y-6)/16)-.26*smooth((y-51)/30)
        return (x+sin(a)*w*fullness, y, offset+cos(a)*d*depth+ridge)
    loft([(0,3.85,10.6,6.2),(.6,4.96,11.7,6.35),(2,5.31,11.8,6.4),
          (2.86,5.4,11.8,6.4),(4.8,5.42,11.51,6.31),(6,5.16,11.34,6.19),
          (7.3,4.89,9.34,4),(8.5,4.5,7.36,2.1),(11,4.12,5.28,0),
          (15,3.89,4.23,0),(20,4.36,4.68,-.54),(25,5.22,5.65,-1),
          (27,5.62,6.28,-1.28),(30.4,6,6.8,-1.59),(31.3,5.83,6.7,-1.55),
          (36,6.34,7.1,-1.56),(41,5.94,6.32,-.63),(46,5.58,5.9,.34),
          (48,5.98,6.1,.53),(50,6.17,6.28,.5),(52,6.17,6.22,.6),(55,6.2,6.41,.6),
          (60,6.66,7,.72),(66,7.14,7.93,.87),(73,8.18,9.44,.54),(76,8.55,9.84,.52),
          (78,8.76,10.2,.36),(84,8.85,10.44,-.48),(90,8.68,10.46,-1.4),
          (94,8.36,10.26,-1.3),(97,7.57,8.54,-1.1),(100,5.31,6,-1),(101,3,4,-1)],
         32,shape,skin,pants)


def fit_miniature():
    """Shorten the two leg segments and ribcage without scaling the shoes,
    head, articulated fingers or joint matrices. Refit the bind skeleton too."""
    def fit(p, kind):
        y = p.z
        if kind == 'leg' and y < .94:
            if y > .50:
                p.z = .43+(y-.50)*.38/.44
            elif y > .085:
                p.z = .085+(y-.085)*.345/.415
        elif kind == 'upper':
            p.z -= .17
        else:
            p.z -= .13+.04*smooth((y-.94)/.49)

    def section(name):
        if name.startswith(('Thigh','Shin','Knee','Foot','Toe')): return 'leg'
        if name.endswith(('_L','_R')) or name in ('Head','Neck'): return 'upper'
        return 'core'

    for i,p in enumerate(vertices):
        fit(p,section(next(iter(weights[i]))))
    for p in smile.values():
        fit(p,'upper')
    for name,(_,a,b) in joints.items():
        if name != 'Root': fit(a,section(name))
        fit(b,section(name))


def studio_preview(actor, mesh, preview):
    """Key the web loop on the original rig with a camera and studio lights."""
    frames = preview['frames']
    scene = bpy.context.scene
    scene.render.fps = 60
    scene.frame_start,scene.frame_end = 1,240
    scene.render.resolution_x = scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.world = bpy.data.worlds.new("Indigo")
    scene.world.color = (.048,.056,.105)
    def v(p):
        return Vector((p[0],-p[2],p[1]))
    def q(p):
        return Quaternion((p[3],p[0],-p[2],p[1])).normalized()

    # Key the strand independently so its top stays fixed over the character.
    silk = bpy.data.curves.new("Silk","CURVE")
    silk.dimensions = '3D'
    silk.bevel_depth = .007
    silk.bevel_resolution = 3
    thread = bpy.data.objects.new("Web",silk)
    scene.collection.objects.link(thread)
    line = silk.splines.new('POLY')
    line.points.add(1)
    line.points[1].co = (0,-.34,1.74,1)
    silk.materials.append(bpy.data.materials.new("Moonlight"))
    actor.rotation_mode = 'QUATERNION'
    pose = actor.pose.bones
    rest = {b.name:b.matrix_local.to_quaternion() for b in actor.data.bones}
    smile_key = mesh.shape_keys.key_blocks["Smile"]
    previous = {}
    for index,frame in enumerate(frames):
        f = 1 + 240*index/(len(frames)-1)
        actor.location = v(frame['position'])
        actor.rotation_quaternion = q(frame['rotation'])
        actor.keyframe_insert('location',frame=f)
        actor.keyframe_insert('rotation_quaternion',frame=f)
        line.points[0].co = (*v(frame['hand']),1)
        line.points[0].keyframe_insert('co',frame=f)
        smile_key.value = frame['smile']
        smile_key.keyframe_insert('value',frame=f)
        rotations = {name:q(data) for name,data in frame['bones'].items()}
        for name,world in rotations.items():
            b = pose[name]
            delta = rotations[b.parent.name].inverted() @ world if b.parent else world
            local = rest[name].inverted() @ delta @ rest[name]
            if name in previous and local.dot(previous[name]) < 0:
                local.negate()
            previous[name] = local
            b.rotation_quaternion = local
            b.keyframe_insert("rotation_quaternion",frame=f,group=name)
    for index in (0,24,48,72,96):
        scene.frame_set(1+int(240*index/(len(frames)-1)))
        actual = actor.matrix_world @ pose['Head'].head
        assert (actual-v(frames[index]['head'])).length < .001, 'Blender pose transfer failed'
    scene.frame_set(1)
    camera = bpy.data.cameras.new('Square')
    camera.type = 'ORTHO'
    camera.ortho_scale = preview['studioWidth']
    scene.camera = bpy.data.objects.new("Close-up",camera)
    scene.collection.objects.link(scene.camera)
    scene.camera.location = (0,-5,0)
    scene.camera.rotation_euler.x = pi/2
    for name,pos,color,power in [
        ('Key',(-3,-3,4),(1,.89,.82),375),('Fill',(3,-3,1),(.66,.8,1),185),
        ('Rim',(3,2,2),(.48,.72,1),490),('Amber',(-1,1,-3),(1,.32,.09),335)]:
        lamp = bpy.data.lights.new(name,'AREA')
        lamp.energy,lamp.color,lamp.size = power,color,3
        light = bpy.data.objects.new(name,lamp)
        scene.collection.objects.link(light)
        light.location = pos
        light.rotation_euler = (-light.location).to_track_quat('-Z','Y').to_euler()
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                view = area.spaces.active
                view.region_3d.view_perspective = 'CAMERA'
                view.overlay.show_overlays = False
                view.shading.type = 'MATERIAL'


def save_source(mesh):
    """Pack the authoring rig with the same dye layer as the exported mesh."""
    for mat in mesh.materials:
        tree = mat.node_tree
        shader = tree.nodes.get('Principled BSDF')
        base = shader.inputs['Base Color']
        color = tree.nodes.new('ShaderNodeVertexColor')
        color.layer_name = 'Dye'
        color.location = (-670, 900)
        if base.is_linked:
            mix = tree.nodes.new('ShaderNodeMixRGB')
            mix.location = (-250, 650)
            mix.blend_type = 'MULTIPLY'
            mix.inputs[0].default_value = 1
            tree.links.new(base.links[0].from_socket, mix.inputs[1])
            tree.links.new(color.outputs[0], mix.inputs[2])
            tree.links.new(mix.outputs[0], base)
        else:
            tree.links.new(color.outputs[0], base)
    path = PROJECT / 'output/web-hero/Spider-Man.blend'
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True)


def build():
    body()
    for s,side in [(1,'L'),(-1,'R')]:
        arm(s, side)
        leg(s, side)
    fit_miniature()
    rig = bpy.data.armatures.new('Spider-Man')
    obj = bpy.data.objects.new('Spider-Man',rig)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT')
    for name,(parent,head,tail) in joints.items():
        b = rig.edit_bones.new(name)
        b.head,b.tail = head,tail
        b.align_roll(Vector((0,-1,0)) if abs((tail-head).normalized().y)<.95 else Vector((0,0,1)))
        if parent:
            b.parent = rig.edit_bones[parent]
    # Non-deforming handles for manual posing in the Blender source.
    for limb in ('Hand_L','Hand_R','Foot_L','Foot_R'):
        ctrl = rig.edit_bones.new('CTRL_'+limb)
        ctrl.head = joints[limb][1]
        ctrl.tail = ctrl.head+Vector((0,-.11,0))
        ctrl.use_deform = False
    bpy.ops.object.mode_set(mode='OBJECT')
    for limb in ('Hand_L','Hand_R','Foot_L','Foot_R'):
        ik = obj.pose.bones[limb].parent.constraints.new('IK')
        ik.target,ik.subtarget,ik.chain_count = obj,'CTRL_'+limb,2
        ik.use_stretch,ik.influence = False,0
    mesh = bpy.data.meshes.new('Web suit')
    mesh.from_pydata(vertices,[],faces)
    assert not mesh.validate()
    mesh.update()
    mesh.materials.append(surface('Crimson webbing and cobalt'))
    mesh.materials.append(surface('Pearl optics', True))
    for p,m in zip(mesh.polygons,materials):
        p.use_smooth = True
        p.material_index = m
    uv = mesh.uv_layers.new(name='Twill')
    uv.data.foreach_set('uv',np.array(uvs,dtype='f').ravel())
    colors = mesh.color_attributes.new('Dye','BYTE_COLOR','CORNER')
    palette = {d:[v/255 for v in bytes.fromhex(d)]+[1] for d in set(dyes)}
    colors.data.foreach_set('color_srgb', np.array([palette[d] for d in dyes],dtype='f').ravel())
    suit = bpy.data.objects.new('Web suit',mesh)
    bpy.context.collection.objects.link(suit)
    suit.parent = obj
    suit.shape_key_add(name='Basis')
    smile_key = suit.shape_key_add(name='Smile')
    for idx, point in smile.items():
        smile_key.data[idx].co = point
    groups = {name:suit.vertex_groups.new(name=name) for name in joints}
    for i,w in enumerate(weights):
        for name,value in w.items():
            groups[name].add([i],value,'REPLACE')
    suit.modifiers.new('Deform','ARMATURE').object = obj
    print(len(vertices),'vertices,',sum(len(f)-2 for f in faces),'triangles,',len(joints),'bones')
    OUT.parent.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp)/'bind.glb'
        bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True,
            export_animations=False,export_def_bones=True,export_leaf_bone=False,
            export_armature_object_remove=True,export_tangents=True,
            export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,
            export_influence_nb=4)
        command = ['node',str(PROJECT/'scripts/blender/bake.mjs'),str(path),str(OUT)]
        frames = Path(tmp)/'preview.json'
        if '--source' in sys.argv: command.append(str(frames))
        subprocess.run(command,check=True)
        if '--source' in sys.argv:
            studio_preview(obj,mesh,json.loads(frames.read_text()))
            save_source(mesh)


if __name__ == '__main__':
    build()
