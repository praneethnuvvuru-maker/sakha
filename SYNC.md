# Sakha sync

Run `npm run lint` for the build and simulated app checks. With Node 24 and Java 21, run `cd tests && npm install && npm test` for an isolated demo Firestore emulator. Verify rules against the configured named database before deploying them separately. Enable phone authentication and authorize the app domain in Firebase.

Signed-in caches are separated by Firebase UID in browser storage. This is not encryption. Guest entries and older unassigned entries stay in the browser. On shared devices, check sync before clearing local data at logout. Unsynced changes are lost when cleared.

Calendar imports are independent of browser reminders. Import once, then edit or delete the repeating event in the calendar app. Notification settings there determine whether an alert appears.

Configure OPENAI_API_KEY and ELEVENLABS_API_KEY only as server secrets for live replies and hosted speech.
