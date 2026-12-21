# Run with Godot 4 headless. Import from the actual GLBs, without an editor project.
extends SceneTree

func _initialize():
    call_deferred("run_checks")

func compare_poses(model, player, data, file):
    var values = FileAccess.get_file_as_bytes(file).to_float32_array()
    var parts = []
    var shapes = []
    for i in data.nodes.size():
        var part = model.find_child(data.nodes[i], true, false)
        if not part:
            push_error("Missing node " + data.nodes[i])
            return {}
        parts.append(part)
        var ids = []
        for label in data.shapes[i]:
            var index = part.find_blend_shape_by_name(label)
            if index < 0:
                push_error("Missing blend shape " + label)
                return {}
            ids.append(index)
        shapes.append(ids)
    var err = [0.0, 0.0, 0.0]
    var frame_count = 0
    var cursor = 0
    for clip in data.samples:
        player.play(clip)
        for tick in int(data.samples[clip]) + 1:
            player.seek(tick / 30.0, true)
            for n in parts.size():
                var t = parts[n].global_transform
                for column in 4:
                    var actual = t.origin if column == 0 else t.basis[column-1]
                    var expected = Vector3(values[cursor], values[cursor+1], values[cursor+2])
                    cursor += 3
                    if not actual.is_finite() or not expected.is_finite():
                        push_error("Non-finite transform")
                        return {}
                    var field = 0 if column == 0 else 1
                    err[field] = maxf(err[field], actual.distance_to(expected))
                for id in shapes[n]:
                    var delta = absf(parts[n].get_blend_shape_value(id) - values[cursor])
                    if not is_finite(delta):
                        push_error("Non-finite blend shape")
                        return {}
                    err[2] = maxf(err[2], delta)
                    cursor += 1
            frame_count += 1
        player.stop()
    var total = 0
    for clip in data.samples:
        total += int(data.samples[clip]) + 1
    if cursor != values.size() or frame_count != total:
        push_error("Truncated reference")
        return {}
    return {"frames":frame_count,"nodes":parts.size(),"position_m":err[0],"basis":err[1],"morph":err[2]}

func run_checks():
    var report = {}
    var base = OS.get_cmdline_user_args()[0]
    var metrics = JSON.parse_string(FileAccess.get_file_as_string(base.path_join(OS.get_cmdline_user_args()[1])))
    var expected = JSON.parse_string(FileAccess.get_file_as_string("res://reference.json"))
    for design in metrics:
        var doc = GLTFDocument.new()
        var state = GLTFState.new()
        var path = base.path_join("models/niwatchi-" + design + ".glb")
        var error = doc.append_from_file(path, state)
        if error != OK:
            push_error("Cannot import " + path)
            quit(1)
            return
        var model = doc.generate_scene(state)
        root.add_child(model)
        var players = model.find_children("*","AnimationPlayer",true,false)
        if players.size() != 1:
            push_error("AnimationPlayer missing or duplicated")
            quit(1)
            return
        var loader = load(base.path_join("godot/niwatchi.gd"))
        var player = loader.configure(model)
        if loader.configure(model) != player:
            push_error("Repeated setup failed")
            quit(1)
            return
        var clips = player.get_animation_list()
        var meshes = model.find_children("*","MeshInstance3D",true,false)
        var summary = {}
        var bounce = model.find_child("Bounce",true,false)
        var iris = model.find_child("IrisR",true,false)
        var hand = model.find_child("PawRFingers",true,false)
        if not (bounce and iris and hand) or clips.size()!=metrics[design].clips.size() or meshes.size()!=int(metrics[design].meshes):
            push_error("Missing nodes, meshes or clips")
            quit(1)
            return
        for clip in clips:
            player.play(clip)
            player.advance(0.0)
            var length = player.current_animation_length
            var tracks = player.get_animation(clip).get_track_count()
            if tracks == 0:
                push_error("No tracks")
                quit(1)
                return
            for i in range(1,31):
                player.advance(length/30.0)
            summary[clip]=snapped(length,0.001)
            player.stop()
        var orchard = design == "C-orchard"
        var lead = 7.0 / 30.0 if orchard else 0.0
        player.play("Jump")
        player.seek(0.6 + lead,true)
        var lift = bounce.global_position.y
        player.play("Blink")
        player.seek(0.48 + lead if orchard else 0.47,true)
        var blink = iris.get_blend_shape_value(iris.find_blend_shape_by_name("Blink"))
        player.play("Offer" if orchard else "Wave")
        player.seek(0.84,true)
        var spread = hand.get_blend_shape_value(hand.find_blend_shape_by_name("Spread"))
        report[design]={"clips":summary, "meshes":meshes.size(), "jump_m":snapped(lift,.0001),
            "eye_closed":snapped(blink,.0001),"paw_open":snapped(spread,.0001)}
        if abs(lift-.212)>.002 or blink<.95 or (abs(spread-.08)>.001 if orchard else spread<.95):
            push_error("Unexpected pose " + JSON.stringify(report[design]))
            quit(1)
            return
        player.stop()
        var error_max = compare_poses(model,player,expected[design],"res://" + design + ".poses")
        report[design]["max_error"] = error_max
        if error_max.is_empty() or error_max.position_m > 0.0001 or error_max.basis > 0.000002 or error_max.morph > 0.001:
            push_error("Three.js vs Godot " + design + " " + JSON.stringify(error_max))
            quit(1)
            return
        root.remove_child(model)
        model.free()
    var file = FileAccess.open(base.path_join(".work/"+OS.get_cmdline_user_args()[2]+".json"),FileAccess.WRITE)
    file.store_string(JSON.stringify(report,"  ")+"\n")
    print(JSON.stringify(report))
    quit(0)
