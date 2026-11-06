# Accessibility

A Costume Contest entry should be beautiful **and** usable. Judges notice when an immersive UI is still easy to use.

## Commitments

| Area | Requirement | Priority |
|---|---|---|
| Motion | Honour `prefers-reduced-motion`. Also provide an in-app "Calm mode" toggle with the same effect. | P0 |
| Keyboard | `Tab` cycles characters and inspectables. `Enter` possesses or inspects. `Esc` leaves the body. `G` opens the Grimoire. | P0 |
| Captions | All speech and important sounds are captioned | P0 |
| Text | Minimum 16 px body text. 4.5:1 contrast. Ghost text always has a readable 2D fallback in the HUD. | P0 |
| No flashing | Nothing flashes more than 3 times per second | P0 |
| Audio | A mute toggle is always visible. The experience is fully playable muted. | P0 |
| Drag alternative | In the Grimoire, "Select evidence → Select assumption → Challenge" works without dragging | P1 |
| High contrast | Fog becomes a hatched pattern and colour tints are disabled | P1 |
| Screen reader | Each possession announces a text summary of what the character perceives | P1 |

## Content sensitivity

- Scenes are everyday misunderstandings. There is no violence, abuse or self-harm.
- Your Story mode screens inputs for sensitive topics and responds with care and resources instead of generating a scene. See [ADR-0004](../decisions/ADR-0004-ai-output-schema-validated.md).

## Testing checklist (before submission)

- [ ] Full playthrough with keyboard only
- [ ] Full playthrough with reduced motion enabled at the OS level
- [ ] Full playthrough muted
- [ ] Lighthouse accessibility score ≥ 90 on the title and Grimoire screens
- [ ] Captions checked against the scene script
