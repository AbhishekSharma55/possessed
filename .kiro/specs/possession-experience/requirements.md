# Requirements: Possession Experience

**Owner:** Person A (end-to-end: resolver, state, rendering, audio) · **Priority:** P0
**Covers:** PRD F1, F2, F3, F8

## Requirements

### 1. Ghost view
**User story:** As a player, I want to float through a frozen scene so that I sense something is wrong before I act.

**Acceptance criteria**
1. WHEN a scene loads, THE system SHALL render it desaturated, foggy and frozen, with suspended particles.
2. WHEN the player hovers a character, THE system SHALL show a glow and a hover card with the name and tagline.
3. WHEN the player has never possessed anyone, THE system SHALL show the hint "Click a person to possess them" within 3 seconds.
4. THE ghost view SHALL NOT display any assumption or evidence.

### 2. Possession transition
**User story:** As a player, I want entering a character to feel dramatic and clear so that I understand I am now seeing through their eyes.

**Acceptance criteria**
1. WHEN the player clicks or presses Enter on a character, THE system SHALL play a 1.8 s transition ending at the character's `eyeHeight` and `lookAt`.
2. WHEN the player presses Esc or clicks "Leave body", THE system SHALL play a 1.2 s reverse transition to ghost view.
3. WHILE calm mode or `prefers-reduced-motion` is active, THE system SHALL replace both transitions with a 0.6 s crossfade.
4. THE transition SHALL keep ≥ 50 fps on an integrated-GPU laptop.

### 3. Perception layers
**User story:** As a player, I want the world to reflect what this person perceived so that I can discover what they missed.

**Acceptance criteria**
1. WHEN possessing a character, THE system SHALL render objects in `focus` sharp, `peripheral` blurred and `blindSpots` hidden by fog.
2. WHEN possessing a character, THE system SHALL play heard sounds clearly and others low-pass filtered, and show `fragment` text as captions.
3. WHEN possessing a character, THE system SHALL render each of their assumptions as ghost text near its anchor object, with a 2D HUD fallback.
4. WHEN an assumption is already exposed, THE system SHALL render it cracked and dimmed.
5. THE system SHALL outline only the inspectables listed in that character's `PerceptionLayers`.

### 4. Perception resolver (engine)
**User story:** As a developer, I want perception computed as pure data so that it can be tested and rendered independently.

**Acceptance criteria**
1. THE engine SHALL expose `resolvePerception(scene, characterId, progress) → PerceptionLayers`.
2. THE function SHALL be deterministic and free of side effects.
3. Objects not in `saw[]` SHALL appear in `blindSpots`.
