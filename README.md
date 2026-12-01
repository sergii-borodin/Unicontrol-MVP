# Installation prep sketch

A mobile sketch of a customer capture link for a machine-control installation. Colleagues open it on their own phones and photograph scale-model excavators. Nothing is saved or uploaded. Photos stay on the phone.

Rename machines, photo rules, missing questions and the checklist in `src/data.ts`. Leave `FEEDBACK_URL` empty to hide the feedback button, or paste a form link to show it on the last screen.

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints. `npm run dev` listens on the network, so phones on the same Wi-Fi can use the Network URL as a temporary QR target while your laptop stays on. A Vercel URL is the reliable one for the meeting.

## Build

```bash
npm run build
npm run preview
```

## Deploy

Vercel detects Vite. There is no `vercel.json` and there are no environment variables.

```bash
npx vercel
```

For a stable link to put on the meeting QR code:

```bash
npx vercel --prod
```

On a phone, Take photo opens the rear camera. On a laptop it opens the file picker, which is the normal fallback.
