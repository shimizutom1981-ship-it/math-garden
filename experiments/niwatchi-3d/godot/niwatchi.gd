# Configure a freshly generated GLTFDocument scene before playback.
# This only changes the imported instance, never the source file.
extends RefCounted

static func configure(model: Node) -> AnimationPlayer:
    var player: AnimationPlayer = model.find_children("*", "AnimationPlayer", true, false)[0]
    if model.has_meta("_niwatchi_configured"):
        return player
    for mesh in model.find_children("*", "MeshInstance3D", true, false):
        if RenderingServer.get_current_rendering_method() == "gl_compatibility":
            mesh.mesh = _srgb_mesh(mesh.mesh)
        for i in mesh.mesh.get_surface_count():
            var material = mesh.get_active_material(i)
            if material is BaseMaterial3D and mesh.mesh.surface_get_format(i) & Mesh.ARRAY_FORMAT_COLOR:
                material.vertex_color_use_as_albedo = true
                material.vertex_color_is_srgb = false
    if not player.has_animation("RESET"):
        _complete_channels(player)
    _separate_scale(player, model.find_child("Chest", true, false))
    # The life and orchard clips counter-scale the head when the chest compresses.
    if player.has_animation("Nap") or player.has_animation("Offer"):
        _separate_scale(player, model.find_child("Head", true, false))
    model.set_meta("_niwatchi_configured", true)
    return player

static func _complete_channels(player: AnimationPlayer):
    # glTF stores unchanged components on the nodes. The mixer uses
    # zeroes for missing channels. Include the original rest value explicitly.
    var rest = Animation.new()
    var anchor = player.get_node(player.root_node)
    for clip in player.get_animation_list():
        var animation = player.get_animation(clip)
        for i in animation.get_track_count():
            var kind = animation.track_get_type(i)
            var path = animation.track_get_path(i)
            if rest.find_track(path, kind) != -1:
                continue
            var node = anchor.get_node(NodePath(path.get_concatenated_names()))
            var value
            match kind:
                Animation.TYPE_POSITION_3D: value = node.position
                Animation.TYPE_ROTATION_3D: value = node.quaternion
                Animation.TYPE_SCALE_3D: value = node.scale
                Animation.TYPE_BLEND_SHAPE:
                    value = node.get_blend_shape_value(node.find_blend_shape_by_name(path.get_subname(0)))
                _: continue
            var track = rest.add_track(kind)
            rest.track_set_path(track, path)
            rest.track_insert_key(track, 0, value)
    for clip in player.get_animation_list():
        var animation = player.get_animation(clip)
        for i in rest.get_track_count():
            if animation.find_track(rest.track_get_path(i), rest.track_get_type(i)) == -1:
                rest.copy_track(i, animation)

# The Godot 4.7 mixer applies non-uniform scale in the parent's axes.
# Splitting the two channels restores glTF's local T * R * S composition.
static func _separate_scale(player: AnimationPlayer, chest: Node3D):
    var anchor = player.get_node(player.root_node)
    var before = str(anchor.get_path_to(chest))
    var pivot = Node3D.new()
    pivot.name = "Posture"
    chest.get_parent().add_child(pivot)
    pivot.position = chest.position
    pivot.quaternion = chest.quaternion
    chest.reparent(pivot, false)
    chest.position = Vector3.ZERO
    chest.quaternion = Quaternion.IDENTITY
    var pose_path = anchor.get_path_to(pivot)
    var after = str(anchor.get_path_to(chest))
    for clip in player.get_animation_list():
        var animation = player.get_animation(clip)
        for i in animation.get_track_count():
            var path = str(animation.track_get_path(i))
            if path == before and animation.track_get_type(i) != Animation.TYPE_SCALE_3D:
                animation.track_set_path(i, pose_path)
            elif path == before or path.begins_with(before + "/"):
                animation.track_set_path(i, NodePath(after + path.trim_prefix(before)))
    player.clear_caches()


# Compatibility evaluates vertex colour in sRGB. Convert the linear glTF
# colours once when instantiating that renderer. Preserve blend shapes.
static func _srgb_mesh(source: ArrayMesh) -> ArrayMesh:
    var result = ArrayMesh.new()
    result.blend_shape_mode = source.blend_shape_mode
    for i in source.get_blend_shape_count():
        result.add_blend_shape(source.get_blend_shape_name(i))
    for i in source.get_surface_count():
        var arrays = source.surface_get_arrays(i)
        var colors = arrays[Mesh.ARRAY_COLOR]
        if colors != null:
            for j in colors.size():
                colors[j] = colors[j].linear_to_srgb()
            arrays[Mesh.ARRAY_COLOR] = colors
        result.add_surface_from_arrays(source.surface_get_primitive_type(i), arrays,
            source.surface_get_blend_shape_arrays(i))
        result.surface_set_material(i, source.surface_get_material(i))
    return result
