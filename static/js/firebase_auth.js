/**
 * firebase_auth.js
 * ================
 * Krishankura AI — Client-side Google Firebase Authentication Module
 *
 * Implements:
 * 1. Google One-Click Sign-In via popup (GoogleAuthProvider)
 * 2. Email / Password Sign-In & Registration (createUserWithEmailAndPassword)
 * 3. Password Reset (sendPasswordResetEmail)
 * 4. User Session State Observer (onAuthStateChanged)
 * 5. Automatic synchronization with Krishankura Farmer Profile & Header UI
 *
 * Note: Only Google email & Email/Password are enabled. No phone number login.
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-analytics.js";
import {
    getAuth,
    signInWithPopup,
    GoogleAuthProvider,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    signOut,
    onAuthStateChanged,
    updateProfile
} from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";

// Firebase configuration provided for Krishankura AI
const firebaseConfig = {
    apiKey: "AIzaSyB-3u_10pQWLj6HE9-nTEkYu-z4bs3zyL8",
    authDomain: "auth-f826f.firebaseapp.com",
    projectId: "auth-f826f",
    storageBucket: "auth-f826f.firebasestorage.app",
    messagingSenderId: "888053285644",
    appId: "1:888053285644:web:1aac406ab14eaeabe7bf29",
    measurementId: "G-2EQ1H7NRFX"
};

// Initialize Firebase App & Analytics
const app = initializeApp(firebaseConfig);
let analytics = null;
try {
    analytics = getAnalytics(app);
} catch (e) {
    // Analytics is optional for local development environments
    console.debug("Firebase Analytics status:", e?.message || "Initialized");
}

// Initialize Firebase Authentication
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// DOM Elements
const authAlertBox = document.getElementById("authAlertBox");
const tabBtnSignIn = document.getElementById("tabBtnSignIn");
const tabBtnSignUp = document.getElementById("tabBtnSignUp");
const panelSignIn = document.getElementById("panelSignIn");
const panelSignUp = document.getElementById("panelSignUp");
const authUnauthenticatedView = document.getElementById("authUnauthenticatedView");
const authAuthenticatedView = document.getElementById("authAuthenticatedView");

// Header and Profile Elements
const btnHeaderLogin = document.getElementById("btnHeaderLogin");
const headerUserMenu = document.getElementById("headerUserMenu");
const headerUserAvatarImg = document.getElementById("headerUserAvatarImg");
const headerUserAvatarFallback = document.getElementById("headerUserAvatarFallback");
const headerUserNameText = document.getElementById("headerUserNameText");
const headerFarmerName = document.getElementById("headerFarmerName");
const navLogin = document.getElementById("navLogin");

// Authenticated View Card Elements
const authUserPhoto = document.getElementById("authUserPhoto");
const authUserInitial = document.getElementById("authUserInitial");
const authUserName = document.getElementById("authUserName");
const authUserEmail = document.getElementById("authUserEmail");
const authUserProviderBadge = document.getElementById("authUserProviderBadge");
const authUserUid = document.getElementById("authUserUid");

// Helpers
function showAuthAlert(type, message) {
    if (!authAlertBox) return;
    authAlertBox.className = `auth-alert-box alert-${type}`;
    let icon = "ℹ️";
    if (type === "error") icon = "⚠️";
    if (type === "success") icon = "✅";
    if (type === "warning") icon = "🔔";

    authAlertBox.innerHTML = `
        <span class="alert-icon">${icon}</span>
        <div class="alert-content">${message}</div>
        <button type="button" class="alert-close-btn" onclick="this.parentElement.style.display='none'">✕</button>
    `;
    authAlertBox.style.display = "flex";
}

function clearAuthAlert() {
    if (authAlertBox) {
        authAlertBox.style.display = "none";
        authAlertBox.innerHTML = "";
    }
}

function switchAuthTab(tab) {
    clearAuthAlert();
    if (tab === "signup") {
        if (tabBtnSignUp) tabBtnSignUp.classList.add("active");
        if (tabBtnSignIn) tabBtnSignIn.classList.remove("active");
        if (panelSignUp) panelSignUp.style.display = "block";
        if (panelSignIn) panelSignIn.style.display = "none";
    } else {
        if (tabBtnSignIn) tabBtnSignIn.classList.add("active");
        if (tabBtnSignUp) tabBtnSignUp.classList.remove("active");
        if (panelSignIn) panelSignIn.style.display = "block";
        if (panelSignUp) panelSignUp.style.display = "none";
    }
}

// -----------------------------------------------------------------------------
// Authentication Actions
// -----------------------------------------------------------------------------

// 1. Google Sign-In
async function signInWithGoogle() {
    clearAuthAlert();
    const btn = document.getElementById("btnGoogleSignIn");
    if (btn) btn.classList.add("btn-loading");

    try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        showAuthAlert("success", `Welcome to Krishankura, <strong>${user.displayName || user.email}</strong>!`);
        syncUserProfile(user);
    } catch (error) {
        console.error("Google Sign-In Error:", error);
        let errorMsg = error.message;
        if (error.code === "auth/popup-closed-by-user") {
            errorMsg = "Google Sign-In popup was closed before completing. Please try again.";
        } else if (error.code === "auth/unauthorized-domain") {
            errorMsg = "This domain is not yet authorized in Firebase Console. Add this host under Firebase Authentication > Settings > Authorized Domains.";
        } else if (error.code === "auth/network-request-failed") {
            errorMsg = "Network error. Please verify your internet connection and try again.";
        }
        showAuthAlert("error", errorMsg);
    } finally {
        if (btn) btn.classList.remove("btn-loading");
    }
}

// 2. Email / Password Sign-In
async function signInWithEmail(email, password) {
    clearAuthAlert();
    const cleanEmail = (email || "").trim();
    if (!cleanEmail) {
        showAuthAlert("error", "Please enter your registered email address.");
        return;
    }
    if (!password) {
        showAuthAlert("error", "Please enter your password.");
        return;
    }

    const btn = document.getElementById("btnSubmitSignIn");
    if (btn) btn.classList.add("btn-loading");

    try {
        const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const user = userCredential.user;
        showAuthAlert("success", `Welcome back, <strong>${user.displayName || user.email}</strong>!`);
        syncUserProfile(user);
    } catch (error) {
        console.error("Email Sign-In Error:", error);
        let errorMsg = "Unable to sign in. Please verify your credentials.";
        if (error.code === "auth/invalid-credential" || error.code === "auth/wrong-password" || error.code === "auth/user-not-found") {
            errorMsg = "Invalid email or password. Please check your spelling and try again.";
        } else if (error.code === "auth/invalid-email") {
            errorMsg = "Please enter a valid email address format (e.g. farmer@gmail.com).";
        } else if (error.code === "auth/too-many-requests") {
            errorMsg = "Access to this account has been temporarily disabled due to many failed login attempts. You can reset your password or try again later.";
        }
        showAuthAlert("error", errorMsg);
    } finally {
        if (btn) btn.classList.remove("btn-loading");
    }
}

// 3. Email / Password Account Creation
async function signUpWithEmail(fullName, email, password, confirmPassword) {
    clearAuthAlert();
    const cleanName = (fullName || "").trim();
    const cleanEmail = (email || "").trim();

    if (!cleanEmail) {
        showAuthAlert("error", "Please enter your Google or personal email.");
        return;
    }
    if (!password || password.length < 6) {
        showAuthAlert("error", "Password must be at least 6 characters long.");
        return;
    }
    if (password !== confirmPassword) {
        showAuthAlert("error", "Passwords do not match. Please re-enter your password.");
        return;
    }

    const btn = document.getElementById("btnSubmitSignUp");
    if (btn) btn.classList.add("btn-loading");

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        const user = userCredential.user;

        if (cleanName) {
            await updateProfile(user, { displayName: cleanName });
        }

        showAuthAlert("success", `Account created successfully! Welcome to Krishankura, <strong>${cleanName || cleanEmail}</strong>.`);
        syncUserProfile(user);
    } catch (error) {
        console.error("Account Creation Error:", error);
        let errorMsg = "Unable to create account. Please try again.";
        if (error.code === "auth/email-already-in-use") {
            errorMsg = "This email is already registered. Please click 'Sign In' to access your account.";
        } else if (error.code === "auth/invalid-email") {
            errorMsg = "Please enter a valid email address (e.g. farmer@gmail.com).";
        } else if (error.code === "auth/weak-password") {
            errorMsg = "Password is too weak. Please use at least 6 characters with numbers or letters.";
        }
        showAuthAlert("error", errorMsg);
    } finally {
        if (btn) btn.classList.remove("btn-loading");
    }
}

// 4. Send Password Reset
async function resetPasswordPrompt() {
    clearAuthAlert();
    const emailInput = document.getElementById("inputSignInEmail");
    const email = emailInput ? emailInput.value.trim() : "";
    if (!email) {
        showAuthAlert("warning", "Please enter your email address in the field above to receive a password reset link.");
        if (emailInput) emailInput.focus();
        return;
    }

    try {
        await sendPasswordResetEmail(auth, email);
        showAuthAlert("success", `Password reset link sent to <strong>${email}</strong>. Check your inbox and spam folder.`);
    } catch (error) {
        console.error("Password reset error:", error);
        showAuthAlert("error", error.message || "Failed to send reset email. Ensure the email is registered.");
    }
}

// 5. Sign Out
async function signOutUser() {
    try {
        await signOut(auth);
        showAuthAlert("success", "You have been signed out successfully.");
        localStorage.removeItem("krishankura_user_uid");
        localStorage.removeItem("krishankura_user_email");
        localStorage.removeItem("krishankura_user_name");
        localStorage.removeItem("krishankura_user_photo");
    } catch (error) {
        console.error("Sign Out Error:", error);
    }
}

// -----------------------------------------------------------------------------
// UI State Synchronization
// -----------------------------------------------------------------------------
function syncUserProfile(user) {
    if (!user) return;
    const displayName = user.displayName || user.email.split("@")[0];
    const email = user.email || "";
    const photoURL = user.photoURL || "";

    localStorage.setItem("krishankura_user_uid", user.uid);
    localStorage.setItem("krishankura_user_email", email);
    localStorage.setItem("krishankura_user_name", displayName);
    if (photoURL) localStorage.setItem("krishankura_user_photo", photoURL);

    // Synchronize farmer profile name in dashboard header if not already personalized
    if (headerFarmerName) {
        headerFarmerName.textContent = displayName;
    }

    // Prefill Farmer Profile modal inputs if present
    const farmerNameInput = document.getElementById("farmerNameInput");
    if (farmerNameInput && !farmerNameInput.value) {
        farmerNameInput.value = displayName;
    }
}

// Auth State Changed Observer
onAuthStateChanged(auth, (user) => {
    if (user) {
        // User is signed in
        const displayName = user.displayName || user.email.split("@")[0];
        const email = user.email || "";
        const photoURL = user.photoURL;
        const initial = displayName.charAt(0).toUpperCase();

        // 1. Show Authenticated View Card in page-login
        if (authUnauthenticatedView) authUnauthenticatedView.style.display = "none";
        if (authAuthenticatedView) authAuthenticatedView.style.display = "block";

        if (authUserName) authUserName.textContent = displayName;
        if (authUserEmail) authUserEmail.textContent = email;
        if (authUserUid) authUserUid.textContent = `UID: ${user.uid.slice(0, 14)}...`;

        if (authUserProviderBadge) {
            const isGoogle = user.providerData && user.providerData.some(p => p.providerId === "google.com");
            authUserProviderBadge.textContent = isGoogle ? "Google Account • ಅಧಿಕೃತ" : "Email Verified";
            authUserProviderBadge.className = isGoogle ? "badge success" : "badge info";
        }

        if (photoURL && authUserPhoto && authUserInitial) {
            authUserPhoto.src = photoURL;
            authUserPhoto.style.display = "block";
            authUserInitial.style.display = "none";
        } else if (authUserInitial && authUserPhoto) {
            authUserInitial.textContent = initial;
            authUserInitial.style.display = "flex";
            authUserPhoto.style.display = "none";
        }

        // 2. Update Header User Bar
        if (btnHeaderLogin) btnHeaderLogin.style.display = "none";
        if (headerUserMenu) headerUserMenu.style.display = "inline-flex";
        if (headerUserNameText) headerUserNameText.textContent = displayName;

        if (photoURL && headerUserAvatarImg && headerUserAvatarFallback) {
            headerUserAvatarImg.src = photoURL;
            headerUserAvatarImg.style.display = "block";
            headerUserAvatarFallback.style.display = "none";
        } else if (headerUserAvatarFallback && headerUserAvatarImg) {
            headerUserAvatarFallback.textContent = initial;
            headerUserAvatarFallback.style.display = "inline-flex";
            headerUserAvatarImg.style.display = "none";
        }

        // Update nav button if present
        if (navLogin) {
            navLogin.innerHTML = `<span>👤 ${displayName}</span>`;
            navLogin.title = `Signed in as ${email}`;
        }

        syncUserProfile(user);
    } else {
        // User is signed out
        if (authUnauthenticatedView) authUnauthenticatedView.style.display = "block";
        if (authAuthenticatedView) authAuthenticatedView.style.display = "none";

        if (btnHeaderLogin) btnHeaderLogin.style.display = "inline-flex";
        if (headerUserMenu) headerUserMenu.style.display = "none";
        if (headerFarmerName) headerFarmerName.textContent = "Farmer Profile";

        if (navLogin) {
            navLogin.innerHTML = `<span>🔐 Sign In</span>`;
            navLogin.title = "Sign in with Google or Email";
        }
    }
});

// -----------------------------------------------------------------------------
// Bind DOM Event Listeners on load
// -----------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    // Tab Switches
    if (tabBtnSignIn) tabBtnSignIn.addEventListener("click", () => switchAuthTab("signin"));
    if (tabBtnSignUp) tabBtnSignUp.addEventListener("click", () => switchAuthTab("signup"));

    // Google Sign-In Button
    const btnGoogle = document.getElementById("btnGoogleSignIn");
    if (btnGoogle) {
        btnGoogle.addEventListener("click", (e) => {
            e.preventDefault();
            signInWithGoogle();
        });
    }

    // Sign In Form Submit
    const formSignIn = document.getElementById("formSignIn");
    if (formSignIn) {
        formSignIn.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("inputSignInEmail")?.value;
            const password = document.getElementById("inputSignInPassword")?.value;
            signInWithEmail(email, password);
        });
    }

    // Sign Up Form Submit
    const formSignUp = document.getElementById("formSignUp");
    if (formSignUp) {
        formSignUp.addEventListener("submit", (e) => {
            e.preventDefault();
            const fullName = document.getElementById("inputSignUpName")?.value;
            const email = document.getElementById("inputSignUpEmail")?.value;
            const password = document.getElementById("inputSignUpPassword")?.value;
            const confirmPassword = document.getElementById("inputSignUpConfirmPassword")?.value;
            signUpWithEmail(fullName, email, password, confirmPassword);
        });
    }

    // Forgot Password link
    const btnForgotPassword = document.getElementById("btnForgotPassword");
    if (btnForgotPassword) {
        btnForgotPassword.addEventListener("click", (e) => {
            e.preventDefault();
            resetPasswordPrompt();
        });
    }

    // Sign Out Buttons
    const btnSignOut = document.getElementById("btnSignOut");
    if (btnSignOut) {
        btnSignOut.addEventListener("click", (e) => {
            e.preventDefault();
            signOutUser();
        });
    }

    const btnHeaderLogout = document.getElementById("btnHeaderLogout");
    if (btnHeaderLogout) {
        btnHeaderLogout.addEventListener("click", (e) => {
            e.preventDefault();
            signOutUser();
        });
    }

    // Password visibility toggles
    document.querySelectorAll(".btn-toggle-password").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-target");
            const targetInput = document.getElementById(targetId);
            if (targetInput) {
                if (targetInput.type === "password") {
                    targetInput.type = "text";
                    btn.textContent = "👁️‍🗨️";
                    btn.title = "Hide Password";
                } else {
                    targetInput.type = "password";
                    btn.textContent = "👁️";
                    btn.title = "Show Password";
                }
            }
        });
    });

    // Check if initial URL or hash points to login
    const hash = window.location.hash.replace("#", "").trim();
    const viewParam = new URLSearchParams(window.location.search).get("view");
    if (hash === "login" || hash === "get-started" || viewParam === "login") {
        if (typeof window.navigateToPage === "function") {
            window.navigateToPage("page-login", false);
        }
    }
});

// Expose on window object for inline and dashboard interoperability
window.KrishankuraAuth = {
    auth,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signOutUser,
    switchAuthTab
};
