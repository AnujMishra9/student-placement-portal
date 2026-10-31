const form = document.querySelector("#login-form");
const errorMsg = document.querySelector("#error");

form.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the page from reloading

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

    // Only the student dashboard exists for now
    if (role !== "student") {
        errorMsg.textContent = "The " + role + " dashboard is coming soon.";
        return;
    }

    // Fake login: remember who logged in (never store the password)
    localStorage.setItem("role", role);
    localStorage.setItem("email", email);

    window.location.href = "dashboard.html";
});