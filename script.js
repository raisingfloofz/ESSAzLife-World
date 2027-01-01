console.log("WORLD JS IS WORKING");

const directoryButton = document.getElementById("directoryButton");
const directoryOverlay = document.getElementById("directoryOverlay");
const directoryClose = document.getElementById("directoryClose");

directoryButton.addEventListener("click", function () {
    directoryOverlay.classList.add("show");
});

directoryClose.addEventListener("click", function () {
    directoryOverlay.classList.remove("show");
});

directoryOverlay.addEventListener("click", function (event) {
    if (event.target === directoryOverlay) {
        directoryOverlay.classList.remove("show");
    }
});

const helpButton = document.getElementById("helpButton");
const helpOverlay = document.getElementById("helpOverlay");
const helpClose = document.getElementById("helpClose");

helpButton.addEventListener("click", function () {
    helpOverlay.classList.add("show");
});

helpClose.addEventListener("click", function () {
    helpOverlay.classList.remove("show");
});

helpOverlay.addEventListener("click", function (event) {
    if (event.target === helpOverlay) {
        helpOverlay.classList.remove("show");
    }
});

const bulletinButton = document.getElementById("bulletinButton");
const bulletinOverlay = document.getElementById("bulletinOverlay");
const bulletinClose = document.getElementById("bulletinClose");

bulletinButton.addEventListener("click", function () {
    bulletinOverlay.classList.add("show");
});

bulletinClose.addEventListener("click", function () {
    bulletinOverlay.classList.remove("show");
});

bulletinOverlay.addEventListener("click", function (event) {
    if (event.target === bulletinOverlay) {
        bulletinOverlay.classList.remove("show");
    }
});

const settingsButton = document.getElementById("settingsButton");
const settingsOverlay = document.getElementById("settingsOverlay");
const settingsClose = document.getElementById("settingsClose");

const settingsAccountName = document.getElementById("settingsAccountName");

const changeNicknameButton = document.getElementById("changeNicknameButton");
const changeNicknameOverlay = document.getElementById("changeNicknameOverlay");
const changeNicknameClose = document.getElementById("changeNicknameClose");
const changeNicknameForm = document.getElementById("changeNicknameForm");
const newNickname = document.getElementById("newNickname");
const nicknameError = document.getElementById("nicknameError");

const changeUsernameButton = document.getElementById("changeUsernameButton");
const changeUsernameOverlay = document.getElementById("changeUsernameOverlay");
const changeUsernameClose = document.getElementById("changeUsernameClose");
const changeUsernameForm = document.getElementById("changeUsernameForm");
const newUsername = document.getElementById("newUsername");
const usernameError = document.getElementById("usernameError");

const changePasswordButton = document.getElementById("changePasswordButton");
const changePasswordOverlay = document.getElementById("changePasswordOverlay");
const changePasswordClose = document.getElementById("changePasswordClose");
const changePasswordForm = document.getElementById("changePasswordForm");
const currentPassword = document.getElementById("currentPassword");
const newPassword = document.getElementById("newPassword");
const confirmNewPassword = document.getElementById("confirmNewPassword");
const passwordChangeError = document.getElementById("passwordChangeError");

const logoutButton = document.getElementById("logoutButton");
const logoutConfirmOverlay = document.getElementById("logoutConfirmOverlay");
const cancelLogoutButton = document.getElementById("cancelLogoutButton");
const confirmLogoutButton = document.getElementById("confirmLogoutButton");

const deleteAccountButton = document.getElementById("deleteAccountButton");
const deleteConfirmOverlay = document.getElementById("deleteConfirmOverlay");
const cancelDeleteButton = document.getElementById("cancelDeleteButton");
const confirmDeleteButton = document.getElementById("confirmDeleteButton");

settingsButton.addEventListener("click", function () {
    
    if (localStorage.getItem("essazlifeWorldLoginMode") === "guest") {
        settingsAccountName.textContent = "👤 Guest Account";

        changeNicknameButton.disabled = true;
        changeUsernameButton.disabled = true;
        changePasswordButton.disabled = true;
        upgradeWorldCloudButton.disabled = true;
        deleteAccountButton.disabled = true;

        worldCloudUpgradeStatus.textContent =
            "You're exploring as a Guest! Create an account to access account settings.";

        settingsOverlay.classList.add("show");
        return;
    }

    const cloudAccount = getActiveCloudAccount();
    const savedAccount = localStorage.getItem("essazlifeWorldAccount");
    let localAccount = null;
    try { localAccount = savedAccount ? JSON.parse(savedAccount) : null; } catch {}
    const account = cloudAccount || localAccount;
    settingsAccountName.textContent = account
        ? account.nickname + " • @" + account.username
        : "No World account signed in";

    // Cloud account changes are handled by the Cloudflare backend.
    const cloudMode = localStorage.getItem("essazlifeWorldLoginMode") === "cloud";
    changeNicknameButton.disabled = false;
    changePasswordButton.disabled = false;
    changeUsernameButton.disabled = cloudMode;
    changeUsernameButton.title = cloudMode ? "Cloud username changes are not supported." : "";
    deleteAccountButton.disabled = false;
    upgradeWorldCloudButton.disabled = cloudMode;
    upgradeWorldCloudButton.title = cloudMode
        ? "This is already a cloud account." : "";
    worldCloudUpgradeStatus.textContent = cloudMode
        ? "☁️ Signed in to World Cloud. Nickname, password, and deletion are managed securely online."
        : "";
    settingsOverlay.classList.add("show");
});

changeNicknameButton.addEventListener("click", function () {
    const cloud = getActiveCloudAccount();
    const savedAccount = localStorage.getItem("essazlifeWorldAccount");
    if (!cloud && !savedAccount) return;
    const account = cloud || JSON.parse(savedAccount);
    newNickname.value = account.nickname;

    nicknameError.style.display = "none";
    nicknameError.textContent = "";

    settingsOverlay.classList.remove("show");
    changeNicknameOverlay.classList.add("show");
});

changeNicknameClose.addEventListener("click", function () {
    changeNicknameOverlay.classList.remove("show");
});

changeNicknameForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const cloudMode = localStorage.getItem("essazlifeWorldLoginMode") === "cloud";
    const nickname = newNickname.value.trim();

    if (nickname.length < 1) {
        nicknameError.textContent = "Please enter a nickname.";
        nicknameError.style.display = "block";
        return;
    }

    if (cloudMode) {
        const submit = changeNicknameForm.querySelector('button[type="submit"]');
        submit.disabled = true;
        try {
            const result = await worldCloudAuthenticatedRequest("/account/nickname", { nickname });
            saveWorldCloudSession(
                sessionStorage.getItem("essazlifeWorldCloudToken") || localStorage.getItem("essazlifeWorldCloudToken"),
                result.account
            );
            changeNicknameOverlay.classList.remove("show");
            showWelcomeBackMessage();
        } catch (error) { showWorldFormError(nicknameError, error); }
        finally { submit.disabled = false; }
        return;
    }
    const account = JSON.parse(localStorage.getItem("essazlifeWorldAccount"));
    account.nickname = nickname;

    localStorage.setItem(
        "essazlifeWorldAccount",
        JSON.stringify(account)
    );

    changeNicknameOverlay.classList.remove("show");

    showWelcomeBackMessage();
});

changeUsernameButton.addEventListener("click", function () {
    const savedAccount = localStorage.getItem("essazlifeWorldAccount");

    if (!savedAccount) {
        return;
    }

    const account = JSON.parse(savedAccount);

    newUsername.value = account.username;

    usernameError.style.display = "none";
    usernameError.textContent = "";

    settingsOverlay.classList.remove("show");
    changeUsernameOverlay.classList.add("show");
});

changeUsernameClose.addEventListener("click", function () {
    changeUsernameOverlay.classList.remove("show");
});

changeUsernameForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (localStorage.getItem("essazlifeWorldLoginMode") === "cloud") return;

    const username = newUsername.value.trim();

    if (username.length < 3) {
        usernameError.textContent =
            "Username must be at least 3 characters.";

        usernameError.style.display = "block";
        return;
    }

    const account = JSON.parse(
        localStorage.getItem("essazlifeWorldAccount")
    );

    account.username = username;

    localStorage.setItem(
        "essazlifeWorldAccount",
        JSON.stringify(account)
    );

    changeUsernameOverlay.classList.remove("show");
});

changePasswordButton.addEventListener("click", function () {
    changePasswordForm.reset();

    passwordChangeError.style.display = "none";
    passwordChangeError.textContent = "";

    settingsOverlay.classList.remove("show");
    changePasswordOverlay.classList.add("show");
});

changePasswordClose.addEventListener("click", function () {
    changePasswordOverlay.classList.remove("show");
});

changePasswordForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const cloudMode = localStorage.getItem("essazlifeWorldLoginMode") === "cloud";

    passwordChangeError.style.display = "none";
    passwordChangeError.textContent = "";

    if (cloudMode) {
        if (newPassword.value.length < 12 || newPassword.value.length > 128) {
            return showWorldFormError(passwordChangeError, new Error("Cloud passwords must be 12–128 characters."));
        }
        if (newPassword.value !== confirmNewPassword.value) {
            return showWorldFormError(passwordChangeError, new Error("New passwords do not match."));
        }
        const submit = changePasswordForm.querySelector('button[type="submit"]');
        submit.disabled = true;
        try {
            const result = await worldCloudAuthenticatedRequest("/account/password", {
                currentPassword: currentPassword.value, newPassword: newPassword.value
            });
            saveWorldCloudSession(result.token, result.account);
            changePasswordForm.reset();
            changePasswordOverlay.classList.remove("show");
        } catch (error) { showWorldFormError(passwordChangeError, error); }
        finally { submit.disabled = false; }
        return;
    }
    const account = JSON.parse(localStorage.getItem("essazlifeWorldAccount"));
    const currentPasswordHash =
        await hashPassword(currentPassword.value);

    if (currentPasswordHash !== account.passwordHash) {
        passwordChangeError.textContent =
            "Current password is incorrect.";

        passwordChangeError.style.display = "block";
        return;
    }

    if (newPassword.value.length < 6) {
        passwordChangeError.textContent =
            "New password must be at least 6 characters.";

        passwordChangeError.style.display = "block";
        return;
    }

    if (newPassword.value !== confirmNewPassword.value) {
        passwordChangeError.textContent =
            "New passwords do not match.";

        passwordChangeError.style.display = "block";
        return;
    }

    account.passwordHash =
        await hashPassword(newPassword.value);

    localStorage.setItem(
        "essazlifeWorldAccount",
        JSON.stringify(account)
    );

    changePasswordForm.reset();
    changePasswordOverlay.classList.remove("show");
});

logoutButton.addEventListener("click", function () {
    logoutConfirmOverlay.classList.add("show");
});

cancelLogoutButton.addEventListener("click", function () {
    logoutConfirmOverlay.classList.remove("show");
});

confirmLogoutButton.addEventListener("click", async function () {
    confirmLogoutButton.disabled = true;
    try {
        if (localStorage.getItem("essazlifeWorldLoginMode") === "cloud") {
            await worldCloudAuthenticatedRequest("/logout", {});
        }
        clearWorldCloudSession();
        localStorage.setItem("essazlifeWorldLoginMode", "none");
        localStorage.setItem("essazlifeWorldLoggedIn", "false");
        logoutConfirmOverlay.classList.remove("show");
        settingsOverlay.classList.remove("show");
        welcomeBackMessage.textContent = "";
        welcomeScreen.style.display = "flex";
    } catch (error) {
        alert("Cloud logout could not be confirmed. Please check your connection and try again. " + error.message);
    } finally { confirmLogoutButton.disabled = false; }
});

deleteAccountButton.addEventListener("click", function () {
    const cloud = localStorage.getItem("essazlifeWorldLoginMode") === "cloud";
    document.getElementById("cloudDeleteFields").hidden = !cloud;
    document.getElementById("deleteExplanation").textContent = cloud
        ? "Permanently delete your World Cloud account. Your local World account and ESSA app data will remain on this device. This cannot be undone."
        : "This removes only your local World account on this device. ESSA app data is not deleted.";
    document.getElementById("cloudDeleteError").style.display = "none";
    deleteConfirmOverlay.classList.add("show");
});

cancelDeleteButton.addEventListener("click", function () {
    deleteConfirmOverlay.classList.remove("show");
});

confirmDeleteButton.addEventListener("click", async function () {
    if (localStorage.getItem("essazlifeWorldLoginMode") === "cloud") {
        const password = document.getElementById("cloudDeletePassword").value;
        const confirmation = document.getElementById("cloudDeleteConfirmText").value;
        const errorBox = document.getElementById("cloudDeleteError");
        if (!password || confirmation !== "DELETE") {
            return showWorldFormError(errorBox, new Error("Enter your cloud password and type DELETE."));
        }
        confirmDeleteButton.disabled = true;
        try {
            await worldCloudAuthenticatedRequest("/account/delete", {password, confirm:"DELETE"});
            clearWorldCloudSession();
            localStorage.setItem("essazlifeWorldLoginMode", "none");
            localStorage.setItem("essazlifeWorldLoggedIn", "false");
            deleteConfirmOverlay.classList.remove("show");
            settingsOverlay.classList.remove("show");
            welcomeBackMessage.textContent = "";
            welcomeScreen.style.display = "flex";
            document.getElementById("cloudDeletePassword").value = "";
            document.getElementById("cloudDeleteConfirmText").value = "";
        } catch (error) { showWorldFormError(errorBox, error); }
        finally { confirmDeleteButton.disabled = false; }
        return;
    }
    clearWorldCloudSession();
    localStorage.setItem("essazlifeWorldLoginMode", "none");
    localStorage.removeItem("essazlifeWorldAccount");
    localStorage.removeItem("essazlifeWorldLoggedIn");
    deleteConfirmOverlay.classList.remove("show");
    settingsOverlay.classList.remove("show");
    welcomeBackMessage.textContent = "";
    welcomeScreen.style.display = "flex";
});

settingsClose.addEventListener("click", function () {
    settingsOverlay.classList.remove("show");
});

settingsOverlay.addEventListener("click", function (event) {
    if (event.target === settingsOverlay) {
        settingsOverlay.classList.remove("show");
    }
});

const welcomeCreateButton = document.getElementById("welcomeCreateButton");
const createAccountOverlay = document.getElementById("createAccountOverlay");
const createAccountClose = document.getElementById("createAccountClose");

const welcomeScreen = document.getElementById("welcomeScreen");
const welcomeBackMessage = document.getElementById("welcomeBackMessage");

welcomeCreateButton.addEventListener("click", function () {
    createAccountOverlay.classList.add("show");
});

createAccountClose.addEventListener("click", function () {
    createAccountOverlay.classList.remove("show");
});

createAccountOverlay.addEventListener("click", function (event) {
    if (event.target === createAccountOverlay) {
        createAccountOverlay.classList.remove("show");
    }
});

const createAccountForm = document.getElementById("createAccountForm");
const createUsername = document.getElementById("createUsername");
const createPassword = document.getElementById("createPassword");
const createNickname = document.getElementById("createNickname");
const confirmPassword = document.getElementById("confirmPassword");
const createAccountError = document.getElementById("createAccountError");

async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);

    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    const hashArray = Array.from(new Uint8Array(hashBuffer));

    return hashArray
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}


createAccountForm.addEventListener("submit", async function (event) {
    event.preventDefault();

   const nickname = createNickname.value.trim();
const username = createUsername.value.trim();
const password = createPassword.value;
    const confirmedPassword = confirmPassword.value;
    

    createAccountError.style.display = "none";
    createAccountError.textContent = "";

    if (nickname.length < 1) {
    createAccountError.textContent =
        "Please enter a nickname.";

    createAccountError.style.display = "block";
    return;
}

    if (username.length < 3) {
        createAccountError.textContent =
            "Username must be at least 3 characters.";

        createAccountError.style.display = "block";
        return;
    }

    if (password.length < 6) {
        createAccountError.textContent =
            "Password must be at least 6 characters.";

        createAccountError.style.display = "block";
        return;
    }

    if (password !== confirmedPassword) {
        createAccountError.textContent =
            "Passwords do not match.";

        createAccountError.style.display = "block";
        return;
    }

    const passwordHash = await hashPassword(password);

    const worldAccount = {
    nickname: nickname,
    username: username,
    passwordHash: passwordHash
};

    localStorage.setItem(
        "essazlifeWorldAccount",
        JSON.stringify(worldAccount)
    );

    clearWorldCloudSession();
    localStorage.setItem("essazlifeWorldLoginMode", "local");
    localStorage.setItem(
        "essazlifeWorldLoggedIn",
        "true"
    );

    createAccountOverlay.classList.remove("show");
    welcomeScreen.style.display = "none";

    createAccountForm.reset();

    console.log("ESSAzLife World account created.");

    showWelcomeBackMessage();
});


/* =========================================
   ESSAzLife World Cloud Authentication
   ========================================= */

const WORLD_AUTH_URL =
    "https://essazlife-world-auth.biawhite1024.workers.dev";

function showWorldFormError(element, error) {
    element.textContent = error.message || "Something went wrong.";
    element.style.display = "block";
}

async function worldCloudAuthenticatedRequest(endpoint, data) {
    const token = sessionStorage.getItem("essazlifeWorldCloudToken") ||
        localStorage.getItem("essazlifeWorldCloudToken");
    if (!token) throw new Error("Please log in to World Cloud again.");
    let response;
    try {
        response = await fetch(WORLD_AUTH_URL + endpoint, {
            method: "POST",
            headers: {"Content-Type":"application/json", Authorization:"Bearer " + token},
            body: JSON.stringify(data), cache: "no-store"
        });
    } catch { throw new Error("Cloud unavailable. Check your connection."); }
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Cloud request failed (" + response.status + ").");
    return result;
}

async function worldCloudRequest(endpoint, data) {
    const response = await fetch(
        WORLD_AUTH_URL + endpoint,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.error || "Cloud authentication failed."
        );
    }

    return result;
}


async function registerWorldCloudAccount(
    username,
    nickname,
    password
) {
    if (password.length < 12) {
        throw new Error(
            "Cloud passwords must be at least 12 characters."
        );
    }

    if (password.length > 128) {
        throw new Error(
            "Cloud passwords cannot exceed 128 characters."
        );
    }

    return worldCloudRequest("/register", {
        username,
        nickname,
        password
    });
}


async function loginWorldCloudAccount(
    username,
    password
) {
    return worldCloudRequest("/login", {
        username,
        password
    });
}


/* Remember World Cloud login across PWA restarts. The server still expires
   tokens after 24 hours. Never trust the cached profile without /me. */
function saveWorldCloudSession(token, account) {
    localStorage.setItem("essazlifeWorldCloudToken", token);
    localStorage.setItem("essazlifeWorldCloudAccount", JSON.stringify(account));
    // Embedded apps currently expect the sessionStorage keys too.
    sessionStorage.setItem("essazlifeWorldCloudToken", token);
    sessionStorage.setItem("essazlifeWorldCloudAccount", JSON.stringify(account));
}

function clearWorldCloudSession() {
    sessionStorage.removeItem("essazlifeWorldCloudToken");
    sessionStorage.removeItem("essazlifeWorldCloudAccount");
    localStorage.removeItem("essazlifeWorldCloudToken");
    localStorage.removeItem("essazlifeWorldCloudAccount");
}

function getActiveCloudAccount() {
    if (localStorage.getItem("essazlifeWorldLoginMode") !== "cloud") return null;
    try {
        const account = JSON.parse(sessionStorage.getItem("essazlifeWorldCloudAccount") ||
            localStorage.getItem("essazlifeWorldCloudAccount"));
        return account && typeof account.username === "string" &&
            typeof account.nickname === "string" ? account : null;
    } catch { return null; }
}

function showWelcomeBackMessage() {
    let account = getActiveCloudAccount();
    if (!account && localStorage.getItem("essazlifeWorldLoginMode") !== "cloud") {
        try {
            account = JSON.parse(localStorage.getItem("essazlifeWorldAccount"));
        } catch { account = null; }
    }
    welcomeBackMessage.textContent = account && account.nickname
        ? "Welcome Back, " + account.nickname : "";
}


async function restoreWorldLogin() {
    const mode = localStorage.getItem("essazlifeWorldLoginMode");
    const loggedIn = localStorage.getItem("essazlifeWorldLoggedIn") === "true";

    // Restore Guest Mode after refreshing or reopening World.
    if (mode === "guest" && loggedIn) {
        welcomeScreen.style.display = "none";
        welcomeBackMessage.textContent = "Welcome, Guest!";
        return;
    }

    if (mode === "cloud") {

        // Keep the welcome screen up until the server verifies this session.
        welcomeScreen.style.display = "flex";
        const token = sessionStorage.getItem("essazlifeWorldCloudToken") ||
            localStorage.getItem("essazlifeWorldCloudToken");
        if (!token) {
            localStorage.setItem("essazlifeWorldLoggedIn", "false");
            welcomeBackMessage.textContent = "";
            return;
        }
        try {
            const response = await fetch(WORLD_AUTH_URL + "/me", {
                headers: { Authorization: "Bearer " + token },
                cache: "no-store"
            });
            if (!response.ok) throw new Error("Cloud session expired or unavailable");
            const result = await response.json();
            if (!result.account || !result.account.username || !result.account.nickname) {
                throw new Error("Invalid cloud profile");
            }
            saveWorldCloudSession(token, result.account);
            localStorage.setItem("essazlifeWorldLoggedIn", "true");
            showWelcomeBackMessage();
            welcomeScreen.style.display = "none";
        } catch (error) {
            // Preserve the token for a possible transient network outage, but
            // never grant access without verification. Explicit login can retry.
            localStorage.setItem("essazlifeWorldLoggedIn", "false");
            welcomeBackMessage.textContent = "";
            console.warn("World Cloud session requires a new login:", error.message);
        }
        return;
    }
    if (loggedIn && localStorage.getItem("essazlifeWorldAccount")) {
        welcomeScreen.style.display = "none";
        showWelcomeBackMessage();
    }
}


/* =========================================
   ESSAzLife WORLD GUEST MODE
   ========================================= */

const welcomeGuestButton = document.getElementById("welcomeGuestButton");
const guestConfirmOverlay = document.getElementById("guestConfirmOverlay");
const cancelGuestButton = document.getElementById("cancelGuestButton");
const confirmGuestButton = document.getElementById("confirmGuestButton");

welcomeGuestButton.addEventListener("click", function () {
    guestConfirmOverlay.classList.add("show");
});

cancelGuestButton.addEventListener("click", function () {
    guestConfirmOverlay.classList.remove("show");
});

guestConfirmOverlay.addEventListener("click", function (event) {
    if (event.target === guestConfirmOverlay) {
        guestConfirmOverlay.classList.remove("show");
    }
});

confirmGuestButton.addEventListener("click", function () {
    // Guest mode must not overwrite existing World account details.
    localStorage.setItem("essazlifeWorldLoginMode", "guest");
    localStorage.setItem("essazlifeWorldLoggedIn", "true");

    guestConfirmOverlay.classList.remove("show");
    welcomeScreen.style.display = "none";
    welcomeBackMessage.textContent = "Welcome, Guest!";
});

restoreWorldLogin();

const welcomeLoginButton = document.getElementById("welcomeLoginButton");
const loginOverlay = document.getElementById("loginOverlay");
const loginClose = document.getElementById("loginClose");
const loginForm = document.getElementById("loginForm");
const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");
const loginError = document.getElementById("loginError");

welcomeLoginButton.addEventListener("click", function () {
    loginError.style.display = "none";
    loginOverlay.classList.add("show");
});

loginClose.addEventListener("click", function () {
    loginOverlay.classList.remove("show");
});

loginOverlay.addEventListener("click", function (event) {
    if (event.target === loginOverlay) {
        loginOverlay.classList.remove("show");
    }
});


/* =========================================
   WORLD LOGIN — CLOUD + LEGACY LOCAL
   ========================================= */

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    loginError.style.display = "none";
    loginError.textContent = "";

    const username = loginUsername.value.trim();
    const password = loginPassword.value;

    const submitButton =
        loginForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;

    try {
        // Try the cloud account first.
        const result = await loginWorldCloudAccount(
            username,
            password
        );

        if (!result.token || !result.account) {
            throw new Error("Cloud login was incomplete.");
        }

        saveWorldCloudSession(result.token, result.account);

        // Preserve any existing local account without displaying its profile.
        localStorage.setItem("essazlifeWorldLoginMode", "cloud");
        localStorage.setItem(
            "essazlifeWorldLoggedIn",
            "true"
        );

        loginOverlay.classList.remove("show");
        welcomeScreen.style.display = "none";
        loginForm.reset();

        welcomeBackMessage.textContent =
            "Welcome Back, " + result.account.nickname;

    } catch (error) {
        // Only permit legacy login for a matching
        // account already saved on this device.
        let localAccount = null;

        try {
            localAccount = JSON.parse(
                localStorage.getItem("essazlifeWorldAccount")
            );
        } catch {
            localAccount = null;
        }

        const localMatches =
            localAccount &&
            localAccount.username === username &&
            localAccount.passwordHash ===
                await hashPassword(password);

        if (localMatches) {
            clearWorldCloudSession();
            localStorage.setItem("essazlifeWorldLoginMode", "local");

            localStorage.setItem(
                "essazlifeWorldLoggedIn",
                "true"
            );

            loginOverlay.classList.remove("show");
            welcomeScreen.style.display = "none";
            loginForm.reset();

            showWelcomeBackMessage();
        } else {
            loginError.textContent =
                error.message === "Failed to fetch"
                    ? "Cloud unavailable. Check your connection."
                    : "Incorrect username or password, or cloud login unavailable.";

            loginError.style.display = "block";
        }
    } finally {
        submitButton.disabled = false;
    }
});


/* =========================================================
   OPEN HANDLER EDITION
========================================================= */

const handlerApp = document.getElementById("handlerApp");

handlerApp.addEventListener("click", function () {
    window.location.href = "apps/handler/index.html";
});

const playModeApp = document.getElementById("playModeApp");

// Standalone PlayMode runs in the existing World window, with shared origin storage.
(function () {
    const url = new URL('/ESSAzLife-PlayMode/', location.origin);
    let frame = null;
    let previousOverflow = '';
    function closePlayMode() {
        if (!frame) return;
        frame.remove();
        frame = null;
        document.body.style.overflow = previousOverflow;
        playModeApp.blur();
    }
    playModeApp.addEventListener('click', function () {
        if (frame) return;
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        frame = document.createElement('iframe');
        frame.title = 'ESSAzLife PlayMode';
        frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;height:100dvh;border:0;background:white;z-index:2147483647;';
        frame.allow = 'autoplay; fullscreen';
        frame.allowFullscreen = true;
        frame.src = url.href;
        document.body.appendChild(frame);
    });
    window.addEventListener('message', function (event) {
        if (!frame || event.origin !== url.origin || event.source !== frame.contentWindow) return;
        if (event.data?.type === 'playmode-return-world') closePlayMode();
    });
})();

/*-------------------------------------------------------
  OPEN CHOREZ APP
---------------------------------------------------------*/

const chorezApp =
    document.getElementById("chorezApp");

if (chorezApp) {

    chorezApp.addEventListener(
        "click",
        function () {

            window.location.href =
                "apps/chorez/index.html";
        }
    );
}

/* =========================================================
   PWA SERVICE WORKER
========================================================= */

if ("serviceWorker" in navigator) {

    window.addEventListener("load", function () {

        navigator.serviceWorker
            .register("./service-worker.js")
            .then(function (registration) {

    console.log(
        "ESSAzLife World service worker registered."
    );

    // Check for a newer version whenever World opens.
    registration.update().catch(function (error) {
        console.log(
            "Update check unavailable:",
            error
        );
    });

})
            .catch(function (error) {
                console.error(
                    "Service worker registration failed:",
                    error
                );
            });
    });
}

/* =========================================================
   WORLD TUTORIAL
========================================================= */

const watchTutorialButton =
    document.getElementById("watchTutorialButton");

if (watchTutorialButton) {
    watchTutorialButton.addEventListener(
        "click",
        function () {
            window.open(
                "https://youtu.be/kRgJaMIpOGk",
                "_blank"
            );
        }
    );
}

/* =========================================================
   OPTIONAL GOOGLE CLOUD SIGN-IN
========================================================= */

const googleSignInButton =
    document.getElementById("googleSignInButton");

const cloudSyncStatus =
    document.getElementById("cloudSyncStatus");

window.addEventListener("load", function () {

    const firebase = window.essazFirebase;

    if (!firebase) {
        console.log("Firebase is not available.");
        return;
    }

    firebase.onAuthStateChanged(firebase.auth, function (user) {

        if (user) {

            googleSignOutButton.style.display = "block";

            cloudSyncStatus.textContent =
                "Connected to Google: " +
                (user.email || "Account connected");

            googleSignInButton.textContent =
                "✅ Google Connected";

        } else {

            googleSignOutButton.style.display = "none";

            cloudSyncStatus.textContent =
                "Not connected to cloud.";

            googleSignInButton.textContent =
                "☁️ Connect with Google";

        }

    });

});

if (googleSignInButton && cloudSyncStatus) {

    googleSignInButton.addEventListener("click", async function () {

        googleSignInButton.disabled = true;
        cloudSyncStatus.textContent = "Connecting to Google...";

        try {

            const firebase = window.essazFirebase;

            if (!firebase) {
                throw new Error("Firebase is not ready.");
            }

            const user = await firebase.signInWithGoogle();

            cloudSyncStatus.textContent =
                "Connected to Google: " + (user.email || "Account connected");

            googleSignInButton.textContent =
                "✅ Google Connected";

        } catch (error) {

            console.error("Google sign-in error:", error);

            cloudSyncStatus.textContent =
                "Could not connect to Google. Please try again.";

        } finally {

            googleSignInButton.disabled = false;

        }

    });

}

/* =========================================================
   DISCONNECT GOOGLE CLOUD ACCOUNT
========================================================= */

const googleSignOutButton =
    document.getElementById("googleSignOutButton");

if (googleSignOutButton) {

    googleSignOutButton.addEventListener("click", async function () {

        googleSignOutButton.disabled = true;

        try {

            const firebase = window.essazFirebase;

            if (!firebase) {
                throw new Error("Firebase is not ready.");
            }

            await firebase.signOut(firebase.auth);

            cloudSyncStatus.textContent =
                "Not connected to cloud.";

            googleSignInButton.textContent =
                "☁️ Connect with Google";

            googleSignOutButton.style.display = "none";

            console.log("Google disconnected successfully.");

        } catch (error) {

            console.error("Google disconnect error:", error);

            cloudSyncStatus.textContent =
                "Could not disconnect Google. Please try again.";

        } finally {

            googleSignOutButton.disabled = false;

        }

    });

}




/* =========================================
   WORLD CLOUD ACCOUNT UPGRADE
   ========================================= */

const upgradeWorldCloudButton =
    document.getElementById("upgradeWorldCloudButton");

const worldCloudUpgradeStatus =
    document.getElementById("worldCloudUpgradeStatus");

const cloudVerifyOverlay =
    document.getElementById("cloudVerifyOverlay");

const cloudVerifyClose =
    document.getElementById("cloudVerifyClose");

const cloudVerifyForm =
    document.getElementById("cloudVerifyForm");

const cloudVerifyPassword =
    document.getElementById("cloudVerifyPassword");

const cloudVerifyError =
    document.getElementById("cloudVerifyError");

let verifiedWorldAccount = null;

function closeCloudVerify() {
    cloudVerifyOverlay.classList.remove("show");
    cloudVerifyForm.reset();
    cloudVerifyError.textContent = "";
    cloudVerifyError.style.display = "none";
    verifiedWorldAccount = null;
}

function cloudUpgradeError(message) {
    cloudVerifyError.textContent = message;
    cloudVerifyError.style.display = "block";
}

upgradeWorldCloudButton.addEventListener("click", function () {
    closeCloudVerify();

    cloudVerifyOverlay.classList.add("show");
    cloudVerifyPassword.focus();
});

cloudVerifyClose.addEventListener("click", closeCloudVerify);

cloudVerifyOverlay.addEventListener("click", function (event) {
    if (event.target === cloudVerifyOverlay) {
        closeCloudVerify();
    }
});

cloudVerifyForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    cloudVerifyError.style.display = "none";
    cloudVerifyError.textContent = "";

    const submitButton =
        cloudVerifyForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;

    try {
        const savedAccount =
            localStorage.getItem("essazlifeWorldAccount");

        if (!savedAccount) {
            throw new Error("No local World account was found.");
        }

        const account = JSON.parse(savedAccount);
        const enteredPassword = cloudVerifyPassword.value;

        if (!account.username || !account.nickname ||
            !account.passwordHash) {
            throw new Error("Your local account is incomplete.");
        }

        const enteredHash = await hashPassword(enteredPassword);

        if (enteredHash !== account.passwordHash) {
            throw new Error("Incorrect World password.");
        }

        let cloudPassword = enteredPassword;

        if (cloudPassword.length < 12) {
            const newPassword =
                document.getElementById("cloudNewPassword").value;

            if (newPassword.length < 12) {
                throw new Error(
                    "Your existing password is verified. " +
                    "Choose a cloud password with at least 12 characters."
                );
            }

            if (newPassword.length > 128) {
                throw new Error(
                    "Cloud passwords cannot exceed 128 characters."
                );
            }

            cloudPassword = newPassword;
        }

        worldCloudUpgradeStatus.textContent =
            "⏳ Creating your cloud account...";

        const result = await registerWorldCloudAccount(
            account.username,
            account.nickname,
            cloudPassword
        );

        if (!result.token || !result.account) {
            throw new Error("Cloud registration was incomplete.");
        }

        // Keep the cloud session separate from local login.
        saveWorldCloudSession(result.token, result.account);
        localStorage.setItem("essazlifeWorldLoginMode", "cloud");
        localStorage.setItem("essazlifeWorldLoggedIn", "true");
        showWelcomeBackMessage();

        closeCloudVerify();

        worldCloudUpgradeStatus.textContent =
            "✅ Cloud account created! @" +
            result.account.username +
            " can now log in on another device.";

        console.log("World cloud account registration successful.");

    } catch (error) {
        console.error("Cloud upgrade error:", error);

        const message = error instanceof TypeError
            ? "Could not connect to Cloudflare. Try again later."
            : error.message;

        cloudUpgradeError(message);

        worldCloudUpgradeStatus.textContent =
            "Cloud upgrade not completed. Your local account is safe.";

    } finally {
        submitButton.disabled = false;
    }
});


/* =========================================================
   ESSAzLife WORLD — COMING SOON APP CATALOG
   Change status to "available" and add a launchUrl
   when an app is ready to release.
========================================================= */

const futureWorldApps = [
  {id:"bakery",name:"ESSAzLife Bakery",icon:"Bakery.Icon.png",status:"available",launchUrl:"https://raisingfloofz.github.io/ESSAzLife-Bakery/",description:["Serve cupcakes and sundaes to ESSA customers, earn coins, and unlock new treats!"]},
  {id:"plushyzpop",name:"PlushyzPop",icon:"PlushyzPop.Icon.png",status:"available",launchUrl:"https://raisingfloofz.github.io/Plushyz-Pop/",description:["Help DaisyBelle rescue plushies, gear, and yummy things from the bubbles!"]},
  {id:"babiez2",name:"ESSAzLife Babiez-2",icon:"babiez2.icon.png",status:"available",launchUrl:"https://raisingfloofz.github.io/Babiez-2/?from=life",description:["Care for your baby with interactive, tapless baby care simulations."]},
  {id:"plushyzsort",name:"PlushyzSort",icon:"PlushyzSort.Icon.png",status:"available",launchUrl:"https://raisingfloofz.github.io/PlushyzSort/",description:["Help MooCow sort plushies, yummy items, and gear into matching groups of three!"]},
  {id:"creatorz",name:"ESSAzLife Creatorz",icon:"Creatorz-Icon.png",status:"available",launchUrl:"https://raisingfloofz.github.io/ESSAzLife-Creatorz/",description:["Plan YouTube uploads, generate content ideas, and learn to use YouTube Studio."]},
  {id:"santa-voidy",name:"Santa Voidy Saves Christmas",icon:"santa-voidy-icon.png",status:"available",launchUrl:"apps/santa-voidy/index.html",description:["Help Santa Voidy save Christmas in this seasonal adventure!"]},
 {id:"retroz",name:"Retroz",icon:"retroz.png",status:"available",launchUrl:"apps/retroz/index.html",description:["Download original ESSAzLife Nintendo DS homebrew games."]},
 {id:"batessa",name:"BatESSA",icon:"BatESSA.icon.png",status:"available",launchUrl:"apps/BatESSA/index.html",description:["Join MooCow on an 80-level adventure to rescue DaisyBelle from Evil Doctor Streudel!"]},
  {
    id: "snapit",
    name: "ESSAzLife Snapit",
    icon: "Snapit.Icon.png",
    status: "available",
    launchUrl: "apps/snapit/index.html",
    description: [
      "Capture memories with your ESSAs and contribute photographs to the monthly ESSA community recap!",
      "Develop your photographs at the beginning of each month and revisit previous months in Memories."
    ]
  },
  {
    id: "fibroandfloofz", name: "Fibro & Floofz",
    icon: "fibroandfloofz.icon.png", status: "available",
    launchUrl: "apps/fibroandfloofz/index.html",
    description: ["A personal journal about life with ESSAs, chronic illness, and everyday adventures."]
  },
  {
    id: "magazine", name: "ESSAz Monthly",
    icon: "magazine.icon.png", status: "available",
    launchUrl: "apps/magazine/index.html",
    description: ["Read the monthly ESSA community magazine, featuring creator spotlights, stories, artwork, and adventures."]
  },
  {
    id: "driverz", name: "ESSAzLife: Driverz",
    icon: "driverz.icon.png", status: "available",
    launchUrl: "apps/driverz/index.html",
    description: ["Learn driving fundamentals with ESSA teachers, interactive lessons, and practice assessments.", "Study at your own pace with saved progress and a selectable ESSA Buddy."]
  },
  // World app icons.
  {
    id: "turkey-voidy-game", name: "Turkey Voidy: Feasting Face-Off",
    icon: "turkey-voidy-icon.png", status: "available",
    launchUrl: "apps/turkey-voidy-game/index.html",
    description: ["Cook Thanksgiving dishes with Turkey Voidy in this seasonal game."]
  },
  {
    id: "babiez", name: "ESSAzLife Babiez",
    icon: "Babiez.Icon.png", status: "available",
    launchUrl: "https://raisingfloofz.github.io/ESSAzLife-Babiez/?from=life",
    description: ["Care for your virtual baby with NFC interactions."]
  },
  {
    "id": "essaztube",
    "name": "ESSAzTube",
    "icon": "ESSAzTube.png",
    "status": "available",
    "launchUrl": "https://raisingfloofz.github.io/ESSAzTube/",
    "description": [
      "Discover ESSA-related YouTube videos and Shorts in one place.",
      "Favorite ESSA channels and find their latest videos."
    ]
  },
  {
    "id": "helperz",
    "name": "ESSAzLife: Helperz",
    "icon": "helperz.icon.png",
    "status": "available",
    "launchUrl": "apps/Helperz/index.html",
    "description": [
      "A guide to ESSAzLife apps with information, history, tutorials, screenshots, and secrets."
    ]
  },
  {
    "id": "calculator",
    "name": "Calculator",
    "icon": "calculator.icon.png",
    "status": "available",
    "launchUrl": "https://raisingfloofz.github.io/ESSAzLife-Calculator/",
    "description": [
      "A calculator for everyday calculations."
    ]
  },
  {
    "id": "math",
    "hidden": true,
    "name": "ESSAzLife: Math",
    "icon": "math.games.icon.png",
    "status": "coming-soon",
    "launchUrl": "",
    "description": [
      "Play math-learning games featuring ESSA artwork."
    ]
  },
  {
    "id": "breedz",
    "name": "ESSAzLife: Breedz",
    "icon": "breedz.icon.png",
    "status": "available",
    "launchUrl": "apps/breedz/index.html",
    "description": [
      "An educational ESSAzLife app about animal breeds."
    ]
  },
  {
    "id": "dictionary",
    "name": "Dictionary",
    "icon": "dictionary.icon.png",
    "status": "available",
    "launchUrl": "apps/dictionary/index.html",
    "description": [
      "Look up words and their meanings."
    ]
  },
  {
    "id": "swipez",
    "name": "ESSAzLife: Swipez",
    "icon": "swipez.icon.png",
    "status": "available",
    "launchUrl": "apps/swipez/index.html",
    "description": [
      "Discover plush animals by swiping and organize your favorites, maybes, and owned plushies."
    ]
  },

    
  {
    id: "bookz",
    name: "ESSAzLife Bookz",
    icon: "Bookz.Icon.png",
    
status: "available",
launchUrl: "https://raisingfloofz.github.io/ESSAzLifeBookz/",

    description: [
      "A digital library filled with original stories and adventures featuring your favorite ESSAzLife characters!",
      "Choose a book from the library, turn the pages, and enjoy reading wherever you go!",
      "New books and adventures will be added as the library grows!"
    ]
  },

  {
    id: "wishez",
    name: "ESSAzLife Wishez",
    icon: "Wishez.Icon.png",
    status: "available",
    launchUrl: "apps/wishez/index.html",
    description: [
      "A Wishlist maker being released just in time for Christmas! Add items from other websites into neat categories and then share your profile at the click of a button!",
      "ESSAzLife Wishez allows users to make their dream wishlist of items, and then share the entire list with loved ones and friends! Then, if the item is obtained, it can be marked for deletion, or moved to an Acquired section!"
    ]
  },
  {
    id: "billz",
    name: "ESSAzLife Billz",
    icon: "Billz.Icon.png",
    status: "available",
    launchUrl: "https://raisingfloofz.github.io/ESSAzLife-Billz/",
    description: [
      "A financial tracker that helps you budget for bills and savings!",
      "ESSAzLife Billz is designed to teach kids, teens, and even adults better charting and planning practices when it comes to money."
    ]
  },
  {
    id: "groceriez",
    name: "ESSAzLife Groceriez",
    icon: "Groceriez.Icon.png",
    status: "available",
    launchUrl: "apps/groceriez/index.html",
    description: [
      "Ever walked into the store and forgot what you're looking for? With ESSAzLife Groceriez, you can organize by store, list the item and what aisle it will be in, and check the estimated subtotal all in one place!"
    ]
  },
  {
    id: "roblox",
    name: "ESSAzLife PlayMode: Roblox Edition",
    icon: "Roblox.Icon.png",
    status: "available",
    launchUrl: "https://www.roblox.com/games/86451999788896/ESSAzLife",
    description: [
      "Love ESSAzLife PlayMode? Now imagine playing with your ESSAs alongside your Roblox friends!",
      "Explore a shared virtual world, customize your ESSAs, care for them, and enjoy exciting adventures together!",
      "All the fun of ESSAzLife PlayMode, now with multiplayer adventures on Roblox!"
    ]
  },
  {
    id: "daisybelle",
    name: "ESSAzLife: MyDaisyBelle",
    icon: "DaisyBelle.Icon.png",
    status: "available",
    launchUrl: "apps/daisybelle/index.html",
    description: [
      "Take care of DaisyBelle, your virtual stuffed cow ESSA, with outfits, rooms, activities, school, and mini-games."
    ]
  },
  {
    id: "echoz",
    name: "ESSAzLife Echoz",
    icon: "Echoz.Icon.png",
    status: "available",
    launchUrl: "apps/echoz/index.html",
    description: [
      "Have you ever wished your ESSA could make realistic sounds and respond to you? With the help of your Echoz app, you can enable your ESSA to do just that!",
      "ESSAzLife Echoz is an app that works offline, and you can use it with a Bluetooth speaker (recommended) or your device."
    ]
  },
  {
    id: "tap",
    name: "ESSAzLife Tap",
    icon: "Tap.Icon.png",
    status: "available",
    launchUrl: "apps/tap/index.html",
    description: [
      "Care for your ESSA with NFC-powered interactions and realistic animal sounds.",
      "Practice training commands, explore simulation modes, and review saved report cards."
    ]
  },
  {
    id: "moocow",
    name: "ESSAzLife: MooCow",
    icon: "MooCow.Icon.png",
    status: "available",
    launchUrl: "apps/moocow/index.html",
    description: [
      "Take care of MooCow, dress him up, explore rooms, play mini-games, and earn coins.",
      "Play the exclusive ESSA Rush arcade game!"
    ]
  },
];

/* =========================================================
   CREATE APP ICONS AND DESCRIPTION POPUPS
========================================================= */

(function initializeFutureWorldApps() {

  const upcoming = document.getElementById("comingSoonApps");
  const available = document.getElementById("availableApps");

  const overlay = document.getElementById("comingSoonOverlay");
  const popupTitle = document.getElementById("comingSoonTitle");
  const popupIcon = document.getElementById("comingSoonIcon");
  const popupDescription = document.getElementById("comingSoonDescription");

  const closeButton = document.getElementById("comingSoonClose");
  const doneButton = document.getElementById("comingSoonDone");

  if (!upcoming || !available || !overlay ||
      !popupTitle || !popupIcon || !popupDescription ||
      !closeButton || !doneButton) {
    console.warn("Coming Soon elements were not found.");
    return;
  }

  let previousFocus = null;

  function closePopup() {
    overlay.classList.remove("show");
    overlay.setAttribute("aria-hidden", "true");

    if (previousFocus &&
        typeof previousFocus.focus === "function") {
      previousFocus.focus();
    }
  }

  function showPopup(app) {
    previousFocus = document.activeElement;

    popupTitle.textContent = app.name;
    popupIcon.src = (app.id === "wehaveitathome" ? "apps/WeHaveItAtHome/" : app.id === "retroz" ? "jumpto/" : app.id === "breedz" ? "apps/breedz/" : "app-icons/") + app.icon;
    popupIcon.alt = app.name;

    popupDescription.replaceChildren();

    for (const paragraph of app.description) {
      const p = document.createElement("p");
      p.textContent = paragraph;
      popupDescription.appendChild(p);
    }

    overlay.classList.add("show");
    overlay.setAttribute("aria-hidden", "false");
    closeButton.focus();
  }

  closeButton.addEventListener("click", closePopup);
  doneButton.addEventListener("click", closePopup);

  overlay.addEventListener("click", function(event) {
    if (event.target === overlay) {
      closePopup();
    }
  });

  document.addEventListener("keydown", function(event) {
    if (!overlay.classList.contains("show")) return;

    if (event.key === "Escape") {
      closePopup();
    }

    if (event.key === "Tab") {
      const buttons = [closeButton, doneButton];
      const current = buttons.indexOf(document.activeElement);

      if (event.shiftKey && current === 0) {
        event.preventDefault();
        doneButton.focus();
      } else if (!event.shiftKey && current === 1) {
        event.preventDefault();
        closeButton.focus();
      }
    }
  });

  for (const app of futureWorldApps) {
    if (app.hidden) continue;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "app-card future-app-card";

    card.setAttribute(
      "aria-label",
      app.name + (
        app.status === "available" ? "" : " — Coming Soon"
      )
    );

    const img = document.createElement("img");
    img.src = (app.id === "wehaveitathome" ? "apps/WeHaveItAtHome/" : app.id === "retroz" ? "jumpto/" : app.id === "breedz" ? "apps/breedz/" : "app-icons/") + app.icon;
    img.alt = app.name;
    card.appendChild(img);

    const heading = document.createElement("h2");
    heading.textContent = app.name;
    card.appendChild(heading);

    if (app.status === "available" && app.launchUrl) {
      available.appendChild(card);

      card.addEventListener("click", function() {
        if (app.id === "roblox") {
          openRobloxWorldPopup();
        } else {
          window.location.href = app.launchUrl;
        }
      });

    } else {
      upcoming.appendChild(card);

      card.addEventListener("click", function() {
        showPopup(app);
      });
    }
  }

})();


/* ==========================================
   ESSAzLife World - Update Notifications
========================================== */

(function initializeUpdateNotifications() {

    const overlay =
        document.getElementById("newUpdateOverlay");

    const closeButton =
        document.getElementById("newUpdateClose");

    const showButton =
        document.getElementById("newUpdateShowMe");

    const bulletinButton =
        document.getElementById("bulletinButton");

    const welcomeScreen =
        document.getElementById("welcomeScreen");

    const storageKey = "essazlife_last_seen_update";

    if (!overlay || !closeButton ||
        !showButton || !bulletinButton) {
        return;
    }

    // Get the newest bulletin post.
    // New posts must be placed at the TOP of the board.
    const latestPost =
        document.querySelector(
            "#bulletinOverlay .bulletin-post"
        );

    if (!latestPost) return;

    // Generate a unique identifier from the post content.
    // Editing the newest post also counts as a new update.
    const postContent =
        latestPost.textContent.trim();

    let hash = 2166136261;

    for (let i = 0; i < postContent.length; i++) {
        hash ^= postContent.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    const latestUpdateId = String(hash >>> 0);

    let lastSeenUpdate = null;

    try {
        lastSeenUpdate =
            localStorage.getItem(storageKey);
    } catch (error) {
        console.warn(
            "Update notification storage unavailable.",
            error
        );
    }

    if (lastSeenUpdate === latestUpdateId) {
        return;
    }

    let notificationShown = false;
    let previousFocus = null;

    function acknowledgeUpdate() {
        try {
            localStorage.setItem(
                storageKey,
                latestUpdateId
            );
        } catch (error) {
            console.warn(
                "Could not save update notification.",
                error
            );
        }
    }

    function closeNotification() {
        acknowledgeUpdate();
        overlay.style.display = "none";

        if (previousFocus &&
            typeof previousFocus.focus === "function") {
            previousFocus.focus();
        }
    }

    function showNotification() {
        if (notificationShown) return;

        notificationShown = true;
        previousFocus = document.activeElement;

        overlay.style.display = "flex";
        closeButton.focus();
    }

    // Do not show notifications over the login screen.
    function isWorldOpen() {
        if (!welcomeScreen) return true;

        const style =
            window.getComputedStyle(welcomeScreen);

        return style.display === "none" ||
               style.visibility === "hidden" ||
               style.opacity === "0" ||
               welcomeScreen.hidden;
    }

    // Wait for the user to enter World.
    const checkInterval = setInterval(function() {

        if (isWorldOpen()) {
            clearInterval(checkInterval);
            showNotification();
        }

    }, 500);

    // X dismisses until a newer post is published.
    closeButton.addEventListener(
        "click",
        closeNotification
    );

    // Show Me acknowledges and opens Updates.
    showButton.addEventListener("click", function() {
        closeNotification();
        bulletinButton.click();
    });

    // Clicking the dark background dismisses.
    overlay.addEventListener("click", function(event) {
        if (event.target === overlay) {
            closeNotification();
        }
    });

    // Escape also dismisses the notification.
    document.addEventListener("keydown", function(event) {
        if (overlay.style.display !== "flex") return;

        if (event.key === "Escape") {
            closeNotification();
        }

        // Keep keyboard focus inside the popup.
        if (event.key === "Tab") {
            const buttons = [closeButton, showButton];
            const current =
                buttons.indexOf(document.activeElement);

            if (event.shiftKey && current === 0) {
                event.preventDefault();
                showButton.focus();
            } else if (!event.shiftKey && current === 1) {
                event.preventDefault();
                closeButton.focus();
            }
        }
    });

})();


/* ==========================================
   ESSAzLife World - Unread Bulletin Posts
========================================== */

(function initializeUnreadBulletinPosts() {

    const bulletinOverlay =
        document.getElementById("bulletinOverlay");

    const bulletinButton =
        document.getElementById("bulletinButton");

    const storageKey = "essazlife_read_bulletin_posts";

    if (!bulletinOverlay || !bulletinButton) return;

    let readPosts = [];

    try {
        const saved = JSON.parse(
            localStorage.getItem(storageKey) || "[]"
        );

        if (Array.isArray(saved)) {
            readPosts = saved;
        }
    } catch (error) {
        console.warn("Could not load read bulletin posts.", error);
    }

    function getPostId(post) {
        // Use the post content to identify each announcement.
        const content = post.textContent.trim();

        let hash = 2166136261;

        for (let i = 0; i < content.length; i++) {
            hash ^= content.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }

        return String(hash >>> 0);
    }

    function getPosts() {
        return Array.from(
            bulletinOverlay.querySelectorAll(".bulletin-post")
        );
    }

    function highlightUnreadPosts() {
        const readSet = new Set(readPosts);

        getPosts().forEach(function(post) {
            const id = getPostId(post);

            post.classList.toggle(
                "unread-update",
                !readSet.has(id)
            );
        });
    }

    function markPostsAsRead() {
        const allIds = getPosts().map(getPostId);

        readPosts = Array.from(
            new Set([...readPosts, ...allIds])
        );

        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify(readPosts)
            );
        } catch (error) {
            console.warn(
                "Could not save read bulletin posts.",
                error
            );
        }

        getPosts().forEach(function(post) {
            post.classList.remove("unread-update");
        });
    }

    function isBulletinVisible() {
        const style = window.getComputedStyle(
            bulletinOverlay
        );

        return style.display !== "none" &&
               style.visibility !== "hidden" &&
               style.opacity !== "0";
    }

    let wasOpen = isBulletinVisible();

    // Highlight unread posts before opening the board.
    bulletinButton.addEventListener(
        "click",
        highlightUnreadPosts,
        true
    );

    // Detect the board opening or closing, including
    // the existing X button, backdrop, or Escape handling.
    const observer = new MutationObserver(function() {
        const isOpen = isBulletinVisible();

        if (isOpen && !wasOpen) {
            highlightUnreadPosts();
        }

        if (!isOpen && wasOpen) {
            markPostsAsRead();
        }

        wasOpen = isOpen;
    });

    observer.observe(bulletinOverlay, {
        attributes: true,
        attributeFilter: ["style", "class", "hidden"]
    });

})();

/* Roblox Edition: World launch confirmation */
(function initializeRobloxWorldPopup() {
  const overlay = document.getElementById("robloxWorldOverlay");
  const close = document.getElementById("robloxWorldClose");
  const cancel = document.getElementById("robloxWorldCancel");
  const play = document.getElementById("robloxWorldPlay");
  if (!overlay || !close || !cancel || !play) return;
  let lastFocus = null;
  window.openRobloxWorldPopup = function () {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    close.focus();
  };
  function dismiss() {
    overlay.hidden = true;
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }
  close.addEventListener("click", dismiss);
  cancel.addEventListener("click", dismiss);
  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) dismiss();
  });
  play.addEventListener("click", function () {
    // Open the official Roblox experience page; Roblox handles app launching.
    window.open("https://www.roblox.com/games/86451999788896/ESSAzLife", "_blank", "noopener,noreferrer");
  });
  document.addEventListener("keydown", function (event) {
    if (overlay.hidden) return;
    if (event.key === "Escape") dismiss();
    if (event.key === "Tab") {
      const controls = [close, play, cancel];
      const index = controls.indexOf(document.activeElement);
      if (event.shiftKey && index === 0) { event.preventDefault(); cancel.focus(); }
      else if (!event.shiftKey && index === 2) { event.preventDefault(); close.focus(); }
    }
  });
})();

/* World horizontal section navigation and favorites. Existing account and app code is unchanged. */
(function initWorldPages(){
  const order=['justadded','favorites','tools','games','nfc','sims','educational','media','shopping','coming','nonessa'];
  const names=['Just Added','Favorites','Tools','Games','NFC','Sims','Educational','Media','Shopping','Coming Soon','Non-ESSA'];
  const track=document.getElementById('worldPageTrack');
  const viewport=document.getElementById('worldPageViewport');
  if(!track||!viewport)return;
  // Insert Shopping using the existing World page layout, before Coming Soon.
  if(!document.getElementById('worldShoppingApps')){
    const comingPage=document.getElementById('comingSoonApps')?.closest('.world-page');
    const page=document.createElement('section');
    page.className='world-page';
    page.dataset.worldSection='shopping';
    const heading=document.createElement('h2');heading.textContent='Shopping';
    const grid=document.createElement('div');grid.className='app-launcher';grid.id='worldShoppingApps';
    page.append(heading,grid);
    if(comingPage && comingPage.parentNode===track)track.insertBefore(page,comingPage);
    else track.appendChild(page);
  }

  const prev=document.getElementById('worldPreviousPage'),next=document.getElementById('worldNextPage'),indicator=document.getElementById('worldPageIndicator');
  const appSections={bakery:'games',plushyzpop:'games',babiez2:'sims',plushyzsort:'games',creatorz:'tools',retroz:'retroz',batessa:'retroz',handler:'tools',chorez:'tools',wishez:'shopping',billz:'tools',groceriez:'tools',playmode:'games',daisybelle:'games',moocow:'games',roblox:'games',babiez:'nfc',tap:'nfc',collectorz:'nfc',gearz:'nfc',tapless:'sims',echoz:'sims',math:'educational',breedz:'educational',bookz:'media',dictionary:'educational',swipez:'shopping',snapit:'media',magazine:'media',fibroandfloofz:'media',helperz:'tools',calculator:'tools',cityz:'games',court:'games',driverz:'educational',essaztube:'media'};
  // Seven-day launch windows, in America/New_York calendar dates.
  const worldReleaseDates={bakery:'2027-01-01',plushyzpop:'2026-12-28',babiez2:'2026-12-28',plushyzsort:'2026-12-28',creatorz:'2026-12-20','turkey-voidy-game':'2026-11-13',babiez:'2026-11-13',billz:'2026-11-08',daisybelle:'2026-11-11',echoz:'2026-11-08',groceriez:'2026-11-08',moocow:'2026-11-13',calculator:'2026-11-15',essaztube:'2026-11-17'};
  function nyDate(){
    const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const part=t=>parts.find(p=>p.type===t).value;
    return `${part('year')}-${part('month')}-${part('day')}`;
  }
  function isJustAdded(id){
    if(id==='helperz')return nyDate()>='2026-12-02'&&nyDate()<'2026-12-10';
    if(id==='santa-voidy')return nyDate()>='2026-12-01'&&nyDate()<'2027-01-02';
    if(id==='batessa')return nyDate()>='2026-11-30'&&nyDate()<'2026-12-07';
    if(id==='snapit')return nyDate()>='2026-11-27'&&nyDate()<'2026-12-04';
    if(id==='swipez')return nyDate()>='2026-11-25'&&nyDate()<='2026-12-02';
    if(id==='magazine'||id==='fibroandfloofz')return nyDate()>='2026-11-24'&&nyDate()<='2026-12-01';
    if(id==='breedz')return nyDate()>='2026-11-23'&&nyDate()<='2026-11-30';
    if(id==='turkey-voidy-game')return nyDate()>='2026-11-13'&&nyDate()<'2026-12-01';

    if(id==='tap')return nyDate()>='2026-11-18'&&nyDate()<='2026-11-25';
    if(id==='driverz')return nyDate()>='2026-11-17'&&nyDate()<='2026-11-24';
    if(id==='dictionary')return nyDate()>='2026-11-17'&&nyDate()<='2026-11-24';
    if(id==='essaztube')return nyDate()>='2026-12-22'&&nyDate()<'2026-12-29';
    if(id==='calculator')return nyDate()>='2026-11-15'&&nyDate()<='2026-11-21';
    const released=worldReleaseDates[id];
    if(!released)return false;
    const age=(Date.parse(nyDate()+'T00:00:00Z')-Date.parse(released+'T00:00:00Z'))/86400000;
    return age>=0&&age<7;
  }
  const registered=[];
  function register(id,source,section,ready){
    if(!source)return;
    const node=source.cloneNode(true);
    node.removeAttribute('id');
    node.classList.remove('future-app-card');
    node.dataset.worldAppId=id;
    node.removeAttribute('aria-hidden');
    node.addEventListener('click',()=>source.click());
    registered.push({id,source,node,section,ready});
    // Seasonal Turkey Voidy lives only in Just Added. Babiez belongs in NFC permanently.
    if(id==='turkey-voidy-game'||id==='santa-voidy')return;
    const target=document.getElementById(section==='coming'?'comingSoonApps':section==='nonessa'?'worldNonessaApps':'world'+section[0].toUpperCase()+section.slice(1)+'Apps');
    if(target)target.appendChild(node);
  }
  const legacy=[['handler','handlerApp','tools'],['playmode','playModeApp','games'],['chorez','chorezApp','tools']];
  legacy.forEach(([id,element,section])=>register(id,document.getElementById(element),section,true));
  const catalog=typeof futureWorldApps!=='undefined'?futureWorldApps:[];
  const catalogNodes=[...document.querySelectorAll('#availableApps > .future-app-card, #comingSoonApps > .future-app-card')];
  catalog.forEach((app,i)=>{
    const source=catalogNodes.find(n=>n.querySelector('img')?.getAttribute('src')===(app.id==='wehaveitathome'?'apps/WeHaveItAtHome/':app.id==='retroz'?'jumpto/':app.id==='breedz'?'apps/breedz/':'app-icons/')+app.icon && n.querySelector('h2')?.textContent===app.name);if(!source)return;
    const ready=app.status==='available'&&!!app.launchUrl;
    const section=ready?(appSections[app.id]||'tools'):'coming';
    register(app.id,source,section,ready);
    // Hide original while preserving its existing click handler.
    source.hidden=true;
  });
  // Move original dynamic cards out of view without affecting their click listeners.
  const available=document.getElementById('availableApps');
  const coming=document.getElementById('comingSoonApps');
  const originals=[...available.querySelectorAll('.future-app-card')];
  originals.forEach(n=>document.getElementById('worldLegacyApps').appendChild(n));
  // Coming Soon originals are moved to the legacy area; only copies stay visible.
  [...coming.querySelectorAll('.future-app-card')].forEach(n=>document.getElementById('worldLegacyApps').appendChild(n));
  // Keep empty category messages.
  for(const key of ['nfc','educational']){
    const container=document.getElementById('world'+key[0].toUpperCase()+key.slice(1)+'Apps');
    if(container&&!container.children.length){const p=document.createElement('p');p.className='world-empty-message';p.textContent='Nothing is here yet… 👀';container.appendChild(p);}
  }
  // Just Added is a second, temporary display of each app, not a move.
  // Each copy retains the same launch/info behavior through its source card.
  function updateReleaseSections(){
    const area=document.getElementById('worldJustAddedApps');
    if(!area)return;
    area.replaceChildren();
    // Temporary release shortcuts; do not register in permanent categories or favorites.
    if(nyDate()>='2026-12-22' && nyDate()<'2026-12-29'){
      for(const [id,label,icon,url] of [
        ['rebornztube','RebornzTube','app-icons/RebornzTube.Icon.png','https://raisingfloofz.github.io/RebornzTube/'],
        ['essaztube-kids','ESSAzTube Kids','app-icons/ESSAzTube.Kids.png','https://raisingfloofz.github.io/ESSAzTube-Kids/'],
        ['essazos','ESSAzOS','jumpto/ESSAzOS.Icon.png','https://raisingfloofz.github.io/ESSAzOS/']
      ]){
        const card=document.createElement('button');card.type='button';card.className='app-card';card.dataset.worldAppId=id;card.setAttribute('aria-label',label);
        const img=document.createElement('img');img.src=icon;img.alt=label;
        const heading=document.createElement('h2');heading.textContent=label;
        card.append(img,heading);card.addEventListener('click',()=>{location.href=url;});area.appendChild(card);
      }
    }
    for(const app of [...registered].sort((a,b)=>{const rank=id=>id==='santa-voidy'||id==='turkey-voidy-game'?0:id==='babiez'?1:2;return rank(a.id)-rank(b.id);})){
      if(!app.ready || !isJustAdded(app.id))continue;
      if(app.id==='turkey-voidy-game'&&nyDate()>='2026-12-01')continue;
      const clone=app.node.cloneNode(true);
      clone.removeAttribute('id');
      clone.addEventListener('click',()=>app.source.click());
      area.appendChild(clone);
    }
    if(!area.children.length){
      const p=document.createElement('p');
      p.className='world-empty-message';
      p.textContent='No new apps this week. Check back soon!';
      area.appendChild(p);
    }
  }
  updateReleaseSections();
  const storageKey='essazlifeWorldFavoritesV1';
  let favorites=[];
  try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved))favorites=saved.filter(x=>typeof x==='string');}catch(e){}
  const favoriteArea=document.getElementById('worldFavoritesApps');
  function renderFavorites(){favoriteArea.replaceChildren();for(const app of registered){if(!app.ready||app.id==='turkey-voidy-game'||app.id==='santa-voidy'||!favorites.includes(app.id))continue;const clone=app.node.cloneNode(true);clone.addEventListener('click',()=>app.source.click());favoriteArea.appendChild(clone);}if(!favoriteArea.children.length){const p=document.createElement('p');p.className='world-empty-message';p.textContent='No favorites selected yet. Tap Favorites to add some!';favoriteArea.appendChild(p);}}
  const overlay=document.getElementById('worldFavoritesOverlay'),choices=document.getElementById('worldFavoritesChoices');let draft=[];
  document.getElementById('worldEditFavorites').addEventListener('click',()=>{draft=[...favorites];choices.replaceChildren();for(const app of registered.filter(a=>a.ready&&a.id!=='turkey-voidy-game'&&a.id!=='santa-voidy')){const button=document.createElement('button');button.type='button';button.textContent=app.node.querySelector('h2')?.textContent||app.id;button.dataset.app=app.id;button.className=draft.includes(app.id)?'is-favorite':'not-favorite';button.addEventListener('click',()=>{if(draft.includes(app.id))draft=draft.filter(x=>x!==app.id);else draft.push(app.id);button.className=draft.includes(app.id)?'is-favorite':'not-favorite';});choices.appendChild(button);}overlay.hidden=false;});
  function closeFavorites(){overlay.hidden=true;}
  document.getElementById('worldFavoritesCancel').addEventListener('click',closeFavorites);
  document.getElementById('worldFavoritesSave').addEventListener('click',()=>{favorites=[...draft];try{localStorage.setItem(storageKey,JSON.stringify(favorites));}catch(e){}renderFavorites();closeFavorites();});
  overlay.addEventListener('click',e=>{if(e.target===overlay)closeFavorites();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)closeFavorites();});
  renderFavorites();
  // Keep each section on one horizontal page; Coming Soon has its own internal pages.
  let pages=[];let index=0; // Open on Jump To...
  function repaginate(){
    track.querySelectorAll('.world-extra-page').forEach(n=>{const key=n.dataset.worldSection;const original=[...track.children].find(p=>p.dataset.worldSection===key&&!p.classList.contains('world-extra-page'));if(!['justadded','favorites'].includes(key)) {const grid=original?.querySelector('.app-launcher');if(grid)grid.append(...n.querySelector('.app-launcher').children);}n.remove();});
    const originalPages=[...track.querySelectorAll('.world-page')];
    // Return any previously paginated cards to the appropriate original page before measuring.
    for(let section of originalPages){const grid=section.querySelector('.app-launcher');if(!grid)continue;const nodes=[...grid.children];const max=section.dataset.worldSection==='jumpto'?Infinity:section.dataset.worldSection==='coming'?9:12;if(nodes.length>max){const chunks=[];for(let i=max;i<nodes.length;i+=max)chunks.push(nodes.slice(i,i+max));for(const chunk of chunks){const extra=document.createElement('section');extra.className='world-page world-extra-page';extra.dataset.worldSection=section.dataset.worldSection;const title=document.createElement('h2');title.textContent=section.querySelector('h2')?.textContent+' (continued)';extra.appendChild(title);const g=document.createElement('div');g.className='app-launcher';chunk.forEach(n=>g.appendChild(n));extra.appendChild(g);section.after(extra);section=extra;}}}
    pages=[...track.querySelectorAll('.world-page')];index=Math.min(index,pages.length-1);show(index);
  }
  function show(i){index=Math.max(0,Math.min(i,pages.length-1));track.style.transform='translateX(-'+(index*100)+'%)';indicator.textContent=pages[index]?.querySelector('h2')?.textContent||names[index]||'World';prev.disabled=index===0;next.disabled=index===pages.length-1;const dots=document.getElementById('worldPageDots');if(dots){dots.replaceChildren();pages.forEach((page,n)=>{const b=document.createElement('button');b.type='button';b.className='world-page-dot'+(n===index?' active':'');b.setAttribute('aria-label','Go to '+(page.querySelector('h2')?.textContent||'page '+(n+1)));b.setAttribute('aria-current',n===index?'page':'false');b.addEventListener('click',()=>show(n));dots.appendChild(b);});}}
  prev.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));
  let startX=0,startY=0;
  viewport.addEventListener('touchstart',e=>{if(e.touches.length===1){startX=e.touches[0].clientX;startY=e.touches[0].clientY;}},{passive:true});
  viewport.addEventListener('touchend',e=>{if(!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)show(index+(dx<0?1:-1));},{passive:true});
  viewport.addEventListener('keydown',e=>{if(e.target!==viewport)return;if(e.key==='ArrowRight')show(index+1);if(e.key==='ArrowLeft')show(index-1);});

  const jumpItems = [["newz", "Newz", "Newz.Icon.png"], ["essazos", "ESSAzOS", "ESSAzOS.Icon.png"], ["justadded", "Just Added", "justadded.png"], ["favorites", "Favorites", "favorites.png"], ["tools", "Tools", "tools.png"], ["games", "Games", "games.png"], ["nfc", "NFC", "NFC.png"], ["sims", "Sims", "sims.png"], ["educational", "Educational", "educational.png"], ["retroz", "Retroz", "retroz.png"], ["shopping", "Shopping", "shopping.png"], ["media", "Media", "media.png"], ["essazless", "NON-ESSA Apps", "Non-ESSA.png"], ["coming", "Coming Soon", "comingsoon.png"]];
  const jumpGrid=document.getElementById('worldJumpApps');
  for(const [key,label,file] of jumpItems){
    const button=document.createElement('button');button.type='button';button.className='app-card jump-card';button.setAttribute('aria-label',label);
    const img=document.createElement('img');img.src=(['essazless','newz'].includes(key)?'app-icons/':'jumpto/')+file;img.alt=label;button.append(img);
    button.addEventListener('click',()=>{
      if(key==='newz'){location.href='https://raisingfloofz.github.io/ESSAzLife-Newz/';return;}
      if(key==='essazos'){location.href='https://raisingfloofz.github.io/ESSAzOS/';return;}
      if(key==='essazless'){window.openLessWorld();return;}
      const target=pages.findIndex(p=>p.dataset.worldSection===key);if(target>=0)show(target);
    });jumpGrid.append(button);
  }
  document.getElementById('worldJumpHome').addEventListener('click',()=>show(0));
  repaginate();
  // Refresh when a launch window expires, without requiring users to clear data.
  let lastReleaseDay=nyDate();
  function refreshReleaseDay(){const day=nyDate();if(day===lastReleaseDay)return;lastReleaseDay=day;updateReleaseSections();renderFavorites();repaginate();}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshReleaseDay();});
  window.addEventListener('focus',refreshReleaseDay);
  setInterval(refreshReleaseDay,60000);
})();

/* Friday 5 PM America/New_York: once per Friday, per browser. */
(function setupFridayBackupReminder() {
  const overlay = document.getElementById('worldBackupFridayOverlay');
  const dismiss = document.getElementById('worldBackupFridayDismiss');
  if (!overlay || !dismiss) return;
  const keyPrefix = 'essazlifeWorldFridayBackupShown-';
  function checkFridayBackup() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'short', year: 'numeric',
      month: '2-digit', day: '2-digit', hour: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(new Date());
    const part = type => parts.find(p => p.type === type)?.value || '';
    if (part('weekday') !== 'Fri' || Number(part('hour')) < 17) return;
    const dateKey = part('year') + '-' + part('month') + '-' + part('day');
    if (localStorage.getItem(keyPrefix + dateKey) === 'yes') return;
    // Do not display above login or another open modal.
    const welcome = document.getElementById('welcomeScreen');
    if (welcome && getComputedStyle(welcome).display !== 'none') return;
    if (document.querySelector('.show[role="dialog"], .settings-overlay.show, .bulletin-overlay.show, .coming-soon-overlay.show')) return;
    overlay.hidden = false;
    dismiss.onclick = () => {
      localStorage.setItem(keyPrefix + dateKey, 'yes');
      overlay.hidden = true;
    };
  }
  checkFridayBackup();
  setInterval(checkFridayBackup, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkFridayBackup(); });
})();
/* Developer recovery banner */
(function(){
 const banner=document.getElementById('worldChristmasBanner');
 const modal=document.getElementById('christmasEventOverlay');
 const open=document.getElementById('christmasWhatsComing'),close=document.getElementById('christmasEventClose');
 if(!banner||!modal||!open||!close)return;
 banner.hidden=false;
 function dismiss(){modal.hidden=true;open.focus();}
 open.addEventListener('click',()=>{modal.hidden=false;close.focus();});
 close.addEventListener('click',dismiss);
 modal.addEventListener('click',e=>{if(e.target===modal)dismiss();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)dismiss();});
})();

(function(){
 const hub='https://raisingfloofz.github.io/ESSAzLess-World/';
 const routes={hub,wehaveitathome:new URL('apps/WeHaveItAtHome/index.html',location.href).href,raisingrebornz:new URL('apps/raisingrebornz/index.html',location.href).href,nbsb:new URL('apps/nobonestaysburied/index.html',location.href).href};
 const panel=document.createElement('div');panel.hidden=true;panel.style.cssText='position:fixed;inset:0;z-index:25000;background:white;display:flex;flex-direction:column';
 const back=document.createElement('button');back.textContent='🏠 ESSAzLess-World';back.style.cssText='background:#009c95;color:white;border:0;padding:10px;font-weight:bold';
 const frame=document.createElement('iframe');frame.title='ESSAzLess-World';frame.style.cssText='border:0;width:100%;flex:1;min-height:0';panel.append(back,frame);document.body.append(panel);panel.style.display='none';let current='';
 function open(key){if(!routes[key])return;current=key;panel.hidden=false;panel.style.display='flex';back.hidden=key==='hub'||key==='wehaveitathome';frame.src=routes[key];}
 function close(){panel.hidden=true;panel.style.display='none';frame.src='about:blank';current='';}
 window.openLessWorld=()=>open('hub');back.onclick=()=>open('hub');
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow)return;if(current==='wehaveitathome'&&e.data?.type==='whiah-nav'){if(e.data.key==='hub')open('hub');else if(e.data.key==='world')close();return;}if(current!=='hub'||e.data?.type!=='essazless-nav')return;const key=e.data.key;if(key==='world')close();else if(key==='settings'){close();document.getElementById('settingsButton').click();}else if(key==='raisingrebornz'||key==='nbsb'||key==='wehaveitathome')open(key);});
 frame.addEventListener('load',()=>{if(current==='hub')frame.contentWindow.postMessage({type:'essazless-greeting',text:document.getElementById('welcomeBackMessage').textContent},location.origin);else if(current){try{const url=frame.contentWindow.location.href;if(url===new URL('index.html',location.href).href||url===new URL('./',location.href).href)open('hub');}catch{}}});
})();

(function(){let posts=[];const key='essazless-seen';const button=document.getElementById('bulletinButton');const box=document.createElement('div');document.querySelector('#bulletinOverlay .bulletin-intro').after(box);function mark(){if(posts.length)localStorage.setItem(key,posts.map(p=>p.id).join('|'));button.textContent='📢 Updates';}button.addEventListener('click',mark);async function refresh(){try{const r=await fetch('https://raisingfloofz.github.io/ESSAzLess-World/updates.json',{cache:'no-store'});if(!r.ok)return;posts=(await r.json()).filter(p=>typeof p.id==='string'&&typeof p.title==='string'&&typeof p.body==='string');box.replaceChildren();for(const item of posts){const d=document.createElement('div');d.className='bulletin-post';const t=document.createElement('h3');t.textContent='ESSAzLess-World: '+item.title;const p=document.createElement('p');p.textContent=item.body;d.append(t,p);box.append(d);}button.textContent=posts.length&&localStorage.getItem(key)!==posts.map(p=>p.id).join('|')?'💌 Updates':'📢 Updates';}catch{}}refresh();setInterval(refresh,60000);window.addEventListener('focus',refresh);window.addEventListener('storage',refresh);})();
/* MooCow Newz: check published broadcasts while World is open. */
(function(){
 const root='https://raisingfloofz.github.io/ESSAzLife-Newz/';
 const key='essazlife-world-newz-seen-v1';
 let busy=false;
 const dialog=document.createElement('dialog');
 dialog.style.cssText='width:min(90vw,420px);border:0;border-radius:20px;padding:24px;text-align:center;box-sizing:border-box;color:#263742;box-shadow:0 12px 40px #0005';
 document.body.append(dialog);
 const player=document.createElement('dialog');
 player.style.cssText='width:min(94vw,900px);max-height:90vh;overflow:auto;border:0;border-radius:18px;padding:16px;box-sizing:border-box;color:#263742;background:white;box-shadow:0 12px 40px #0005';
 document.body.append(player);
 player.addEventListener('close',()=>player.replaceChildren());
 function play(b){
  player.replaceChildren();
  const header=document.createElement('div');header.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px';
  const title=document.createElement('h2');title.textContent=b.title;title.style.cssText='font-size:clamp(16px,3vw,22px);margin:0';
  const close=document.createElement('button');close.type='button';close.textContent='Close ✕';close.style.cssText='flex-shrink:0;padding:10px;border:1px solid #bbb;border-radius:10px;background:white;color:#263742;cursor:pointer';close.onclick=()=>player.close();header.append(title,close);
  const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+b.videoId;frame.title=b.title;frame.style.cssText='display:block;width:100%;aspect-ratio:16/9;border:0;background:black';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
  const footer=document.createElement('p');footer.style.marginBottom='0';const link=document.createElement('a');link.href='https://www.youtube.com/watch?v='+b.videoId;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open on YouTube';footer.append(link);
  player.append(header,frame,footer);player.showModal();
 }
 async function check(){
  if(busy||document.hidden||dialog.open||player.open||getComputedStyle(document.getElementById('welcomeScreen')).display!=='none')return;
  if([...document.querySelectorAll('[role="dialog"],dialog')].some(e=>e!==dialog&&!e.hidden&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0))return;
  busy=true;
  try{
   const r=await fetch(root+'newz.json',{cache:'no-store'});if(!r.ok)return;
   const data=await r.json();if(!Array.isArray(data.broadcasts))return;
   const seen=JSON.parse(localStorage.getItem(key)||'[]');
   const b=data.broadcasts.filter(b=>b.popup===true&&typeof b.id==='string'&&typeof b.title==='string'&&/^[\w-]{11}$/.test(b.videoId)&&Date.parse(b.date)<=Date.now()&&!seen.includes(b.id)).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))[0];
   if(!b||document.hidden||getComputedStyle(document.getElementById('welcomeScreen')).display!=='none')return;
   dialog.replaceChildren();
   const img=document.createElement('img');img.src='app-icons/Newz.Icon.png';img.alt='MooCow Newz';img.style.cssText='width:100px;height:100px;object-fit:contain';
   const heading=document.createElement('h2');heading.textContent='📢 Breaking Newz!';
   const title=document.createElement('h3');title.textContent=b.title;
   const desc=document.createElement('p');desc.textContent=b.description||'';
   dialog.append(img,heading,title,desc);
   function mark(){localStorage.setItem(key,JSON.stringify([...new Set([...seen,b.id])]));}
   for(const [label,action] of [['Watch Now',()=>play(b)],['Watch Later',()=>{location.href=root+'?broadcast='+encodeURIComponent(b.id)+'&save=1';}],['Dismiss',()=>{}]]){
    const button=document.createElement('button');button.type='button';button.textContent=label;button.style.cssText='display:block;width:100%;margin:8px 0;padding:12px;border:0;border-radius:10px;background:#179DF4;color:white;font-weight:bold;cursor:pointer';button.onclick=()=>{try{mark();dialog.close();action();}catch(e){console.warn('Newz action failed',e);}};dialog.append(button);
   }
   dialog.oncancel=()=>mark();dialog.showModal();
  }catch(e){console.warn('Newz check unavailable',e);}finally{busy=false;}
 }
 check();setInterval(check,30000);window.addEventListener('focus',check);document.addEventListener('visibilitychange',check);
})();
