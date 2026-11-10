# Roadmap

**Internal deadline: Wednesday, December 3, 2026, 11:59 PM IST.**
Reported official deadline: December 4, 2026, 2:00 PM PT (to be verified, see [hackathon-requirements.md](../01-research/hackathon-requirements.md)).

```mermaid
gantt
    title POSSESSED: Kiroween 2026
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d

    section Planning
    Research, docs, repo setup        :done,    p1, 2026-11-06, 3d

    section Week 1 · Shared foundations
    Scaffold + local build (A)              :         a1, 2026-11-09, 2d
    Design system + 3D core (A)             :         a2, 2026-11-10, 4d
    Schema v1 + mock scene (B)              :         b1, 2026-11-09, 2d
    Engine core + store skeleton + CI (B)   :         b2, 2026-11-11, 3d

    section Week 2 · Core loop
    Ghost view + possession transition (A)  :crit,    a3, 2026-11-16, 4d
    Perception layers end-to-end (A)        :         a4, 2026-11-18, 5d
    Evidence & inspect end-to-end (B)       :         b3, 2026-11-16, 3d
    Grimoire end-to-end + hooks (B)         :         b4, 2026-11-19, 5d

    section Week 3 · Complete experience
    Title + onboarding + audio (A)          :         a5, 2026-11-23, 4d
    Possession polish + buffer (A)          :         a6, 2026-11-27, 3d
    Curse lifted + reflection (B)           :         b5, 2026-11-23, 3d
    Your Story mode end-to-end (B)          :         b6, 2026-11-25, 4d
    Scene 2 (B)                             :         b7, 2026-11-28, 3d

    section Week 4 · Polish & ship
    Feature freeze                    :milestone, m1, 2026-11-30, 0d
    Accessibility + performance (A)   :         a7, 2026-11-30, 2d
    Demo video                        :crit,    d1, 2026-12-01, 2d
    Submission                        :crit,    s1, 2026-12-03, 1d
```

## Milestones

| Date | Milestone | Definition of done |
|---|---|---|
| **Sun Nov 8** | Planning complete | All docs reviewed by both. Rules verified. Repo public on GitHub. |
| **Sat Nov 14** | M1: "It's alive" | Local build shows the art-direction room. Engine passes tests with the mock scene. |
| **Sat Nov 21** | M2: "First possession" | You can possess all 4 characters in Scene 1 with fog, focus and ghost text working. **This is the most important milestone.** |
| **Sat Nov 28** | M3: "Curse lifted" | Scene 1 is playable start to finish. Your Story mode returns valid scenes. |
| **Sun Nov 30** | Feature freeze | No new features. Only polish, fixes and the demo. |
| **Tue Dec 2** | Demo video locked | Under 3 minutes, uploaded as unlisted for review |
| **Wed Dec 3** | **Submitted** | Devpost submission complete. Video public. Repo public. |
| Thu Dec 4 | Buffer | Emergency fixes only |

## Scope-cut plan

If we fall behind, cut in this order. **Never cut the possession transition polish.**

1. P2 multiplayer (already a stretch)
2. Scene 2 → keep it as a short "coming soon" teaser
3. High-contrast mode and screen-reader summaries
4. Your Story mode → reduce to 3 curated example prompts with cached responses
5. Audio hearing mix → simple ambient only

## Weekly rhythm

| Day | Activity |
|---|---|
| Daily | 10-minute sync: yesterday, today, blockers (see [collaboration.md](collaboration.md)) |
| Wednesday | Mid-week check against the milestone. Cut scope early if needed. |
| Saturday | Integration day: merge everything, full playthrough, record a progress clip for the demo |
| Sunday | Plan the next week and update this roadmap |
