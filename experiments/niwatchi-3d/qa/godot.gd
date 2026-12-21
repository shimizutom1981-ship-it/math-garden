# Run with Godot 4 headless. Import from the actual GLBs, without an editor project.
extends SceneTree

func _initialize():
    call_deferred("run_checks")

func run_checks():
    var report = {}
    var base = OS.get_cmdline_user_args()[0]
    var metrics = JSON.parse_string(FileAccess.get_file_as_string(base.path_join("qa/models.json")))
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
        var player = players[0]
        var clips = player.get_animation_list()
        var meshes = model.find_children("*","MeshInstance3D",true,false)
        var summary = {}
        var bounce = model.find_child("Bounce",true,false)
        var iris = model.find_child("IrisR",true,false)
        var hand = model.find_child("PawRFingers",true,false)
        if not (bounce and iris and hand) or clips.size()!=9 or meshes.size()!=int(metrics[design].meshes):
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
        player.play("Jump")
        player.seek(0.6,true)
        var lift = bounce.global_position.y
        player.play("Blink")
        player.seek(0.47,true)
        var blink = iris.get_blend_shape_value(iris.find_blend_shape_by_name("Blink"))
        player.play("Wave")
        player.seek(0.84,true)
        var spread = hand.get_blend_shape_value(hand.find_blend_shape_by_name("Spread"))
        report[design]={"clips":summary, "meshes":meshes.size(), "jump_m":snapped(lift,.0001),
            "eye_closed":snapped(blink,.0001),"paw_open":snapped(spread,.0001)}
        if abs(lift-.212)>.002 or blink<.95 or spread<.95:
            push_error("Unexpected pose " + JSON.stringify(report[design]))
            quit(1)
            return
        root.remove_child(model)
        model.free()
    var file = FileAccess.open(base.path_join(".work/godot.json"),FileAccess.WRITE)
    file.store_string(JSON.stringify(report,"  ")+"\n")
    print(JSON.stringify(report))
    quit(0)
