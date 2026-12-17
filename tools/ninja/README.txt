Rendert die Ninja-Sprites (web/src/pages/minigames/ninja/*.png).

    pip install bpy pillow
    python make_ninja.py -- ./out   # erzeugt <farbe>_<frame>.png, 6 Frames je 192 px

Danach je Farbe die 6 Frames nebeneinander zu einem Streifen (1152x192) zusammenfügen.

make_sports.py: ball, goal frame, Tauziehen ninjas and flag (Blender). Standard from 3.152: new game visuals are real Blender renders, and every game screen
uses web/src/pages/minigames/Stage.tsx (fits portrait/landscape, phone/tablet/PC, big touch controls).
make_covers.py: Cover-Renders der Minispiele (python make_covers.py -- OUTDIR colors.json [ids])
