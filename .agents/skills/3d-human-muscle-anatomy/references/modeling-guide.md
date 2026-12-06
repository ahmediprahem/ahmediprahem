# Modeling Guide

This guide turns `anatomy-standard.md` into geometry.

## 1. Form types (pick per muscle)

| Architecture | Geometry recipe | Examples |
|---|---|---|
| Fusiform | Lofted ellipse; widest at about 40–50% of length; tapers into tendon cylinders | Biceps brachii, gastrocnemius heads |
| Pennate (uni-, bi-, or multipennate) | Belly with a central tendon ridge; striations angled into it | Rectus femoris, deltoid |
| Fan / convergent | Wide base at the origin; vertices converge to a narrow insertion | Pectoralis major, temporalis, gluteus medius |
| Strap | Long, flat, constant-width ribbon | Sartorius, rectus abdominis |
| Sheet / flat | Thin shell following the underlying ribs or fascia | Latissimus dorsi, external oblique, trapezius |

Avoid identical ovals. Each muscle's silhouette should be readable from its outline alone.

## 2. Layering and fit
1. Place the joint centers from the skeleton:
   - shoulder at the glenohumeral joint
   - elbow at the trochlea
   - hip at the acetabulum
   - knee between the condyles
   - ankle at the talocrural joint
2. Model the deep muscles as the volume that supports everything above.
3. Shrink-wrap each superficial muscle onto the deeper layer, then offset it outward by 1–3 mm. No two meshes may intersect.
4. Tendons are thinner, smoother, and brighter. Aponeuroses (linea alba, thoracolumbar fascia, bicipital aponeurosis) are thin glossy sheets.
5. Retinacula at the wrist and ankle hold the tendons close to the bone. Model them as thin bands.

## 3. Fibers
- Use a direction field running origin → insertion per muscle (`anatomy-standard.md`).
  - **Blender:** a wave or stripe texture driven by the UV direction. Lay out each muscle's UVs so V runs along its fibers.
  - **Web:** a stripe texture, or a procedural shader with `sin(v * k)`, on the same UV convention.
- Keep stripe contrast low (5–10% luminance) so the form still reads first.

## 4. Materials and lighting
- Use the material colors in SKILL.md §5.
  - Deep layers are 10–15% darker than superficial ones.
  - Ghosted layers are 20–35% opaque.
- **Lighting:** a key light at 45° from the front and above, a fill at about 30% from the opposite side, and a rim light from behind so the silhouette separates.
- **Atlas renders:** use orthographic cameras and a neutral mid-gray or warm-white background.

## 5. Web pipelines
- **With Three.js** (when the project allows it):
  - pin an exact version
  - `OrbitControls`
  - one `Group` per region → layer → muscle
  - picking with `Raycaster`
  - labels via `CSS2DRenderer` or a projected HTML overlay
- **Dependency-free** (when the project forbids external libraries, as Zenha Pro does today):
  - hand-written WebGL: one vertex/fragment shader pair, a Lambert term plus a rim term, and per-part uniforms for color and opacity
  - build bodies from lofted ellipse rings (a "superellipse loft") per segment
  - pick by rendering part IDs to an offscreen framebuffer
  - keep the target around 15–25 KB
  - fall back to a 2.5D SVG figure, front and back, when WebGL is unavailable
- **Print:** export static front and back views as SVG or a high-resolution PNG.
  - For grayscale output, separate states with hatch patterns (diagonal, dotted, solid), not color alone.
- **Mobile:** touch-rotate, pinch-zoom, 44 px hit targets, and reduced motion when `prefers-reduced-motion` is set.

## 6. Measurement-driven (parametric) body figures
Use this for body-composition visuals, such as segmental lean or fat from a BIA report, or before/after comparisons.

1. **Base:** a simplified neutral body built from segments:
   - head and neck
   - trunk (chest, waist, and hip rings)
   - upper arm and forearm, L/R
   - thigh and calf, L/R
2. **Inputs per segment:** lean mass and fat mass in kg (or % of a reference), plus height and weight.
3. **Lean** drives the inner (muscle) radius. **Fat** drives an outer envelope offset. A visceral or abdominal fat input enlarges the waist ring specifically.
4. Scale each segment's radius with the **square root** of its mass ratio against a reference. Volume grows with radius², so this keeps changes proportional and believable.
   - Clamp the change to ±35% to avoid caricature.
5. **Color by state, against the reference range supplied by the product.** Never invent the clinical cut-offs.
   - Low, normal, and high each get a hue, and a pattern for print.
6. **Before → after:** interpolate the segment parameters over about 1.2 s with ease-in-out.
   - Offer a slider with a ghosted earlier shape.
7. **Honesty:**
   - Always label the figure "approximate illustration".
   - It is not a scan, and it shows no identifying features (no face detail, neutral body).
   - Use neutral, non-sexualized forms for every sex and body size.
8. **Transfer to another app:** send the parameter vector, not the mesh. It is a few hundred bytes, and the receiving app rebuilds the figure.
