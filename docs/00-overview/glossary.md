# Glossary

Shared vocabulary for the team, code and docs. Use these exact terms in code names, issues and commit messages.

| Term | Meaning |
|---|---|
| **Scene** | One frozen moment where something went wrong between people. It contains a 3D set, characters, a true timeline and a curse. |
| **Character** | A person in the scene who can be possessed. |
| **Ghost** | The player. The ghost has no perspective of its own and can only see through characters. |
| **Ghost view** | The default free-floating camera before any possession. The scene is grey, foggy and frozen. |
| **Possession** | The act of entering a character. It moves the camera to their eyes and switches the world to their perception. |
| **Belief state** | Everything a character perceived, knows, assumes and feels at the frozen moment. It is defined in the scene schema. |
| **Perception layer** | A visual or audio treatment applied while possessing, such as fog over unseen areas, muffled audio or a highlighted focus object. |
| **Assumption** | A belief a character holds that is *not* supported by what they perceived. It is shown as ghostly text written onto the world. |
| **Evidence fragment** | A fact only visible from one perspective. The player collects it by inspecting something while possessing a character. |
| **Exposure** | When the player connects evidence fragments that contradict an assumption. The assumption "shatters". |
| **Curse** | The unresolved state of the scene. It is represented by the frozen time, the fog and the cracked environment. |
| **Curse lifted** | All key assumptions are exposed. Time unfreezes and the true timeline replays. |
| **True timeline** | The objective sequence of events. Only shown once the curse is lifted. |
| **Reflection** | The closing screen. It explains how each assumption formed, in neutral language. |
| **Story mode** | Handcrafted scenes with full art. |
| **Your Story mode** | AI-generated scenes from the user's own description. |
| **Scene schema** | The typed contract (`packages/scene-schema`) describing a scene. Every feature reads it. |
| **Possession features** | Person A's features: title, ghost view, possession, perception, audio, Scene 1 set. |
| **Curse features** | Person B's features: inspect, Grimoire, curse lifted, reflection, Your Story mode, Scene 2. |
| **Shared area** | Code both people build on and both must approve changes to: design system, `world/core`, the store, the scene schema, `AGENTS.md`. |
