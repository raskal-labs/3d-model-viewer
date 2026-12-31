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

### 2026-11-25 — Subject versus project collection and model families
Accepted: Pokémon is the reference subject library; P2 is the owning project library, with custom models as a category. Keep physical project storage independent of logical classification. The model picker groups loadable representations using persistent family IDs, distinguishes variants/formats from revisions, and only labels a branch head when provided by registry evidence. No automatic ancestry inference or source edits.

### 2026-11-25 — Collection drill-down and composite component presentation
Keep a single Banana Palm collection with three collapsed sections: apartment scene, imported objects, custom models. Show registry family labels rather than raw filenames as primary titles. Registry parent_model_id links place components under their owning assembly, with explicit opening of the complete assembly and searchable component IDs. No physical relocation or inferred family reassignment. Preserve existing version/variant grouping.

### 2026-11-25 — Object-first apartment browsing
Supersedes the three-folder Banana Palm arrangement. Two project folders, Objects and Apartment, with original/source, Initial and PS1 edition labels and source-specific provenance. A registry-provided browse-family key can link a replacement with the original placed-object role without merging their immutable source model identities. Identical bytes within the same source model family can collapse to a preferred representation with archived copies still accessible. Distinct geometry is never deduplicated on names or assumed equivalence. Source links distinguish material actually used from candidates not used.

### 2026-11-25 — Visibility and control profiles
One model per current structural revision; cutaway is a view state, not a separate current asset. Tagged studioVisibilityGroup and studioCutawayCap node metadata provide semantic visibility controls, with a named top-level group fallback for other multipart imports. Visibility is intended for inspection; not saved as a pose or source geometry. Prior shell representations are historical. Architecture profile hides decorative effects and part editing by default, clears active decorative effects on load, and exposes visibility; stone profile offers Resonance effects; character/general offer ordinary effects and applicable editing. Explicit Show all controls restores the hidden advanced groups without bypassing existing animation/asset capability checks. Collection-based defaults are provisional; per-asset control_profile metadata can override them. No transform-system redesign or repair claimed.

### 2026-11-25 — Viewer-first controls
Hide pose and part-transform editing across all profiles by default; retain optional Show all controls access, with animation playback independently available on animated models. Close touch editing when returning to normal mode. Blender is the preferred geometry-editing workflow. Three view-only apartment derivatives excluded from published library; genuine structural revisions retained. Source cutaway files remain for reproducibility.
