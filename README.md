# StudySpace - A virtual Study Space

Extract the entire folder. Install Node.js 24 and run the following inside StudySpace.

    npm run dev

Open http://localhost:3000 in your browser. No npm install is required. Stop with Ctrl+C. The development server listens on all interfaces, so use a trusted network.

## How it works

- src/index.html contains the page and responsive styles. src/app.js controls the countdown, goals, tasks, session history, coins, decorations, sound synthesis and room updates.
- The browser stores personal data in localStorage. Room participants share a deadline and revision number through POST /room. The client polls every 3.5 seconds. Test by opening the room link in a separate browser profile.
- worker.js serves assets and handles room updates with the DB binding. It creates the SQLite tables on demand. dev.js uses Node's in-memory SQLite locally. Restarting the server clears local rooms. Run node check.mjs to simulate two participants.
- .openai/hosting.json identifies the original hosted project. Local use requires no hosting credentials. Use your own project ID and D1 binding for a separate deployment.
- dist contains the ready-to-run
- dist contains the ready-to-run build. After editing src or worker.js, stop the server, run python3 build.py (or python build.py on Windows) and restart. Python 3 is only needed for rebuilding. To regenerate the background, install Pillow and run art.py before building.
- Lucide icons and Manrope font licenses are included. The archive excludes Git history, credentials, personal browser data and hosted database records.
