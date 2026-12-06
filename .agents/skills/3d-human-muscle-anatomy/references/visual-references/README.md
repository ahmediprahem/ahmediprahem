# Visual references

This folder holds the owner's visual reference images:
- anatomical illustrations
- 3D anatomy models
- muscle layers
- attachment points

## Status
**No anatomy images are in this folder yet.**

When the skill was upgraded (2026-12-06), the reference images the owner described were not received. Only `SKILL.md` was attached. Until images are added, the anatomical standard is `../anatomy-standard.md`.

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
| _(empty)_ | | | | | |

## How Claude uses these
1. Read this index and pick the rows matching the task's region, view, and layer.
2. Open those images with the Read tool, at reduced size if they are large.
3. Take silhouette, muscle form, layering, fiber direction, and labeling style from them.
4. Check the anatomy against `../anatomy-standard.md`. If they disagree, follow the standard and report the conflict.
5. List the files used in the output.
