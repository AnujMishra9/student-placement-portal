/* Register page: creates a real student account on the server.
   It finds the fields by their type, so it works with your existing register.html:
   one text input (name), one email input and two password inputs (password + confirm). */
const regForm = document.querySelector("form");
const nameInput = regForm.querySelector('input[type="text"]');
const emailInput = regForm.querySelector('input[type="email"]');
const passInputs = regForm.querySelectorAll('input[type="password"]');
const regBtn = regForm.querySelector("button[type='submit']") || regForm.querySelector("button");

// error message line: use the one in the page, or create it above the button
let regError = document.querySelector("#error") || regForm.querySelector(".error");
if (!regError) {
    regError = document.createElement("p");
    regError.className = "error";
    regBtn.parentNode.insertBefore(regError, regBtn);
}

if (getToken() && getUser()) {
    window.location.href = homeFor(getUser());
}

regForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    regError.textContent = "";

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passInputs[0].value;
    const confirm = passInputs[1] ? passInputs[1].value : password;

    if (name === "" || email === "" || password === "") {
        regError.textContent = "Please fill in all the fields.";
        return;
    }
    if (password.length < 6) {
        regError.textContent = "Password must be at least 6 characters.";
        return;
    }
    if (password !== confirm) {
        regError.textContent = "Passwords do not match.";
        return;
    }

    regBtn.disabled = true;
    const oldText = regBtn.textContent;
    regBtn.textContent = "Creating account...";
    try {
        const data = await api("/api/auth/register", {
            method: "POST",
            body: { name: name, email: email, password: password },
            noRedirect: true
        });
        saveSession(data.token, data.user);
        window.location.href = homeFor(data.user);
    } catch (err) {
        regError.textContent = err.message;
        regBtn.disabled = false;
        regBtn.textContent = oldText;
    }
});
