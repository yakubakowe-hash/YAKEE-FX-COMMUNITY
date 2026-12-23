YAKEE FX COMMUNITY — Firebase starter

This is a small static starter for the YAKEE FX COMMUNITY website.
It includes email/password registration and login using Firebase Authentication.
It is a development starter, not a finished production membership/payment system.

SETUP
1. In Firebase Console, open your YAKEE FX COMMUNITY project.
2. Open Project settings (gear icon) > General > Your apps > Web app.
3. Copy the firebaseConfig values into public/firebase-config.js.
4. In Authentication > Sign-in method, enable Email/Password.
5. In Firestore Database > Rules, publish the contents of firestore.rules.
6. Open public/index.html through a local web server or a static hosting service.

IMPORTANT
- Never put a Firebase Admin SDK service-account JSON file in this project.
- Do not add passwords, private keys, bank details, or payment secrets to GitHub.
- Firestore rules are intentionally restrictive; users can only read their own profile.
- Payments and Premium activation are not enabled. An authorised adult business operator
  must handle payment-provider onboarding, identity checks, live payment setup and payouts.
- Do not promise trading profits. This site is for education only.
