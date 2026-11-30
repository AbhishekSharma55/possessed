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

### 5. Look around inside someone's head (issue #20)
**User story:** As a player, I want to search with my eyes while possessing someone so that I find clues by looking, not by picking from a list.

**Acceptance criteria**
1. WHILE possessed, dragging or holding the arrow keys SHALL turn the head within ±50° yaw and ±25° pitch around the character's `lookAt`, widened only as far as needed to bring each of their inspectables to the centre of the view.
2. WHEN released, THE view SHALL ease back to the character's own gaze, except in calm mode or while a clue is in view.
3. A clue SHALL glow and be inspectable (click or Enter) only while it is within 12° of the centre of the view; all others stay dark.
4. THE HUD SHALL list clues already looked at ("You noticed") and offer "List everything" so Tab and Enter reach every clue.
5. Only `PerceptionLayers.inspectables` SHALL ever be gaze candidates (leak rule). Fog and focus SHALL stay tied to what the character noticed.

### 6. Overheard sentence (issue #20)
**User story:** As a player, I want to piece together one overheard sentence from what different people heard so that combining perspectives is something I do.

**Acceptance criteria**
1. WHEN a scene has `overheardLines`, THE HUD SHALL show each sentence with gaps for words not yet heard, in ghost view and while possessed.
2. WHEN the player possesses someone who heard part of a line, THEIR words SHALL fill in; the order of possession SHALL NOT matter.
3. WHEN every word is filled in, THE system SHALL announce the full sentence to screen readers (`aria-live="polite"`).
4. Words SHALL appear only after possessing a character who heard them. Scenes without `overheardLines` work unchanged.

### 7. Drift as a ghost (issue #20)
**User story:** As a player, I want to move freely through the room as a ghost so that I explore it and approach people.

**Acceptance criteria**
1. IN ghost view, WASD or the arrow keys SHALL move the ghost at about 1 m/s and dragging SHALL turn it, at a fixed height of 1.7 m.
2. THE ghost SHALL stay inside the room (0.4 m from every wall) and SHALL NOT pass through figures or large furniture.
3. WHEN the ghost is within 1.5 m of a character and facing them, THE character SHALL glow and Enter SHALL possess them; the dive starts from the ghost's position.
4. WHEN leaving a body, THE ghost SHALL appear a step behind that character, facing where they looked.
5. IN calm mode, movement SHALL start and stop instantly with no easing.
6. THE "Possess …" button list SHALL remain the keyboard and screen-reader path.
