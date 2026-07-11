# -*- coding: utf-8 -*-
# LaLa トップページ用 夜の街ビル群ジェネレータ
# Blender 5.x / headless 実行想定:
#   blender --background --python build_city.py
# 出力: ../assets/city.glb  (three.js GLTFLoader で読込)
#
# 設計方針: テクスチャに頼らず「ジオメトリのディテール」で夜のビルをリアルに見せる。
#   - 建物マス + 階層の庇(ひさし) + 窓の凹み(枠+ガラス) + 屋上パラペット/設備 + 1F店舗の灯り + 突き出し看板
#   - 窓/看板/店舗は emissive（three.js側のBloomで発光）。通りは短め。

import bpy, bmesh, math, random, os
from mathutils import Matrix

random.seed(11)

# ---------------------------------------------------------------- クリア
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
for coll in (bpy.data.meshes, bpy.data.materials):
    for d in list(coll):
        coll.remove(d)

# ---------------------------------------------------------------- マテリアル
def make_mat(name, base, rough=0.9, metal=0.0, emit=None, emit_str=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if b is None:
        b = m.node_tree.nodes.new('ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value = (*base, 1)
    if 'Roughness' in b.inputs: b.inputs['Roughness'].default_value = rough
    if 'Metallic' in b.inputs: b.inputs['Metallic'].default_value = metal
    if emit is not None:
        try:
            b.inputs['Emission Color'].default_value = (*emit, 1)
            b.inputs['Emission Strength'].default_value = emit_str
        except KeyError:
            b.inputs['Emission'].default_value = (*emit, 1)
    return m

M_CONCRETE = make_mat('concrete', (0.045, 0.043, 0.06), rough=0.95)
M_CONCRETE2= make_mat('concrete2',(0.06, 0.05, 0.07), rough=0.9)
M_FRAME    = make_mat('frame',    (0.02, 0.02, 0.03), rough=0.8, metal=0.6)
M_WIN_WARM = make_mat('win_warm', (0.05,0.03,0.01), emit=(1.0, 0.72, 0.38), emit_str=4.0)
M_WIN_COOL = make_mat('win_cool', (0.02,0.03,0.05), emit=(0.55, 0.78, 1.0), emit_str=3.5)
M_WIN_OFF  = make_mat('win_off',  (0.015,0.015,0.02), rough=0.4, metal=0.3)
M_SHOP     = make_mat('shop',     (0.1,0.08,0.05), emit=(1.0, 0.85, 0.6), emit_str=3.0)
NEON = [(1.0,0.18,0.6),(0.7,0.15,1.0),(1.0,0.17,0.17),(0.0,0.9,1.0),(1.0,0.8,0.2),(1.0,0.43,0.78)]
M_SIGNS = [make_mat(f'sign{i}', (0.02,0.02,0.03), emit=c, emit_str=6.5) for i,c in enumerate(NEON)]
M_ROAD  = make_mat('road', (0.012,0.010,0.016), rough=0.25, metal=0.6)

# マテリアルを固定順に並べ、material_index を引けるようにする
MATS = [M_CONCRETE, M_CONCRETE2, M_FRAME, M_WIN_WARM, M_WIN_COOL, M_WIN_OFF, M_SHOP, M_ROAD] + M_SIGNS
MAT_INDEX = {id(m): i for i, m in enumerate(MATS)}

# 全ボックスを1つの bmesh に直接追加（bpy.ops を使わない＝数千キューブでも高速・結合不要）
bm = bmesh.new()
def box(loc, size, mat):
    mtx = Matrix.Translation(loc) @ Matrix.Diagonal((size[0], size[1], size[2], 1.0))
    verts = bmesh.ops.create_cube(bm, size=1.0, matrix=mtx)['verts']
    mi = MAT_INDEX[id(mat)]
    for v in verts:
        for f in v.link_faces:
            f.material_index = mi

# ---------------------------------------------------------------- 1棟を生成
# 座標系: X=通りの左右 / Y=通りの奥行き方向 / Z=高さ (Blender Z-up)
def building(cx, cy, w, depth, h, side):
    inner_x = side * (abs(cx) - w/2)          # 通りに面した壁のX
    body_mat = M_CONCRETE if random.random()<0.5 else M_CONCRETE2
    # 本体マス
    box((cx, cy, h/2), (w, depth, h), body_mat)
    # 屋上パラペット（縁）
    box((cx, cy, h+0.35), (w+0.3, depth+0.3, 0.7), M_FRAME)
    # 屋上設備: 室外機の塊
    for _ in range(random.randint(2,4)):
        uw = random.uniform(0.8,1.8)
        box((cx+random.uniform(-w*0.32,w*0.32), cy+random.uniform(-depth*0.32,depth*0.32),
             h+0.7+uw*0.5), (uw, uw, uw*random.uniform(0.8,1.3)), M_CONCRETE2)
    # 給水タンク（縦箱で近似）＋脚
    tx = cx+random.uniform(-w*0.22,w*0.22); ty = cy+random.uniform(-depth*0.22,depth*0.22)
    box((tx, ty, h+2.4), (1.7,1.7,2.6), M_FRAME)
    for lx in (-0.6,0.6):
        for ly in (-0.6,0.6):
            box((tx+lx, ty+ly, h+0.9), (0.12,0.12,1.4), M_FRAME)
    # アンテナ / ポール
    box((cx+random.uniform(-w*0.3,w*0.3), cy+random.uniform(-depth*0.2,depth*0.2),
         h+random.uniform(3.5,6.5)), (0.08,0.08, random.uniform(4,8)), M_FRAME)

    floor_h = 2.1
    n_floors = max(2, int((h-2.5)/floor_h))
    # 1F 店舗の灯り＋アウニング（庇）
    box((inner_x + side*0.06, cy, 1.1), (0.08, depth*0.92, 1.9), M_SHOP)
    box((inner_x + side*0.55, cy, 2.5), (1.0, depth*0.9, 0.14), M_FRAME)

    y0 = cy - depth/2 + 0.7
    win_stepY = 1.5
    n_cols = max(1, int((depth-1.4)/win_stepY))
    for f in range(1, n_floors):
        z = 1.0 + f*floor_h
        # 各階の庇（横帯）
        box((inner_x + side*0.12, cy, z-0.05), (0.34, depth-0.3, 0.16), M_FRAME)
        # 一部の階にバルコニー（床スラブ＋手すりパネル。軽量に2ボックスで）
        if random.random() < 0.30:
            box((inner_x + side*0.5, cy, z+0.12), (0.95, depth-0.6, 0.1), M_FRAME)      # 床スラブ
            box((inner_x + side*0.92, cy, z+0.62), (0.06, depth-0.6, 0.95), M_WIN_OFF)  # 手すりパネル
        for c in range(n_cols):
            wy = y0 + c*win_stepY + win_stepY*0.5
            r = random.random()
            wm = M_WIN_OFF if r<0.35 else (M_WIN_WARM if r<0.72 else M_WIN_COOL)
            # 窓：枠(暗) + ガラス(発光/消灯) + 横桟1本（軽量）
            box((inner_x + side*0.02, wy, z+0.55), (0.16, 1.02, 1.32), M_FRAME)   # 枠
            box((inner_x + side*0.10, wy, z+0.55), (0.05, 0.82, 1.06), wm)         # ガラス
            box((inner_x + side*0.11, wy, z+0.55), (0.045, 0.86, 0.05), M_FRAME)  # 横桟
    # ファサードの縦の柱（ピラスター）
    for c in range(n_cols+1):
        px = y0 + c*win_stepY
        box((inner_x + side*0.05, px, h/2+1.0), (0.11, 0.16, h-2.2), body_mat)

    # 突き出し縦看板（通りに直交、カメラ正面から見える）
    if random.random() < 0.9:
        sh = random.uniform(3.0, 6.5)
        sz = random.uniform(h*0.35, h*0.75)
        sm = random.choice(M_SIGNS)
        sy = cy + random.uniform(-depth*0.3, depth*0.35)
        box((inner_x + side*0.55, sy, sz), (0.9, 0.12, sh), sm)      # 看板パネル
        box((inner_x + side*0.30, sy, sz), (0.5, 0.06, 0.06), M_FRAME)  # 支持アーム
    # 壁付き看板（面に貼る）
    for _ in range(random.randint(1,3)):
        sm = random.choice(M_SIGNS)
        bh = random.uniform(1.2, 3.5)
        box((inner_x + side*0.07, cy+random.uniform(-depth*0.35,depth*0.35),
             random.uniform(2.5, h-2)), (0.06, random.uniform(0.7,1.4), bh), sm)

# ---------------------------------------------------------------- 短い通りを構成
ROAD_HALF = 5.0
for side in (-1, 1):
    y = 0.0
    for i in range(5):                     # 片側5棟＝密度アップ
        depth = random.uniform(7, 12)
        w = random.uniform(6, 10)
        h = random.uniform(16, 44)
        cx = side * (ROAD_HALF + w/2)
        cy = y - depth/2
        building(cx, cy, w, depth, h, side)
        y -= depth + random.uniform(1.5, 3.0)

# 通りの床（濡れたアスファルト）
box((0, -22, -0.05), (ROAD_HALF*2, 60, 0.1), M_ROAD)

# ---------------------------------------------------------------- bmesh を1メッシュ化してGLB出力
me = bpy.data.meshes.new('CityMesh')
bm.to_mesh(me)
bm.free()
for m in MATS:
    me.materials.append(m)          # slot順 = MAT_INDEX順（material_indexが一致）
city = bpy.data.objects.new('City', me)
bpy.context.scene.collection.objects.link(city)

out_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'assets'))
os.makedirs(out_dir, exist_ok=True)
out = os.path.join(out_dir, 'city.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB',
                          export_apply=True, export_yup=True)
print('EXPORTED:', out)
