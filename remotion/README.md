# Heavenly Pizza brand reel

"A Slice of Heaven": 8 seconds at 60 fps, one film in three shapes. This folder has its own `package.json`, so none of it reaches website visitors.

| Command | What it does |
|---|---|
| `npm i` | Install Remotion (this folder only) |
| `npm run studio` | Preview and edit in the browser |
| `npm run render` | Render everything, or `npm run render -- Mobile` for one |

Rendering also needs `ffmpeg`, and Python with `numpy`, `scipy`, `pillow`. After rendering again, raise `VERSION` in `components/BrandPreloader.tsx`.

## Scenes

To change the pace, edit `src/data/score.json`: pairs of [seconds, position in the score]. The scenes are written against that score.

| Score | File | What happens |
|---|---|---|
| 0 to 18 | `src/scenes/ColorBurst.tsx` | Brush ribbons in the brand colours |
| 18 to 39 | `src/scenes/IngredientMotion.tsx` | Real ingredients ride in |
| 39 to 60 | `src/scenes/PizzaSliceReveal.tsx` | The slice lands, burgundy paint wipes across |
| 58 to 90 | `src/scenes/HandwrittenReveal.tsx` | The name is written, underlined, flicked |
| 87 to 105 | `src/scenes/LogoReveal.tsx` | The official logo on its own red |

## Files

- Website: `public/brand-intro/` holds desktop and mobile as WebM and MP4, plus the poster.
- Social: `out/heavenly-brand-reel-square.mp4`, with sound. The sound is synthesised in `tools/sound.py`, so there is nothing to license.
- Lettering: `tools/lettering.py` traces the pen path from Mr Dafoe (SIL Open Font License, in `tools/`). Editable copy: `brand-assets/handwriting.svg`.
- Logo: lifted from `assets/heavenly-logo.jpg`. Nothing is redrawn.

## Asset checklist

| Asset | Status |
|---|---|
| Transparent logo | Made from the original JPG. The kit's cut-out has red fringes, so it is not used |
| Pizza slice with cheese strings | Supplied, used |
| Chicken, mozzarella, tomato, onion, peppers, mushroom, olives, sausage, basil | Supplied, used |
| Flour burst | Supplied, used |
| Single topping pieces | Reused from the Slice Studio |
| Ribbons, underline, transition masks | Drawn in code (`src/Ribbon.tsx`) |
| Handwritten lettering | Traced as above |
| Original logo as a vector (SVG or AI) | **Missing.** Ask the restaurant or its designer. Do not generate it |

## Optional Gemini prompts

Nothing below is needed. These single pieces would give scene 2 more depth than the piles in the kit.

1. **Basil leaf:** One single fresh basil leaf, slightly curled, photorealistic food photography, soft warm key light from upper left, crisp edges, centred, plain pure white background, no shadow, no text, 2048 x 2048.
2. **Tomato slice:** One single round slice of ripe tomato seen at a three-quarter angle, visible seeds and juice, photorealistic, soft warm key light from upper left, centred, plain pure white background, no shadow, no text, 2048 x 2048.
3. **Mozzarella:** One single torn piece of fresh mozzarella, soft fibrous edge, photorealistic, soft warm key light from upper left, centred, plain mid-grey background, no shadow, no text, 2048 x 2048.
4. **Long cheese pull:** One triangular slice of pizza with grilled chicken, red and green bell pepper and melted mozzarella, lifted straight up, long thin cheese strings hanging from its lower edge, golden crust, photorealistic advertising photography, warm side light, whole slice in frame, plain pure white background, no hands, no text, 2048 x 2048.
