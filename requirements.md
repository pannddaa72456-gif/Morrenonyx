# Requirements

## Frontend
- Vite + React + TypeScript, deployable as a static app to Vercel.
- Mobile-first Pop Brutalism UI: thick borders, high contrast, hard shadows.
- Accept video via drag-and-drop and file picker.
- Show a responsive local video preview before processing.
- Show resolution, FPS, codec, bitrate, duration, file size, and audio before and after processing.
- Keep `PROSES` visible in the main flow and make it callable even when metadata inspection fails; show clear errors rather than blank fields.
- Show upload and processing progress.
- Show a result MP4 download action.
- Read API base URL from `VITE_API_URL`.

## Backend
- Node.js + Express with Dockerfile installing ffmpeg/ffprobe; deployable to Railway.
- `POST /transcode` multipart endpoint, upload limit from `MAX_UPLOAD_MB` (default 500 MB).
- Inspect source with ffprobe.
- Remux clean H.264/HEVC with normal audio using `-c:v copy`; otherwise encode H.264 + AAC, `yuv420p`, Rec.709, source FPS, regular GOP/keyframes, sensible VBR, and source resolution.
- Output one AAC audio track, remove metadata, and use `-movflags +faststart`.
- `GET /download/:id` serves generated MP4.
- Delete temporary files automatically after 10 minutes.
- CORS only allows `ALLOWED_ORIGIN`.
- Limit active jobs to a small queue (default two).
- `GET /health` readiness endpoint.

## Deployment docs
- Include `.env.example` and README instructions for Vercel and Railway.
- Keep frontend and backend as separate Git repositories: `morrenonyx` and `morrenonyx-api`.
