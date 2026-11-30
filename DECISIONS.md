# 3D Model Viewer — decision log

**Authoritative status/queue:** [PROJECT.yaml](./PROJECT.yaml) and [WORK.yaml](./WORK.yaml). This file records **accepted choices, rationale, consequences, supersession**, and open alternatives rather than a competing to-do list.

## Accepted — 2026-11-07: hybrid V2 rebuild and component reuse

Rebuild the architecture and GUI around a general-purpose viewer, **without** discarding reusable code. Keep Three.js, Porygon2/Chief source assets, render effects, model/camera presets, and valuable gesture-first/precision-control code. Refactor/extract algorithms; do not transplant V1's semantic four-colour shader, duplicated loader, global-state coupling and old DOM interface wholesale.

**Reason:** V1 is small but specialized. General materials, rigged GLB and full mobile comparison require different state boundaries; an in-place refactor risks repeatedly undoing original assumptions.

**Supersedes:** the implicit preference to keep extending the current monolithic viewer indefinitely.

## Accepted — 2026-11-07: preserve style, not restrictions

Simplified Porygon2 design remains important: keep its economical geometry and four-colour *appearance preset*. No forced low-colour interpretation of arbitrary imported GLB materials; native source fidelity is the V2 default. Only consider light-touch anatomy changes as a **separate** task.

## Accepted — 2026-11-07: iPhone viewer/inspector first, not Blender

Prioritize visual inspection, adaptive touch camera navigation, comparison, source model import, portable looks and small reversible edits. Defer full topology, sculpting, rig authoring and advanced CAD tools.

## Accepted — 2026-11-07: parallel foundation and GUI prototypes

Run V1 baseline, Pages isolation and first model importer spike alongside **three** UI prototype concepts: canvas-first, adaptive contextual controls, modular/precision. Final GUI selection remains **Proposed** until evaluated on common tasks and a real iPhone.

## Accepted — 2026-11-07: preserve V1, private fixtures and source authority

V1 stays in place until V2 acceptance; neither `233.glb` nor private historical user screenshots are redistributable test fixtures without rights review. This repo, `raskal-labs/3d-model-viewer`, is authoritative for viewer code and documentation. The separate Pages repo is not a second project authority.

## Accepted — 2026-11-07: source-local Atlas v2 enrollment structure

Use `.atlas/project.yaml` pointing to one PROJECT.yaml for shared state and one WORK.yaml for milestones/tasks/threads; CONTRACT/DECISIONS/ARCHITECTURE/PROGRESS own their distinct meaning. This local binding doesn't automatically update Atlas's central index. Preserve `atlas.porygon` parent relationship without creating an unreviewed duplicate parent entity.

## Accepted — 2026-11-09: standard orthographic model views

V2 includes a perspective/orthographic projection toggle with Front, Back, Left, Right, Top and Bottom snap views. Preserve target, view direction and approximate apparent scale when changing projection; retain free orbit, pan, zoom and frame-to-fit. An optional orientation cube can expose face/edge/corner snaps without becoming a permanent mobile control. Imported assets may have different forward/up conventions, so model orientation must be explicit and correctable. Coordinate and UI implementation belongs to M1/M3 and comparison alignment to M4; this is not a new milestone. Implementation remains **Proposed** in WORK.yaml.

## Proposed / open

- GUI pattern selection after real task comparison (`ux-review`).
- Offset-crosshair precision selection for tiny eye geometry (`mobile-precision`).
- Vite/build and GitHub Pages nested-route strategy; first inspect deployment (`m0-pages`).
- Which optional Meshopt/KTX2 import codecs have demonstrated fixture need.
- Where the private Draco reference can be tested lawfully without publication.
- Whether and when a separate simplified anatomy revision should be accepted (`anatomical-model`).
- Central Atlas child entity identity and dashboard source-registration mechanism (`atlas-enrollment`).

Changes to accepted decisions must include a new dated entry and clearly identify superseded constraints.

## Accepted — 2026-11-30: independent viewer, visual playground and calibration

Gallery is the shared library/browse authority; Model Studio is the lightweight viewer and optional appearance playground; Blockbench is the model-authoring workshop. Remove duplicate Model Studio browsing only after the shared picker/handoff is verified. Retain local loading and standalone/embedded operation. Advanced tools are explicitly activated and dynamically loaded, not merely visually hidden. Include renderers, effects, lighting, skyboxes, colours and texture import/overrides; keep UV authoring, painting and topology editing outside scope. Whole-model XYZ transforms, physical ruler/scale and floor/pivot alignment are the deliberate editing exception; source is immutable until explicit compatible export/new revision. See [MODEL_STUDIO_PLAN.md](MODEL_STUDIO_PLAN.md) for scope, proposed sequence and feasibility questions.

Supersedes the earlier independent library UI and generic object-editing direction where conflicting; retain historical implementation evidence, useful looks and gestures. Do not retire legacy pose controls or routes before audit and review. Advanced renderer implementation and Gallery revision save-back remain Proposed, not established capabilities.

## Accepted — 2026-11-30: viewer core reuse

Make the independently loadable viewer a reusable component available to other applications, with a narrow lifecycle and loading/rendering/navigation interface. Start inside the existing repository; avoid a separate service or package unless justified. Gallery embedding is part of the implementation plan; other candidate host integrations are exploratory. See MODEL_STUDIO_PLAN.md §2 and work item studio-viewer-core. This is a design decision, not evidence of implementation.

## Proposed — 2026-11-30: naming shortlist

User-favoured names: Render Lab, Model Viewer, Viewport, Facet. Suggested hierarchy: Facet (application), Viewport (reusable core), Render Lab (playground), Model Viewer (functional descriptor). Final naming remains open; no repository, URL or project identity changes authorized.
