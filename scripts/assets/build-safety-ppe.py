"""Build the Safety-6 student/equipment assets with Blender 5.2 (no add-ons).
Run: blender -b --factory-startup --python-exit-code 1 --python scripts/assets/build-safety-ppe.py
Source: CC0 Innerscene / MakeHuman asset; download/provenance in docs/SAFETY_3D_VIEWER.md.
Only exports the clothed head/hands presentation, not the source's hidden full body.
"""
import bpy,bmesh,math,json,hashlib
from pathlib import Path
from mathutils import Vector,Matrix
ROOT=Path(__file__).resolve().parents[2]
SOURCE=ROOT/'artifacts/ppe-source-researcher.glb'
OUT=ROOT/'public/models/safety';OUT.mkdir(parents=True,exist_ok=True)
(ROOT/'output/playwright').mkdir(parents=True,exist_ok=True)
EXPECTED='2c94ed6012cb8f1a4feae60dcc31dcb035314e7094bdb4ef7ce350f3fd42018c'
if hashlib.sha256(SOURCE.read_bytes()).hexdigest()!=EXPECTED:raise RuntimeError('Source asset checksum changed; review the source before building.')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(SOURCE))
# Bake imported parent transforms once; all subsequent dimensions are in metres.
for ob in list(bpy.data.objects):
    if ob.type=='MESH':
        world=ob.matrix_world.copy();ob.parent=None;ob.matrix_world=Matrix.Identity(4);ob.data.transform(world)
for ob in list(bpy.data.objects):
    if ob.type!='MESH' or ob.name.startswith(('ID ','Staff ','Safety glasses','Safety lens','Hairline','teeth_base')):
        bpy.data.objects.remove(ob,do_unlink=True)

def material(name,color,roughness=.7,alpha=1):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,alpha);m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,alpha);bs.inputs['Roughness'].default_value=roughness;bs.inputs['Metallic'].default_value=0
    bs.inputs['Alpha'].default_value=alpha
    if alpha<1:m.surface_render_method='DITHERED'
    return m
coatmat=material('PPE | white cotton coat',(.88,.90,.93),.88)
navy=material('PPE | navy trousers',(.018,.035,.075),.9)
shoe=material('PPE | closed dark shoes',(.022,.029,.041),.58)
glove=material('PPE | activity-selected gloves',(.035,.22,.55),.55)
frame=material('PPE | splash-goggle frame',(.10,.25,.39),.38)
lens=material('PPE | clear splash shield',(.66,.85,.94),.16,.19)
hairmat=material('PPE | dark prepared hair',(.025,.017,.014),.82)
tie=material('PPE | fabric hair tie',(.016,.024,.035),.92)

def finish(ob,mat=None):
    if mat:
        ob.data.materials.clear();ob.data.materials.append(mat)
    for p in ob.data.polygons:p.use_smooth=True
    return ob

def subset(src,name,keep):
    ob=src.copy();ob.data=src.data.copy();bpy.context.collection.objects.link(ob);ob.name=name
    bm=bmesh.new();bm.from_mesh(ob.data)
    remove=[f for f in bm.faces if not keep(f.calc_center_median(),f.material_index)]
    bmesh.ops.delete(bm,geom=remove,context='FACES')
    loose=[v for v in bm.verts if not v.link_faces]
    if loose:bmesh.ops.delete(bm,geom=loose,context='VERTS')
    bm.to_mesh(ob.data);bm.free();ob.data.update();finish(ob)
    return ob

body=bpy.data.objects['Sam | anatomical body']
head=subset(body,'Student | head and neck',lambda v,m:v.z>1.50 or (v.z>1.44 and abs(v.x)<.10 and v.y>-.17))
left=finish(subset(body,'ppe_gloves_left',lambda v,m:v.x<-.20 and .66<v.z<1.09),glove)
right=finish(subset(body,'ppe_gloves_right',lambda v,m:v.y<-.285 and 1.13<v.z<1.50),glove)
bpy.data.objects.remove(body,do_unlink=True)
clothing=bpy.data.objects['male_casualsuit05']
coat_index=next(i for i,m in enumerate(clothing.data.materials) if m and m.name.endswith('top'))
coat=finish(subset(clothing,'ppe_coat',lambda v,m:m==coat_index),coatmat)
trousers=finish(subset(clothing,'Student | trousers',lambda v,m:m!=coat_index),navy)
bpy.data.objects.remove(clothing,do_unlink=True)
finish(bpy.data.objects['shoes01'],shoe).name='ppe_shoes'
finish(bpy.data.objects['short01'],hairmat).name='Student | prepared hair'

# A fitted, enclosing splash-goggle frame replaces the source's ordinary safety glasses.
def tube(name,points,radius,mat,closed=False):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=1;c.bevel_depth=radius;c.bevel_resolution=2
    s=c.splines.new('POLY');s.points.add(len(points)-1)
    for p,co in zip(s.points,points):p.co=(*co,1)
    s.use_cyclic_u=closed;o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False);return o
outline=[(-.081,-.198,1.68),(-.063,-.214,1.689),(.063,-.214,1.689),(.081,-.198,1.68),(.084,-.181,1.637),(.063,-.201,1.624),(.018,-.218,1.627),(0,-.226,1.644),(-.018,-.218,1.627),(-.063,-.201,1.624),(-.084,-.181,1.637)]
goggles=[]
goggles.append(tube('ppe_goggles_frame',outline,.0037,frame,True))
# Clear wraparound surface includes the sides, rather than two spectacle lenses.
verts=outline+[(x*.96,y+.035,z) for x,y,z in outline]
n=len(outline);faces=[tuple(range(n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
mesh=bpy.data.meshes.new('Splash shield');mesh.from_pydata(verts,[],faces);mesh.update()
o=bpy.data.objects.new('ppe_goggles_shield',mesh);bpy.context.collection.objects.link(o);finish(o,lens);goggles.append(o)
strap=[]
for i in range(48):
    a=2*math.pi*i/48;strap.append((.087*math.cos(a),-.065+.127*math.sin(a),1.659))
goggles.append(tube('ppe_goggles_strap',strap,.0055,frame,True))

# Prepared hair: a small tied bun, with an actual fabric ring visible from the back.
bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=(0,.083,1.714));bun=bpy.context.object;bun.name='Student | tied hair bun';bun.scale=(.041,.050,.043);finish(bun,hairmat)
bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=8,location=(0,.063,1.713),rotation=(math.pi/2,0,0),major_radius=.034,minor_radius=.005);hairtie=bpy.context.object;hairtie.name='ppe_hair_tie';finish(hairtie,tie)

# Curved strands give the tied bun a readable hair surface from the back.
for strand in range(14):
    theta=2*math.pi*strand/14
    points=[]
    for j in range(19):
        phi=math.pi*j/18
        points.append((.042*math.sin(phi)*math.cos(theta),.083+.051*math.cos(phi),1.714+.044*math.sin(phi)*math.sin(theta)))
    tube('Student | tied hair strand',points,.0008,hairmat)

# Merge the hair detail into one mesh for fewer draw calls.
bpy.ops.object.select_all(action='DESELECT')
for ob in list(bpy.data.objects):
    if ob.type=='MESH' and (ob.name.startswith('Student | tied hair strand') or ob==bun): ob.select_set(True)
bpy.context.view_layer.objects.active=bun;bpy.ops.object.join()

# Small fasteners follow the real coat surface, so they cannot float in front of it.
from mathutils.bvhtree import BVHTree
bvh=BVHTree.FromPolygons([v.co for v in coat.data.vertices],[tuple(p.vertices) for p in coat.data.polygons])
for z in [1.30,1.18,1.06,.94,.82]:
    hit,normal,_,_=bvh.ray_cast(Vector((0,-1,z)),Vector((0,1,0)))
    if hit:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,location=hit+Vector((0,-.002,0)))
        ob=bpy.context.object;ob.name='ppe_coat_button';ob.scale=(.005,.0025,.005);finish(ob,coatmat)

# Keep the body shape natural while making the face less texture-heavy at full-body display size.
for mat in head.data.materials:
    if not mat or not mat.use_nodes:continue
    bs=mat.node_tree.nodes.get('Principled BSDF')
    if bs and bs.inputs['Base Color'].is_linked:
        old=bs.inputs['Base Color'].links[0].from_socket
        mix=mat.node_tree.nodes.new('ShaderNodeMixRGB');mix.inputs[0].default_value=.16;mix.inputs[2].default_value=(.58,.39,.27,1)
        mat.node_tree.links.new(old,mix.inputs[1]);mat.node_tree.links.new(mix.outputs[0],bs.inputs['Base Color'])

student=[o for o in bpy.data.objects if o.type=='MESH']
# Remove unused texture detail and keep image sizes bounded. Existing alpha maps stay PNG.
for img in bpy.data.images:
    if img.size[0] and img.size[1] and max(img.size)>512:
        scale=512/max(img.size);img.scale(max(1,round(img.size[0]*scale)),max(1,round(img.size[1]*scale)));img.pack()
for ob in student:
    if len(ob.data.polygons)>6000:
        bpy.context.view_layer.objects.active=ob
        mod=ob.modifiers.new('Mobile mesh reduction','DECIMATE');mod.ratio=.45 if ob==head else .64;bpy.ops.object.modifier_apply(modifier=mod.name)
    ob['asset_role']='illustrative PPE teaching model; not certified protective equipment'

# Equipment display uses the same garment, glove, shoe and goggle geometry as the student.
def copy_mesh(ob,name):
    result=ob.copy();result.data=ob.data.copy();bpy.context.collection.objects.link(result);result.name=name
    return result

def move_group(objects,center,scale=1):
    points=[o.matrix_world@Vector(v) for o in objects for v in o.bound_box]
    lo=Vector([min(p[i] for p in points) for i in range(3)]);hi=Vector([max(p[i] for p in points) for i in range(3)])
    pivot=(lo+hi)*.5
    for ob in objects:
        world=ob.matrix_world.copy();ob.parent=None;ob.matrix_world=Matrix.Identity(4);ob.data.transform(Matrix.Translation(Vector(center))@Matrix.Scale(scale,4)@Matrix.Translation(-pivot)@world)
    return objects
gear=[]
c=copy_mesh(coat,'ppe_coat_display');gear+=move_group([c],(-.37,0,1.13),.85)
g=copy_mesh(bpy.data.objects['ppe_shoes'],'ppe_shoes_display');gear+=move_group([g],(-.35,-.015,.36),1.2)
for index,ob in enumerate([left,right]):
    g=copy_mesh(ob,f'ppe_gloves_display_{index}')
    gear+=move_group([g],(.32+index*.20,-.03,.91),1.25)
group=[copy_mesh(g,'ppe_goggles_display_'+str(i)) for i,g in enumerate(goggles)];gear+=move_group(group,(.43,0,1.49),1.65)
g=copy_mesh(hairtie,'ppe_hair_tie_display');gear+=move_group([g],(.42,-.02,.42),2.2)

# Export only selected teaching geometry; never export the original hidden body or a camera.
report={}
for label,objects in [('student',student),('equipment',gear)]:
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:ob.select_set(True)
    path=OUT/f'ppe-{label}.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_animations=False,export_yup=True,export_image_format='AUTO',export_copyright='Adapted from CC0 Innerscene / MakeHuman assets; project-authored PPE additions. Source provenance: NOTICE.md.')
    report[label]={'bytes':path.stat().st_size,'triangles':sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in objects),'meshes':len(objects)}

# Save editable sources without bundling the large original download into the website.
if hasattr(bpy.context.preferences.filepaths, 'file_preview_type'): bpy.context.preferences.filepaths.file_preview_type='NONE'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'artifacts/safety-ppe-prepared.blend'))
scene=bpy.context.scene;scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=720;scene.render.resolution_y=900;scene.render.resolution_percentage=100;scene.render.film_transparent=True;scene.render.image_settings.color_mode='RGBA'
scene.world=bpy.data.worlds.new('PPE studio');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.78,.85,.92,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.7
for name,loc,power,size in [('Key',(-3,-4,5),360,4),('Fill',(3,-1,3),190,3),('Rim',(0,3,4),260,3)]:
    bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.name=name;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.rotation_euler=(Vector((0,0,.95))-l.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(1.2,-5,1.65));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,.93))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=2.25;scene.camera=cam
for label,objects in [('student',student),('equipment',gear)]:
    for ob in student+gear:ob.hide_render=ob not in objects
    scene.render.filepath=str(ROOT/f'output/playwright/ppe-{label}-front.png');bpy.ops.render.render(write_still=True)
# A back view verifies the strap, coat and tied hair rather than relying on a front-only image.
for ob in student+gear:ob.hide_render=ob not in student
cam.location=(1.2,5,1.65);cam.rotation_euler=(Vector((0,0,.93))-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.filepath=str(ROOT/'output/playwright/ppe-student-back.png');bpy.ops.render.render(write_still=True)
report['source_sha256']=EXPECTED
(ROOT/'artifacts/ppe-build-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
