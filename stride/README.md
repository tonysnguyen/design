# Stride — GitHub Pages build v.08

After publishing, open Settings. The top right should read **Build v.08**, even while the app is connecting to Firebase. If the number is missing or different, check that the published stride/index.html is the one from this package. Upload the extracted contents directly into the existing stride/ directory, not a new nested folder. Keep the images/guides/ directory intact. Do not clear browser data to force an update, since that can disconnect the anonymous account.

To test the new guides, select Week 2 (Jan 11) from the date range, tap Tuesday Jan 12, then the info button for Seated leg curl. Look for the photo, Watch demo and Open in YouTube.

**January 4–April 4, 2027:** Tap the date range on Home to select a week. The program uses 13 fixed calendar weeks with three gym days per week and optional weekend run/walk suggestions. The original routine remains available outside this period. Old checkmarks, notes and XP are stored as before. The program is shared by both profiles, but their logs are separate. No new Firebase rules or data migration required.

Open days (Monday, Friday, Saturday, Sunday): a run/walk and a weight-room workout each earn 10 XP, once per activity. Both are optional. Either marks the day active. Both together earn 20 XP, without replacing a scheduled gym day. Run/walk remains checks[0]; weights uses checks[1] in the existing day document. The Year run/walk count excludes weights-only days. Check that your Firestore rules allow a second open-day checkbox before deploying. The scheduled workout plan and Firebase configuration are unchanged. The weight-room guide offers four existing demos; these are examples, not required exercises.

Tap the information button on a workout to see the illustrated guide. Watch demo loads the YouTube player on demand. The direct YouTube link is also available. The sixteen AI-generated illustrations in images/guides/ are local WebP files. Keep that folder intact when deploying.


This release keeps the corrected Firebase configuration, the footer color, and the Fresh Cups artwork. The XP meter and Year summary remain visible when scrolling. To undo a mistaken purchase, tap the minus on its history row and confirm the XP return. This removes the entry and credits only that purchase’s original cost. Upload the extracted files, not the ZIP, and keep the images folder intact.
Deploy index.html, the JavaScript modules, style.css and images/ together in the same GitHub Pages directory. Use HTTPS, not file://. This is the real-data build, not the sample preview. It uses the corrected project configuration from the Firebase and footer update. No test fixtures or Firebase admin credentials are included.

**Before deploying:** Make a backup of the prior build. Keep the same site origin and browser profile as the original app. Anonymous sign-in is device/browser specific. Do not clear site data or switch domains expecting records to follow you. This version reads existing cloud records. It does not automatically import the older stride:amy:v1 local-only backup, to avoid copying it into a different account. Keep the backup until you verify your records.

In the Firebase console confirm the web app config, Anonymous sign-in, Firestore and published rules. Compare your actual rules to the intended scope: only request.auth.uid matching the user ID should have access to that user's records, including nested profiles. Do not open access to all users. Amy and Tony are two profiles, not two authenticated identities. Anyone using that browser can switch profiles. Client-calculated XP is not a secure currency or payment system.

## Live check (not yet performed)
1. On the existing site, open Settings and verify the sync status. Check that older Amy notes, XP and history are present. For write tests, use a separate test browser account, not your real journal.
2. On the test account, write a note and check a workout item. Wait for Synced with Firebase. Reload the same URL and verify both. Confirm the corresponding Firestore document has a note and checks.
3. Switch to Tony. Verify a separate balance and journal. Switch back, confirm Amy's data is still there, and check the corresponding profiles in Firestore.
4. In the test account only, earn enough XP for a reward. Cancel once, then confirm once. Reload and check the amount spent and a single history entry. Then tap minus, cancel once, and confirm once. Verify the original balance and removal of the entry after reload. Do not test spending on an account whose balance you want to preserve.
5. On a phone, check nav and scrolling, keyboard entry, running animation, confirmation sheet and reduced-motion mode. With internet disconnected, verify that a purchase cannot complete. Reconnect before testing again.

Paths under strideUsers/{uid}:
- Amy: days/{YYYY-MM-DD}, wallet/main
- Tony: profiles/tony/days/{YYYY-MM-DD}, profiles/tony/wallet/main

The app uses a transaction for wallet changes and a single history array per wallet, which is suitable for small personal journals. For long histories consider moving to a subcollection. If sharing on text, change the two image meta URLs to the full public URL for images/stride-share.jpg.
