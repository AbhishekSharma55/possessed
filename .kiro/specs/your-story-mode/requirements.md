# Requirements: Your Story Mode

**Owner:** Person B (service), Person A (UI and room template) · **Priority:** P1
**Covers:** PRD F9 · See ADR-0004

## Requirements

### 1. Input
**User story:** As a user, I want to describe a real misunderstanding so that I can explore how others might have seen it.

**Acceptance criteria**
1. THE input screen SHALL show the disclaimer "AI imagines possible perspectives. It does not judge who is right." before the form.
2. THE form SHALL accept a description of 20–800 characters and 2–4 person names.
3. WHEN generation fails, THE system SHALL keep the user's text in the form.

### 2. Safety
**User story:** As a user in a difficult situation, I want a caring response rather than a game.

**Acceptance criteria**
1. WHEN the input indicates self-harm, abuse or violence, THE service SHALL return a `support` response with resource links instead of a scene.
2. THE service SHALL NOT store user text beyond the request lifetime.

### 3. Generation
**User story:** As a user, I want a playable scene in seconds.

**Acceptance criteria**
1. THE service SHALL return a scene that passes `validateScene` with `source: "generated"`.
2. WHEN validation fails, THE service SHALL retry once with the errors included. WHEN it fails again, THE service SHALL return an error.
3. THE service SHALL respond within 20 seconds at p90 on our test set.
4. THE service SHALL rate-limit to 10 requests per IP per hour.
5. ≥ 90% of the 20-prompt test set SHALL produce valid scenes on the first or second try.

### 4. Presentation
**Acceptance criteria**
1. Generated scenes SHALL render in a generic room template with the same possession loop.
2. Generated scenes SHALL display the label "Possible perspectives, imagined by AI".
3. Reflection text for generated scenes SHALL be phrased as questions.
