# Kestrel implementation and test results

The local production build passed on 21 December 2026. No production deployment or push was performed. Open [the visual comparison](review.html) for the original portrait composition, new landing sequence, click cycle and viewport captures.

## Files

| Files | Purpose |
| --- | --- |
| [Desktop model](../../public/models/character.glb) and [compact model](../../public/models/character-mobile.glb) | GLB with 67 deformation bones, 28 named animation clips, two materials and three embedded maps |
| [Blender source](Kestrel.blend) | Editable bind rig with four additional non-deforming handles, 13,061 source vertices and packed fabric maps |
| [Static pose](../../public/models/character.webp) | Transparent render for reduced motion and failures |
| [Blender scripts and instructions](../../scripts/blender/README.md) | Geometry, rigging, skin envelopes, FK and IK clip baking, poster generation |
| `lib/character/` | Rig, timeline, idle behavior, interaction queue, pendulum, lighting, shadow receiver and WebGL resources |
| `components/ShoulderHero.jsx`, `app/shoulder-hero.css` | Responsive mount, adaptive resolution, pause and visibility handling, fallback and pointer input |
| `components/HeroPortrait.jsx` | Updated alternate text only |
| `scripts/tests/`, `package.json` | Automated checks and npm commands |

The previous `lib/drawShoulderHero.js` and `lib/shoulderMotion.js` were retired after browser verification. They remain available in the repository history at 7002f9d. The original photo, header, Clawd, layout and SEO were left intact.

## Verification

- Both GLBs passed the Khronos validator with zero errors and zero warnings. The two informational notices per file concern unused visor UVs and tangents. The desktop mesh has 25,352 triangles and the compact mesh has 15,320.
- Blender 4.5.3 reopened the saved source and found 71 bones and all three images packed. The GLBs contain the motion clips. The Blender source contains the rest rig.
- All five Node tests passed. GLTFLoader read both assets. Checks covered bind-pose agreement, normalized weights, quaternion continuity, fixed limb lengths, every clip's sampled vertices, the rope attachment, planted boots and the click cycle. The Node loader stubbed bitmap decoding. Chromium decoded the embedded textures.
- The Next.js production build passed. Chromium exercised cursor tracking, rapid clicks, touch, the shared pause button, viewport exit, a simulated hidden document, forced WebGL loss and restoration, reduced motion and a blocked model request. Both normal browser runs completed without console or page errors.
- Screenshots covered 320 × 568, 390 × 844, 768 × 1024, 844 × 390, 1280 × 800, 1440 × 960 and 1920 × 1080. The compact variant is selected on load and retained when the viewport rotates.

## Measurements

The integration test counted actual suit draws on a local production build in headless Chromium with SwiftShader at 2× device scale. Interaction timing includes two screenshot captures. Memory is the whole page's JavaScript heap after explicit garbage collection, excluding GPU memory.

| Emulated viewport | Resting FPS | Interactive FPS | Heap before and after one cycle |
| --- | ---: | ---: | ---: |
| 1440 × 960 | 46.5 | 42.7 | 8,714 → 9,313 KiB |
| 390 × 844 | 60.0 | 59.8 | 8,804 → 9,360 KiB |

The desktop run fell below the 60 FPS target under software rendering. The isolated 264 × 483 stage benchmark took roughly 9 ms per frame for the full mesh and 6 ms for the compact version. These short tests do not establish long-term memory stability or performance on physical phones, Safari or hardware GPUs.

The design uses a stylized fitted costume and an original procedural performance. It uses a photograph-aligned shadow receiver and analytic contact correction. It does not simulate jacket or costume cloth.
