# Recording one demo per backend

Goal: three short clips (60 to 90 seconds each) showing the **same React UI** working against Spring Boot, Express, and FastAPI. Save them as `spring.mp4`, `express.mp4`, and `fastapi.mp4` and put them in the portfolio site's `public/demos/` folder.

## Before you record
1. Start everything: `docker compose up --build` (backends on 8001, 8002, 8003).
2. In another terminal: `cd frontend && npm install && npm run dev`, then open the printed URL.
3. Close other tabs and notifications, set the browser zoom to 110 to 125%, and use a clean browser window.
4. Have a terminal ready that shows the tests passing for the backend you are about to record:
   `cd backend-node && npm test` / `cd backend-fastapi && pytest` / `cd backend-spring && mvn test`.

## Script for each clip (same steps every time)
1. Pick the backend in the dropdown. Point at the **Connected to** badge (about 3 s).
2. Add three tasks. Mark one complete. Delete one (about 20 s).
3. Try to add an empty task and show the validation message (about 5 s).
4. Switch to the terminal and run the backend's tests; show them passing (about 15 s).
5. In one sentence, say what is different about this stack (for example setup effort, validation style, or how tests are written).

## Recording tips
- Tools: the OS screen recorder (Win+G on Windows, Cmd+Shift+5 on macOS), OBS Studio, or Loom.
- Export as MP4 (H.264), 1280x720, about 30 fps, and keep each file under 20 MB (HandBrake can shrink it).
- Speak or add captions; many viewers watch without sound.
- After copying the files, set `video: 'spring.mp4'` and so on in `src/data/projects.js` of the portfolio site.
