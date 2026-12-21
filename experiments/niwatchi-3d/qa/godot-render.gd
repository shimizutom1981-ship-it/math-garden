# Render actual imported poses to a transparent RGBA Viewport.
# No editor import cache, baked pictures, replacement materials or shaders.
extends SceneTree

func _initialize():
    call_deferred("capture")

func sun(rig, position, energy, tint):
    var light = DirectionalLight3D.new()
    rig.add_child(light)
    light.light_energy = energy / PI
    light.light_color = Color(tint)
    light.look_at_from_position(position, Vector3.ZERO, Vector3.UP)

func capture():
    var base = OS.get_cmdline_user_args()[0]
    var output = base.path_join(OS.get_cmdline_user_args()[3])
    var shots = JSON.parse_string(FileAccess.get_file_as_string(output.path_join("shots.json")))
    var method = RenderingServer.get_current_rendering_method()
    if method != OS.get_cmdline_user_args()[1]:
        push_error("Unexpected renderer: " + method)
        quit(1)
        return
    var viewport = SubViewport.new()
    viewport.size = Vector2i(760, 760)
    viewport.world_3d = World3D.new()
    viewport.transparent_bg = true
    viewport.msaa_3d = Viewport.MSAA_4X
    viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
    root.add_child(viewport)
    var env = Environment.new()
    env.background_mode = Environment.BG_COLOR
    env.background_color = Color.TRANSPARENT
    env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    env.ambient_light_color = Color("fff4e8")
    env.ambient_light_energy = 1.72 / PI
    env.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
    viewport.world_3d.environment = env
    var camera = Camera3D.new()
    camera.projection = Camera3D.PROJECTION_ORTHOGONAL
    viewport.add_child(camera)
    var rig = Node3D.new()
    viewport.add_child(rig)
    sun(rig, Vector3(-2,5,5), 1.96, "fff9f4")
    sun(rig, Vector3(-2,5,-3), 2.55, "fff7df")
    sun(rig, Vector3(4,1,2), 0.62, "e3edff")
    sun(rig, Vector3(3.7,2.8,-5.5), 1.28, "ffeabf")
    var doc = GLTFDocument.new()
    var state = GLTFState.new()
    if doc.append_from_file(base.path_join("models/niwatchi-"+OS.get_cmdline_user_args()[2]+".glb"),state) != OK:
        push_error("GLB import failed")
        quit(1)
        return
    var model = doc.generate_scene(state)
    viewport.add_child(model)
    var player = load(base.path_join("godot/niwatchi.gd")).configure(model)
    for shot in shots:
        player.stop()
        player.play(shot.clip)
        player.seek(shot.time, true)
        player.pause()
        # The same orthographic framing in metres as src/studio.js.
        var a = deg_to_rad(shot.yaw)
        var b = deg_to_rad(shot.pitch)
        var aim = Vector3(shot.cx*cos(a), shot.cy, -shot.cx*sin(a)) * 0.002
        rig.rotation.y = a - deg_to_rad(12)
        camera.size = 0.002 * shot.span
        camera.look_at_from_position(aim + 4.0 * Vector3(sin(a)*cos(b),sin(b),cos(a)*cos(b)),aim,Vector3.UP)
        await RenderingServer.frame_post_draw
        await RenderingServer.frame_post_draw
        var image = viewport.get_texture().get_image()
        if image.save_png(output.path_join(method + "-" + shot.name + ".png")) != OK:
            push_error("PNG export failed")
            quit(1)
            return
        print(shot.name, " ",image.get_used_rect())
    quit(0)
