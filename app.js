import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, serverTimestamp, setDoc, doc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAXlspbwQBOMLjkFMpRh17jIr7DCrx96zE",
  authDomain: "webmf-5ce5a.firebaseapp.com",
  projectId: "webmf-5ce5a",
  storageBucket: "webmf-5ce5a.firebasestorage.app",
  messagingSenderId: "453609841947",
  appId: "1:453609841947:web:78875fa308591e3aa41fbe",
  measurementId: "G-3231F6NT33"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const form = document.querySelector("#auth-form");
const nameField = document.querySelector("#name-field");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const signupTab = document.querySelector("#signup-tab");
const loginTab = document.querySelector("#login-tab");
const choiceScreen = document.querySelector("#choice-screen");
const backButton = document.querySelector("#back-button");
const formHeading = document.querySelector("#form-heading");
const formTitle = document.querySelector("#form-title");
const formDescription = document.querySelector("#form-description");
const submitButton = document.querySelector("#submit-button");
const submitLabel = document.querySelector("#submit-label");
const message = document.querySelector("#message");
const signedInPanel = document.querySelector("#signed-in");
const welcomeMessage = document.querySelector("#welcome-message");
const signoutButton = document.querySelector("#signout-button");

let mode = null;

function setMode(nextMode) {
  mode = nextMode;
  const isSignup = mode === "signup";
  choiceScreen.hidden = true;
  backButton.hidden = false;
  formHeading.hidden = false;
  form.hidden = false;
  nameField.hidden = !isSignup;
  nameInput.required = isSignup;
  passwordInput.autocomplete = isSignup ? "new-password" : "current-password";
  formTitle.textContent = isSignup ? "Start with the basics" : "Welcome back";
  formDescription.textContent = isSignup
    ? "Create your account in just a moment."
    : "Log in to continue where you left off.";
  submitLabel.textContent = isSignup ? "Create my account" : "Log in";
  message.textContent = "";
  message.classList.remove("success");
  (isSignup ? nameInput : emailInput).focus();
}

function friendlyError(error) {
  const messages = {
    "auth/email-already-in-use": "An account with this email already exists. Try logging in instead.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/invalid-credential": "The email or password isn't correct.",
    "auth/user-not-found": "The email or password isn't correct.",
    "auth/wrong-password": "The email or password isn't correct.",
    "auth/weak-password": "Choose a password with at least 6 characters.",
    "auth/too-many-requests": "Too many attempts. Please wait a little and try again.",
    "auth/network-request-failed": "Couldn't connect. Check your internet connection and try again."
  };
  return messages[error.code] ?? "Something went wrong. Please try again.";
}

signupTab.addEventListener("click", () => setMode("signup"));
loginTab.addEventListener("click", () => setMode("login"));
backButton.addEventListener("click", () => {
  mode = null;
  form.reset();
  form.hidden = true;
  formHeading.hidden = true;
  backButton.hidden = true;
  choiceScreen.hidden = false;
  message.textContent = "";
  message.classList.remove("success");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!mode) return;
  message.textContent = "";
  message.classList.remove("success");
  submitButton.disabled = true;

  try {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (mode === "signup") {
      const displayName = nameInput.value.trim();
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName });
      await setDoc(doc(db, "users", credential.user.uid), {
        displayName,
        email,
        createdAt: serverTimestamp()
      });
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
  } catch (error) {
    console.error("Authentication failed:", error);
    message.textContent = friendlyError(error);
  } finally {
    submitButton.disabled = false;
  }
});

signoutButton.addEventListener("click", async () => {
  signoutButton.disabled = true;
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Sign out failed:", error);
    message.textContent = "Couldn't sign out. Please try again.";
  } finally {
    signoutButton.disabled = false;
  }
});

onAuthStateChanged(auth, (user) => {
  const isSignedIn = Boolean(user);
  if (!isSignedIn) mode = null;
  choiceScreen.hidden = isSignedIn || mode !== null;
  form.hidden = isSignedIn || mode === null;
  formHeading.hidden = isSignedIn || mode === null;
  backButton.hidden = isSignedIn || mode === null;
  signedInPanel.hidden = !isSignedIn;

  if (user) {
    const name = user.displayName || user.email || "there";
    welcomeMessage.textContent = `Welcome, ${name}. Your account is ready.`;
    message.textContent = "";
  }
});
