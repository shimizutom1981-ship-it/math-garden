"""A second renderer, using the imported glTF materials and a simple studio floor."""
import json
import struct
import math
import os
import sys
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
letter = args[0] if args else "C"
yaw = int(args[1]) if len(args)>1 else 12
size = int(args[2]) if len(args)>2 else 1200
samples = int(args[3]) if len(args)>3 else 32
assert letter in ("A", "B", "C")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
asset = ROOT / "models" / f"niwatchi-{letter}.glb"
data = asset.read_bytes()
length = struct.unpack_from("<I", data, 12)[0]
nodes = {n["name"]: n for n in json.loads(data[20:20 + length])["nodes"]}
assert "FINISHED" in bpy.ops.import_scene.gltf(filepath=str(asset))
for obj in scene.objects:
    if obj.animation_data:
        obj.animation_data.action = None
        node = nodes[obj.name]
        x, y, z = node.get("translation", [0, 0, 0])
        obj.location = (x, -z, y)
        x, y, z = node.get("scale", [1, 1, 1])
        obj.scale = (x, z, y)
        x, y, z, w = node.get("rotation", [0, 0, 0, 1])
        obj.rotation_quaternion = (w, x, -z, y)
    if obj.type == 'MESH' and obj.data.shape_keys:
        keys = obj.data.shape_keys
        if keys.animation_data:
            keys.animation_data.action = None
        for shape in keys.key_blocks[1:]:
            shape.value = 0

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = samples
scene.cycles.use_denoising = False  # Debian Blender ships without OpenImageDenoise.
scene.cycles.max_bounces = 5
scene.cycles.seed = 21
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.017
scene.cycles.sample_clamp_indirect = 4
scene.render.threads_mode = "FIXED"
scene.render.threads = min(4, os.cpu_count() or 1)
scene.render.resolution_x = scene.render.resolution_y = size
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
world = bpy.data.worlds.new("Window")
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.87, 0.93, 1.0, 1)
bg.inputs["Strength"].default_value = 0.28
scene.world = world

def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()

def softbox(name, xyz, power, width, color):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.shape = 'DISK'
    data.size = width
    data.color = color
    box = bpy.data.objects.new(name, data)
    scene.collection.objects.link(box)
    a = math.radians(yaw - 12)
    x, y, z = xyz
    box.location = (x*math.cos(a) - y*math.sin(a), x*math.sin(a) + y*math.cos(a), z)
    aim(box, (0, 0, .62))

softbox("Large left window", (-2.15, -2.45, 3.95), 295, 2.55, (1, .90, .80))
softbox("Rim", (0.4, 2.35, 2.6), 515, 1.65, (1, .93, .79))
softbox("Fill", (3.3, -1, 1.6), 95, 2.75, (.77, .86, 1))

# Only the floor, lights and camera are added to the imported scene.
bpy.ops.mesh.primitive_plane_add(size=160, location=(0, 0, -.0005))
mat = bpy.data.materials.new("Mist green")
mat.use_nodes = True
mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.35, .62, .49, 1)
mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .92
bpy.context.object.data.materials.append(mat)
angle, elevation = math.radians(yaw), math.radians(8)
c = math.cos(angle)
s = math.sin(angle)
center = Vector((.126*c*c, .126*c*s, .585))
camdata = bpy.data.cameras.new("Orthographic")
camdata.type = 'ORTHO'
camdata.ortho_scale = 1.44
camera = bpy.data.objects.new("Camera", camdata)
scene.collection.objects.link(camera)
scene.camera = camera
camera.location = center + 5*Vector((s*math.cos(elevation), -c*math.cos(elevation), math.sin(elevation)))
aim(camera, center)
output = ROOT / ".work" / f"cycles-{letter}-{yaw}.png"
output.parent.mkdir(exist_ok=True)
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = str(output)
bpy.ops.render.render(write_still=True)
