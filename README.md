# Cat sitting

A shared calendar and visit checklist for cat sitters. It runs on GitHub Pages, with Firebase for shared data.

Never put travel dates, phone numbers, the passcode or house details in these files. Add them in the app under Guide > Settings.

## Firebase
1. Create a project, then a Firestore database in production mode (a European location).
2. Firestore > Rules: paste `firestore.rules` and publish.
3. Authentication > Sign-in method: turn on Email/Password only.
4. Authentication > Users: add `sitters@cats.example`. Use a long passcode as its password.
5. Project settings > Your apps: register a web app and copy its values into `config.js`.
6. Authentication > Settings > Authorized domains: add `renee830.github.io`.

## GitHub Pages
1. Create a public repository and upload every file in this folder.
2. Settings > Pages: deploy from the `main` branch, `/ (root)`.
