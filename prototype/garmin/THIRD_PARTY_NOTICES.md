# Third-party notices for the Garmin prototype

- `harness/third_party/ciq_rig` is derived from
  [lgnap/connectiq-tethered-rig](https://github.com/lgnap/connectiq-tethered-rig), Apache-2.0.
  It is a **test-only** Connect IQ object wire codec for the local tethered simulator mock phone.
  The original `LICENSE` and `NOTICE` files are preserved in that directory. It is not included in
  the watch app, production web app or Android app.
- `connectiq/resources/fonts/Roboto-Regular.ttf` and `Roboto-Bold.ttf` are Roboto (Apache-2.0,
  Google); `ROBOTO-LICENSE.txt` is included. The `.fnt`/`.png` bitmap atlases were generated
  locally from those open fonts for the prototype watch UI.
- Garmin Connect IQ SDK, simulator and device files are used under Garmin's SDK licence and are not
  redistributed in this repository. The local generated signing key is outside the repository.
- Garmin's Android companion SDK is evaluated in `CONNECTION_DESIGN.md` but not downloaded or
  added to any build in this prototype.
