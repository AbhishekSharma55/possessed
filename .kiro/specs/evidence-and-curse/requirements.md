# Requirements: Evidence and Curse

**Owner:** Person B (end-to-end: logic, state, Grimoire UI, effects, reflection) · **Priority:** P0
**Covers:** PRD F4, F5, F6

## Requirements

### 1. Collecting evidence
**User story:** As a player, I want to find clues only one person could see so that switching perspectives feels essential.

**Acceptance criteria**
1. WHEN the player inspects an inspectable while possessing a character in its `visibleTo`, THE system SHALL add the evidence to the Grimoire and play a collect effect.
2. WHEN evidence is already collected, THE system SHALL show it as collected and SHALL NOT add it twice.

### 2. Exposing assumptions
**User story:** As a player, I want to challenge an assumption with evidence so that I can break the misunderstanding.

**Acceptance criteria**
1. WHEN the player applies a set of evidence to an assumption that contains all of its `exposedBy` IDs, THE system SHALL mark it exposed and play the shatter effect.
2. WHEN the set is incomplete or wrong, THE system SHALL return the evidence with a hint and SHALL NOT penalise the player.
3. THE Grimoire SHALL list only assumptions from characters the player has possessed at least once.
4. THE Grimoire SHALL support a non-drag flow: select evidence, select assumption, then "Challenge".

### 3. Lifting the curse
**User story:** As a player, I want a satisfying ending that shows what really happened.

**Acceptance criteria**
1. WHEN all `curse.requiredAssumptionIds` are exposed, THE system SHALL play the curse-lifted sequence and the true-timeline replay.
2. WHEN the replay ends, THE system SHALL show the reflection screen with each exposed assumption, the evidence that exposed it and its reflection text.
3. THE system SHALL store a "completed" flag for the scene in `localStorage`.

### 4. Hints
**User story:** As a stuck player, I want a nudge so that I never give up.

**Acceptance criteria**
1. WHEN no progress happens for 90 seconds, THE system SHALL offer a hint pointing to an unvisited character or an uncollected evidence location.
