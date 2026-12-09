# Tuc (Rive)

Animation source for the on-site Tuc, built with the [Rive CLI](https://rive.app/docs/cli/overview).
`scene.rml` is the source: edit it directly. `images/` derive from `web/public/viajometro/puppet/`: `body.png`
is tail, torso and head flattened into one picture, bent by a skinned mesh so no joint can open; the open wings
are flat-coloured. Legs are vectors in the scene.

```sh
rive web/rive/tuc --verify                 # compile check, no account needed
rive web/rive/tuc --screenshot=tuc.png     # render one frame, no account needed
rive login && rive web/rive/tuc --publish  # writes build/tuc.riv
```

View model `Tuc`: `mode` (0 perched, 1 takeoff, 2 flying, 3 landing), `behavior` (1 look, 2 scratch,
3 warmup, 4 chirp, 5 proud) fired by `play`, and `eyeX`, `eyeY`, `eyeScale`, `lid` for the chick.
Not wired into the site yet.
