Three small neural nets that cut a head out of a selfie, on the player's own phone (`_source/gameshow/cut.js`, `nets.js`). No photo is sent anywhere for it.

They are Google's MediaPipe models, packed by `_source/cut-tools/pack.py`: `find.bin` is BlazeFace (short range), `face.bin` the Face Landmarker's landmarks net (its biggest layers rounded to 8 bits), `person.bin` the Selfie Segmenter. Copyright Google LLC, licensed under the Apache License 2.0: https://www.apache.org/licenses/LICENSE-2.0
