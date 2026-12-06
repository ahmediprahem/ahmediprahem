# Visual references

This folder holds the owner's visual reference images:
- anatomical illustrations
- 3D anatomy models
- muscle layers
- attachment points

## Status
Two full-body references were added on 2026-12-06 (anterior, and posterior superficial/deep). The anatomical standard remains `../anatomy-standard.md`.

## How to add references
Save each image here with a descriptive name:

```
<region>-<view>-<layer>-<nn>.<png|jpg|webp>
```

- **region:** fullbody, head-neck, torso, shoulder, upper-limb, forearm-hand, hip, thigh, leg-foot
- **view:** anterior, posterior, lateral, medial, oblique
- **layer:** superficial, intermediate, deep, skeleton, attachments

Examples:
- `fullbody-anterior-superficial-01.png`
- `shoulder-posterior-deep-01.jpg`
- `thigh-anterior-attachments-01.png`

Then add one row per image to the index below.

Only add images the owner has the right to use. Do not commit sensitive personal or medical photos.

## Index

| File | Region | View | Layer | What it shows / what to take from it | Source and rights |
|---|---|---|---|---|---|
| `fullbody-anterior-superficial-01.webp` | Full body | Anterior | Superficial | Atlas-style 3D render, about 40 labeled structures. Take: neutral pose with palms forward; rose muscle with ivory tendons and aponeuroses (linea alba, inguinal ligament, patellar ligament, palmar aponeurosis, epicranial aponeurosis); the pectoralis major converging on the humerus; serratus slips interdigitating with the external oblique; 3 rectus intersections; the sartorius crossing inferomedially; the vastus medialis teardrop; a soft translucent blue body halo; labels outside the body with thin leader lines. | Owner-supplied; source and license unknown. **Internal reference only. Never copy it into a product or deliverable.** |
| `fullbody-posterior-superficial-deep-01.webp` | Full body | Posterior | Subject's right (image right in a posterior view) = superficial; subject's left = deep | Split-layer plate. The superficial side shows the trapezius, deltoid, latissimus, gluteus maximus, hamstrings, and gastrocnemius. The deep side shows the levator scapulae, rhomboids, supraspinatus, infraspinatus, teres minor/major, serratus posterior inferior, gluteus medius/minimus, gemelli, tibialis posterior, and soleus. Take: the split-layer technique for showing two layers in one view; the white thoracolumbar fascia diamond; flat 2D shading usable for print/SVG. | Owner-supplied; appears to be OpenStax *Anatomy & Physiology*, Fig. 11.4 (CC BY 4.0). Unverified. If reused, attribute OpenStax and confirm the license first. |

## How Claude uses these
1. Read this index and pick the rows matching the task's region, view, and layer.
2. Open those images with the Read tool, at reduced size if they are large.
3. Take silhouette, muscle form, layering, fiber direction, and labeling style from them.
4. Check the anatomy against `../anatomy-standard.md`. If they disagree, follow the standard and report the conflict.
5. List the files used in the output.
