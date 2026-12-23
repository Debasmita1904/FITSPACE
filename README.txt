FITSPACE — 3D GYM WALKTHROUGH

RUN
1. Extract this ZIP and open the fitspace-rebuild folder in VS Code.
2. Copy your two character models into public/models (instructions below).
3. Open Terminal > New Terminal and run: npm install
4. Run: npm run dev
5. Open the Local URL shown by Vite (usually http://localhost:5173).

MODEL FILES
This ZIP contains your gym-interior.glb. Your two character files must also be placed here:
fitspace-rebuild/public/models/member-man.glb
fitspace-rebuild/public/models/member-woman.glb

If the original models folder still exists, run this in PowerShell from the project folder:
Copy-Item "$env:USERPROFILE\Downloads\fitspace-3d\public\models\member-man.glb" .\public\models\
Copy-Item "$env:USERPROFILE\Downloads\fitspace-3d\public\models\member-woman.glb" .\public\models\

CONTROLS
- Click Open the entrance or click the door to open it.
- Click and drag inside the 3D view to look around. Cursor stays visible.
- Use W A S D to walk; hold Shift to move faster.
- Click individual equipment to see its details.
- Reset Experience returns the camera to the starting position.

The source GLB combines the front door and its frame into one mesh. The project replaces that combined node with a separate hinged door leaf so it can swing while the frame remains fixed.
