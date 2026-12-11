MORTAL COEFFICIENT COMBAT LAB

Open combat-lab.html in a browser. Keep combat-lab.js in the same folder as combat-lab.html; it handles fighter selection, sprite frame changes, move timing, sound, and controls.

Keep these folders beside both files:
  lab-sprites/
  core/
  boss/
  audio/

The lab uses relative paths beginning with ./, so preserve the folder structure when copying the package into GitHub Pages. Uploading only combat-lab.html will show the page shell but will not run the animations.

Idle fighters cycle through all four guard frames, shifting their weight and lightly bouncing in place until a move begins. The idle loop resumes after each move; a defeated opponent stays down.
