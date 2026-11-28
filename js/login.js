import { auth, signInWithEmailAndPassword } from "./firebase.js";

const loginForm = document.getElementById("login");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {
            await signInWithEmailAndPassword(auth, email, password);

            // Login successful!
            window.location.href = "index.html";

        } catch (error) {
            console.error("Login error:", error);
            alert("Login failed. Please check your email and password.");
        }
    });
}
