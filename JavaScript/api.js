/* =====================================================================
   api.js  -  talks to the backend. Load it BEFORE login.js / register.js / dashboard.js
   Everything runs on one address (http://localhost:5000), so the paths start with /api.
   ===================================================================== */

function getToken() { return localStorage.getItem("token"); }

function getUser() {
    try { return JSON.parse(localStorage.getItem("user")); } catch (e) { return null; }
}

function saveSession(token, user) {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
}

// Do NOT use localStorage.clear(): only remove the login information.
function clearSession() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
}

function logout() {
    clearSession();
    window.location.href = "/Frontend-html/login.html";
}

// Send a request to the backend. Returns the JSON reply, or throws an Error with a readable message.
async function api(path, options) {
    options = options || {};
    const headers = { "Content-Type": "application/json" };
    if (getToken()) headers.Authorization = "Bearer " + getToken();

    let res;
    try {
        res = await fetch(path, {
            method: options.method || "GET",
            headers: headers,
            body: options.body ? JSON.stringify(options.body) : undefined
        });
    } catch (e) {
        throw new Error("Cannot reach the server. Is the backend running (npm start)?");
    }

    let data = {};
    try { data = await res.json(); } catch (e) { /* empty reply */ }

    // Token missing/expired on a protected page: go back to login
    if (res.status === 401 && !options.noRedirect) {
        clearSession();
        window.location.href = "/Frontend-html/login.html";
    }
    if (!res.ok) throw new Error(data.message || "Something went wrong.");
    return data;
}

// After a successful login or register: where should this user go?
function homeFor(user) {
    if (user.role === "mentor") return "/app/mentor";   // React page (step 7)
    if (user.role === "admin") return "/app/admin";     // React page (step 7)
    return "/Frontend-html/dashboard.html";
}

// Call at the top of a protected page. Returns the saved user, or null after redirecting to login.
function requireLogin(role) {
    const user = getUser();
    if (!getToken() || !user || (role && user.role !== role)) {
        window.location.href = "/Frontend-html/login.html";
        return null;
    }
    return user;
}
