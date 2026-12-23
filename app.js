import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  onAuthStateChanged, signOut, updateProfile
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const statusEl = document.getElementById("status");
const accountInfo = document.getElementById("accountInfo");
const logoutBtn = document.getElementById("logout");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

if (firebaseConfig.apiKey.startsWith("PASTE_") || firebaseConfig.projectId.startsWith("PASTE_")) {
  statusEl.textContent = "Setup needed: add your Firebase web-app config in firebase-config.js.";
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  document.getElementById("signup").addEventListener("click", async () => {
    statusEl.textContent = "";
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (!name || !email || password.length < 6) {
      statusEl.textContent = "Enter your name, a valid email and a password of at least 6 characters.";
      return;
    }
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      await setDoc(doc(db, "profiles", credential.user.uid), {
        email, displayName: name, createdAt: serverTimestamp()
      });
      statusEl.textContent = "Account created. You are signed in.";
    } catch (error) { statusEl.textContent = error.message; }
  });

  document.getElementById("login").addEventListener("click", async () => {
    statusEl.textContent = "";
    try {
      await signInWithEmailAndPassword(auth, emailInput.value.trim(), passwordInput.value);
      statusEl.textContent = "Login successful.";
    } catch (error) { statusEl.textContent = error.message; }
  });

  logoutBtn.addEventListener("click", async () => {
    try { await signOut(auth); statusEl.textContent = "You are logged out."; }
    catch (error) { statusEl.textContent = error.message; }
  });

  onAuthStateChanged(auth, user => {
    if (user) {
      accountInfo.textContent = `Signed in as ${user.displayName || user.email}. Your learning dashboard is being prepared.`;
      logoutBtn.hidden = false;
    } else {
      accountInfo.textContent = "Register or log in to access your learning dashboard.";
      logoutBtn.hidden = true;
    }
  });
}
