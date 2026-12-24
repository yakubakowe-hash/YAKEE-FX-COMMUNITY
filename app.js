import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

const statusEl = document.getElementById("status");
const accountInfo = document.getElementById("accountInfo");
const logoutBtn = document.getElementById("logout");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const signupBtn = document.getElementById("signup");
const loginBtn = document.getElementById("login");

const dashboard = document.getElementById("memberDashboard");

if (
  !firebaseConfig.apiKey ||
  firebaseConfig.apiKey.startsWith("PASTE_") ||
  !firebaseConfig.projectId ||
  firebaseConfig.projectId.startsWith("PASTE_")
) {
  statusEl.textContent = "Please complete your Firebase configuration.";
} else {

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  function updatePage(user) {

    if (dashboard) {
      dashboard.hidden = !user;
    }
const publicCourses = document.getElementById("publicCourses");

if (publicCourses) {
  publicCourses.hidden = !!user;
}
    const authElements = [
      nameInput,
      emailInput,
      passwordInput,
      signupBtn,
      loginBtn
    ];

    authElements.forEach(element => {
      if (element) {
        element.hidden = !!user;
      }
    });

    if (user) {
      accountInfo.textContent =
        `Welcome, ${user.displayName || user.email}!`;

      logoutBtn.hidden = false;

      const welcome = document.getElementById("memberWelcome");

      if (welcome) {
        welcome.textContent =
          `Welcome ${user.displayName || user.email}. Your learning journey starts here!`;
      }

    } else {

      accountInfo.textContent =
        "Register or log in to access your learning dashboard.";

      logoutBtn.hidden = true;
    }
  }

  signupBtn.addEventListener("click", async () => {

    statusEl.textContent = "";

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!name || !email || password.length < 6) {
      statusEl.textContent =
        "Enter your name, email and a password of at least 6 characters.";
      return;
    }

    try {

      const credential =
        await createUserWithEmailAndPassword(auth, email, password);

      await updateProfile(credential.user, {
        displayName: name
      });

      await setDoc(doc(db, "profiles", credential.user.uid), {
        email: email,
        displayName: name,
        createdAt: serverTimestamp()
      });

      statusEl.textContent = "Account created successfully!";

    } catch (error) {

      statusEl.textContent = error.message;

    }
  });

  loginBtn.addEventListener("click", async () => {

    statusEl.textContent = "";

    try {

      await signInWithEmailAndPassword(
        auth,
        emailInput.value.trim(),
        passwordInput.value
      );

      statusEl.textContent = "Login successful!";

    } catch (error) {

      statusEl.textContent = error.message;

    }
  });

  logoutBtn.addEventListener("click", async () => {

    try {

      await signOut(auth);

      statusEl.textContent = "You are logged out.";

    } catch (error) {

      statusEl.textContent = error.message;

    }
  });

  onAuthStateChanged(auth, user => {
    updatePage(user);
  });

}
