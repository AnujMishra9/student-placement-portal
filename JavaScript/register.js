const form = document.querySelector("#register-form");
const errorMsg = document.querySelector("#error");

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.querySelector("#name").value.trim();
    const email = document.querySelector("#email").value.trim();
    const password = document.querySelector("#password").value;
    const confirm = document.querySelector("#confirm").value;

    if (password.length < 6) {
        errorMsg.textContent = "Password must be at least 6 characters.";
        return;
    }

    if (password !== confirm) {
        errorMsg.textContent = "Passwords do not match.";
        return;
    }

    // Fake register: save who registered (never store the password)
    localStorage.setItem("role", "student");
    localStorage.setItem("email", email);
    localStorage.setItem("name", name);

    window.location.href = "dashboard.html";
});