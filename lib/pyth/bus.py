import bpy
import bmesh
import math
from mathutils import Matrix

# ==========================================
# 1. SAFE SCENE RESET (NO CONTEXT NEEDED)
# ==========================================
scene = bpy.data.scenes[0]
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)

scene.frame_start = 1
scene.frame_end = 240
scene.render.fps = 24

# ==========================================
# 2. MATERIALS (CAETANO H2.CITY GOLD PALETTE)
# ==========================================
def make_mat(name, color, metallic=0.0, roughness=0.4, alpha=1.0, emission=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if "Transmission Weight" in bsdf.inputs:
            bsdf.inputs["Transmission Weight"].default_value = 0.75
        if hasattr(mat, "blend_method"):
            mat.blend_method = 'BLEND'
    if emission > 0.0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission
    return mat

mat_white      = make_mat("Bus_White",      (0.92, 0.93, 0.94), metallic=0.1, roughness=0.22)
mat_teal       = make_mat("Livery_Teal",    (0.06, 0.62, 0.68), metallic=0.1, roughness=0.28)
mat_navy       = make_mat("Livery_Navy",    (0.05, 0.14, 0.25), metallic=0.1, roughness=0.35)
mat_black      = make_mat("Trim_Black",     (0.03, 0.03, 0.035), metallic=0.1, roughness=0.35)
mat_roof_grey  = make_mat("Roof_Panel",     (0.18, 0.22, 0.26), metallic=0.1, roughness=0.4)
mat_glass      = make_mat("Tinted_Glass",   (0.05, 0.09, 0.10), metallic=0.0, roughness=0.05, alpha=0.28)
mat_tire       = make_mat("Tire_Rubber",    (0.04, 0.04, 0.04), metallic=0.0, roughness=0.85)
mat_rim        = make_mat("Wheel_Rim",      (0.75, 0.77, 0.80), metallic=0.9, roughness=0.25)
mat_hub_blue   = make_mat("Hub_Blue",       (0.08, 0.35, 0.75), metallic=0.4, roughness=0.3)
mat_floor      = make_mat("Interior_Floor", (0.16, 0.18, 0.20), metallic=0.0, roughness=0.7)
mat_seat       = make_mat("Seat_Fabric",    (0.07, 0.22, 0.38), metallic=0.0, roughness=0.8)
mat_yellow     = make_mat("Yellow_Rail",    (0.95, 0.78, 0.04), metallic=0.2, roughness=0.25)
mat_light_warm = make_mat("Ceiling_LED",    (1.00, 0.97, 0.90), emission=6.0)
mat_headlight  = make_mat("Headlight_LED",  (0.95, 0.98, 1.00), emission=12.0)
mat_taillight  = make_mat("Taillight_LED",  (0.90, 0.05, 0.02), emission=6.0)
mat_display    = make_mat("Dest_Display",   (0.95, 0.95, 0.92), emission=4.0)
mat_ground     = make_mat("Cobble_Ground",  (0.32, 0.33, 0.34), roughness=0.85)

# ==========================================
# 3. BMESH HELPERS (100% CONTEXT-FREE)
# ==========================================
bus_col = bpy.data.collections.new("Caetano_H2_Bus")
scene.collection.children.link(bus_col)

def add_box(name, loc, dim, mat, bevel=0.0, rot=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    scale_mat = Matrix.Diagonal((dim[0], dim[1], dim[2], 1.0))
    bmesh.ops.transform(bm, matrix=scale_mat, verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    if bevel > 0:
        mod = obj.modifiers.new(name="Bevel", type='BEVEL')
        mod.width = bevel
        mod.segments = 3
    bus_col.objects.link(obj)
    return obj

def add_cyl(name, loc, radius, depth, mat, rot=(0, 0, 0), segs=24):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=radius,
        radius2=radius,
        depth=depth,
    )
    bm.to_mesh(mesh)
    bm.free()

    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    bus_col.objects.link(obj)
    return obj

# ==========================================
# 4. BUS EXTERIOR SHELL (12m x 2.55m x 3.3m)
# ==========================================
add_box("Floor_Main", (0.0, 0.0, 0.36), (11.9, 2.50, 0.12), mat_floor)
add_box("Chassis_Skirt", (0.0, 0.0, 0.25), (11.6, 2.30, 0.12), mat_black)

# Ceiling & Hydrogen Roof Pod
add_box("Roof_Base", (0.0, 0.0, 2.72), (11.9, 2.54, 0.14), mat_white, bevel=0.04)
add_box("Hydrogen_Pod_Main", (-0.3, 0.0, 3.05), (9.8, 2.25, 0.56), mat_white, bevel=0.14)
add_box("Hydrogen_Pod_Front", (4.5, 0.0, 3.00), (1.8, 2.20, 0.44), mat_white, bevel=0.12, rot=(0, 0.16, 0))
add_box("Hydrogen_Pod_Stripe_R", (-1.1, -1.14, 3.03), (6.4, 0.04, 0.26), mat_roof_grey)
add_box("Hydrogen_Pod_Stripe_L", (-1.1,  1.14, 3.03), (6.4, 0.04, 0.26), mat_roof_grey)

# Left Wall (+Y, Driver Side)
add_box("Left_Lower", (0.0, 1.24, 0.85), (11.9, 0.08, 0.90), mat_white)
add_box("Left_Teal_Accent", (2.8, 1.26, 0.95), (2.2, 0.06, 0.65), mat_teal)
add_box("Left_Window_Glass", (-0.1, 1.24, 1.90), (11.4, 0.04, 1.25), mat_glass)
add_box("Left_Header", (0.0, 1.24, 2.58), (11.9, 0.08, 0.20), mat_black)
for x_pillar in [-5.85, -3.5, -1.0, 1.5, 4.0, 5.85]:
    add_box(f"Left_Pillar_{x_pillar}", (x_pillar, 1.24, 1.90), (0.14, 0.09, 1.35), mat_black)

# Right Wall (-Y, Curb Side with Front Door Opening at x = 4.1 to 5.5)
add_box("Right_Lower_Rear", (-0.95, -1.24, 0.85), (10.0, 0.08, 0.90), mat_white)
add_box("Right_Lower_Front", (5.75, -1.24, 0.85), (0.45, 0.08, 0.90), mat_white)
add_box("Right_Teal_Front", (3.2, -1.26, 1.55), (1.7, 0.05, 1.95), mat_teal)
add_box("Right_Navy_Mid", (-1.2, -1.26, 0.95), (3.6, 0.05, 0.60), mat_navy)
add_box("Right_Teal_Rear", (-4.8, -1.26, 1.55), (1.8, 0.05, 1.95), mat_teal)
add_box("Right_Window_Glass", (-0.95, -1.24, 1.90), (9.8, 0.04, 1.25), mat_glass)
add_box("Right_Header", (0.0, -1.24, 2.58), (11.9, 0.08, 0.20), mat_black)
for x_pillar in [-5.85, -3.5, -1.2, 0.4, 2.3, 4.08, 5.55, 5.88]:
    add_box(f"Right_Pillar_{x_pillar}", (x_pillar, -1.24, 1.90), (0.12, 0.09, 1.35), mat_black)

# Front Face
add_box("Front_Bumper", (5.95, 0.0, 0.65), (0.16, 2.52, 0.58), mat_white, bevel=0.05)
add_box("Front_Grille", (6.02, 0.0, 0.72), (0.06, 1.45, 0.28), mat_roof_grey, bevel=0.02)
add_box("Front_Plate", (6.03, 0.0, 0.44), (0.04, 0.52, 0.12), mat_white)
add_box("Front_Windshield", (5.96, 0.0, 1.62), (0.05, 2.36, 1.38), mat_glass)
add_box("Front_Header_Box", (5.94, 0.0, 2.48), (0.18, 2.50, 0.38), mat_black, bevel=0.04)
add_box("Front_LED_Sign", (6.03, 0.0, 2.48), (0.03, 1.55, 0.22), mat_display)
for y_hl in [-0.95, 0.95]:
    add_cyl(f"Headlight_Top_{y_hl}", (6.02, y_hl, 0.80), 0.06, 0.05, mat_headlight, rot=(0, math.pi/2, 0))
    add_cyl(f"Headlight_Bot_{y_hl}", (6.02, y_hl, 0.65), 0.06, 0.05, mat_headlight, rot=(0, math.pi/2, 0))

# Rear Face
add_box("Rear_Wall", (-5.95, 0.0, 1.55), (0.14, 2.52, 2.35), mat_white, bevel=0.05)
add_box("Rear_Window", (-6.00, 0.0, 2.05), (0.05, 1.90, 0.70), mat_black)
for y_tl in [-1.05, 1.05]:
    add_box(f"Taillight_{y_tl}", (-6.02, y_tl, 0.95), (0.05, 0.16, 0.45), mat_taillight)

# ==========================================
# 5. ANIMATED FRONT DOUBLE DOORS
# ==========================================
door_rear_leaf = add_box("Front_Door_Leaf_A", (4.46, -1.25, 1.44), (0.68, 0.06, 2.04), mat_glass)
door_rear_frame = add_box("Front_Door_Frame_A", (0.0, 0.0, -0.94), (0.68, 0.08, 0.18), mat_black)
door_rear_frame.parent = door_rear_leaf

door_front_leaf = add_box("Front_Door_Leaf_B", (5.16, -1.25, 1.44), (0.68, 0.06, 2.04), mat_glass)
door_front_frame = add_box("Front_Door_Frame_B", (0.0, 0.0, -0.94), (0.68, 0.08, 0.18), mat_black)
door_front_frame.parent = door_front_leaf

door_rear_leaf.keyframe_insert(data_path="location", frame=30)
door_front_leaf.keyframe_insert(data_path="location", frame=30)

door_rear_leaf.location = (3.78, -1.34, 1.44)
door_front_leaf.location = (5.82, -1.34, 1.44)
door_rear_leaf.keyframe_insert(data_path="location", frame=75)
door_front_leaf.keyframe_insert(data_path="location", frame=75)

# ==========================================
# 6. WHEELS
# ==========================================
for x_ax, label in [(2.8, "Front"), (-3.2, "Rear")]:
    for y_side, side in [(-1.18, "R"), (1.18, "L")]:
        add_cyl(f"Tire_{label}_{side}", (x_ax, y_side, 0.48), 0.48, 0.30, mat_tire, rot=(math.pi/2, 0, 0))
        add_cyl(f"Rim_{label}_{side}",  (x_ax, y_side, 0.48), 0.28, 0.32, mat_rim, rot=(math.pi/2, 0, 0))
        add_cyl(f"Hub_{label}_{side}",  (x_ax, y_side + (-0.02 if y_side < 0 else 0.02), 0.48), 0.11, 0.33, mat_hub_blue, rot=(math.pi/2, 0, 0))

# ==========================================
# 7. INTERIOR (DRIVER CAB, SEATS, YELLOW RAILS)
# ==========================================
add_box("Driver_Dash", (5.45, 0.65, 1.05), (0.65, 1.05, 0.55), mat_black, bevel=0.03)
add_cyl("Steering_Wheel", (5.12, 0.72, 1.25), 0.22, 0.04, mat_black, rot=(0, 0.9, 0))
add_box("Driver_Seat_Base", (4.55, 0.72, 0.78), (0.50, 0.50, 0.12), mat_seat)
add_box("Driver_Seat_Back", (4.32, 0.72, 1.15), (0.10, 0.48, 0.65), mat_seat)
add_box("Driver_Partition", (4.15, 0.68, 1.45), (0.04, 1.05, 1.90), mat_glass)

seat_xs = [2.6, 1.6, 0.6, -0.4, -1.4, -2.4, -3.4, -4.4]
for i, sx in enumerate(seat_xs):
    for side_sign, y_base in [(1, 0.88), (-1, -0.88)]:
        if side_sign == -1 and sx in [0.6, -0.4]:
            continue
        add_box(f"Seat_Cushion_{i}_{side_sign}", (sx, y_base, 0.82), (0.44, 0.46, 0.08), mat_seat, bevel=0.02)
        add_box(f"Seat_Back_{i}_{side_sign}",    (sx - 0.18, y_base, 1.16), (0.08, 0.46, 0.62), mat_seat, bevel=0.02)
        add_box(f"Seat_Leg_{i}_{side_sign}",     (sx, y_base, 0.60), (0.06, 0.06, 0.40), mat_black)

for y_rear in [-0.88, -0.44, 0.0, 0.44, 0.88]:
    add_box(f"Rear_Bench_Cush_{y_rear}", (-5.45, y_rear, 0.90), (0.45, 0.42, 0.09), mat_seat)
    add_box(f"Rear_Bench_Back_{y_rear}", (-5.68, y_rear, 1.25), (0.08, 0.42, 0.64), mat_seat)

for x_pole in [4.05, 2.2, 0.2, -1.8, -3.8]:
    add_cyl(f"Rail_Vert_L_{x_pole}", (x_pole,  0.54, 1.52), 0.022, 2.22, mat_yellow)
    add_cyl(f"Rail_Vert_R_{x_pole}", (x_pole, -0.54, 1.52), 0.022, 2.22, mat_yellow)

add_cyl("Entry_Rail_A", (4.18, -0.95, 1.15), 0.022, 1.50, mat_yellow)
add_cyl("Entry_Rail_B", (4.18, -0.60, 1.10), 0.022, 0.72, mat_yellow, rot=(math.pi/2, 0, 0))
add_cyl("Rail_Top_L", (-0.5,  0.54, 2.18), 0.020, 9.2, mat_yellow, rot=(0, math.pi/2, 0))
add_cyl("Rail_Top_R", (-0.5, -0.54, 2.18), 0.020, 9.2, mat_yellow, rot=(0, math.pi/2, 0))

add_box("Ceiling_LED_L", (-0.2,  0.65, 2.63), (10.5, 0.08, 0.03), mat_light_warm)
add_box("Ceiling_LED_R", (-0.2, -0.65, 2.63), (10.5, 0.08, 0.03), mat_light_warm)
for lx in [3.5, 0.5, -2.5, -4.8]:
    light_data = bpy.data.lights.new(name=f"Cabin_Light_{lx}", type='AREA')
    light_data.energy = 80
    light_data.size = 1.2
    light_data.color = (1.0, 0.96, 0.90)
    light_obj = bpy.data.objects.new(name=f"Cabin_Light_{lx}", object_data=light_data)
    light_obj.location = (lx, 0.0, 2.55)
    scene.collection.objects.link(light_obj)

# ==========================================
# 8. GROUND & ENVIRONMENT LIGHTING
# ==========================================
add_box("Ground_Plaza", (0.0, 0.0, -0.05), (120.0, 120.0, 0.10), mat_ground)

world = bpy.data.worlds.new("Overcast_World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value = (0.68, 0.73, 0.78, 1.0)
bg.inputs["Strength"].default_value = 1.2

sun_data = bpy.data.lights.new(name="Sun", type='SUN')
sun_data.energy = 2.5
sun_obj = bpy.data.objects.new(name="Sun", object_data=sun_data)
sun_obj.rotation_euler = (math.radians(42), math.radians(15), math.radians(-35))
scene.collection.objects.link(sun_obj)

# ==========================================
# 9. CINEMATIC CAMERA FLY-THROUGH
# ==========================================
cam_target = bpy.data.objects.new("Camera_Target", None)
scene.collection.objects.link(cam_target)

cam_data = bpy.data.cameras.new("Cinematic_Cam")
cam_data.lens = 26
cam_obj = bpy.data.objects.new("Cinematic_Cam", cam_data)
scene.collection.objects.link(cam_obj)
scene.camera = cam_obj

track = cam_obj.constraints.new(type='TRACK_TO')
track.target = cam_target
track.track_axis = 'TRACK_NEGATIVE_Z'
track.up_axis = 'UP_Y'

keyframes = [
    (1,   (10.5, -5.8, 1.75), (2.0,  0.0, 1.50)),
    (55,  (6.8,  -3.6, 1.65), (4.7, -1.0, 1.45)),
    (95,  (4.85, -2.0, 1.58), (4.6,  0.3, 1.42)),
    (135, (4.75,  0.0, 1.62), (1.0,  0.0, 1.42)),
    (185, (1.20,  0.0, 1.62), (-3.5, 0.2, 1.38)),
    (240, (-3.0,  0.0, 1.62), (-5.8, 0.0, 1.35)),
]

for frame, cam_loc, tgt_loc in keyframes:
    cam_obj.location = cam_loc
    cam_obj.keyframe_insert(data_path="location", frame=frame)
    cam_target.location = tgt_loc
    cam_target.keyframe_insert(data_path="location", frame=frame)

# ==========================================
# 10. VIDEO RENDER SETTINGS (MP4)
# ==========================================
try:
    scene.render.engine = 'BLENDER_EEVEE_NEXT'
except Exception:
    scene.render.engine = 'BLENDER_EEVEE'

scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'HIGH'
scene.render.filepath = "//caetano_bus_tour.mp4"

print("Caetano H2.City Gold model and cinematic camera animation ready!")