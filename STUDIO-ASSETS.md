# Slice Studio assets

The pizza is real 3D geometry wearing photographs. Every piece was cut from the supplied pictures and given its own height map, so no GLB files are needed for it to work.

| File | Holds |
| --- | --- |
| `public/images/studio/base.webp` | Crust, sauce and cheese from above, toppings removed |
| `public/images/studio/toppings.webp` | 64 cutouts in an 8 by 8 grid |
| `data/studio-pieces.json` | Size, thickness and height map of each cutout |
| `public/images/studio/thumbs/` | Ingredient, crust and sauce pictures for the cards |

Test links: `/studio?render=3d` forces 3D, `/studio?render=2d` forces the layered photo version.

## Optional 3D scans

Scanned models would only improve very close zoom. If they are ever made, each should be a Draco-compressed GLB with colour, normal, roughness and occlusion maps at 1024 px:

- `pizza-base.glb`, up to 40,000 triangles
- `serving-board.glb`, up to 5,000
- `chicken-piece-1..4.glb`, `prawn-1..2.glb`, up to 2,500 each
- `mushroom-slice.glb`, `olive-ring.glb`, `pepper-strip.glb`, `onion-ring.glb`, `pineapple-chunk.glb`, up to 1,200 each

## Prompts for sharper pictures

Shared ending: *seen from directly above, single pieces with clear space between them, plain light grey background, soft even light, no shadows, realistic food photography, 2048 px square.*

- **Fresh nai miris**: thin slices of Sri Lankan nai miris (scotch bonnet) chilli in orange, red and yellow. The current slices are recoloured green chilli.
- **Cuttlefish**: lightly cooked cuttlefish rings and strips. Only two shapes exist now.
- **Cheese burst crust**: a baked pizza edge with melted cheese escaping along the inside, no toppings.
- **Garlic herb crust**: a thin baked pizza edge with chopped garlic, parsley and oregano, no toppings.
- **Walnut board**: round walnut serving board, empty.
