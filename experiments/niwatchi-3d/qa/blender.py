"""Read the exported files in an empty Blender 4.3 scene. No .blend is saved."""
import json
import struct
import sys
from pathlib import Path

import bpy
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
FPS = 30


def import_asset(letter):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = FPS
    path = ROOT / "models" / f"niwatchi-{letter}.glb"
    raw = path.read_bytes()
    size = struct.unpack_from("<I", raw, 12)[0]
    doc = json.loads(raw[20:20 + size])
    assert "FINISHED" in bpy.ops.import_scene.gltf(filepath=str(path))
    return scene, doc


def apply_clip(scene, nodes, clip):
    # Blender imports an action per object or Key datablock. Clear channels
    # absent from this clip, converting the glTF bind pose from Y-up to Z-up.
    actions = {a.name: a for a in bpy.data.actions}
    for obj in scene.objects:
        if obj.animation_data:
            owner = obj
        elif obj.type == "MESH" and obj.data.shape_keys and obj.data.shape_keys.animation_data:
            owner = obj.data.shape_keys
        else:
            continue
        owner.animation_data.action = None
        node = nodes[obj.name]
        if owner == obj:
            x, y, z = node.get("translation", [0, 0, 0])
            obj.location = (x, -z, y)
            x, y, z = node.get("scale", [1, 1, 1])
            obj.scale = (x, z, y)
            x, y, z, w = node.get("rotation", [0, 0, 0, 1])
            obj.rotation_quaternion = (w, x, -z, y)
        else:
            for key in owner.key_blocks[1:]:
                key.value = 0.0
        owner.animation_data.action = actions.get(clip + "_" + obj.name)
    return max(round(a.frame_range[1]) for name, a in actions.items() if name.startswith(clip + "_"))


def vertices(obj, graph, matrix):
    points = obj.evaluated_get(graph).data.vertices
    xyz = np.empty(len(points) * 3, dtype=np.float32)
    points.foreach_get("co", xyz)
    result = matrix[:3, :3] @ xyz.reshape(-1, 3).T + matrix[:3, 3, None]
    assert np.isfinite(result).all()
    return result


def check_clip(scene, nodes, meshes, clip):
    end = apply_clip(scene, nodes, clip)
    endpoints, minima, matrices, shapes = [], [], [], []
    for frame in range(end + 1):
        scene.frame_set(frame)
        graph = bpy.context.evaluated_depsgraph_get()
        transforms = np.array([np.asarray(m.matrix_world) for m in meshes])
        values = [key.value for obj in meshes if obj.data.shape_keys
                  for key in obj.data.shape_keys.key_blocks[1:]]
        assert np.isfinite(transforms).all() and np.isfinite(values).all()
        matrices.append(transforms)
        shapes.append(values)
        feet, pose = [], []
        for obj, matrix in zip(meshes, transforms):
            if frame not in (0, end) and not obj.name.startswith("Foot"):
                continue
            world = vertices(obj, graph, matrix)
            if obj.name.startswith("Foot"):
                feet.append(world[2].min())
            if frame in (0, end):
                pose.append(world)
        assert len(feet) == 2
        minima.append(feet)
        if frame in (0, end):
            endpoints.append(np.concatenate(pose, axis=1))
    mm = np.array(minima) * 1000
    delta = np.linalg.norm(endpoints[1] - endpoints[0], axis=0).max() * 1000
    moved = np.ptp(matrices, axis=0).max(axis=(1, 2)) > 1e-6
    morphed = np.ptp(shapes, axis=0) > 1e-6
    assert delta < 0.1 and mm.min() > -0.1 and moved.any()
    if clip in ("Jump", "Bravo"):
        assert 205 < mm.min(axis=1).max() < 215
    else:
        assert mm.min(axis=1).max() < 0.1
    if clip in ("Walk", "Approach"):
        assert np.all(mm.max(axis=0) > 31)
    if clip in ("Blink", "Wave", "Jump", "Sad", "Pet", "Nap", "HighFiveR", "HighFiveL", "Bravo"):
        assert morphed.any()
    result = {"frames": end + 1, "movingMeshes": int(moved.sum()), "movingShapes": int(morphed.sum()),
              "floorMinMm": round(float(mm.min()), 4), "bothOffFloorMm": round(float(mm.min(axis=1).max()), 4),
              "eachFootMaxMm": np.round(mm.max(axis=0), 3).tolist(), "loopMaxDeltaMm": round(float(delta), 6)}
    if clip in ("Sit", "Yawn", "Nap", "Approach"):
        # Checking the floor alone misses a pair of planted feet sliding.
        feet = [i for i, obj in enumerate(meshes) if obj.name.startswith("Foot")]
        xy = np.take(np.asarray(matrices), feet, axis=1)[:, :, :2, 3] * 1000
        travel = np.linalg.norm(np.diff(xy, axis=0), axis=2)
        planted = (mm[:-1] < 0.001) & (mm[1:] < 0.001)
        slide = float(travel[planted].max())
        assert slide < 0.05 and np.all(mm.max(axis=0) > 27), (clip, slide)
        result["maxPlantedDisplacementMm"] = round(slide, 5)
    return result


def verify(letter, expected):
    scene, doc = import_asset(letter)
    nodes = {n["name"]: n for n in doc["nodes"]}
    meshes = [o for o in scene.objects if o.type == "MESH"]
    assert len(meshes) == expected["meshes"]
    assert sum(len(o.data.polygons) for o in meshes) == expected["triangles"]
    assert sum(len(o.data.vertices) for o in meshes) == expected["vertices"]
    result = {}
    for entry in expected["clips"]:
        clip = entry["name"]
        stats = check_clip(scene, nodes, meshes, clip)
        assert stats["frames"] == round(entry["seconds"] * FPS) + 1
        result[clip] = stats
        print(letter, clip, stats)
    return result


life = "--life" in sys.argv
orchard = "--orchard" in sys.argv
values = json.loads((ROOT / ("qa/orchard-glb.json" if orchard else "qa/life-model.json" if life else "qa/models.json")).read_text())
report = {variant: verify(variant, values[variant]) for variant in values}
(ROOT / ".work").mkdir(exist_ok=True)
(ROOT / ("qa/orchard-blender.json" if orchard else "qa/life-blender.json" if life else ".work/blender.json")).write_text(json.dumps(report, indent=2) + "\n")
