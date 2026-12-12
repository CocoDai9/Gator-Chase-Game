# Gator Chase

Open this folder in VS Code. Double-click index.html in Finder to play offline. Save your edits and refresh the browser to try them.

- index.html contains the menus, pond and controls.
- styles.css sets the layout, colors and joystick appearance.
- game.js handles steering, drawing, swimmer movement, spawning and blackouts.

Use the arrow keys or WASD to steer and Space to catch, or use the joystick and Catch button. Catch swimmers for 1 point each in an endless run. Start with 3 hearts; catching a bomb costs 1 heart. At zero hearts, the game ends and you can play again. Missing a catch costs no hearts or points.

The gator keeps its original colors and pixel art. Swimmers and bombs keep their original shapes and sizes with flat, single-ink styling. Select cycles the existing color themes. Day and night continue throughout the run.

To tune difficulty, edit the capped speed in makeSwimmer(). The gator grows up to MAX_GATOR_SEGMENTS segments. MAX_HEARTS sets starting health. syncLights() controls the day/night cycle.
