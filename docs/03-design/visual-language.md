# Visual Language

The art direction is **"Haunted Still Life"**: a single moment frozen in time, rendered like a candle-lit painting seen through mist. Elegant and eerie, never gory.

## Principles

1. **Stillness is scary.** The horror comes from frozen time, with suspended dust, still flames and a stopped clock. It never comes from monsters or blood.
2. **Every effect means something.** Fog = unknown. Sharpness = attention. Ghost text = assumption. Cracks = the curse. If an effect has no meaning, cut it.
3. **Readable first.** Text is never placed over busy effects without a backing panel. Body text has a minimum contrast of 4.5:1.
4. **One transformation, done perfectly.** The possession transition gets more polish than everything else combined.
5. **No jump scares.** Judges watch many demos. We want "beautiful and unsettling", not "startling".

## Colour

| Token | Hex | Use |
|---|---|---|
| `--void` | `#0B0A10` | Background, deep shadow |
| `--mist` | `#8D8A99` | Ghost-view desaturated world tint |
| `--bone` | `#E9E4D8` | Primary text |
| `--candle` | `#F2A541` | Warm highlights, interactable glow |
| `--ecto` | `#7FE0C4` | The ghost, UI accents, possession glow |
| `--curse` | `#9B2D4A` | Curse cracks, unexposed assumptions |
| `--truth` | `#F7F1E1` | Curse-lifted light, exposed assumptions |

**Emotion tints** (applied subtly, as a colour grade at 10–20% strength):

| Emotion | Tint |
|---|---|
| Hurt | Cold blue `#4A6FA5` |
| Distracted | Grey-green `#7A8B74` |
| Happy | Warm amber `#E8B04B` |
| Uneasy | Dim violet `#6B5B95` |
| Defensive | Rust `#A0522D` |
| Anxious | Pale teal `#5F9EA0` |

## Typography

| Use | Font | Notes |
|---|---|---|
| Titles | **Cinzel Decorative** (Google Fonts) | Sparingly. Title screen and scene names only. |
| UI and body | **Inter** | All readable text |
| Assumptions (ghost text) | **Caveat** (handwritten) | Rendered in 3D with a soft glow and slow drift |
| Evidence cards | **IBM Plex Mono** | A "found document" feel |

## Motion

| Moment | Duration | Character |
|---|---|---|
| Possession dive | 1.8 s | Ease-in camera push → 0.3 s distortion peak → ease-out settle |
| Leave body | 1.2 s | Reverse, faster |
| Assumption shatter | 0.8 s | Glass fragments drift upward and fade, they do not fall |
| Curse lifted | 3 s colour flood, then cinematic | Slow, emotional |
| Hover glow | 0.25 s | Subtle |

With `prefers-reduced-motion`, every camera move becomes a 0.6 s crossfade. See [accessibility.md](accessibility.md).

## 3D style

- **Low-poly with painterly textures** and baked lighting, plus a small number of real-time lights (candles, phone screens).
- Characters are **stylised mannequins** with simple faces and clear silhouettes. They are frozen mid-gesture, which reads as both eerie and clear.
- Decision on custom models vs. licensed packs: PRD question Q1, owner Person A.

## Sound

- **Ambient:** a low drone, a faint frozen clock tick (one tick that never completes), distant wind.
- **Possession:** an inhale whoosh, then the character's muffled heartbeat.
- **Inside a character:** their hearing mix. Clear sounds they noticed, low-passed sounds they did not.
- **Shatter:** a soft glass chime, reverbed.
- **Curse lifted:** the clock finally ticks, then a warm string swell.
- Sources: only royalty-free or CC0 sounds, credited in `CREDITS.md` once added.
