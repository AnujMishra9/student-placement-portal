/* Login page: checks the details on the server (real login with a token) */
const form = document.querySelector("#login-form");
const errorMsg = document.querySelector("#error");
const submitBtn = document.querySelector("#btn") || form.querySelector("button[type='submit']");

// Already logged in? Go straight to your page.
if (getToken() && getUser()) {
    window.location.href = homeFor(getUser());
}

form.addEventListener("submit", async function (event) {
    event.preventDefault(); // stop the page from reloading
    errorMsg.textContent = "";

    const role = document.querySelector('input[name="role"]:checked').value;
    const email = document.querySelector("#email").value.trim();
    const password = document.querySelector("#password").value;

    if (email === "" || password === "") {
        errorMsg.textContent = "Enter your email and password.";
        return;
    }
    if (password.length < 6) {
        errorMsg.textContent = "Password must be at least 6 characters.";
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Logging in...";
    try {
        const data = await api("/api/auth/login", {
            method: "POST",
            body: { email: email, password: password, role: role },
            noRedirect: true
        });
        saveSession(data.token, data.user);
        window.location.href = homeFor(data.user);
    } catch (err) {
        errorMsg.textContent = err.message;
        submitBtn.disabled = false;
        submitBtn.textContent = "Login";
    }
});
