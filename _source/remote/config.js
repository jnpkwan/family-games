// The pages that don't talk to the room themselves, such as the home page, don't know where it is. Put in by the build from ../gameshow/config.js.
/* global ROOM_CONFIG */
if (!window.FIREBASE_CONFIG) window.FIREBASE_CONFIG = ROOM_CONFIG;
