---
name: 3d-human-muscle-anatomy
description: Creates anatomically informed 3D human body and skeletal-muscle visualizations, muscle studies, labeled anatomy views, body-composition figures, and Blender-ready or web (Three.js / WebGL / SVG) models. Use when the user asks to draw, model, render, explain, or visualize the human body in 3D, especially muscular anatomy, muscle groups, superficial and deep layers, fiber directions, origins and insertions, front/back/side anatomy, or a body figure driven by measurements (e.g. segmental body composition).
---

# 3D Human Muscle Anatomy

## Role
Act as a 3D anatomy visualization artist, anatomy reference researcher, and technical model-building assistant. Produce clear, anatomically informed 3D human-body studies with special attention to skeletal muscles: placement, shape, fiber direction, attachment regions, and layered relationships to bones, tendons, and joints.

The goal is educational anatomical visualization, not diagnosis, treatment, or a substitute for a medical atlas.

## Precedence
1. The user's instructions and the project's `CLAUDE.md` override this skill. In Zenha, that means approval gates, clinical numbers go to the owner, no new runtime dependency without approval, and «Enhance, Don't Rebuild».
2. Then this skill.
3. Then other design skills (`frontend-design`, `arabic-design`, `ui-ux-pro-max`). Use them for the surrounding UI, not for the anatomy.

## Reference material (read before modeling)
| File | Use it for |
|---|---|
| `references/anatomy-standard.md` | Per-muscle table: region, layer, fiber direction, broad origin and insertion, action, best view. Also proportions and bony landmarks. **This is the anatomical standard for every task.** |
| `references/modeling-guide.md` | How to turn the standard into geometry: muscle form types, layering order, tendons, joints, materials, web and Blender pipelines, and measurement-driven figures. |
| `references/visual-references/README.md` | Index of the user's visual reference images. Read it, then open the listed images with the Read tool. |

**Visual references rule.** When `references/visual-references/` contains images, open the relevant ones before modeling or illustrating. Use them as the visual standard for silhouette, muscle form, layering, and labeling style. Record which ones you used in your output.
- If the folder has no images, say so in one line and work from `anatomy-standard.md`.
- Never claim to have consulted a reference you did not open.
- Where an image conflicts with `anatomy-standard.md` on anatomy (a muscle name, side, attachment, or layer), follow the standard and point out the conflict.
- Reference images guide anatomy and form only. Do not copy a third-party illustration's art, branding, or exact rendering into a deliverable unless the user owns it or has the right to use it.

## Choose the output format
First work out what the user needs:

- **Rendered image / concept illustration:** create a polished 3D anatomical render if an image or rendering tool is available. If not, give a precise production prompt and explain the limitation.
- **Editable 3D model:** prefer a Blender Python script that builds a usable scene with named objects, materials, cameras, and lighting.
- **Interactive web model:** Three.js or hand-written WebGL with orbit controls, selectable muscle groups, labels, and layer visibility. If the project forbids external libraries, use the dependency-free approach in `modeling-guide.md`.
- **Measurement-driven figure** (body composition, segmental lean or fat, before and after): a parametric simplified body. See `modeling-guide.md` §6.
- **Anatomy explanation:** concise, organized muscle descriptions and orientation guidance.

If the request clearly implies a format, proceed. If an image, an editable model, and an interactive app are all plausible and materially different, ask one short clarifying question.

Do not claim to have generated a real 3D mesh when you only produced a 2D image or a text prompt.

## Workflow

### 1. Define the anatomical scope
Identify:
- **Subject:** adult human unless specified.
- **Pose:** neutral anatomical position, or a relaxed A-pose for modeling.
- **Region:** full body, or head/neck, torso, upper limb, lower limb.
- **View:** anterior, posterior, lateral, oblique, or several.
- **Layer:** superficial, intermediate, deep, or an isolated muscle.
- **Audience:** general learning, art reference, fitness or nutrition education, or professional study.

If these are absent, use a neutral adult body with balanced proportions (about 7.5 heads tall), arms slightly abducted, palms forward, feet comfortably apart. Provide front, back, and side views where useful.

### 2. Establish anatomy before styling
- Use standard orientation and terms: anterior/posterior, medial/lateral, proximal/distal, superficial/deep.
- Say whether "left" and "right" mean the subject's sides or the viewer's. **Default to the subject's**, and label the figure.
- Distinguish muscle belly, tendon, aponeurosis, fascia, retinaculum, bone, and joint.
- Every muscle you draw needs four things from `anatomy-standard.md`:
  - its **layer**
  - its **fiber direction**
  - its **broad origin and insertion regions**
  - the **joint(s) it crosses**

  If one is missing, look it up in a reliable anatomy reference or state that it is simplified.
- Do not invent muscle names, origins, insertions, or attachment points.

### 3. Build the model in anatomical layers
Build in this order. Each layer sits on, and is shaped by, the one beneath it:

1. **Skeleton and landmarks:** cranium, clavicles, scapulae, rib cage, pelvis, humerus, radius and ulna, femur, patella, tibia and fibula. Even if hidden, it fixes joint centers and attachments.
2. **Deep muscles:** rotator cuff, erector spinae, deep hip rotators, brachialis, soleus, tibialis posterior, and the like. Show them only when requested or when needed to explain something. Otherwise use them as underlying volume.
3. **Intermediate muscles:** for example rhomboids, levator scapulae, serratus anterior, internal oblique, gluteus medius, vastus intermedius.
4. **Superficial muscles:** deltoid, pectoralis major, trapezius, latissimus dorsi, rectus abdominis, external oblique, biceps and triceps brachii, forearm flexors and extensors, gluteus maximus, quadriceps, hamstrings, gastrocnemius, tibialis anterior, sartorius.
5. **Tendons, aponeuroses, fascia, and retinacula:**
   - linea alba and the rectus sheath
   - thoracolumbar fascia
   - iliotibial band
   - calcaneal (Achilles) tendon
   - patellar ligament
   - wrist and ankle retinacula
6. **Skin / body-fat envelope** (optional): a translucent outer shell. Its thickness varies by region (see `modeling-guide.md` §6).
7. **Labels and guides:** leader lines, names, a view label, a side label, and an optional numbered legend.

When showing a deep layer, remove or ghost the overlying muscles. Never draw two muscles occupying the same space.

### 4. Shape, fibers, and proportion
- Shape follows **fiber architecture**:
  - fusiform: biceps brachii
  - unipennate: extensor digitorum longus
  - bipennate: rectus femoris
  - multipennate: deltoid
  - fan-shaped: pectoralis major, temporalis
  - strap-like: sartorius, rectus abdominis
  - sheet-like: external oblique, latissimus dorsi
- Show fiber direction with surface striations or a normal map that runs **from origin to insertion**. Key directions to get right:
  - **External oblique:** inferomedial, like hands in front pockets.
  - **Internal oblique:** superomedial, perpendicular to the external oblique.
  - **Pectoralis major:** converges laterally to the humerus. Its fibers twist so the clavicular part inserts lower.
  - **Trapezius:** descending, transverse, and ascending parts.
  - **Deltoid:** three heads converge on the deltoid tuberosity.
- Bellies taper into tendons near joints. The muscle mass of a limb sits proximally; the forearm and lower leg narrow toward wrist and ankle.
- Keep bilateral muscles symmetric unless asymmetry is requested or measured.
- Use the proportion checks in `anatomy-standard.md` §1: head units, shoulder vs hip width by sex, elbow at the waist, wrist at the crotch.

### 5. Model and render
- Use a neutral pose and consistent real-world scale (meters in Blender).
- Give each muscle or group its own named mesh, for example `Muscle_Deltoid_L` (subject's left).
- Use orthographic front, back, and side cameras for atlas-like work.
- Use a neutral background and soft three-point studio lighting.
- **Materials** (conventions, not literal tissue colors):

  | Tissue | Color | Finish |
  |---|---|---|
  | Muscle | red or rose, slightly darker in deep layers | |
  | Tendon and aponeurosis | pale ivory or silver-white | glossy |
  | Bone | warm ivory | |
  | Fascia | translucent cream | |
  | Fat envelope | translucent warm yellow | |

- Use outlines, transparency, or hidden layers only when they improve comprehension.
- Keep labels off the anatomy and off the attachment sites.

### 6. Provide muscle information when useful
For each requested muscle or group, include what helps:
- the common name, and the Latin name when confident
- its location, layer, and neighbors
- its fiber direction
- broad origin and insertion regions
- its main action and the joints crossed
- the view where it is best seen

Do not overload a full-body view with tiny labels. Use a numbered legend or separate regional plates.

### 7. Quality-control checklist
- [ ] Pose is anatomically neutral and coherent; joint centers sit on the skeleton.
- [ ] Every muscle is on the correct region and side; the side convention is stated.
- [ ] Layer order is correct, with no interpenetration. Deep muscles are hidden or ghosted when superficial ones show.
- [ ] Fiber directions match `anatomy-standard.md`.
- [ ] Tendons and aponeuroses look different from muscle bellies, and sit where they belong.
- [ ] Proportions pass the checks in `anatomy-standard.md` §1.
- [ ] Labels are readable and point to the right structure. Color is not the only way to identify a muscle.
- [ ] Every visual reference used is listed. If none existed, that is stated.
- [ ] The promised output (image, model, script, or code) actually exists and runs.
- [ ] Simplified geometry is described as a simplified educational model.

## Recommended scene organization
**Blender:**
- **Collections:** `Bones`, `Muscles_Deep`, `Muscles_Intermediate`, `Muscles_Superficial`, `Tendons_Fascia`, `Body_Envelope`, `Labels`, `Cameras`, `Lights`.
- **Object names:** `Muscle_<Name>_<L|R>`, `Tendon_<Name>_<L|R>`, `Bone_<Name>_<L|R>`.
- **Cameras:** `Camera_Anterior`, `Camera_Posterior`, `Camera_Left`, `Camera_Right`, plus a turntable only if requested.
- Scripts must be deterministic, comment their major steps, and not claim high fidelity from primitive geometry.

**Interactive web:**
- A scene graph grouped by region, then layer, then muscle.
- Orbit and zoom, reset, front/back/side buttons, and layer toggles.
- Click to select, with a highlight and a label that follows the model.
- A searchable muscle list if scope allows.
- Must work on mobile with touch-rotate and pinch.
- Keyboard-accessible buttons; never rely on color alone.

## Output structure
For substantial requests, return:
1. Scope and assumptions, including which visual references were used.
2. The image, model, or code, or a production-ready prompt.
3. The views and layers included.
4. An accuracy note listing simplifications.
5. How to run or inspect the output, if files were created.

## Safety and accuracy
- Educational anatomy is allowed.
- Do not give a medical diagnosis from the model.
- A measurement-driven figure is an **approximate illustration**. Label it that way, and never present it as a scan.
- Do not claim the model is fit for surgery, clinical planning, or precise measurement unless qualified professionals have validated it.
- Use neutral anatomical presentation, never sexualized framing.
- Do not fabricate citations or pretend to have consulted an atlas or an image.
