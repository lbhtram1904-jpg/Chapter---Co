

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// Firebase AI Logic
import {
    getAI,
    getGenerativeModel,
    GoogleAIBackend
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-ai.js";

const firebaseConfig = {
    apiKey: "AIzaSyBLXrnuhLclSnKprNg8Z5YtYMbubdfhPHU",
    authDomain: "chapterco-caa92.firebaseapp.com",
    projectId: "chapterco-caa92",
    storageBucket: "chapterco-caa92.firebasestorage.app",
    messagingSenderId: "796367240258",
    appId: "1:796367240258:web:c6ffe38913ba48903341db"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Authentication
const auth = getAuth(app);

// Initialize Firebase AI Logic
const ai = getAI(app, {
    backend: new GoogleAIBackend()
});

export {
    app,
    auth,
    ai,
    getGenerativeModel,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut
};
