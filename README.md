# Viva: interview practice, online version

A plain website (HTML, CSS and JavaScript, nothing to build). GitHub Pages shows it. Firebase does the login and keeps each person's progress. Both are free, and no card is needed.

No voice is ever stored. Only the words spoken, the scores and the timing are kept.

## Setting up Firebase (once)

1. Open https://console.firebase.google.com and create a project. Leave Google Analytics off. Stay on the free **Spark** plan.
2. **Authentication**: Get started, choose **Email/Password**, switch it on, save.
3. **Authentication, Users**: Add user for each person. Type any long temporary password. They set their own from the login page with "First time here, or forgot your password?".
4. **Authentication, Settings, User actions**: switch off sign-up, if the option is shown.
5. **Firestore Database**: Create database, Standard edition, location **asia-south1 (Mumbai)**, production mode.
6. **Firestore Database, Rules**: paste everything from `firestore.rules`, put the real email addresses in the list in small letters, and publish. Do not put real addresses in the file here, because it is public.
7. **Project settings, Your apps**: add a Web app (`</>`) and copy its config values into `js/config.js`. These values are not secret.

To add a person later, repeat steps 3 and 6. To remove one, delete the user and take the address out of the rules.

## How saving works

- Every change is kept on the device at once and sent online about a second later. With no internet it waits, and goes when the site is next open with a connection.
- Work from two devices is joined. For each question the newest answer wins.
- Unfinished lessons, tests and interviews can be continued on any device. The clock of a test stops while you are away.
- Log out removes the copy on that device, unless something is still waiting to be sent.

## Files

| File | What it does |
|---|---|
| `js/config.js` | Connection to your Firebase project |
| `js/cloud.js` | The only file that talks to Firebase |
| `js/store.js` | Accounts, saving, joining work from two devices |
| `js/voice.js` | Speaking, microphone, speech to text |
| `js/analyse.js` | The seven scores |
| `js/learn.js`, `js/interview.js`, `js/home.js`, `js/app.js` | The pages |
| `js/questions.js` | Made from the question database. Do not edit by hand |

## Limits

- Speech to text needs Chrome and an internet connection. Words can be corrected or typed before each report.
- On phones, pauses are not measured, because only speech to text may use the microphone there.
- Scores are an estimate from words and pace. They cannot judge meaning or grammar well.
