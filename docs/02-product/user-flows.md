# User Flows

## Flow 1: First-time player, Story mode (the judge's path)

```mermaid
flowchart TD
    A[Title screen] -->|Begin| B[Scene loads in Ghost view<br/>frozen, grey, foggy]
    B --> C{First time?}
    C -->|Yes| D[Hint: Click a person to possess them]
    C -->|No| E[Free exploration]
    D --> F[Player clicks a character]
    E --> F
    F --> G[Possession transition]
    G --> H[World re-renders in<br/>character's perception]
    H --> I[Inspect objects]
    I -->|Perspective-only object| J[Evidence added to Grimoire]
    I -->|Regular object| H
    J --> K{Leave body?}
    K -->|Yes| B
    K -->|Open Grimoire| L[Drag evidence onto an assumption]
    L -->|Correct| M[Assumption shatters]
    L -->|Incorrect| N[Gentle bounce + hint]
    N --> L
    M --> O{All key assumptions exposed?}
    O -->|No| B
    O -->|Yes| P[Curse lifts: time unfreezes,<br/>true timeline replays]
    P --> Q[Reflection screen]
    Q --> R[Next scene / Your Story mode / Replay]
```

## Flow 2: Your Story mode

```mermaid
flowchart TD
    A[Choose Your Story] --> B[Disclaimer: AI imagines possible perspectives,<br/>it does not judge who is right]
    B --> C[Describe the situation<br/>and name 2-4 people]
    C --> D[Safety check on input]
    D -->|Sensitive topic| E[Supportive message + resources]
    D -->|OK| F[Loading: ghost gathers memories]
    F --> G[AI service generates scene JSON]
    G --> H{Valid against schema?}
    H -->|No, first try| G
    H -->|No, second try| I[Friendly error, keep the user's text]
    H -->|Yes| J[Scene renders in generic room<br/>same possession loop as Story mode]
    J --> K[Reflection framed as<br/>questions, not conclusions]
```

## Flow 3: Reduced-motion player

Identical to Flow 1, except:
- Possession uses a **0.6 s crossfade** instead of the camera dive and distortion.
- The fog does not animate and particles are static.
- The shatter effect is replaced by a fade and a crack outline.

## Key screens

| Screen | Purpose | Owner |
|---|---|---|
| Title | Mood, "Begin", mode selection | A |
| Ghost view HUD | Character hover cards, Grimoire button, mute, help | A |
| Possessed HUD | Character name, emotion, "Leave body", inspect prompt | A |
| Grimoire | Evidence list, assumptions, drag-to-expose | A (UI), B (logic) |
| Curse lifted | Cinematic replay | A |
| Reflection | Assumptions, how they formed, what exposed them | A (UI), B (content) |
| Your Story input | Text form, people names, disclaimer | A (UI), B (service) |
