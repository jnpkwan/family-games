# Family games

Games for one screen, or a big screen and everybody's phone.

- **Last Seen In…** (`last-seen-in/`): a travel mystery. Source and notes: `_source/last-seen-in/`. Build: `node _source/build-last-seen-in.mjs`.

## The shared database

One Firebase project links phones to games. Without it, Last Seen In… still plays on one device.

1. In the [Firebase console](https://console.firebase.google.com), create a project. Analytics is not needed.
2. Create a Realtime Database in locked mode.
3. On its Rules tab, replace everything with `database.rules.json`, with `HOST_EMAIL@gmail.com` changed to the host's Google address, and publish.
4. Put the database address in `_source/last-seen-in/config.js`, and build.

`rooms` belongs to Last Seen In…, and `g` to the game shows.
