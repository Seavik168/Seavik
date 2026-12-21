# Spider-Man shoulder animation

The 92 × 92 reference shows an inverted character with a broad mask, large white lenses and a red-and-blue webbed costume. This miniature is about three heads tall. Its shorter legs and folded boots bring the silhouette close to the supplied still. The motion combines hand-authored keyframes and procedural movement.

## Entrance

The hands grip a single strand as it lowers the folded body. The 2.38 s `WebHang` clip includes the descent and a glance toward the portrait. The 0.68 s `TuckedFlip` clip rotates the pelvis in three dimensions and extends the legs before contact. After the landing, click or tap successively to wave, point and replay a jump and pendulum swing.

## Rebuild the assets

Run from the repository root with Node 22.12 or newer, the project's npm dependencies and Blender 4.5. The Python entry point also runs with the standalone Blender Python module. The tested setup used Python 3.11, bpy 4.5.3 and NumPy 1.26.4.

```sh
python3.11 -m venv /tmp/shoulder-build
/tmp/shoulder-build/bin/python -m pip install bpy==4.5.3 numpy==1.26.4
/tmp/shoulder-build/bin/python scripts/blender/create_character.py --source
/tmp/shoulder-build/bin/python scripts/blender/create_character.py --mobile
npm run test:character
```

With the Blender desktop application use the following commands with Node available on PATH.

```sh
blender --background --python-exit-code 1 --python scripts/blender/create_character.py -- --source
blender --background --python-exit-code 1 --python scripts/blender/create_character.py -- --mobile
```

The script starts with an empty scene. Use background mode to avoid replacing an open unsaved scene. The optional source file at `output/web-hero/Spider-Man.blend` opens on a four-second loop. Play frames 1–240 at 60 fps. Frame 241 repeats the first pose. The scene includes the animated strand, a square camera, four studio lights, packed textures, the editable rig and the Smile shape key for both lenses. The MP4 exporter adds the glowing backdrop and animated sparks during compositing.

Enable viewport overlays to see the bones. Set the IK influence on a forearm or shin above zero to use its handle. The four handles are excluded from export. The motion source is `bake.mjs`. The GLBs contain 30 baked clips. Rebuilding regenerates the mesh from Python. To keep manual mesh edits, export the edited bind rig without the studio objects or animations to a separate GLB using the original joint names. Then run `node scripts/blender/bake.mjs bind.glb public/models/character.glb`.

## Where to adjust the motion

- `create_character.py` defines the proportions, topology, bind axes, skin weights, curved eyepieces and woven PBR maps. The UV atlas separates the mask, torso, webbed limbs and plain blue fabric. The material uses vertex colors for garment panels so the panel boundaries remain clear at miniature size.
- `studio.mjs` sets the four-second sway and orientation shared by the Blender timeline and close-up video.
- `bake.mjs` samples named FK poses and IK targets into quaternion tracks. The solver in `lib/character/Rig.js` works in metres with +Y up and +Z toward the camera. Keep the joint lengths and bind rotations intact. Motion samples share identical accessors, so clone clips before converting them to additive tracks.
- `AnimationController.js` owns the clip timeline, idle selection, attention springs, gesture queue, interrupted idle crossfades, additive breathing and contact correction. One click waves, two point, three trigger the jump and return. A maximum of three pending actions is accepted. Physical contact takes priority.
- `SwingPhysics.js` tabulates a damped pendulum at 240 Hz, then matches the release velocity to a ballistic segment. The stage applies translation to the entire rig to keep the animated grip on the cord. The post-contact ankle solve holds the feet in place while the pelvis drops.
- `Framing.js` sets the character size to 75% in the portrait, standalone loop and Blender camera. The shoulder stays at (968, 616) in the 1254 px portrait with 178.5 portrait pixels per model metre. The fitted sleeve edge and contact receiver depend on that photograph. The compact mesh is selected once at load for canvases up to 145 CSS pixels wide. Window resizing keeps the running rig.
- `components/ShoulderHero.jsx` loads Three and the selected GLB on intersection. A cold start with reduced motion uses the WebP directly. The separate poster also covers unavailable WebGL, context loss and model fetch failures. The canvas resumes from its paused time after visibility returns.

## Optional browser tools

Use a local Playwright installation and its Chromium build, or provide NODE_PATH and CHROMIUM_PATH. Playwright is used by the poster and video exporters and the integration checks. The poster script resolves JavaScript and the full model from disk using Playwright routing.

```sh
node scripts/blender/render-poster.mjs
node scripts/blender/render-video.mjs
npm run build
npm start -- -H 127.0.0.1 -p 3252
```

In a second terminal run `PORTFOLIO_URL=http://127.0.0.1:3252 npm run test:character:browser`. The test writes screenshots under `output/web-hero/`, counts suit draws, reports JavaScript heap usage after garbage collection and exercises mouse, touch, pause, scroll, a simulated hidden document, WebGL loss and restoration, resize, reduced motion and a forced model fetch failure. Browser timings include other work on the page. A short heap sample cannot establish long-term memory stability.

The video export uses FFmpeg with libx264. Set FFMPEG to its executable path if it isn't on PATH. The script renders the interactive portrait and a separate four-second studio loop in 1080 × 1080 at 60 fps. Use `node scripts/blender/render-video.mjs --stills` for PNG previews. The loop shows one full WebHang clip. The 11-second portrait render uses the portfolio's stage with the original transparent photograph over a studio gradient. Neither export is loaded by the site.
