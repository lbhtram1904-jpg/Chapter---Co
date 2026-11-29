import { auth } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

onAuthStateChanged(auth, (user) => {

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    // Give this account its own storage keys
    const userStorageKey = (key) => `${key}_${user.uid}`;


    // HOMEPAGE STATISTICS
    // HOMEPAGE STATISTICS

    function updateHomepageStats() {

        const booksReadElement = document.getElementById("booksReadStat");
        const currentlyReadingElement = document.getElementById("currentlyReadingStat");
        const journalEntriesElement = document.getElementById("journalEntriesStat");
        const pagesReadElement = document.getElementById("pagesReadStat");

        if (!booksReadElement && !currentlyReadingElement &&
            !journalEntriesElement && !pagesReadElement) {
            return;
        }

        const books = JSON.parse(
            localStorage.getItem(userStorageKey("chapterBooks"))
        ) || [];

        const journalEntries = JSON.parse(
            localStorage.getItem(userStorageKey("chapterJournal"))
        ) || [];

        const finishedBooks = books.filter(
            book => book.status === "Finished"
        );

        const currentlyReading = books.filter(
            book => book.status === "Currently Reading"
        );

        const pagesRead = finishedBooks.reduce(
            (total, book) => total + (Number(book.pages) || 0),
            0
        );

        if (booksReadElement) {
            booksReadElement.textContent = finishedBooks.length;
        }

        if (currentlyReadingElement) {
            currentlyReadingElement.textContent = currentlyReading.length;
        }

        if (journalEntriesElement) {
            journalEntriesElement.textContent = journalEntries.length;
        }

        if (pagesReadElement) {
            pagesReadElement.textContent = pagesRead.toLocaleString();
        }
    }

    updateHomepageStats();


    // CURRENTLY READING (built from the Library, per book)

    function renderCurrentlyReading() {
        const container = document.getElementById("currentlyReadingContainer");

        if (!container) return;

        const books = JSON.parse(
            localStorage.getItem(userStorageKey("chapterBooks"))
        ) || [];

        container.innerHTML = "";

        const reading = books
            .map((book, index) => ({ book, index }))
            .filter(item => item.book.status === "Currently Reading");

        if (reading.length === 0) {
            const empty = document.createElement("p");
            empty.classList.add("home-empty-message");
            empty.textContent =
                "Nothing in progress yet. Set a book to \"Currently Reading\" in your Library ♡";
            container.appendChild(empty);
            return;
        }

        reading.forEach(function ({ book, index }) {
            const totalPages = Number(book.pages) || 0;
            const savedPage = Number(book.currentPage) || 0;
            const currentPage = totalPages
                ? Math.min(savedPage, totalPages)
                : savedPage;

            const card = document.createElement("div");
            card.classList.add("reading-card");

            if (book.cover) {
                const cover = document.createElement("img");
                cover.src = book.cover;
                cover.alt = book.title + " book cover";
                cover.classList.add("currently-book-cover");
                card.appendChild(cover);
            }

            const info = document.createElement("div");
            info.classList.add("book-info");

            const title = document.createElement("h3");
            title.textContent = book.title;

            const author = document.createElement("p");
            author.textContent = book.author ? "by " + book.author : "Unknown author";

            info.append(title, author);

            if (!totalPages) {
                const note = document.createElement("p");
                note.classList.add("progress-text");
                note.textContent =
                    "Add this book's total pages in your Library to track progress.";
                info.appendChild(note);
                card.appendChild(info);
                container.appendChild(card);
                return;
            }

            const percentage = Math.round((currentPage / totalPages) * 100);

            const progressText = document.createElement("p");
            progressText.classList.add("progress-text");
            progressText.textContent = `Page ${currentPage} of ${totalPages}`;

            const label = document.createElement("label");
            label.textContent = "Current page:";

            const input = document.createElement("input");
            input.type = "number";
            input.min = 0;
            input.max = totalPages;
            input.value = currentPage;
            input.classList.add("current-page-input");

            const button = document.createElement("button");
            button.classList.add("update-progress-btn");
            button.textContent = "Update Progress ♡";

            button.addEventListener("click", function () {
                const page = Number(input.value);

                if (!Number.isInteger(page) || page < 0 || page > totalPages) {
                    alert(`Please enter a whole number between 0 and ${totalPages}.`);
                    return;
                }

                const stored = JSON.parse(
                    localStorage.getItem(userStorageKey("chapterBooks"))
                ) || [];

                if (!stored[index]) return;

                stored[index].currentPage = page;

                localStorage.setItem(
                    userStorageKey("chapterBooks"),
                    JSON.stringify(stored)
                );

                renderCurrentlyReading();
            });

            const bar = document.createElement("div");
            bar.classList.add("progress-bar");

            const fill = document.createElement("div");
            fill.classList.add("progress-fill");
            fill.style.width = percentage + "%";
            bar.appendChild(fill);

            const percentText = document.createElement("p");
            percentText.textContent = percentage + "% completed";

            info.append(progressText, label, input, button, bar, percentText);
            card.appendChild(info);
            container.appendChild(card);
        });
    }

    renderCurrentlyReading();


    // HOMEPAGE LATEST JOURNAL ENTRIES

    function renderRecentJournal() {
        const container = document.getElementById("recentJournalContainer");

        if (!container) return;

        const entries = JSON.parse(
            localStorage.getItem(userStorageKey("chapterJournal"))
        ) || [];

        container.innerHTML = "";

        if (entries.length === 0) {
            const empty = document.createElement("p");
            empty.classList.add("home-empty-message");
            empty.textContent =
                "No journal entries yet. Your first reading thought will appear here ♡";
            container.appendChild(empty);
            return;
        }

        entries.slice(0, 3).forEach(function (entry) {
            const card = document.createElement("div");
            card.classList.add("journal-card");

            const date = document.createElement("span");
            date.classList.add("journal-date");
            date.textContent = entry.date || "";

            const title = document.createElement("h3");
            title.textContent = entry.title;

            const text = document.createElement("p");
            const content = entry.content || "";
            text.textContent = content.length > 140
                ? content.slice(0, 140).trim() + "…"
                : content;

            card.append(date, title, text);

            if (entry.book) {
                const book = document.createElement("span");
                book.classList.add("journal-book");
                book.textContent = "♡ " + entry.book;
                card.appendChild(book);
            }

            container.appendChild(card);
        });
    }

    renderRecentJournal();


    // HOMEPAGE FEATURED QUOTE (one of your saved quotes, changes daily)

    function renderFeaturedQuote() {
        const textElement = document.getElementById("featuredQuoteText");
        const sourceElement = document.getElementById("featuredQuoteSource");

        if (!textElement || !sourceElement) return;

        const quotes = JSON.parse(
            localStorage.getItem(userStorageKey("chapterQuotes"))
        ) || [];

        if (quotes.length === 0) {
            textElement.textContent =
                "Save a quote and it will be featured here ♡";
            sourceElement.textContent = "";
            return;
        }

        const favourites = quotes.filter(quote => quote.favourite);
        const pool = favourites.length ? favourites : quotes;
        const dayNumber = Math.floor(Date.now() / 86400000);
        const quote = pool[dayNumber % pool.length];

        textElement.textContent = "\u201C" + quote.text + "\u201D";
        sourceElement.textContent =
            "— " + quote.book + (quote.author ? ", " + quote.author : "");
    }

    renderFeaturedQuote();


    // HOMEPAGE RECENTLY ADDED BOOKS

    function updateRecentBooks() {
        const container = document.getElementById("recentBooksContainer");

        if (!container) return;

        const books = JSON.parse(
            localStorage.getItem(userStorageKey("chapterBooks"))
        ) || [];

        const recentBooks = books.slice(-4).reverse();

        container.innerHTML = "";

        if (recentBooks.length === 0) {
            container.innerHTML = "<p>Your little library is waiting for its first book ♡</p>";
            return;
        }

        recentBooks.forEach(function (book) {
            const card = document.createElement("div");
            card.classList.add("book-card");

            if (book.cover) {
                const image = document.createElement("img");
                image.src = book.cover;
                image.alt = book.title + " book cover";
                card.appendChild(image);
            }

            const title = document.createElement("h3");
            title.textContent = book.title;

            const author = document.createElement("p");
            author.textContent = book.author ? book.author : "Unknown author";

            const rating = document.createElement("span");
            rating.textContent = book.rating
                ? "★".repeat(Number(book.rating)) + "☆".repeat(5 - Number(book.rating))
                : "Not rated yet";

            card.append(title, author, rating);
            container.appendChild(card);
        });
    }

    updateRecentBooks();


    // ADD BOOK TO LIBRARY

    const addBookForm = document.getElementById("addBookForm");
    const bookCollection = document.getElementById("bookCollection");

    if (addBookForm && bookCollection) {

        let books = JSON.parse(
            localStorage.getItem(userStorageKey("chapterBooks"))
        ) || [];

        function saveBooks() {
            localStorage.setItem(userStorageKey("chapterBooks"), JSON.stringify(books));

            displayBooks();
            updateHomepageStats();
            updateRecentBooks();
        }

        function displayBooks() {

            bookCollection.innerHTML = "";

            books.forEach(function (book, index) {

                const card = document.createElement("div");
                card.classList.add("saved-book-card");

                if (book.cover) {
                    const cover = document.createElement("img");
                    cover.src = book.cover;
                    cover.alt = book.title + " book cover";
                    cover.classList.add("book-cover");
                    card.appendChild(cover);
                }

                const title = document.createElement("h3");
                title.textContent = book.title;

                const author = document.createElement("p");
                author.textContent = "by " + book.author;

                const genre = document.createElement("p");
                genre.textContent = book.genre;

                const status = document.createElement("p");
                status.textContent = book.status;

                card.append(title, author, genre, status);

                if (book.pages) {
                    const pages = document.createElement("p");
                    pages.textContent = book.pages + " pages";
                    card.appendChild(pages);
                }

                if (book.rating) {
                    const rating = document.createElement("p");
                    rating.textContent = "⭐".repeat(Number(book.rating));
                    card.appendChild(rating);
                }

                if (book.dateFinished) {
                    const date = document.createElement("p");
                    date.textContent = "Finished: " + book.dateFinished;
                    card.appendChild(date);
                }

                // EDIT BUTTON

                const editButton = document.createElement("button");
                editButton.textContent = "Edit ✎";
                editButton.classList.add("edit-book");

                editButton.addEventListener("click", function () {

                    const newTitle = prompt("Book title:", book.title);
                    if (newTitle === null) return;

                    if (!newTitle.trim()) {
                        alert("Book title cannot be empty!");
                        return;
                    }

                    const newAuthor = prompt("Author:", book.author);
                    if (newAuthor === null) return;

                    const newCover = prompt("Cover image URL:", book.cover || "");
                    if (newCover === null) return;

                    const newGenre = prompt("Genre:", book.genre);
                    if (newGenre === null) return;

                    const newStatus = prompt(
                        "Status (Want to Read, Currently Reading, Finished):",
                        book.status
                    );

                    if (newStatus === null) return;

                    const newPages = prompt("Total pages:", book.pages || 0);
                    if (newPages === null) return;

                    const newRating = prompt("Rating (1-5):", book.rating || "");
                    if (newRating === null) return;

                    const newDateFinished = prompt(
                        "Date finished (YYYY-MM-DD):",
                        book.dateFinished || ""
                    );

                    if (newDateFinished === null) return;

                    book.title = newTitle.trim();
                    book.author = newAuthor.trim();
                    book.cover = newCover.trim();
                    book.genre = newGenre;
                    book.status = newStatus.trim();
                    book.pages = Number(newPages) || 0;
                    book.rating = newRating;
                    book.dateFinished = newDateFinished;

                    if (book.status === "Finished" && !book.dateFinished) {
                        book.dateFinished = new Date().toISOString().slice(0, 10);
                    }

                    saveBooks();

                });

                // REMOVE BUTTON

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Remove ✕";
                deleteButton.classList.add("delete-book");

                deleteButton.addEventListener("click", function () {

                    const confirmDelete = confirm(
                        "Are you sure you want to remove this book?"
                    );

                    if (!confirmDelete) return;

                    books.splice(index, 1);
                    saveBooks();

                });

                card.append(editButton, deleteButton);
                bookCollection.appendChild(card);

            });

        }

        // ADD NEW BOOK

        addBookForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const newBook = {
                title: document.getElementById("bookTitle").value.trim(),
                author: document.getElementById("bookAuthor").value.trim(),
                cover: document.getElementById("bookCover").value.trim(),
                genre: document.getElementById("bookGenre").value,
                status: document.getElementById("bookStatus").value,
                pages: Number(document.getElementById("bookPages").value) || 0,
                rating: document.getElementById("bookRating").value,
                dateFinished: document.getElementById("bookDateFinished").value
            };

            if (newBook.status === "Finished" && !newBook.dateFinished) {
                newBook.dateFinished = new Date().toISOString().slice(0, 10);
            }

            books.push(newBook);

            saveBooks();
            addBookForm.reset();

        });

        displayBooks();
    }

});
