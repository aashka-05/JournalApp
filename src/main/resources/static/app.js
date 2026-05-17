const state = {
    token: localStorage.getItem("journal.jwt") || "",
    username: localStorage.getItem("journal.username") || "",
    entries: []
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const views = {
    dashboard: $("#dashboardView"),
    compose: $("#composeView"),
    library: $("#libraryView"),
    profile: $("#profileView"),
    admin: $("#adminView")
};

const titles = {
    dashboard: "Dashboard",
    compose: "Write",
    library: "Library",
    profile: "Profile",
    admin: "Admin"
};

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function getId(item) {
    if (!item || !item.id) return "";
    return typeof item.id === "string" ? item.id : item.id.$oid || String(item.id);
}

function toast(message) {
    const toastEl = $("#toast");
    toastEl.textContent = message;
    toastEl.classList.add("show");
    setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function authHeaders(hasBody = false) {
    const headers = {};
    if (hasBody) headers["Content-Type"] = "application/json";
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    return headers;
}

async function request(path, options = {}) {
    const response = await fetch(path, {
        ...options,
        headers: {
            ...authHeaders(Boolean(options.body)),
            ...(options.headers || {})
        }
    });
    const text = await response.text();
    let body = text;
    try {
        body = text ? JSON.parse(text) : null;
    } catch {
        body = text;
    }
    if (!response.ok) {
        throw new Error(typeof body === "string" && body ? body : `${response.status} ${response.statusText}`);
    }
    return body;
}

async function loginWithCredentials(username, password) {
    const token = await request("/login", { method: "POST", body: JSON.stringify({ username, password }) });
    state.token = token;
    state.username = username;
    localStorage.setItem("journal.jwt", token);
    localStorage.setItem("journal.username", username);
    showAuthenticated();
}

function showAuthenticated() {
    $("#authView").classList.add("hidden");
    $("#workspace").classList.remove("hidden");
    $("#userLabel").textContent = state.username || "Signed in";
    $("#welcomeTitle").textContent = state.username ? `Welcome back, ${state.username}` : "Welcome back";
    loadEntries();
}

function showLoggedOut() {
    $("#authView").classList.remove("hidden");
    $("#workspace").classList.add("hidden");
}

function switchView(name) {
    Object.entries(views).forEach(([key, view]) => view.classList.toggle("active", key === name));
    $$(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === name));
    $("#pageTitle").textContent = titles[name] || "Journal";
}

function formObject(form) {
    return Object.fromEntries(new FormData(form).entries());
}

function renderEntryCard(entry, compact = false) {
    const id = getId(entry);
    const date = entry.date ? new Date(entry.date).toLocaleDateString() : "Undated";
    const content = compact && entry.content?.length > 140 ? `${entry.content.slice(0, 140)}...` : entry.content || "";
    return `
        <article class="entry-card">
            <span class="mood">${escapeHtml(entry.sentiment || "Mood")}</span>
            <h4>${escapeHtml(entry.title || "Untitled")}</h4>
            <p>${escapeHtml(content)}</p>
            <span class="entry-date">${escapeHtml(date)}</span>
            <div class="entry-actions">
                <button class="secondary-btn" data-edit="${escapeHtml(id)}" type="button">Edit</button>
                <button class="danger-btn" data-delete="${escapeHtml(id)}" type="button">Delete</button>
            </div>
        </article>
    `;
}

function renderEntries() {
    const entries = state.entries;
    $("#totalEntries").textContent = entries.length;
    $("#latestMood").textContent = entries[0]?.sentiment || "None";

    const recent = entries.slice(0, 3);
    $("#recentEntries").innerHTML = recent.length
        ? recent.map((entry) => renderEntryCard(entry, true)).join("")
        : `<div class="empty-state">No journal entries yet. Write your first entry.</div>`;

    const term = $("#entrySearch")?.value?.toLowerCase() || "";
    const filtered = entries.filter((entry) => {
        const haystack = `${entry.title || ""} ${entry.content || ""} ${entry.sentiment || ""}`.toLowerCase();
        return haystack.includes(term);
    });

    $("#entryLibrary").innerHTML = filtered.length
        ? filtered.map((entry) => renderEntryCard(entry)).join("")
        : `<div class="empty-state">No matching entries found.</div>`;
}

async function loadEntries() {
    if (!state.token) return;
    try {
        const result = await request("/journal/display");
        state.entries = Array.isArray(result) ? result.reverse() : [];
        renderEntries();
    } catch (error) {
        state.entries = [];
        renderEntries();
    }
}

async function loadDailyBrief({ silent = false } = {}) {
    if (!state.token) return;
    $("#dailyBrief").textContent = "Loading today’s weather and quote...";
    try {
        const result = await request("/user/greeting");
        $("#dailyBrief").textContent = result || "No daily brief returned.";
    } catch (error) {
        $("#dailyBrief").textContent = "Weather and quote could not be loaded. Check API keys and service availability.";
        if (!silent) toast(error.message);
    }
}

function resetEditor() {
    $("#entryForm").reset();
    $("#entryForm").id.value = "";
    $("#editorTitle").textContent = "Write a new entry";
}

function editEntry(id) {
    const entry = state.entries.find((item) => getId(item) === id);
    if (!entry) return;
    switchView("compose");
    $("#entryForm").id.value = id;
    $("#entryForm").title.value = entry.title || "";
    $("#entryForm").content.value = entry.content || "";
    $("#entryForm").sentiment.value = entry.sentiment || "Happy";
    $("#editorTitle").textContent = "Edit entry";
}

async function deleteEntry(id) {
    try {
        await request(`/journal/delete/${encodeURIComponent(id)}`, { method: "DELETE" });
        toast("Entry deleted.");
        await loadEntries();
    } catch (error) {
        toast(error.message);
    }
}

function renderUsers(users) {
    if (!Array.isArray(users) || !users.length) {
        $("#usersTable").innerHTML = `<div class="empty-state">No users returned.</div>`;
        return;
    }
    $("#usersTable").innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Roles</th>
                    <th>Entries</th>
                    <th>Sentiment</th>
                </tr>
            </thead>
            <tbody>
                ${users.map((user) => `
                    <tr>
                        <td>${escapeHtml(user.username)}</td>
                        <td>${escapeHtml(user.email)}</td>
                        <td>${escapeHtml((user.roles || []).join(", "))}</td>
                        <td>${Array.isArray(user.entries) ? user.entries.length : 0}</td>
                        <td>${user.sentimentAnalysis ? "Enabled" : "Disabled"}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

$$("[data-auth-tab]").forEach((button) => {
    button.addEventListener("click", () => {
        const selected = button.dataset.authTab;
        $$("[data-auth-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
        $("#loginForm").classList.toggle("active", selected === "login");
        $("#signupForm").classList.toggle("active", selected === "signup");
    });
});

$("#signupForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formObject(event.currentTarget);
    data.sentimentAnalysis = event.currentTarget.sentimentAnalysis.checked;
    try {
        await request("/signup", { method: "POST", body: JSON.stringify(data) });
        toast("Account created. Signing you in.");
        event.currentTarget.reset();
        await loginWithCredentials(data.username, data.password);
    } catch (error) {
        toast(error.message);
    }
});

$("#loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formObject(event.currentTarget);
    try {
        await loginWithCredentials(data.username, data.password);
        toast("Logged in.");
    } catch (error) {
        toast(error.message);
    }
});

$$(".nav-item").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
});

$$("[data-view-jump]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.viewJump));
});

$("#logoutBtn").addEventListener("click", () => {
    state.token = "";
    state.username = "";
    state.entries = [];
    localStorage.removeItem("journal.jwt");
    localStorage.removeItem("journal.username");
    showLoggedOut();
});

$("#refreshBtn").addEventListener("click", async () => {
    await loadEntries();
    toast("Journal refreshed.");
});

$("#dailyBriefBtn").addEventListener("click", async () => {
    await loadDailyBrief();
});

$("#entryForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formObject(event.currentTarget);
    const id = data.id;
    delete data.id;
    try {
        if (id) {
            await request(`/journal/update/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(data) });
            toast("Entry updated.");
        } else {
            await request("/journal/add", { method: "POST", body: JSON.stringify(data) });
            toast("Entry saved.");
        }
        resetEditor();
        await loadEntries();
        switchView("library");
    } catch (error) {
        toast(error.message);
    }
});

$("#clearEditorBtn").addEventListener("click", resetEditor);
$("#entrySearch").addEventListener("input", renderEntries);

document.addEventListener("click", (event) => {
    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;
    if (editId) editEntry(editId);
    if (deleteId) deleteEntry(deleteId);
});

$("#profileForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formObject(event.currentTarget);
    try {
        const result = await request("/user/update", { method: "PUT", body: JSON.stringify(data) });
        toast(result || "Profile updated.");
    } catch (error) {
        toast(error.message);
    }
});

$("#deleteAccountBtn").addEventListener("click", async () => {
    try {
        await request("/user/Delete", { method: "DELETE" });
        toast("Account deleted.");
        $("#logoutBtn").click();
    } catch (error) {
        toast(error.message);
    }
});

$("#loadUsersBtn").addEventListener("click", async () => {
    try {
        const users = await request("/admin/view-users");
        renderUsers(users);
    } catch (error) {
        toast(error.message);
    }
});

if (state.token) {
    showAuthenticated();
} else {
    showLoggedOut();
}
