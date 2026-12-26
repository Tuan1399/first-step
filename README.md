# First Step

A simple, responsive sign-up and login page built with HTML, CSS, and vanilla JavaScript. Firebase Authentication manages email/password credentials, while Cloud Firestore stores a small profile document for each account.

## Set up Firebase

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Add a Web app to the project and copy its Firebase configuration.
3. In **Authentication → Sign-in method**, enable **Email/Password**.
4. Create a Cloud Firestore database.
5. Replace the placeholder values in `app.js`'s `firebaseConfig` with your web app's configuration.
6. Publish the rules in `firestore.rules` from the Firestore **Rules** tab.

Passwords are handled by Firebase Authentication and are never written to Firestore. The app creates a `users/{uid}` document with the user's display name, email, and account creation time. The included rules restrict profile access to its owner.

## Run locally

Because the page uses JavaScript modules, serve the files over HTTP rather than opening `index.html` directly. For example, with Python installed:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.
