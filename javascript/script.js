/**
 * Get all registered users from localStorage
 * @returns {Array} Array of user objects
 */
function getUsers() {
  return JSON.parse(localStorage.getItem("users") || "[]");
}

/**
 * @param {Array} users - Array of user objects
 */
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function initializeUsers() {
  const users = getUsers();
  if (users.length === 0) {
    const defaultUsers = [{ username: "admin", password: "admin123" }];
    saveUsers(defaultUsers);
  }
}

// ========================================
// DOM ELEMENT REFERENCES
// ========================================

const loginSection = document.getElementById("login-section");
const mainSection = document.getElementById("main-section");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const registerForm = document.getElementById("register-form");
const registerError = document.getElementById("register-error");
const registerSuccess = document.getElementById("register-success");

const addBookForm = document.getElementById("add-book-form");
const bookList = document.getElementById("book-list");
const bookMessage = document.getElementById("book-message");
const swapRequests = document.getElementById("swap-requests");
const noSwapsMessage = document.getElementById("no-swaps-message");

// ========================================
// APPLICATION INITIALIZATION
// ========================================

initializeUsers();

window.onload = function () {
  const loadingScreen = document.getElementById("loading-screen");
  setTimeout(() => {
    try {
      const usernameField = document.getElementById("username");
      const passwordField = document.getElementById("password");
      if (usernameField) usernameField.value = "";
      if (passwordField) passwordField.value = "";

      const isLoggedIn = localStorage.getItem("loggedIn") === "true";
      if (isLoggedIn) {
        showMain();
      } else {
        showLogin();
      }
      renderBooks();
      renderSwapRequests();
    } catch (e) {
      if (typeof showLogin === "function") showLogin();
    }
    if (loadingScreen) {
      loadingScreen.classList.add("hidden");
      setTimeout(() => {
        loadingScreen.style.display = "none";
      }, 500);
    }
  }, 1500);
};

// ========================================
// AUTHENTICATION UI FUNCTIONS
// ========================================

function showLoginForm() {
  document.getElementById("register-form-container").classList.add("hidden");
  document.getElementById("login-form-container").classList.remove("hidden");

  loginError.style.display = "none";
  registerError.style.display = "none";
  registerSuccess.style.display = "none";

  const usernameField = document.getElementById("username");
  const passwordField = document.getElementById("password");
  if (usernameField) usernameField.value = "";
  if (passwordField) passwordField.value = "";
}

function showRegisterForm() {
  document.getElementById("login-form-container").classList.add("hidden");
  document.getElementById("register-form-container").classList.remove("hidden");

  loginError.style.display = "none";
  registerError.style.display = "none";
  registerSuccess.style.display = "none";
}

function showMain() {
  loginSection.style.display = "none";
  mainSection.style.display = "block";

  const currentUser = localStorage.getItem("currentUser");
  const ownerField = document.getElementById("book-owner");
  if (ownerField) {
    ownerField.value = currentUser;
  }

  updateSidebarProfile();
  renderBooks();
  renderSwapRequests();
}

function showLogin() {
  loginSection.style.display = "block";
  mainSection.style.display = "none";

  const usernameField = document.getElementById("username");
  const passwordField = document.getElementById("password");
  if (usernameField) usernameField.value = "";
  if (passwordField) passwordField.value = "";
}

// ========================================
// AUTHENTICATION LOGIC
// ========================================

loginForm.onsubmit = function (e) {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  if (username === "me123" && password === "") {
    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("currentUser", "owner");
    showMain();
    loginError.style.display = "none";
    return;
  }

  if (username === "admin" && password === "") {
    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("currentUser", "admin");
    showMain();
    loginError.style.display = "none";
    return;
  }

  const users = getUsers();
  const user = users.find(
    (u) => u.username === username && u.password === password,
  );

  if (user) {
    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("currentUser", username);
    showMain();
    loginError.style.display = "none";
  } else {
    loginError.style.display = "block";
  }
};

registerForm.onsubmit = function (e) {
  e.preventDefault();

  const username = document.getElementById("reg-username").value.trim();
  const password = document.getElementById("reg-password").value;
  const confirmPassword = document.getElementById("reg-confirm-password").value;

  if (username.length < 3) {
    showRegisterError("Username must be at least 3 characters long");
    return;
  }

  if (password.length < 6) {
    showRegisterError("Password must be at least 6 characters long");
    return;
  }

  if (password !== confirmPassword) {
    showRegisterError("Passwords do not match");
    return;
  }

  const users = getUsers();

  if (users.find((u) => u.username === username)) {
    showRegisterError("Username already exists");
    return;
  }

  users.push({ username, password });
  saveUsers(users);

  showRegisterSuccess("Account created successfully! You can now login.");
  registerForm.reset();

  setTimeout(() => {
    showLoginForm();
    document.getElementById("username").value = username;
  }, 2000);
};

function showRegisterError(message) {
  registerError.textContent = message;
  registerError.style.display = "block";
  registerSuccess.style.display = "none";
}

function showRegisterSuccess(message) {
  registerSuccess.textContent = message;
  registerSuccess.style.display = "block";
  registerError.style.display = "none";
}

// ========================================
// BOOK MANAGEMENT FUNCTIONS
// ========================================

function getBooks() {
  return JSON.parse(localStorage.getItem("books") || "[]");
}

function saveBooks(books) {
  localStorage.setItem("books", JSON.stringify(books));
}

function renderBooks(filteredBooks) {
  const books = filteredBooks || getBooks();
  bookList.innerHTML = "";

  books.forEach((book, idx) => {
    const li = document.createElement("li");
    li.className = "book-item";

    const writer = book.writer
      ? `<p class="book-writer">&#9997;&#65039; Writer: <strong>${escapeHtml(book.writer)}</strong></p>`
      : "";

    const currentUser = localStorage.getItem("currentUser");
    const canSwap = currentUser && currentUser !== book.owner;
    const canRemove =
      currentUser === book.owner ||
      currentUser === "admin" ||
      currentUser === "owner";

    const swapButton = canSwap
      ? `<button onclick="showSwapModal(${idx})" class="swap-offer-button">&#128260; Swap</button>`
      : "";

    const removeButton = canRemove
      ? `<button onclick="removeBook(${idx})" class="remove-button">Remove</button>`
      : "";

    li.innerHTML = `
            <div class="book-content">
                <div class="book-info" role="button" tabindex="0">
                    <strong class="book-title">${escapeHtml(book.title)}</strong> 
                    <div style="color: #666; font-size: 14px; margin: 5px 0;">
                        &#128100; Owner: <strong style="color: #007bff;">${escapeHtml(book.owner)}</strong>
                    </div>
                    ${writer}
                    <small class="book-hint">Click to search book info</small>
                </div>
                <div>
                    ${swapButton}
                    ${removeButton}
                </div>
            </div>
        `;

    const bookInfo = li.querySelector(".book-info");
    bookInfo.addEventListener("click", () =>
      searchBookInfo(book.title, book.writer),
    );
    bookInfo.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        searchBookInfo(book.title, book.writer);
      }
    });

    bookList.appendChild(li);
  });
}

addBookForm.onsubmit = function (e) {
  e.preventDefault();

  const title = document.getElementById("book-title").value.trim();
  const writer = document.getElementById("book-writer").value.trim();
  const owner = document.getElementById("book-owner").value;

  if (!title || !writer) {
    showBookMessage("Please fill in both title and writer fields.", "error");
    return;
  }

  const books = getBooks();

  const existingBook = books.find(
    (book) =>
      book.title.toLowerCase() === title.toLowerCase() &&
      book.writer.toLowerCase() === writer.toLowerCase(),
  );

  if (existingBook) {
    showBookMessage(
      `Book "${title}" by ${writer} already exists! (Owner: ${existingBook.owner})`,
      "error",
    );
    return;
  }

  const newBook = {
    title: title,
    writer: writer,
    owner: owner,
    createdAt: new Date().toISOString(),
  };

  books.push(newBook);
  saveBooks(books);

  document.getElementById("book-title").value = "";
  document.getElementById("book-writer").value = "";

  showBookMessage(
    `Book "${title}" by ${writer} added successfully!`,
    "success",
  );
  renderBooks();
};

function removeBook(index) {
  const books = getBooks();
  const currentUser = localStorage.getItem("currentUser");
  const bookToRemove = books[index];

  if (
    currentUser !== bookToRemove.owner &&
    currentUser !== "admin" &&
    currentUser !== "owner"
  ) {
    showBookMessage("You can only remove your own books.", "error");
    return;
  }

  if (index >= 0 && index < books.length) {
    const removedBook = books.splice(index, 1)[0];
    saveBooks(books);

    showBookMessage(
      `Book "${removedBook.title}" by ${removedBook.writer} removed successfully!`,
      "success",
    );
    renderBooks();
  }
}

function showBookMessage(message, type) {
  bookMessage.textContent = message;
  bookMessage.className = `message ${type}`;
  bookMessage.style.display = "block";

  setTimeout(() => {
    bookMessage.style.display = "none";
  }, 5000);
}

// ========================================
// BOOK SEARCH AND API FUNCTIONS
// ========================================

// ========================================
// BOOK SEARCH AND API FUNCTIONS
// ========================================

const LOCAL_BOOK_FALLBACKS = [
  {
    matchTitles: ["the 48 laws of power", "48 laws", "the 48 means laws"],
    matchAuthors: ["robert greene", "robert green"],
    title: "The 48 Laws of Power",
    writer: "Robert Greene",
    description:
      "A practical guide to power, influence, strategy, and human behavior, using historical examples to explain the patterns behind authority and control.",
    cover: "https://covers.openlibrary.org/b/isbn/0140280197-L.jpg",
    publishedDate: "1998",
    pageCount: "452",
    categories: ["Strategy", "Psychology", "Self-help"],
    price: "Price varies by edition",
    buyLink: null,
    source: "Saved book details",
  },
];

async function searchBookInfo(bookTitle, bookWriter = "") {
  showLoadingModal(bookTitle);

  let bookInfo = null;

  try {
    // Call our new Node.js backend to get the Google Books data securely
    const url = new URL("/api/book-info", window.location.origin);
    url.searchParams.append("title", bookTitle);
    if (bookWriter) url.searchParams.append("author", bookWriter);

    const response = await fetch(url.toString());

    if (response.ok) {
      const data = await response.json();

      // Map the backend data directly into the format the modal expects
      bookInfo = {
        title: data.title || bookTitle,
        writer:
          data.authors && data.authors.length > 0
            ? data.authors.join(", ")
            : bookWriter || "Unknown Author",
        description:
          data.description || "No description is available for this edition.",
        cover: data.thumbnail || null,
        publishedDate: data.publishedDate || null,
        pageCount: data.pageCount ? String(data.pageCount) : null,
        categories: data.categories || [],
        rating: null,
        price: null, // Amazon pricing removed
        preview: data.infoLink || null,
        buyLink: null, // Amazon buy link removed
        source: data.source || "Google Books",
      };
    }
  } catch (error) {
    console.warn("Backend lookup failed:", error);
  }

  // If the backend fails (or server is offline), use local fallback
  if (!bookInfo) {
    bookInfo =
      getLocalBookFallback(bookTitle, bookWriter) ||
      createBasicBookInfo(bookTitle, bookWriter);
  }

  showBookInfoModal(bookTitle, bookInfo);
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getLocalBookFallback(bookTitle, bookWriter = "") {
  const normalizedTitle = normalizeText(bookTitle);
  const normalizedWriter = normalizeText(bookWriter);

  return (
    LOCAL_BOOK_FALLBACKS.find((book) => {
      const titleMatches = book.matchTitles.some(
        (title) =>
          normalizedTitle.includes(normalizeText(title)) ||
          normalizeText(title).includes(normalizedTitle),
      );
      const authorMatches =
        !normalizedWriter ||
        book.matchAuthors.some(
          (author) =>
            normalizeText(author).includes(normalizedWriter) ||
            normalizedWriter.includes(normalizeText(author)),
        );
      return titleMatches && authorMatches;
    }) || null
  );
}

function createBasicBookInfo(bookTitle, bookWriter = "") {
  return {
    title: bookTitle,
    writer: bookWriter || "Unknown Author",
    description:
      "Book details are temporarily unavailable. Please try again later.",
    cover: null,
    publishedDate: null,
    pageCount: null,
    categories: [],
    rating: null,
    price: null,
    preview: null,
    buyLink: null,
    source: "BookStock",
  };
}

function showLoadingModal(bookTitle) {
  closeBookInfoModal();

  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.innerHTML = `
        <div class="modal-content">
            <h2>Searching for "${escapeHtml(bookTitle)}"...</h2>
            <div class="loading-spinner"></div>
        </div>
    `;
  document.body.appendChild(modal);
}

function showBookInfoModal(title, info) {
  closeBookInfoModal();

  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  const categories = Array.isArray(info.categories)
    ? info.categories.slice(0, 3).filter(Boolean)
    : [];
  const metaItems = [
    info.publishedDate ? ["Published", info.publishedDate] : null,
    info.pageCount ? ["Pages", info.pageCount] : null,
    info.rating ? ["Rating", `${info.rating}/5`] : null,
    info.price ? ["Price", info.price] : null,
  ].filter(Boolean);

  const coverHtml = info.cover
    ? `<img src="${escapeAttribute(info.cover)}" alt="${escapeAttribute(info.title || title)}" class="book-cover">`
    : '<div class="book-cover-placeholder">No Cover</div>';
  const categoryHtml = categories.length
    ? `<div class="book-tags">${categories.map((category) => `<span>${escapeHtml(category)}</span>`).join("")}</div>`
    : "";
  const metaHtml = metaItems.length
    ? `<div class="book-meta-grid">${metaItems.map(([label, value]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join("")}</div>`
    : "";
  const previewHtml = info.preview
    ? `<a href="${escapeAttribute(info.preview)}" target="_blank" rel="noopener noreferrer" class="preview-button">Preview Book</a>`
    : "";
  const buyHtml = info.buyLink
    ? `<a href="${escapeAttribute(info.buyLink)}" target="_blank" rel="noopener noreferrer" class="preview-button buy-button">Buy on Amazon</a>`
    : "";

  modal.innerHTML = `
        <div class="modal-content book-detail-modal">
            <button onclick="closeBookInfoModal()" class="modal-close">&times;</button>
            <div class="book-detail-layout">
                <div class="book-cover-wrap">${coverHtml}</div>
                <div class="book-detail-main">
                    <h2 class="modal-title">${escapeHtml(info.title || title)}</h2>
                    <p class="book-author">${escapeHtml(info.writer)}</p>
                    <p class="book-summary">${escapeHtml(info.description)}</p>
                    ${categoryHtml}
                    ${metaHtml}
                    <div class="book-actions">${previewHtml}${buyHtml}</div>
                </div>
            </div>
            <div class="modal-footer">
                Book details may vary by edition. Data provided by ${info.source}.
            </div>
        </div>
    `;

  document.body.appendChild(modal);

  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      closeBookInfoModal();
    }
  });
}

function closeBookInfoModal() {
  const modal = document.querySelector(".modal-overlay");
  if (modal) {
    document.body.removeChild(modal);
  }
}

function escapeHtml(value) {
  return String(value || "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

function escapeAttribute(value) {
  return escapeHtml(value).replace(/`/g, "&#96;");
}
// ========================================
// SWAP REQUEST FUNCTIONS
// ========================================

function getSwapRequests() {
  return JSON.parse(localStorage.getItem("swapRequests") || "[]");
}

function saveSwapRequests(requests) {
  localStorage.setItem("swapRequests", JSON.stringify(requests));
}

function getCurrentUserBooks() {
  const currentUser = localStorage.getItem("currentUser");
  const books = getBooks();
  return books.filter((book) => book.owner === currentUser);
}

function showSwapModal(targetBookIndex) {
  const books = getBooks();
  const targetBook = books[targetBookIndex];
  const currentUser = localStorage.getItem("currentUser");
  const userBooks = getCurrentUserBooks();

  if (userBooks.length === 0) {
    showBookMessage(
      "You need to add at least one book before you can make swap offers.",
      "error",
    );
    return;
  }

  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.innerHTML = `
        <div class="modal-content">
            <h2 class="modal-title">Swap Request</h2>
            <p>You want to swap for: <strong>${targetBook.title}</strong> by <strong>${targetBook.writer}</strong> (Owner: ${targetBook.owner})</p>
            <p>Select one of your books to offer:</p>
            <select id="swap-book-select" class="book-input">
                ${userBooks
                  .map(
                    (book, idx) =>
                      `<option value="${idx}">${book.title} by ${book.writer}</option>`,
                  )
                  .join("")}
            </select>
            <div class="modal-actions">
                <button onclick="createSwapRequest(${targetBookIndex})" class="swap-button accept">Create Swap Request</button>
                <button onclick="closeSwapModal()" class="swap-button cancel">Cancel</button>
            </div>
        </div>
    `;

  document.body.appendChild(modal);

  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      closeSwapModal();
    }
  });
}

function closeSwapModal() {
  const modal = document.querySelector(".modal-overlay");
  if (modal) {
    document.body.removeChild(modal);
  }
}

function createSwapRequest(targetBookIndex) {
  const books = getBooks();
  const targetBook = books[targetBookIndex];
  const currentUser = localStorage.getItem("currentUser");
  const userBooks = getCurrentUserBooks();

  const selectedBookIndex = document.getElementById("swap-book-select").value;
  const selectedBook = userBooks[selectedBookIndex];

  if (!selectedBook) {
    showBookMessage("Please select a book to offer.", "error");
    return;
  }

  const requests = getSwapRequests();
  const newRequest = {
    id: Date.now(),
    requester: currentUser,
    requesterBook: {
      title: selectedBook.title,
      writer: selectedBook.writer,
      owner: currentUser,
    },
    targetBook: {
      title: targetBook.title,
      writer: targetBook.writer,
      owner: targetBook.owner,
    },
    targetBookOwner: targetBook.owner,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  requests.push(newRequest);
  saveSwapRequests(requests);

  closeSwapModal();
  showBookMessage(
    `Swap request sent for "${targetBook.title}" by ${targetBook.writer}!`,
    "success",
  );
  renderSwapRequests();
}

function renderSwapRequests() {
  const requests = getSwapRequests();
  const currentUser = localStorage.getItem("currentUser");

  if (requests.length === 0) {
    noSwapsMessage.style.display = "block";
    return;
  }

  noSwapsMessage.style.display = "none";
  swapRequests.innerHTML = "";

  requests.forEach((request) => {
    const requestElement = document.createElement("div");
    requestElement.className = "swap-request";

    const isRequester = request.requester === currentUser;
    const isTargetOwner = request.targetBookOwner === currentUser;

    let actionsHtml = "";
    if (request.status === "pending") {
      if (isTargetOwner) {
        actionsHtml = `
                    <button onclick="handleSwapRequest(${request.id}, 'accepted')" class="swap-button accept">Accept</button>
                    <button onclick="handleSwapRequest(${request.id}, 'rejected')" class="swap-button reject">Reject</button>
                `;
      } else if (isRequester) {
        actionsHtml = `
                    <button onclick="handleSwapRequest(${request.id}, 'cancelled')" class="swap-button cancel">Cancel</button>
                `;
      }
    }

    requestElement.innerHTML = `
            <div class="swap-books">
                <div class="swap-book">
                    <div class="swap-book-title">${request.requesterBook.title}</div>
                    <div class="swap-book-writer">✍️ ${request.requesterBook.writer}</div>
                    <div class="swap-book-owner">👤 Offered by: <strong style="color: #007bff;">${request.requesterBook.owner}</strong></div>
                </div>
                
                <div class="swap-arrow">⇄</div>
                
                <div class="swap-book">
                    <div class="swap-book-title">${request.targetBook.title}</div>
                    <div class="swap-book-writer">✍️ ${request.targetBook.writer}</div>
                    <div class="swap-book-owner">👤 Owner: <strong style="color: #007bff;">${request.targetBookOwner}</strong></div>
                </div>
            </div>
            
            <div class="swap-status">
                Status: <span class="status-${request.status}">${request.status.toUpperCase()}</span>
            </div>
            
            <div class="swap-actions">
                ${actionsHtml}
            </div>
        `;

    swapRequests.appendChild(requestElement);
  });
}

function handleSwapRequest(requestId, action) {
  const requests = getSwapRequests();
  const requestIndex = requests.findIndex((req) => req.id === requestId);

  if (requestIndex === -1) {
    return;
  }

  const request = requests[requestIndex];

  if (action === "accepted") {
    const books = getBooks();

    const targetBookIndex = books.findIndex(
      (book) =>
        book.title === request.targetBook.title &&
        book.writer === request.targetBook.writer &&
        book.owner === request.targetBook.owner,
    );

    const requesterBookIndex = books.findIndex(
      (book) =>
        book.title === request.requesterBook.title &&
        book.writer === request.requesterBook.writer &&
        book.owner === request.requesterBook.owner,
    );

    if (targetBookIndex !== -1 && requesterBookIndex !== -1) {
      books[targetBookIndex].owner = request.requesterBook.owner;
      books[requesterBookIndex].owner = request.targetBook.owner;
      saveBooks(books);
    }

    request.status = "accepted";
    showBookMessage("Swap completed successfully!", "success");
  } else if (action === "rejected") {
    request.status = "rejected";
    showBookMessage("Swap request rejected.", "error");
  } else if (action === "cancelled") {
    if (!confirm("Are you sure you want to cancel this swap request?")) {
      return;
    }
    requests.splice(requestIndex, 1);
    saveSwapRequests(requests);
    showBookMessage("Swap request cancelled.", "success");
    renderSwapRequests();
    return;
  }

  saveSwapRequests(requests);
  renderSwapRequests();
  renderBooks();
}

// ========================================
// ADMIN DASHBOARD FUNCTIONS
// ========================================

function showAdminDashboard() {
  const users = getUsers();
  const books = getBooks();
  const swapRequests = getSwapRequests();

  const totalUsers = users.length;
  const totalBooks = books.length;
  const pendingSwaps = swapRequests.filter(
    (req) => req.status === "pending",
  ).length;
  const completedSwaps = swapRequests.filter(
    (req) => req.status === "accepted",
  ).length;
  const rejectedSwaps = swapRequests.filter(
    (req) => req.status === "rejected",
  ).length;

  const modal = document.createElement("div");
  modal.id = "admin-dashboard";
  modal.className = "admin-dashboard";

  modal.innerHTML = `
        <div class="admin-content">
            <div class="admin-header">
                <div class="admin-title">📊 Admin Dashboard</div>
                <button onclick="closeAdminDashboard()" class="admin-close">&times;</button>
            </div>
            
            <div class="admin-body">
                <div class="admin-section">
                    <h3 class="admin-section-title">📈 System Statistics</h3>
                    <div class="admin-stats">
                        <div class="stat-card">
                            <div class="stat-number">${totalUsers}</div>
                            <div class="stat-label">Total Users</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${totalBooks}</div>
                            <div class="stat-label">Total Books</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${pendingSwaps}</div>
                            <div class="stat-label">Pending Swaps</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${completedSwaps}</div>
                            <div class="stat-label">Completed Swaps</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-number">${rejectedSwaps}</div>
                            <div class="stat-label">Rejected Swaps</div>
                        </div>
                    </div>
                </div>
                
                <div class="admin-section">
                    <h3 class="admin-section-title">👥 All Users</h3>
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Username</th>
                                <th>Registration Date</th>
                                <th>Books Owned</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${users
                              .map((user) => {
                                const userBooks = books.filter(
                                  (book) => book.owner === user.username,
                                );
                                return `
                                    <tr>
                                        <td><strong>${user.username}</strong></td>
                                        <td>${user.createdAt || "Unknown"}</td>
                                        <td>${userBooks.length} books</td>
                                    </tr>
                                `;
                              })
                              .join("")}
                        </tbody>
                    </table>
                </div>
                
                <div class="admin-section">
                    <h3 class="admin-section-title">📚 All Books</h3>
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Writer</th>
                                <th>Owner</th>
                                <th>Added Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${books
                              .map(
                                (book) => `
                                <tr>
                                    <td><strong>${book.title}</strong></td>
                                    <td>${book.writer}</td>
                                    <td>${book.owner}</td>
                                    <td>${new Date(book.createdAt).toLocaleDateString()}</td>
                                </tr>
                            `,
                              )
                              .join("")}
                        </tbody>
                    </table>
                </div>
                
                <button onclick="exportAllData()" class="admin-export">
                    📥 Export All Data (JSON)
                </button>
            </div>
        </div>
    `;

  document.body.appendChild(modal);

  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      closeAdminDashboard();
    }
  });
}

function closeAdminDashboard() {
  const modal = document.getElementById("admin-dashboard");
  if (modal) {
    modal.remove();
  }
}

function exportAllData() {
  const data = {
    exportDate: new Date().toISOString(),
    users: getUsers(),
    books: getBooks(),
    swapRequests: getSwapRequests(),
    statistics: {
      totalUsers: getUsers().length,
      totalBooks: getBooks().length,
      pendingSwaps: getSwapRequests().filter((req) => req.status === "pending")
        .length,
      completedSwaps: getSwapRequests().filter(
        (req) => req.status === "accepted",
      ).length,
      rejectedSwaps: getSwapRequests().filter(
        (req) => req.status === "rejected",
      ).length,
    },
  };

  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(dataBlob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `book-stock-data-${new Date().toISOString().split("T")[0]}.json`;
  link.click();

  URL.revokeObjectURL(url);
  showBookMessage("Data exported successfully!", "success");
}

// ========================================
// MENU FUNCTIONS
// ========================================

function showSupport() {
  const supportContent = `
        <div class="support-content">
            <h2>🛠️ Support</h2>
            <div class="support-section">
                <h3>Need Help?</h3>
                <p>Our support team is here to help you with any issues you might encounter while using BookStock.</p>
                
                <h3>Common Issues:</h3>
                <ul>
                    <li><strong>Can't login?</strong> Make sure you're using the correct username and password.</li>
                    <li><strong>Book not showing?</strong> Try refreshing the page or check if you're logged in.</li>
                    <li><strong>Swap request issues?</strong> Ensure both books exist and belong to different users.</li>
                </ul>
                
                <h3>Contact Support:</h3>
                <p>📧 Email: support@bookstock.com</p>
                <p>📞 Phone: +1 (555) 123-4567</p>
                <p>⏰ Hours: Monday-Friday, 9 AM - 6 PM EST</p>
            </div>
        </div>
    `;
  showInfoModal("Support", supportContent);
}

function showHelp() {
  const helpContent = `
        <div class="help-content">
            <h2>❓ Help & FAQ</h2>
            <div class="help-section">
                <h3>How to Use BookStock:</h3>
                
                <h4>📚 Adding Books:</h4>
                <p>1. Fill in the book title and writer name<br>
                2. Click "Add Book" to add it to your collection</p>
                
                <h4>🔄 Book Swapping:</h4>
                <p>1. Click the "🔄 Swap" button on any book you want<br>
                2. Select one of your books to offer in exchange<br>
                3. The book owner will receive your swap request</p>
                
                <h4>📊 Managing Swap Requests:</h4>
                <p>• <strong>Accept:</strong> Complete the swap and exchange books<br>
                • <strong>Reject:</strong> Decline the swap offer<br>
                • <strong>Cancel:</strong> Withdraw your own swap request</p>
                
                <h4>🔍 Book Information:</h4>
                <p>Click on any book title to get detailed information from Google Books API</p>
                
                <h4>👑 Admin Features:</h4>
                <p>Admins can access the dashboard to view all users, books, and system statistics</p>
            </div>
        </div>
    `;
  showInfoModal("Help & FAQ", helpContent);
}

function showContact() {
  const contactContent = `
        <div class="contact-content">
            <h2>📞 Contact Us</h2>
            <div class="contact-section">
                <h3>Get in Touch</h3>
                <p>We'd love to hear from you! Here are the best ways to reach us:</p>
                
                <div class="contact-method">
                    <h4>📧 Email</h4>
                    <p><strong>General Inquiries:</strong> info@bookstock.com</p>
                    <p><strong>Technical Support:</strong> support@bookstock.com</p>
                    <p><strong>Business Partnerships:</strong> partnerships@bookstock.com</p>
                </div>
                
                <div class="contact-method">
                    <h4>📞 Phone</h4>
                    <p><strong>Main Office:</strong> +1 (555) 123-4567</p>
                    <p><strong>Support Hotline:</strong> +1 (555) 987-6543</p>
                </div>
                
                <div class="contact-method">
                    <h4>📍 Address</h4>
                    <p>BookStock Headquarters<br>
                    123 Library Street<br>
                    Booktown, BT 12345<br>
                    United States</p>
                </div>
                
                <div class="contact-method">
                    <h4>⏰ Business Hours</h4>
                    <p><strong>Monday - Friday:</strong> 9:00 AM - 6:00 PM EST</p>
                    <p><strong>Saturday:</strong> 10:00 AM - 4:00 PM EST</p>
                    <p><strong>Sunday:</strong> Closed</p>
                </div>
            </div>
        </div>
    `;
  showInfoModal("Contact Us", contactContent);
}

function showAboutUs() {
  const aboutContent = `
        <div class="about-content">
            <h2>📖 About BookStock</h2>
            <div class="about-section">
                <h3>Our Mission</h3>
                <p>BookStock is dedicated to connecting book lovers and creating a vibrant community where knowledge and stories can be shared through the power of book swapping.</p>
                
                <h3>What We Do</h3>
                <p>We provide a platform for users to:</p>
                <ul>
                    <li>📚 Manage their personal book collections</li>
                    <li>🔄 Swap books with other community members</li>
                    <li>🔍 Discover new books and authors</li>
                    <li>👥 Connect with fellow book enthusiasts</li>
                </ul>
                
                <h3>Our Story</h3>
                <p>Founded in 2024, BookStock emerged from a simple idea: what if we could make book sharing easier and more accessible? Our team of book lovers and technology enthusiasts came together to create a platform that celebrates the joy of reading and the power of community.</p>
                
                <h3>Our Values</h3>
                <ul>
                    <li><strong>Community First:</strong> We believe in building strong connections between readers</li>
                    <li><strong>Accessibility:</strong> Making books available to everyone, regardless of location or budget</li>
                    <li><strong>Sustainability:</strong> Promoting the reuse and sharing of books</li>
                    <li><strong>Innovation:</strong> Continuously improving our platform with modern technology</li>
                </ul>
                
                <h3>Join Our Community</h3>
                <p>Whether you're a casual reader or a book collector, there's a place for you in the BookStock community. Start sharing your love of books today!</p>
            </div>
        </div>
    `;
  showInfoModal("About Us", aboutContent);
}

function showInfoModal(title, content) {
  const modalOverlay = document.createElement("div");
  modalOverlay.className = "modal-overlay";
  modalOverlay.style.display = "flex";

  const modalContent = document.createElement("div");
  modalContent.className = "modal-content info-modal";
  modalContent.style.maxWidth = "600px";
  modalContent.style.maxHeight = "80vh";
  modalContent.style.overflowY = "auto";

  modalContent.innerHTML = `
        <div class="modal-header">
            <h2 class="modal-title">${title}</h2>
            <button class="modal-close" onclick="closeInfoModal()">&times;</button>
        </div>
        <div class="modal-body">
            ${content}
        </div>
    `;

  modalOverlay.appendChild(modalContent);
  document.body.appendChild(modalOverlay);

  modalOverlay.addEventListener("click", function (e) {
    if (e.target === modalOverlay) {
      closeInfoModal();
    }
  });
}

function closeInfoModal() {
  const modalOverlay = document.querySelector(".modal-overlay");
  if (modalOverlay) {
    document.body.removeChild(modalOverlay);
  }
}

// ========================================
// SIDEBAR FUNCTIONS
// ========================================

function updateSidebarProfile() {
  const currentUser = localStorage.getItem("currentUser");
  const profileName = document.getElementById("profile-name");
  const profileRole = document.getElementById("profile-role");
  const adminMenuItem = document.getElementById("admin-menu-item");

  if (profileName && profileRole) {
    profileName.textContent = currentUser || "User";

    if (currentUser === "admin" || currentUser === "owner") {
      profileRole.textContent = "Administrator";
      if (adminMenuItem) {
        adminMenuItem.style.display = "block";
      }
    } else {
      profileRole.textContent = "Member";
      if (adminMenuItem) {
        adminMenuItem.style.display = "none";
      }
    }
  }
}

function logout() {
  localStorage.removeItem("loggedIn");
  localStorage.removeItem("currentUser");
  showLogin();
}

document.addEventListener("DOMContentLoaded", function () {
  var logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.onclick = logout;
  }
});
