# Stride — GitHub Pages build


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
