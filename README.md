# Viva: interview practice, online version

A plain website (HTML, CSS and JavaScript, nothing to build). GitHub Pages shows it. Firebase does the login and keeps each person's progress. Both are free, and no card is needed.

No voice is ever stored. Only the words spoken, the scores and the timing are kept.

## Setting up Firebase (once)

1. Open https://console.firebase.google.com and create a project. Leave Google Analytics off. Stay on the free **Spark** plan.
2. **Authentication**: Get started, choose **Google**, switch it on, pick a support email, save. Leave Email/Password off.
3. **Authentication, Settings, Authorised domains**: add the address of the website, such as `yourname.github.io`.
4. **Authentication, Settings, User actions**: keep **Enable create (sign-up)** ticked. Google login needs it. The allowed list in step 6 decides who can save.
5. **Firestore Database**: Create database, Standard edition, location **asia-south1 (Mumbai)**, production mode.
6. **Firestore Database, Rules**: replace everything with the text of `firestore.rules`, put the real Gmail addresses in the list in small letters, and publish. Do not put real addresses in the file here, because it is public.
7. **Project settings, Your apps**: add a Web app (`</>`) and copy its config values into `js/config.js`. These values are not secret.

To add a person later, add their Gmail address to the list in step 6. To remove one, take the address out.

## How saving works

- Every change is kept on the device at once and sent online about a second later. With no internet it waits, and goes when the site is next open with a connection.
- Work from two devices is joined. For each question the newest answer wins.
- Unfinished topic tests (Resume in the list of tests) and interviews can be continued on any device. The clock of a test stops while you are away.
- Log out removes the copy on that device, unless something is still waiting to be sent.

## Files

| File | What it does |
|---|---|
| `js/config.js` | Connection to your Firebase project |
| `js/cloud.js` | The only file that talks to Firebase |
| `js/store.js` | Accounts, saving, joining work from two devices |
| `js/voice.js` | Speaking, microphone, speech to text |
| `js/analyse.js` | The seven scores |
| `js/tests.js` | Taking a test, its result, solutions and re-attempts |
| `js/learn.js`, `js/interview.js`, `js/login.js` (with `css/login.css`), `js/home.js`, `js/app.js` | The pages |
| `js/bites.js`, `js/bites-css.js` (with `css/bites.css`) | Bites: the learning cards of a module and the saved place |
| `js/bites-data.js` | The text of the cards. Made from `database/bites`. Do not edit by hand |
| `manifest.webmanifest`, `icon-*.png` | App name, icons and full screen, so a phone can install the site |
| `sw.js` | Keeps a copy of the site for use without internet. Its file list is written by `tools/stamp-online.pl` |
| `js/questions.js` | Questions and the fixed tests of ten. Made from the question database. Do not edit by hand |
| `css/tests.css` | Look of the topic, test and result pages. Loaded last |

## Limits

- Speech to text needs Chrome and an internet connection. Words can be corrected or typed before each report.
- On phones, pauses are not measured, because only speech to text may use the microphone there.
- Scores are an estimate from words and pace. They cannot judge meaning or grammar well.
