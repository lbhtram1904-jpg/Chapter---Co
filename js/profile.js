import { auth, signOut } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    // Give this account its own storage keys
    const userStorageKey = (key) => `${key}_${user.uid}`;

// =========================================
// CHAPTER & CO. — PROFILE
// =========================================

// LOAD SAVED DATA

const profileBooks = JSON.parse(
    localStorage.getItem(userStorageKey("chapterBooks"))
) || [];

const profileQuotes = JSON.parse(
    localStorage.getItem(userStorageKey("chapterQuotes"))
) || [];

const savedProfile = JSON.parse(
    localStorage.getItem(userStorageKey("chapterProfile"))
) || {};


// =========================================
// PROFILE INFORMATION
// =========================================

const profileForm = document.getElementById("update-profile");

const profilePicture = document.getElementById("profilePicture");
const nameInput = document.getElementById("name");
const bioInput = document.getElementById("profileBio");
const genreInput = document.getElementById("favBookGenre");

const displayName = document.getElementById("displayName");
const displayBio = document.getElementById("displayBio");
const displayGenre = document.getElementById("displayGenre");
const profileAvatar = document.getElementById("profileAvatar");


// DISPLAY PROFILE

function displayProfile(profile) {

    if (displayName) {
        displayName.textContent = profile.name || "Your Name";
    }

    if (displayBio) {
        displayBio.textContent =
            profile.bio || "A reader with a thousand stories to discover.";
    }

    if (displayGenre) {
        displayGenre.textContent =
            "Favourite genre: " + (profile.genre || "Not chosen");
    }

    if (nameInput) {
        nameInput.value = profile.name || "";
    }

    if (bioInput) {
        bioInput.value = profile.bio || "";
    }

    if (genreInput) {
        genreInput.value = profile.genre || "";
    }

    if (profilePicture) {
        profilePicture.value = profile.picture || "";
    }

    if (profileAvatar) {
        profileAvatar.innerHTML = "";

        if (profile.picture) {
            const image = document.createElement("img");
            image.src = profile.picture;
            image.alt = "Profile picture";

            image.onerror = function () {
                profileAvatar.innerHTML = "<span>♡</span>";
            };

            profileAvatar.appendChild(image);
        } else {
            profileAvatar.innerHTML = "<span>♡</span>";
        }
    }
}


// SAVE PROFILE

if (profileForm) {

    displayProfile(savedProfile);

    profileForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const updatedProfile = {
            name: nameInput.value.trim(),
            bio: bioInput.value.trim(),
            genre: genreInput.value,
            picture: profilePicture.value.trim()
        };

        localStorage.setItem(
            userStorageKey("chapterProfile"),
            JSON.stringify(updatedProfile)
        );

        displayProfile(updatedProfile);

        alert("Your profile has been updated! ♡");

    });
}


// =========================================
// READING STATISTICS
// =========================================

function displayProfileStatistics() {

    const booksRead = profileBooks.filter(
        book => book.status === "Finished"
    ).length;

    const currentlyReading = profileBooks.filter(
        book => book.status === "Currently Reading"
    ).length;

    const totalQuotes = profileQuotes.length;

    const booksElement = document.getElementById("profileBooksRead");
    const readingElement = document.getElementById("profileCurrentlyReading");
    const quotesElement = document.getElementById("profileQuotes");

    if (booksElement) {
        booksElement.textContent = booksRead;
    }

    if (readingElement) {
        readingElement.textContent = currentlyReading;
    }

    if (quotesElement) {
        quotesElement.textContent = totalQuotes;
    }

}


// =========================================
// FAVOURITE BOOKS
// =========================================

function displayFavouriteBooks() {

    const container = document.getElementById("profileFavouriteBooks");

    if (!container) return;

    const favouriteBooks = profileBooks
        .filter(book => Number(book.rating) > 0)
        .sort((a, b) => Number(b.rating) - Number(a.rating))
        .slice(0, 3);

    container.innerHTML = "";

    if (favouriteBooks.length === 0) {
        container.innerHTML = `
            <p class="profile-empty">
                Rate some books in your Library to see your
                highest-rated stories here! ♡
            </p>
        `;
        return;
    }

    const grid = document.createElement("div");
    grid.classList.add("monthly-books-grid");

    favouriteBooks.forEach(book => {

        const card = document.createElement("div");
        card.classList.add("monthly-book-card");

        if (book.cover) {
            const cover = document.createElement("img");
            cover.src = book.cover;
            cover.alt = book.title + " book cover";
            card.appendChild(cover);
        }

        const title = document.createElement("h3");
        title.textContent = book.title;

        const author = document.createElement("p");
        author.textContent = "by " + book.author;

        const rating = document.createElement("p");
        rating.textContent = "⭐".repeat(Number(book.rating));

        card.append(title, author, rating);
        grid.appendChild(card);

    });

    container.appendChild(grid);

}


// =========================================
// START PROFILE
// =========================================

displayProfileStatistics();
displayFavouriteBooks();
// SIGN OUT

const signOutButton = document.getElementById("signOutButton");

if (signOutButton) {
    signOutButton.addEventListener("click", async () => {
        const confirmed = confirm("Are you sure you want to sign out?");

        if (!confirmed) return;

        try {
            await signOut(auth);
            window.location.href = "login.html";
        } catch (error) {
            console.error("Sign out error:", error);
            alert("Something went wrong. Please try again.");
        }
    });
}

});
