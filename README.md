# Bayrtsetseg V4 — The Bridge Between Us · Final

An original romantic winter experience: a cinematic bridge, four interactive places, a meeting planner, a private invitation ticket and a consent-based response flow.

## Mac / VS Code

ZIP-ээ задалж, **Bayrtsetseg_V4_Final_5505** хавтсыг VS Code-оор нээнэ. Terminal → New Terminal сонгоно. Node.js 22+ болон npm хэрэгтэй. Хэрэв өмнөх сервер ажиллаж байвал түүний Terminal дээр Control + C дарж зогсооно.

```sh
cd ~/Downloads/Bayrtsetseg_V4_Final_5505
npm ci
npm run dev
```

Терминал дээр Ready гармагц браузерын хаягийн мөрөнд http://localhost:5505/ эсвэл http://127.0.0.1:5505/ гэж оруулна. Дараагийн удаа энэ хавтсанд `npm run dev` командыг дангаар нь ажиллуулж болно. Өмнө нь PORT орчны хувьсагч тохируулсан бол `npm run dev -- --port 5505` гэж портыг зааж өгнө.

**Go Live** ашиглах бол VS Code-д төслийн үндсэн хавтсыг нээнэ. Live Server-ийн тохиргоо `out/` доторх бэлэн сайтыг 5505 портоор нээнэ. Эх кодод өөрчлөлт хийвэл `npm run build` ажиллуулж бэлэн сайтаа шинэчилнэ. Нэг дор зөвхөн нэг сервер ажиллуулаарай.

For production and testing:

```sh
npm test
npm run typecheck
npm run build
npm start
```

The production export is in `out/`. Stop the dev server before running `npm start` to serve that folder at http://127.0.0.1:5505/ with Python 3. The ZIP includes a prebuilt copy. A local port change leaves the hosted URL and its private access settings unchanged.

## Experience

- Bridge entrance: cinematic purple lighting, snow, GSAP transitions, MN/EN, reduced motion and quality controls.
- Winter Town: cinematic automatic camera and free exploration. Drag to orbit, scroll or use +/- to zoom, WASD to pan, arrows to adjust the camera; click a landmark to travel. Clickable map fallback when WebGL is unavailable.
- Meeting Square: original stylized procedural 3D couple with articulated approach and embrace animation, plus a local memory matching game.
- Café: animated drink choice, invitation to plan a real meeting.
- Letter Pavilion: virtual letter and fictional future-memory gallery.
- Starlight Observatory: seven interactive secret messages.
- Meeting planner: all three reply choices remain usable. Calendar, 25 time presets and custom time, up to 12 future date/time proposals, nine activity choices with reorder controls, location suggestions and custom place, additional note, live private ticket.
- Submit only after explicit consent. Successful proposal opens celebration and allows the recipient to choose one time **after both people actually agree**. A countdown saved in localStorage remains on that browser only; it is not a shared calendar, booking, or proof of agreement. Later/no replies do not transmit the hidden date, activity or place fields.
- No added music; no external analytics added by this project.

## Formspree / Gmail

Endpoint: `https://formspree.io/f/xjyrleeq` in `src/lib/meeting.ts`.
Intended recipient: `badamsambuumunkhosor@gmail.com`, configured by the owner in Formspree. The recipient text shown in the planner is in `src/components/DatePlanner.tsx`.

The site's POST contains the response, ticket ID, relevant date/time suggestions, ordered activities, location and note, and timezone (Asia/Ulaanbaatar). There is no automatic submission on page load, selection, or closing a dialog. A non-2xx response shows an error and offers retry. An actual delivery still depends on the owner's Formspree notification settings, quota, spam filtering and Gmail. An accepted HTTP response is not a guarantee of inbox delivery.

To test a real delivery, choose a time, write a clearly marked TEST note, check consent, and send once. Confirm receipt in Formspree's submissions dashboard and Gmail. The automated tests use mock responses and do not send live email.

## Source structure

- `src/app`: app entry, metadata, responsive styles.
- `src/components/Entrance.tsx`, `BridgeScene.tsx`: bridge.
- `src/components/TownExperience.tsx`, `TownScene.tsx`, `Couple.tsx`: winter town and animated couple.
- `src/components/Chapters.tsx`: game, cafe, letter and stars.
- `src/components/DatePlanner.tsx`: planner, ticket, consent, response, celebration and countdown.
- `src/lib/meeting.ts`: time zone, validation, ordering, form payload and submission.
- `scripts/test-town.mjs`, `scripts/test-meeting.mjs`: automated tests.
- `public/fonts`: self-hosted fonts and licenses.

## Git / deployment

This ZIP is a separate project, not a patch to the older Phase06 folder. Merge any personal local changes separately. The hosted test version remains private. Only share the personal invitation with its intended recipient; do not publish personal details to a public repository unnecessarily.

```sh
git init
git add .
git commit -m "Bayrtsetseg V4 Final"
git branch -M main
git remote add origin YOUR_PRIVATE_REPOSITORY_URL
git push -u origin main
```

For a static host, use `npm ci` and `npm run build`, and publish the `out/` directory. A static host does not need a server to submit to Formspree. Review dependency audit results before any public deployment; no forced upgrades are used.
