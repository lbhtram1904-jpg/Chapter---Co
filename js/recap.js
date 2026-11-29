import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    // Give this account its own storage keys
    const userStorageKey = (key) => `${key}_${user.uid}`;


// ===================================
// CHAPTER & CO. — MONTHLY RECAP
// ===================================

const recapBooks = JSON.parse(
    localStorage.getItem(userStorageKey("chapterBooks"))
) || [];

const recapQuotes = JSON.parse(
    localStorage.getItem(userStorageKey("chapterQuotes"))
) || [];

let selectedMonth = new Date();
selectedMonth.setDate(1);


// ===================================
// HELPER FUNCTIONS
// ===================================

function getMonthKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
}

function getMonthlyBooks() {
    const monthKey = getMonthKey(selectedMonth);

    return recapBooks.filter(book => {
        return (
            book.status === "Finished" &&
            book.dateFinished &&
            book.dateFinished.slice(0, 7) === monthKey
        );
    });
}


// ===================================
// MONTH DISPLAY
// ===================================

function updateMonthDisplay() {
    const monthDisplay = document.getElementById("currentMonth");

    if (monthDisplay) {
        monthDisplay.textContent = selectedMonth.toLocaleDateString(
            "en-CA",
            { month: "long", year: "numeric" }
        );
    }
}


// ===================================
// MONTHLY STATISTICS
// ===================================

function displayRecapStats() {
    const monthlyBooks = getMonthlyBooks();

    const booksRead = monthlyBooks.length;

    const pagesRead = monthlyBooks.reduce(
        (total, book) => total + (Number(book.pages) || 0),
        0
    );

    const ratedBooks = monthlyBooks.filter(
        book => Number(book.rating) > 0
    );

    const averageRating = ratedBooks.length
        ? (
            ratedBooks.reduce(
                (total, book) => total + Number(book.rating),
                0
            ) / ratedBooks.length
        ).toFixed(1)
        : "—";

    const booksReadElement = document.getElementById("booksRead");
    const pagesReadElement = document.getElementById("pagesRead");
    const averageRatingElement = document.getElementById("averageRating");
    const quotesSavedElement = document.getElementById("quotesSaved");

    if (booksReadElement) {
        booksReadElement.textContent = booksRead;
    }

    if (pagesReadElement) {
        pagesReadElement.textContent = pagesRead.toLocaleString();
    }

    if (averageRatingElement) {
        averageRatingElement.textContent =
            averageRating === "—" ? "—" : averageRating + " / 5";
    }

    if (quotesSavedElement) {
        quotesSavedElement.textContent = recapQuotes.length;
    }
}


// ===================================
// MONTHLY BOOK COLLECTION
// ===================================

function displayMonthlyBooks() {
    const container = document.getElementById("monthlyBooks");

    if (!container) return;

    const monthlyBooks = getMonthlyBooks();

    container.innerHTML = "";

    if (monthlyBooks.length === 0) {
        container.innerHTML = `
            <p class="recap-empty-message">
                No books finished this month yet.
                Every great reading month starts somewhere! ♡
            </p>
        `;
        return;
    }

    const grid = document.createElement("div");
    grid.classList.add("monthly-books-grid");

    monthlyBooks.forEach(book => {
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

        const pages = document.createElement("p");
        pages.textContent = (Number(book.pages) || 0) + " pages";

        card.append(title, author, pages);

        if (Number(book.rating) > 0) {
            const rating = document.createElement("p");
            rating.textContent = "⭐".repeat(Number(book.rating));
            card.appendChild(rating);
        }

        grid.appendChild(card);
    });

    container.appendChild(grid);
}


// ===================================
// FAVOURITE BOOK
// ===================================

function displayFavouriteBook() {
    const container = document.getElementById("favouriteBook");

    if (!container) return;

    const ratedBooks = getMonthlyBooks().filter(
        book => Number(book.rating) > 0
    );

    if (ratedBooks.length === 0) {
        container.innerHTML = `
            <p class="recap-empty-message">
                Rate your finished books to discover your favourite
                of the month! ♡
            </p>
        `;
        return;
    }

    const favourite = ratedBooks.reduce((best, book) => {
        return Number(book.rating) > Number(best.rating)
            ? book
            : best;
    });

    container.innerHTML = "";

    const card = document.createElement("div");
    card.classList.add("favourite-book");

    if (favourite.cover) {
        const cover = document.createElement("img");
        cover.src = favourite.cover;
        cover.alt = favourite.title + " book cover";
        card.appendChild(cover);
    }

    const details = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = favourite.title;

    const author = document.createElement("p");
    author.textContent = "by " + favourite.author;

    const rating = document.createElement("p");
    rating.textContent = "⭐".repeat(Number(favourite.rating));

    details.append(title, author, rating);
    card.appendChild(details);
    container.appendChild(card);
}


// ===================================
// READING GOAL
// ===================================

function setupReadingGoal() {
    const goalButton = document.getElementById("editGoalButton");

    if (!goalButton) return;

    function updateGoal() {
        const monthKey = getMonthKey(selectedMonth);
        const storageKey = userStorageKey("chapterReadingGoal-" + monthKey);

        const readingGoal = Number(
            localStorage.getItem(storageKey)
        ) || 5;

        const readCount = getMonthlyBooks().length;

        const percentage = Math.min(
            Math.round((readCount / readingGoal) * 100),
            100
        );

        const progressText = document.getElementById("goalProgressText");
        const percentageText = document.getElementById("goalPercentage");
        const progressFill = document.getElementById("goalProgressFill");

        if (progressText) {
            progressText.textContent =
                `${readCount} of ${readingGoal} books finished`;
        }

        if (percentageText) {
            percentageText.textContent = percentage + "%";
        }

        if (progressFill) {
            progressFill.style.width = percentage + "%";
        }
    }

    goalButton.addEventListener("click", function () {
        const newGoal = Number(
            prompt("How many books do you want to read this month?")
        );

        if (!Number.isInteger(newGoal) || newGoal <= 0) {
            alert("Please enter a positive whole number.");
            return;
        }

        const storageKey =
            userStorageKey("chapterReadingGoal-" + getMonthKey(selectedMonth));

        localStorage.setItem(storageKey, newGoal);
        updateGoal();
    });

    updateGoal();

    return updateGoal;
}


// ===================================
// MONTHLY REFLECTION
// ===================================

function setupReflection() {
    const reflectionInput = document.getElementById("monthlyReflection");
    const saveButton = document.getElementById("saveReflection");

    if (!reflectionInput || !saveButton) return;

    function loadReflection() {
        const storageKey =
            userStorageKey("chapterReflection-" + getMonthKey(selectedMonth));

        reflectionInput.value =
            localStorage.getItem(storageKey) || "";
    }

    saveButton.addEventListener("click", function () {
        const storageKey =
            userStorageKey("chapterReflection-" + getMonthKey(selectedMonth));

        localStorage.setItem(
            storageKey,
            reflectionInput.value
        );

        alert("Your monthly reflection has been saved! ♡");
    });

    loadReflection();

    return loadReflection;
}


// ===================================
// MONTH NAVIGATION
// ===================================

function setupMonthNavigation(refreshGoal, refreshReflection) {
    const previousButton = document.getElementById("previousMonth");
    const nextButton = document.getElementById("nextMonth");

    function changeMonth(amount) {
        selectedMonth.setMonth(selectedMonth.getMonth() + amount);

        updateMonthDisplay();
        displayRecapStats();
        displayMonthlyBooks();
        displayFavouriteBook();

        if (refreshGoal) refreshGoal();
        if (refreshReflection) refreshReflection();
    }

    if (previousButton) {
        previousButton.addEventListener("click", function () {
            changeMonth(-1);
        });
    }

    if (nextButton) {
        nextButton.addEventListener("click", function () {
            changeMonth(1);
        });
    }

    updateMonthDisplay();
}


// ===================================
// START RECAP
// ===================================

const refreshGoal = setupReadingGoal();
const refreshReflection = setupReflection();

setupMonthNavigation(refreshGoal, refreshReflection);

displayRecapStats();
displayMonthlyBooks();
displayFavouriteBook();

});
