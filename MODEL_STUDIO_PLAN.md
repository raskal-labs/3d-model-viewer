# Model Studio — lightweight viewer and visual playground

Design direction agreed 2026-11-30. Implementation and performance acceptance remain Proposed; this is not a release or authorization to deploy. Current work/status authority: [WORK.yaml](WORK.yaml). Current checkpoint: [PROJECT.yaml](PROJECT.yaml). This direction supersedes conflicting scope in the historical V2 plan, not its useful evidence.

## 1. Product and ownership

**Gallery is the library; Model Studio is the playground; Blockbench is the workshop.**

- Gallery alone owns shared browsing, search, filtering, thumbnails, asset identity, metadata, provenance, storage and revisions. Remove Model Studio's independent catalogue and browsing UI after equivalent Gallery access is accepted. Do not remove local file loading or conflate a viewer cache with a catalogue.
- Model Studio is a fast, mobile-first 3D viewer, inspector, rendering playground and physical calibration tool. No mesh construction, vertex/edge/face editing, UV authoring, painting, atlas authoring, rig or animation authoring. Existing playback, inspection and visual experiments are useful; assess legacy pose/part editing separately rather than silently losing useful work.
- Blockbench is the primary geometry/UV/texture-authoring application. Audit its actual capabilities, extensions and conversion fidelity before delegating any existing feature. Do not promise lossless arbitrary GLB import or round-trip.
- Original source bytes and intrinsic materials remain immutable by default. Appearance experiments belong to a scene/preset; deliberate supported exports produce new bytes, never silently overwrite an original. Gallery revision registration/save-back is a separate gated integration, not presumed available.

## 2. Independent viewer first

One reusable viewer core, usable standalone and embedded in Gallery or other clients. Start empty when no asset is supplied; render original materials with inexpensive neutral lighting, camera framing, orbit/pan/zoom/roll, resize and useful loading/error states. Preserve proven gestures and precision navigation; keep the model front and centre, no mandatory advanced panel or asset picker at startup. Local GLB/glTF, OBJ/MTL, STL and supported sidecars/codecs remain accessible; format support and diagnostics are tested, not assumed. Offline local opening must work after necessary app/decoder assets are available; no mandatory account, CDN or Gallery availability.

### Reusable viewer component (working name: Viewport)

The independent viewer is an intentionally reusable capability, not merely a stripped-down page of the full application. Extract an importable JavaScript component in this repository first; a separate repository, service, framework or package publication is not required. Keep the base rendering dependency shared and its public interface narrow: mount/unmount, load/replace an asset or caller-supplied scene, camera/framing/projection commands, resize, render invalidation, loading/error events and explicit resource disposal. Preserve caller ownership of assets and domain state; define supported resource lifetimes and avoid global singleton assumptions.

Candidate consumers: Gallery (interactive asset preview), the full Model Studio application (optional Render Lab and calibration), gemstone designer (live generated-model preview), bed/room project (spatial visualisation), and Pocket UI (embedded objects where useful). The latter three are potential adopters, not committed migrations. Domain-specific editing remains with each host. The core must not import the full app shell, Gallery client, advanced modules or host-specific logic. Prefer simple module embedding; an isolated route/iframe is an alternative where authorization or deployment isolation requires it. Consumers explicitly opt into additional tools. Use versioned compatibility, independent instance lifecycles and a minimal synthetic host integration test before promoting this to a shared dependency; assess adoption and release packaging only when demonstrated demand justifies it.

**Manual activation means actual lazy loading**, not CSS hiding. Split optional tools into dynamic imports with independently managed dependencies and lifecycle. No prefetch of advanced code, shaders, skyboxes, high-cost renderers or tool assets on default startup. No initialization before explicit activation; a persistent scene can retain applied results until reset while unused expensive passes, animation loops, listeners and GPU resources are stopped/disposed when no longer needed. No model reload when opening a module. Loading failures must leave the base viewer usable. Avoid a separate renderer per visual preset or an unnecessary framework migration. Reuse source and caches where practical; baseline before restructuring.

Optional groups: View/Inspection, Transform & Calibrate, Renderer, Materials/Textures, Lighting, Skyboxes/Environment, Effects, Capture and Presets. A user can activate any combination; the core is shared, not three competing apps. Canvas-first touch UI; progressively disclosed controls, precision input, undo/reset, portrait/landscape/desktop, accessible labels.

## 3. Transform & Calibrate

The deliberate exception to view-only editing is accurate whole-model spatial calibration. Distinguish camera orbit from actual model rotation.

- Numeric and direct gizmo controls for translation X/Y/Z (physical units), rotation X/Y/Z (degrees), uniform or independent scale X/Y/Z, editable width/height/depth; lock proportions by default. Local/world axes, explicit pivot (origin/centre/base/custom), optional snapping, per-axis reset and undo/redo.
- Defined world convention Y-up, ground Y=0, explicit model front/forward orientation rather than guessing it. Show metric/imperial ruler and grid; inspect actual transformed bounds, not camera fitting. Snap lowest transformed point to floor, horizontally centre, set upright or align a chosen face to ground, calibrate two selected points against a known distance. One-click centre/ground workflow; do not invent scale without a supplied dimension.
- Separate temporary scene transform, export transform and source. Preserve original geometry/materials/UVs and hierarchy; choose safe root transform or bake only when supported, accounting for normals, negative/non-uniform scale, animations/skins and node hierarchy. Warn/refuse unsupported cases; round-trip verification required. GLB exports use consistent metres and front/up metadata conventions; verify floor contact and dimensions numerically.
- Inspection may include orthographic/perspective views, six axial snaps, dimensions, wireframe, actual facet/edge overlays, normals, and optional reference comparison/cross-sections. Distinguish triangulation edges from planar facet boundaries.

## 4. Visual playground

Original appearance always available with exact reset. Separate source asset, scene (camera/transform/light/environment), appearance overrides, render pipeline and capture settings. Use shared state and versioned presets; no silent destructive material writes.

| Module | Scope |
| --- | --- |
| Renderer | Source PBR/neutral, clay, unlit, technical/normals, cel/toon, pixel/retro and legacy artistic styles; optional higher-quality path tracing only after hardware/feature tests. Distinguish backends, shader modes and post-processing; avoid duplicate engines. |
| Materials & colour | Global tint, per-material colour, palette/hue/saturation, emission, metallic, roughness, opacity, transparency/refraction and experimental materials as feasible; facet colouring only as non-destructive appearance selection, not topology edits. |
| Texture import | Device file/photo picker, Gallery type-filtered picker, embedded textures and compatible URL imports. Assign to existing material slots (base colour, normal, roughness, metallic, AO, emission, opacity); tiling, offset, rotation, filtering and colourisation. Procedural/triplanar projection and displacement preview optional, no UV or texture authoring. Correct colour spaces, texture transforms, alpha, sampler handling; surface errors and unsupported export cases. |
| Lighting | Adjustable ambient/directional/point/spot lights, shadows, intensity, colour, exposure, rigs and environment lighting. |
| Skyboxes | HDRI/equirectangular, cubemap/panorama, procedural sky candidates; import from Gallery or local file, rotation/intensity/exposure/blur, independent visible background and lighting, floor visibility/reflections/shadows, transparent capture. |
| Effects | Optional bloom, outlines, AO, depth of field, stylized filters, gemstone effects, existing Resonance/stone motion and effects as applicable; pause/reset. Preserve valuable existing looks rather than recreating them without comparison. |
| Capture | Screenshots, transparent renders, orthographic output, turntable and shareable scene/appearance presets. High-quality export is separate from interactive performance. |

Advanced capabilities above are direction/candidates, not a commitment to every shader or format. Prefer a small useful module first; path tracing, caustics/refraction fidelity, complex displacement, cross-sections and renderer extensions require feasibility evidence and may be deferred. No unsupported optical accuracy claims.

## 5. Gallery integration and persistence

Standalone Open: Browse Gallery (shared type-filtered picker), Open local file, Open URL (compatible authorized URLs only). Gallery asset detail: Open in Model Studio for full-screen viewing, embedded viewer for instant inspection, Edit in Blockbench for authoring. Reuse the shared authorized picker for models, textures, materials, HDRIs, skyboxes and presets. No private credentials, asset URLs or assets in the public app; no auth bypass, wildcard postMessage origins or unrestricted proxy. Use existing secure revision handoff patterns where compatible (exact asset/revision ID, allowed origins/window/nonce, bounded lifetime, no credentials shared); resolve formats/sidecars and failure states explicitly. Gallery outage must not break local viewing. Optional URL import respects CORS, safety and resource limits.

Save portable versioned scene/appearance presets independently of original bytes; include units, orientation, model/revision reference, dependencies and compatibility version. Local drafts stay local; missing private dependencies are explicit. Gallery owns reusable material/texture/environment records where supported. Only explicit export or authorized new revision changes asset bytes. Preserve originals, distinguish compatible GLB material/transform export from scene-only effects/renderers; never claim unsupported shader round trips. Gallery uploader and revision authoring/save-back are external dependencies; local import/export remains useful before those are delivered.

## 6. Implementation sequence

Work IDs and status in WORK.yaml. The phase order below is a proposed execution plan, not approval to implement or cut over.

1. **Audit and baseline (studio-modular-audit):** inspect actual V2/V3 source and private deployed variant, existing renderers, loader, gestures, legacy browsing, scene/pose controls, tests and dependencies. Compare Blockbench format/appearance support and handoff. Identify actual bundle graph and baseline first model frame, startup requests/bytes, idle CPU/GPU/memory, mobile interaction and screenshot fidelity. Preserve valuable existing functionality; no rewrite by default. Public fixture policy applies; synthetic/licensed fixtures as allowed, private tests local.
2. **Core isolation (studio-viewer-core):** extract standalone/embeddable viewer and small lifecycle/command API; preserve current routes and import fidelity, empty public startup, model-local state. Verify standalone and minimal independent host embedding, with caller-supplied assets, independent instances, mount/unmount and disposal; do not require the full app shell or Gallery. Instrument startup; prove advanced modules/assets absent from request graph and initialized state before manual activation; prove failures/reset/disposal and no model reload. Proposed performance gates: no worse than measured baseline for first usable frame on representative devices, measurable reduction in startup transfer/initialization, no persistent disabled effect loop. Agree numerical budgets after baseline.
3. **Gallery picker and handoff (studio-gallery-boundary):** implement model opening both directions and embed, shared resource picker, protected exact revision/sidecar transport; test local-only fallback. Only then remove redundant catalogue UI/index paths from Model Studio; do not remove still-used gateway until all consumers migrate. Coordinate with Gallery and Blockbench owners; no broad access grants.
4. **Calibration (studio-calibration):** three-axis gizmo/numeric transforms, ruler, units, pivot, floor/centre, physical dimension and two-point calibration, undo/reset, explicit export. Verify using asymmetric pentagonal/faceted synthetic fixture, axis/scale/floor assertions and texture-preserving reimport. Test camera/model distinction and unsupported transforms. No private specimen committed.
5. **Playground modules (studio-playground):** extract existing styles/effects into independently activated modules first, then material colours/texture import, lighting/skyboxes, renderer/effect options and inspection/capture. Preserve original appearance and reset; test import, map colour space, UV offsets, environment/background independence, disabled module lifecycle and mobile GPU limits. Add advanced renderer only on measured feasibility; fallback to basic renderer.
6. **Persistence and release (studio-presets-release):** portable scene/presets, capture/model export separation, optional Gallery revision integration after its dependency is ready. Test round trip, permissions, missing dependencies, regression/rollback, desktop Chromium and WebKit plus actual iPhone Safari. Explicit review before retiring legacy routes or production cutover; no forced deployment. Retain historical work and evidence; reconcile older milestones against current audit rather than marking them complete.

## 7. Naming shortlist (not a rename decision)

The user likes all four names: **Render Lab**, **Model Viewer**, **Viewport**, and **Facet**. One possible hierarchy, still Proposed: Facet as overall identity; Viewport as reusable viewer component; Render Lab as optional creative playground (preserving existing terminology); Model Viewer as functional descriptor or Gallery action. These roles are suggestions, not final branding. Retain current repository/project identifiers, deployment URLs and names until explicitly selected; availability and naming conflicts have not been checked.

## 8. Acceptance and open decisions

- First usable viewer is independent of optional module downloads and shared catalogue availability. Record cold/warm timings, network waterfall, bundle bytes, memory and idle activity before/after on representative hardware; report real iPhone separately from emulation.
- Imports preserve original appearance and supported animation/rig/sidecars; original bytes unchanged through all experiments. Compare deterministic images and actual numeric transforms/exports; test multiple model shapes and scale conventions.
- Gallery is the only shared browse authority; authenticated picker/handoff and embedded viewer work without exposing private data. No automatic save-back assumption.
- Open: precise module/bundle boundaries and renderer backend, quantitative performance budget, advanced texture/export fidelity, legacy part/pose feature disposition, actual deployed V3 differences, final mobile UI. These are audit/review questions, not blockers to documenting direction.
- Scope excludes model-authoring feature creep, unrelated infrastructure migration, public private-asset publication, and implementation/deployment without separate authorization.

Read [PRIVATE_ASSET_POLICY.md](PRIVATE_ASSET_POLICY.md), [CONTRACT.md](CONTRACT.md) and [AGENTS.md](AGENTS.md) before implementation. This public specification intentionally contains no private model media, asset locators, credentials or operational configuration.
