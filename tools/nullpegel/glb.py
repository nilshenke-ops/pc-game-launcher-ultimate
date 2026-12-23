"""Tiny GLB writer: quantised vertices, embedded WebP textures, optional skin. Loads in three.js without plugins."""
import io, json, struct
import numpy as np
from PIL import Image

class Glb:
    def __init__(s): s.bin = bytearray(); s.j = {"asset": {"version": "2.0", "generator": "nullpegel"}, "scene": 0, "scenes": [{"nodes": []}], "nodes": [], "meshes": [], "materials": [], "textures": [], "images": [], "samplers": [{"wrapS": 10497, "wrapT": 10497, "minFilter": 9987, "magFilter": 9729}], "accessors": [], "bufferViews": [], "extensionsUsed": ["KHR_mesh_quantization", "EXT_texture_webp"], "extensionsRequired": ["KHR_mesh_quantization", "EXT_texture_webp"]}
    def view(s, b, target=None):
        while len(s.bin) % 4: s.bin.append(0)
        v = {"buffer": 0, "byteOffset": len(s.bin), "byteLength": len(b)}; s.bin += b
        if target: v["target"] = target
        s.j["bufferViews"].append(v); return len(s.j["bufferViews"]) - 1
    def acc(s, a, typ, ctype, norm=False, target=34962, mm=False):
        pad = a
        if a.ndim == 2 and a.dtype.itemsize * a.shape[1] % 4: # rows must be 4-byte aligned
            w = 4 // a.dtype.itemsize; pad = np.zeros((len(a), -(-a.shape[1] // w) * w), a.dtype); pad[:, :a.shape[1]] = a
        v = s.view(pad.tobytes(), target)
        if pad is not a: s.j["bufferViews"][v]["byteStride"] = pad.dtype.itemsize * pad.shape[1]
        A = {"bufferView": v, "componentType": ctype, "count": len(a), "type": typ}
        if norm: A["normalized"] = True
        if mm: A["min"] = [float(x) for x in a.min(0)]; A["max"] = [float(x) for x in a.max(0)]
        s.j["accessors"].append(A); return len(s.j["accessors"]) - 1
    def tex(s, im, q=84):
        b = io.BytesIO(); im.save(b, "WEBP", quality=q, method=6); s.j["images"].append({"mimeType": "image/webp", "bufferView": s.view(b.getvalue())}); s.j["textures"].append({"sampler": 0, "extensions": {"EXT_texture_webp": {"source": len(s.j["images"]) - 1}}}); return len(s.j["textures"]) - 1
    def mat(s, name, color=None, normal=None, orm=None, factor=(1, 1, 1, 1), rough=1.0, metal=0.0, alpha=None, double=False, ns=1.0, emissive=None):
        p = {"baseColorFactor": list(factor), "roughnessFactor": rough, "metallicFactor": metal}; m = {"name": name, "pbrMetallicRoughness": p}
        if color is not None: p["baseColorTexture"] = {"index": s.tex(color)}
        if orm is not None: t = s.tex(orm, 80); p["metallicRoughnessTexture"] = {"index": t}; m["occlusionTexture"] = {"index": t}
        if normal is not None: m["normalTexture"] = {"index": s.tex(normal, 86), "scale": ns}
        if alpha: m["alphaMode"] = "MASK"; m["alphaCutoff"] = alpha
        if double: m["doubleSided"] = True
        if emissive: m["emissiveFactor"] = list(emissive)
        s.j["materials"].append(m); return len(s.j["materials"]) - 1
    def prim(s, pos, nor, uv, idx, mat, joints=None, weights=None):
        a = {"POSITION": s.acc(pos.astype("<f4"), "VEC3", 5126, mm=True), "NORMAL": s.acc((np.clip(nor, -1, 1) * 127).round().astype("i1"), "VEC3", 5120, True), "TEXCOORD_0": s.acc(uv.astype("<f4"), "VEC2", 5126)}
        if joints is not None: a["JOINTS_0"] = s.acc(joints.astype("u1"), "VEC4", 5121); a["WEIGHTS_0"] = s.acc(weights.astype("u1"), "VEC4", 5121, True)
        big = len(pos) > 65535; i = s.acc(idx.astype("<u4" if big else "<u2").ravel(), "SCALAR", 5125 if big else 5123, target=34963); return {"attributes": a, "indices": i, "material": mat}
    def mesh(s, prims, name=""): s.j["meshes"].append({"name": name, "primitives": prims}); return len(s.j["meshes"]) - 1
    def node(s, name, parent=None, **k):
        s.j["nodes"].append({"name": name, **k}); i = len(s.j["nodes"]) - 1
        (s.j["scenes"][0]["nodes"] if parent is None else s.j["nodes"][parent].setdefault("children", [])).append(i); return i
    def skin(s, joints, ibm): s.j.setdefault("skins", []).append({"joints": joints, "inverseBindMatrices": s.acc(ibm.transpose(0, 2, 1).reshape(-1, 16).astype("<f4"), "MAT4", 5126, target=None)}); return len(s.j["skins"]) - 1
    def save(s, path):
        while len(s.bin) % 4: s.bin.append(0)
        s.j["buffers"] = [{"byteLength": len(s.bin)}]
        for k in ("materials", "textures", "images"):
            if not s.j[k]: del s.j[k]
        js = json.dumps(s.j, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
        open(path, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(s.bin)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(s.bin), 0x004E4942) + bytes(s.bin)); return path

def weld(P, N, UV, *rest):
    """per-corner arrays → unique vertices + index"""
    key = np.concatenate([np.round(P * 20000), np.round(N * 60), np.round(UV * 8192)], 1).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); return [a[first] for a in (P, N, UV, *rest)] + [inv.reshape(-1, 3)]
