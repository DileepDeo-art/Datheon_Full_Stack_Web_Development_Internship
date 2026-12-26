import { apiFetch } from "./api.js";

// =====================================
// SESSION HELPERS
// =====================================

function showMessage(element, message, isError = false) {
    if (!element) return;
    element.textContent = message;
    element.classList.toggle("error", isError);
}

function saveSession(data) {
    if (!data || !data.access_token || !data.user) {
        throw new Error("Invalid authentication payload received from server.");
    }
    sessionStorage.setItem("nexus_token", data.access_token);
    sessionStorage.setItem("nexus_user", JSON.stringify(data.user));
}

function clearSession() {
    sessionStorage.removeItem("nexus_token");
    sessionStorage.removeItem("nexus_user");
}

// =====================================
// PASSWORD VISIBILITY TOGGLES
// =====================================

const EYE_OPEN_PATHS =
    '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z"/><circle cx="12" cy="12" r="3"/>';
const EYE_CLOSED_PATHS =
    '<path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.77 21.77 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a21.8 21.8 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>';

document.querySelectorAll("[data-toggle-password]").forEach((button) => {
    button.addEventListener("click", () => {
        const inputId = button.dataset.togglePassword;
        const input = document.getElementById(inputId);
        if (!input) return;

        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        button.setAttribute("aria-pressed", String(!showing));
        button.setAttribute("aria-label", showing ? "Show password" : "Hide password");

        const svg = button.querySelector("svg");
        if (svg) {
            svg.innerHTML = showing ? EYE_OPEN_PATHS : EYE_CLOSED_PATHS;
        }
    });
});

// =====================================
// SPLASH SCREEN
// =====================================

const progressBar = document.getElementById("loading-progress");
const progressText = document.getElementById("loading-percent");
const statusText = document.getElementById("loading-status");
const interfaceState = document.getElementById("boot-interface-state");
const skipBootLink = document.getElementById("skip-boot");

if (progressBar && progressText && statusText) {
    const loadingMessages = [
        "INITIALIZING SYSTEM",
        "CALIBRATING NEURAL CORE",
        "VERIFYING SECURITY LAYER",
        "SYNCHRONIZING WORKSPACE",
        "SYSTEM READY"
    ];

    let progress = 0;
    let messageIndex = 0;
    let redirectTarget = "./login.html";

    // Validate stored session token in parallel during splash animation
    const storedToken = sessionStorage.getItem("nexus_token");
    const sessionCheckPromise = storedToken
        ? apiFetch("/api/auth/me", { token: storedToken, timeoutMs: 4000 })
            .then(() => {
                redirectTarget = "./dashboard.html";
                if (skipBootLink) skipBootLink.href = "./dashboard.html";
            })
            .catch((err) => {
                // Only clear token on explicit 401; leave intact if backend is temporarily offline
                if (err.status === 401) {
                    clearSession();
                }
                redirectTarget = "./login.html";
            })
        : Promise.resolve();

    const loadingInterval = setInterval(() => {
        progress = Math.min(progress + 6, 100);

        progressBar.style.width = `${progress}%`;
        progressText.textContent = `${String(progress).padStart(2, "0")}%`;

        const nextMessage = Math.min(
            Math.floor(progress / 25),
            loadingMessages.length - 1
        );

        if (nextMessage !== messageIndex) {
            messageIndex = nextMessage;
            statusText.textContent = loadingMessages[messageIndex];
        }

        if (progress === 100) {
            clearInterval(loadingInterval);
            statusText.textContent = "SYSTEM READY";
            if (interfaceState) interfaceState.textContent = "ONLINE";

            sessionCheckPromise.finally(() => {
                setTimeout(() => {
                    window.location.href = redirectTarget;
                }, 420);
            });
        }
    }, 85);
}

// =====================================
// LOGIN
// =====================================

const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const emailInput = document.getElementById("email");
        const passwordInput = document.getElementById("password");
        const button = document.getElementById("login-button");
        const buttonText = document.getElementById("login-button-text");
        const message = document.getElementById("login-message");

        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;

        if (!email || !password) {
            showMessage(message, "Please enter both your email address and password.", true);
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage(message, "Please enter a valid email address.", true);
            emailInput.focus();
            return;
        }

        button.disabled = true;
        if (buttonText) buttonText.textContent = "AUTHENTICATING...";
        showMessage(message, "");

        try {
            const data = await apiFetch("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password })
            });

            saveSession(data);
            showMessage(message, "Access granted. Opening your workspace...");

            setTimeout(() => {
                window.location.href = "./dashboard.html";
            }, 500);
        } catch (error) {
            showMessage(message, error.message, true);
        } finally {
            button.disabled = false;
            if (buttonText) buttonText.textContent = "ACCESS WORKSPACE";
        }
    });
}

// =====================================
// SIGNUP & PASSWORD FEEDBACK
// =====================================

const signupForm = document.getElementById("signup-form");

if (signupForm) {
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const confirmInput = document.getElementById("confirm-password");
    const strengthBar = document.getElementById("password-strength-bar");
    const strengthHint = document.getElementById("password-strength-hint");
    const matchHint = document.getElementById("password-match-hint");

    function updatePasswordFeedback() {
        const value = passwordInput.value;
        let score = 0;
        if (value.length >= 8) score += 1;
        if (value.length >= 12) score += 1;
        if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
        if (/\d/.test(value)) score += 1;
        if (/[^A-Za-z0-9]/.test(value)) score += 1;

        if (!value) {
            strengthBar.style.width = "0%";
            strengthHint.textContent = "Minimum 8 characters required.";
            strengthHint.className = "password-hint";
        } else if (value.length < 8) {
            strengthBar.style.width = "22%";
            strengthBar.style.background = "#ff6e84";
            strengthHint.textContent = `${8 - value.length} more character(s) needed.`;
            strengthHint.className = "password-hint invalid";
        } else if (score <= 2) {
            strengthBar.style.width = "50%";
            strengthBar.style.background = "#ffc86b";
            strengthHint.textContent = "Fair password — add numbers or symbols for extra strength.";
            strengthHint.className = "password-hint";
        } else if (score <= 3) {
            strengthBar.style.width = "76%";
            strengthBar.style.background = "#52e8ff";
            strengthHint.textContent = "Good password strength.";
            strengthHint.className = "password-hint valid";
        } else {
            strengthBar.style.width = "100%";
            strengthBar.style.background = "#48f0b8";
            strengthHint.textContent = "Strong password.";
            strengthHint.className = "password-hint valid";
        }

        if (!confirmInput.value) {
            matchHint.textContent = "";
            matchHint.className = "password-hint";
        } else if (confirmInput.value === value) {
            matchHint.textContent = "Passwords match.";
            matchHint.className = "password-hint valid";
        } else {
            matchHint.textContent = "Passwords do not match.";
            matchHint.className = "password-hint invalid";
        }
    }

    passwordInput.addEventListener("input", updatePasswordFeedback);
    confirmInput.addEventListener("input", updatePasswordFeedback);

    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;
        const confirmPassword = confirmInput.value;

        const button = document.getElementById("signup-button");
        const buttonText = document.getElementById("signup-button-text");
        const message = document.getElementById("signup-message");

        if (name.length < 2) {
            showMessage(message, "Please enter your full name (at least 2 characters).", true);
            nameInput.focus();
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage(message, "Please enter a valid email address.", true);
            emailInput.focus();
            return;
        }

        if (password.length < 8) {
            showMessage(message, "Password must be at least 8 characters long.", true);
            passwordInput.focus();
            return;
        }

        if (password !== confirmPassword) {
            showMessage(message, "Passwords do not match.", true);
            confirmInput.focus();
            return;
        }

        button.disabled = true;
        if (buttonText) buttonText.textContent = "CREATING ACCOUNT...";
        showMessage(message, "");

        try {
            const data = await apiFetch("/api/auth/signup", {
                method: "POST",
                body: JSON.stringify({ name, email, password })
            });

            saveSession(data);
            showMessage(message, "Account created. Opening your workspace...");

            setTimeout(() => {
                window.location.href = "./dashboard.html";
            }, 500);
        } catch (error) {
            showMessage(message, error.message, true);
        } finally {
            button.disabled = false;
            if (buttonText) buttonText.textContent = "CREATE MY WORKSPACE";
        }
    });
}
