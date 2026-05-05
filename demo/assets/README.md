# Demo Asset Plan

This folder is reserved for generated or imported CatchLedger demo assets.

The canonical content source is `demo/content/demo-world.ts`. Every asset should map back to an `assetKey` in that manifest.

## Folder Layout

```text
demo/assets/
  captains/
  vessels/
  trips/
```

## Naming Rules

- Captain portraits: `captains/{captainAssetKey}/portrait.jpg`
- Supporting captain identity images: `captains/{captainAssetKey}/identity-01.jpg`
- Vessel images: `vessels/{vesselAssetKey}.jpg`
- Trip media: `trips/{tripSlug}/{mediaAssetKey}.jpg`

## Consistency Rules

- Generate each captain portrait before trip imagery.
- Reuse the same captain visual identity in vessel and trip prompts.
- If a customer is depicted, that customer must be listed in `customerSlugsShown` for the media item.
- Do not show unnamed people as trip guests unless the prompt clearly frames them as background dock activity.
- Keep exact locations private. Asset descriptions may mention broad regions such as Cedar Key grass flats or Apalachicola Bay.

## Minimum Media Target

- 1 captain portrait per demo captain.
- 1 vessel photo per demo vessel.
- 2 trip images per trip:
  - one crew image
  - one best-catch image

With five captains and fifteen trips, the minimum useful set is:

- 5 captain portraits
- 5 vessel images
- 30 trip images

## Import Expectations

CL-DEMO-05 should attach trip assets to the private `trip-media` bucket and vessel assets to the `vessel-photos` bucket. Captain portraits may require a small profile schema addition because the current profile model does not yet include profile image fields.
