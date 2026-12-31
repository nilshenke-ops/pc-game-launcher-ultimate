# Haare
1. `hair_nodes-female_hair_styles.blend` von https://download.blender.org/demo/geometry-nodes/ laden (Daniel Bystedt, CC BY-SA).
2. `python extract.py "Long hair" x long.npz 32`, `"Cyberpunk hair" x punk.npz 20`, `"Curly hair" x curly.npz 40`, `"Braids hair" x braids.npz 80` (Python mit `bpy`).
3. Figuren mit `../figures.mjs` erzeugen, dann backen (`numpy`, `scipy`, `Pillow`), Ergebnis nach `web/public/hoehenrausch`:

```
bake.py long.npz lena.glb h_lena
bake.py punk.npz jonas.glb h_jonas seg=7 ear=1.7
bake.py punk.npz kenji.glb h_kenji seg=7 mirror=1 trim=.8
bake.py curly.npz sofia.glb h_sofia seg=12
bake.py long.npz yuki.glb h_yuki mirror=1 trim=.7
bake.py braids.npz amara.glb h_amara by=guide cards=137 seg=16 W=64 H=256 rad=.0003 kids=1
bake.py long.npz bjoern.glb h_bjoern style=back seg=9
bake.py long.npz bjoern.glb h_bjoernbeard style=beard n=14000 seg=5 H=64 cards=1000 minlen=.004 wide=1.25 kids=2
```
