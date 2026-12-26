import { apiFetch } from "./api.js";

// ==========================================
// AUTHENTICATION GUARD
// ==========================================

const token = sessionStorage.getItem("nexus_token");

if (!token) {
    window.location.href = "./login.html";
}

// ==========================================
// ROUTES & PREFERENCES CONFIGURATION
// ==========================================

const PREFS_STORAGE_KEY = "nexus_preferences_v1";

const DEFAULT_PREFS = {
    theme: "cyan",
    defaultCategory: "Personal",
    defaultPriority: "Medium",
    compactCards: false,
    confirmDelete: true,
    reducedMotion: false
};

const THEME_ACCENT_HEX = {
    cyan: "#52e8ff",
    cobalt: "#6fa3ff",
    violet: "#b688ff",
    emerald: "#48f0b8"
};

const ROUTES = {
    overview: {
        viewId: "view-overview",
        eyebrow: "NEXUS COMMAND OS / OVERVIEW",
        title: () => getGreeting(),
        description: "Your neural productivity environment, live telemetry & recent missions.",
        docTitle: "Overview | NEXUS TASKS"
    },
    tasks: {
        viewId: "view-tasks",
        eyebrow: "MISSION CONTROL / ALL TASKS",
        title: "All Tasks",
        description: "Search, filter, create, edit and manage every mission in your workspace.",
        docTitle: "All Tasks | NEXUS TASKS",
        lockedStatus: null,
        lockedCategory: null
    },
    "in-progress": {
        viewId: "view-tasks",
        eyebrow: "MISSION CONTROL / IN PROGRESS",
        title: "In Progress",
        description: "Focus queue showing only tasks that have not been completed yet.",
        docTitle: "In Progress | NEXUS TASKS",
        lockedStatus: "active",
        lockedCategory: null
    },
    completed: {
        viewId: "view-tasks",
        eyebrow: "MISSION CONTROL / COMPLETED",
        title: "Completed",
        description: "Archive of accomplished missions across your workspace.",
        docTitle: "Completed | NEXUS TASKS",
        lockedStatus: "completed",
        lockedCategory: null
    },
    "category/work": {
        viewId: "view-tasks",
        eyebrow: "CATEGORY / WORK",
        title: "Work",
        description: "Professional missions, deliverables and projects.",
        docTitle: "Work Tasks | NEXUS TASKS",
        lockedStatus: null,
        lockedCategory: "Work"
    },
    "category/personal": {
        viewId: "view-tasks",
        eyebrow: "CATEGORY / PERSONAL",
        title: "Personal",
        description: "Personal priorities, errands and daily routines.",
        docTitle: "Personal Tasks | NEXUS TASKS",
        lockedStatus: null,
        lockedCategory: "Personal"
    },
    "category/study": {
        viewId: "view-tasks",
        eyebrow: "CATEGORY / STUDY",
        title: "Study",
        description: "Learning goals, coursework, reading and research.",
        docTitle: "Study Tasks | NEXUS TASKS",
        lockedStatus: null,
        lockedCategory: "Study"
    },
    settings: {
        viewId: "view-settings",
        eyebrow: "NEXUS SYSTEM / SETTINGS",
        title: "Settings",
        description: "Account details, theme preferences and local workspace controls.",
        docTitle: "Settings | NEXUS TASKS"
    }
};

// ==========================================
// APPLICATION STATE (SINGLE SOURCE OF TRUTH)
// ==========================================

let currentUser = null;
let tasks = [];
let loadState = "loading"; // "loading" | "ready" | "error"
let loadErrorMessage = "";
let activeRoute = "overview";

// Interactive filters inside #view-tasks (reset cleanly per route switch)
let statusFilter = "all";
let categoryFilter = "all";
let priorityFilter = "all";
let searchQuery = "";

let editingTaskId = null;
let pendingDeleteTask = null;
let sessionEventCount = 0;
let prefs = loadPreferences();

const $ = (id) => document.getElementById(id);

const taskList = $("task-list");
const recentTaskList = $("recent-task-list");
const taskModal = $("task-modal");
const taskForm = $("task-form");
const confirmModal = $("confirm-modal");
const sidebar = $("sidebar");
const sidebarBackdrop = $("sidebar-backdrop");
const menuButton = $("menu-button");
const toastContainer = $("toast-container");
const logContainer = $("command-log");
const logCountElement = $("command-log-count");

// ==========================================
// PREFERENCES (LOCALSTORAGE, REAL & WORKING)
// ==========================================

function loadPreferences() {
    try {
        const raw = localStorage.getItem(PREFS_STORAGE_KEY);
        if (!raw) return { ...DEFAULT_PREFS };
        const parsed = JSON.parse(raw);
        return {
            ...DEFAULT_PREFS,
            ...(parsed && typeof parsed === "object" ? parsed : {})
        };
    } catch {
        return { ...DEFAULT_PREFS };
    }
}

function savePreferences() {
    try {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
        showToast("Unable to save preferences in this browser.", "error");
    }
}

function applyPreferences() {
    const theme = THEME_ACCENT_HEX[prefs.theme] ? prefs.theme : "cyan";
    prefs.theme = theme;

    if (theme === "cyan") {
        document.body.removeAttribute("data-theme");
    } else {
        document.body.setAttribute("data-theme", theme);
    }

    document.body.classList.toggle("compact-cards", Boolean(prefs.compactCards));
    document.body.classList.toggle("reduce-motion", Boolean(prefs.reducedMotion));

    // Sync settings UI controls
    document.querySelectorAll(".theme-option").forEach((btn) => {
        const active = btn.dataset.theme === theme;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-checked", String(active));
    });

    if ($("pref-default-category")) $("pref-default-category").value = prefs.defaultCategory;
    if ($("pref-default-priority")) $("pref-default-priority").value = prefs.defaultPriority;
    if ($("pref-compact-cards")) $("pref-compact-cards").checked = Boolean(prefs.compactCards);
    if ($("pref-confirm-delete")) $("pref-confirm-delete").checked = Boolean(prefs.confirmDelete);
    if ($("pref-reduced-motion")) $("pref-reduced-motion").checked = Boolean(prefs.reducedMotion);

    // Update progress ring accent color immediately
    updateProgressRing();
}

function bindSettingsControls() {
    document.querySelectorAll(".theme-option").forEach((btn) => {
        btn.addEventListener("click", () => {
            prefs.theme = btn.dataset.theme;
            savePreferences();
            applyPreferences();
            addSessionLog(`Theme accent changed to ${prefs.theme}.`, "system");
            showToast(`Theme switched to ${btn.querySelector("strong").textContent}.`, "success");
        });
    });

    $("pref-default-category")?.addEventListener("change", (event) => {
        prefs.defaultCategory = event.target.value;
        savePreferences();
        addSessionLog(`Default category set to ${prefs.defaultCategory}.`, "system");
        showToast("Default category saved.", "success");
    });

    $("pref-default-priority")?.addEventListener("change", (event) => {
        prefs.defaultPriority = event.target.value;
        savePreferences();
        addSessionLog(`Default priority set to ${prefs.defaultPriority}.`, "system");
        showToast("Default priority saved.", "success");
    });

    $("pref-compact-cards")?.addEventListener("change", (event) => {
        prefs.compactCards = event.target.checked;
        savePreferences();
        applyPreferences();
        addSessionLog(`Compact cards ${prefs.compactCards ? "enabled" : "disabled"}.`, "system");
    });

    $("pref-confirm-delete")?.addEventListener("change", (event) => {
        prefs.confirmDelete = event.target.checked;
        savePreferences();
        addSessionLog(`Delete confirmation ${prefs.confirmDelete ? "enabled" : "disabled"}.`, "system");
    });

    $("pref-reduced-motion")?.addEventListener("change", (event) => {
        prefs.reducedMotion = event.target.checked;
        savePreferences();
        applyPreferences();
        addSessionLog(`Reduced animations ${prefs.reducedMotion ? "enabled" : "disabled"}.`, "system");
    });

    $("reset-prefs-button")?.addEventListener("click", () => {
        prefs = { ...DEFAULT_PREFS };
        savePreferences();
        applyPreferences();
        addSessionLog("Preferences reset to defaults.", "system");
        showToast("Preferences reset to defaults.", "success");
    });
}

// ==========================================
// AUTHENTICATED API WRAPPER
// ==========================================

function setConnectionStatus(isOnline, labelText) {
    const statusBadge = $("system-status");
    const statusText = $("system-status-text");
    const coreStatusText = $("core-status-text");
    const coreNetwork = $("core-network-status");
    const panelSync = $("panel-sync-status");
    const settingsApiStatus = $("settings-api-status");

    if (statusBadge) statusBadge.classList.toggle("offline", !isOnline);
    if (statusText) statusText.textContent = labelText || (isOnline ? "SYSTEM ONLINE" : "API OFFLINE");
    if (coreStatusText) coreStatusText.textContent = isOnline ? "ALL SYSTEMS ONLINE" : "CONNECTION LOST";

    if (coreNetwork) {
        coreNetwork.replaceChildren();
        const dot = document.createElement("span");
        dot.className = "status-dot";
        dot.setAttribute("aria-hidden", "true");
        coreNetwork.append(dot, isOnline ? " CONNECTED" : " DISCONNECTED");
    }

    if (panelSync) {
        panelSync.textContent = isOnline ? "SYNCED WITH NEXUS API" : "UNABLE TO REACH API";
    }

    if (settingsApiStatus) {
        settingsApiStatus.textContent = isOnline ? "Connected (Online)" : "Offline / Unreachable";
    }
}

function redirectToLogin() {
    sessionStorage.removeItem("nexus_token");
    sessionStorage.removeItem("nexus_user");
    window.location.href = "./login.html";
}

async function apiRequest(endpoint, options = {}) {
    try {
        const result = await apiFetch(endpoint, { ...options, token });
        setConnectionStatus(true, "SYSTEM ONLINE");
        return result;
    } catch (error) {
        if (error.status === 401) {
            redirectToLogin();
            throw new Error("Session expired. Please sign in again.");
        }
        if (error.isNetworkError || error.isConfigError) {
            setConnectionStatus(false, "API OFFLINE");
        }
        throw error;
    }
}

// ==========================================
// TOASTS & LOCAL SESSION ACTIVITY LOG
// ==========================================

function showToast(message, type = "info") {
    if (!toastContainer) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    const dot = document.createElement("span");
    dot.className = "toast-dot";
    dot.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = message;

    toast.append(dot, text);
    toastContainer.append(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(8px)";
        toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
        setTimeout(() => toast.remove(), 220);
    }, 3200);
}

function addSessionLog(message, kind = "normal") {
    if (!logContainer || !logCountElement) return;

    const entry = document.createElement("div");
    entry.className = "log-entry";
    if (kind === "system") entry.classList.add("system-event");
    if (kind === "error") entry.classList.add("error-event");

    const time = document.createElement("span");
    time.className = "log-time";
    time.textContent = new Date().toLocaleTimeString("en-IN", { hour12: false });

    const symbol = document.createElement("span");
    symbol.className = "log-symbol";
    symbol.textContent = "›";

    const text = document.createElement("span");
    text.className = "log-message";
    text.textContent = message;

    entry.append(time, symbol, text);
    logContainer.append(entry);

    sessionEventCount += 1;

    while (logContainer.children.length > 18) {
        logContainer.removeChild(logContainer.firstElementChild);
    }

    logCountElement.textContent = `${String(sessionEventCount).padStart(2, "0")} EVENTS`;
    logContainer.scrollTop = logContainer.scrollHeight;
}

function clearSessionLog() {
    if (!logContainer || !logCountElement) return;
    logContainer.replaceChildren();
    sessionEventCount = 0;
    addSessionLog("Local session event log cleared.", "system");
}

// ==========================================
// HELPERS
// ==========================================

function showFormMessage(message, isError = false) {
    const element = $("task-form-message");
    if (!element) return;
    element.textContent = message;
    element.classList.toggle("error", isError);
}

function formatDate(dateValue) {
    if (!dateValue) return "No due date";

    const date = new Date(`${dateValue}T00:00:00`);
    if (Number.isNaN(date.getTime())) return dateValue;

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function getDueState(dateValue, completed) {
    if (!dateValue || completed) return "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(`${dateValue}T00:00:00`);
    if (Number.isNaN(due.getTime())) return "";

    if (due < today) return "overdue";
    if (due.getTime() === today.getTime()) return "today";
    return "";
}

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning.";
    if (hour < 17) return "Good afternoon.";
    return "Good evening.";
}

function updateLiveClock() {
    const coreClock = $("core-clock");
    if (coreClock) {
        coreClock.textContent = new Date().toLocaleTimeString("en-IN", { hour12: false });
    }
}

function updateLastSyncLabel() {
    const telemetryClock = $("telemetry-clock");
    if (telemetryClock) {
        const timeString = new Date().toLocaleTimeString("en-IN", { hour12: false });
        telemetryClock.textContent = `LAST SYNC: ${timeString}`;
    }
}

// ==========================================
// HASH ROUTER (MULTI-VIEW NAVIGATION)
// ==========================================

function parseRouteFromHash() {
    const raw = (window.location.hash || "").replace(/^#\/?/, "").trim().toLowerCase();
    if (raw && Object.prototype.hasOwnProperty.call(ROUTES, raw)) {
        return raw;
    }
    return "overview";
}

function navigateTo(route, { pushHistory = true } = {}) {
    const safeRoute = Object.prototype.hasOwnProperty.call(ROUTES, route) ? route : "overview";
    const routeChanged = safeRoute !== activeRoute;

    activeRoute = safeRoute;

    if (pushHistory && window.location.hash !== `#${safeRoute}`) {
        window.location.hash = `#${safeRoute}`;
    }

    const config = ROUTES[safeRoute];

    // Toggle visible view container strictly (only ONE visible)
    document.querySelectorAll(".dashboard-view").forEach((section) => {
        const isTarget = section.id === config.viewId;
        section.hidden = !isTarget;
        section.classList.toggle("active-view", isTarget);
    });

    // Update top header identity dynamically
    const titleText = typeof config.title === "function" ? config.title() : config.title;
    $("view-eyebrow").textContent = config.eyebrow;
    $("page-title").textContent = titleText;
    $("page-description").textContent = config.description;
    document.title = config.docTitle;

    // Highlight active sidebar item exclusively
    document.querySelectorAll(".sidebar .nav-link").forEach((link) => {
        link.classList.toggle("active", link.dataset.route === safeRoute);
    });

    // Reset transient filters when navigating to a task view
    if (config.viewId === "view-tasks") {
        if (routeChanged) {
            statusFilter = config.lockedStatus || "all";
            categoryFilter = config.lockedCategory || "all";
            priorityFilter = "all";
            searchQuery = "";
            $("task-search").value = "";
            $("priority-filter").value = "all";
            $("category-filter").value = categoryFilter;
        }
        configureTaskToolbarForRoute(config);
        renderTaskView();
    } else if (config.viewId === "view-overview") {
        renderOverviewRecentTasks();
    } else if (config.viewId === "view-settings") {
        renderSettingsAccountInfo();
    }

    // Close mobile sidebar & scroll main container cleanly to top
    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: "auto" });

    if (routeChanged) {
        addSessionLog(`Switched view to ${titleText}.`, "system");
    }
}

function configureTaskToolbarForRoute(config) {
    const statusTabs = $("status-tabs");
    const catSelect = $("category-filter");

    // Hide status tabs on In Progress / Completed views (status is locked)
    statusTabs.hidden = Boolean(config.lockedStatus);
    if (!config.lockedStatus) {
        document.querySelectorAll(".task-tab").forEach((tab) => {
            const active = tab.dataset.filter === statusFilter;
            tab.classList.toggle("active", active);
            tab.setAttribute("aria-selected", String(active));
        });
    }

    // Hide category dropdown on Work / Personal / Study views (category is locked)
    catSelect.hidden = Boolean(config.lockedCategory);
    if (!config.lockedCategory) {
        catSelect.value = categoryFilter;
    }

    // Update search placeholder contextually
    const searchInput = $("task-search");
    if (searchInput) {
        searchInput.placeholder = config.lockedCategory
            ? `Search ${config.lockedCategory} tasks...`
            : config.lockedStatus === "active"
                ? "Search in-progress tasks..."
                : config.lockedStatus === "completed"
                    ? "Search completed tasks..."
                    : "Search all missions...";
    }
}

// ==========================================
// HEADER, PROFILE & SETTINGS ACCOUNT INFO
// ==========================================

function populateUserIdentity(user) {
    currentUser = user;
    const name = user?.name || "NEXUS USER";
    const email = user?.email || "Personal workspace";
    const initial = name.charAt(0).toUpperCase();

    $("sidebar-user-name").textContent = name.toUpperCase();
    $("sidebar-user-email").textContent = email;
    $("profile-avatar").textContent = initial;

    $("current-date").textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    if (activeRoute === "overview") {
        $("page-title").textContent = getGreeting();
    }

    renderSettingsAccountInfo();
}

function renderSettingsAccountInfo() {
    if (!currentUser) return;
    $("settings-avatar").textContent = (currentUser.name || "N").charAt(0).toUpperCase();
    $("settings-user-name").textContent = currentUser.name || "NEXUS USER";
    $("settings-user-email").textContent = currentUser.email || "—";
    $("settings-user-id").textContent = currentUser.id != null ? `#NX-${currentUser.id}` : "—";
    $("settings-task-count").textContent = String(tasks.length);
}

// ==========================================
// STATE PANEL & SAFE TASK CARD BUILDER
// ==========================================

function createStatePanel({ eyebrow, title, message, symbol = "N", isError = false, actions = [], footer = "" }) {
    const wrapper = document.createElement("div");
    wrapper.className = `nexus-empty-state${isError ? " state-error" : ""}`;

    const reactor = document.createElement("div");
    reactor.className = "empty-reactor";
    reactor.setAttribute("aria-hidden", "true");

    const ringOne = document.createElement("div");
    ringOne.className = "empty-reactor-ring ring-one";

    const ringTwo = document.createElement("div");
    ringTwo.className = "empty-reactor-ring ring-two";

    const core = document.createElement("div");
    core.className = "empty-reactor-core";
    core.textContent = symbol;

    reactor.append(ringOne, ringTwo, core);

    const eyebrowEl = document.createElement("span");
    eyebrowEl.className = "empty-eyebrow";
    eyebrowEl.textContent = eyebrow;

    const headingEl = document.createElement("h3");
    headingEl.textContent = title;

    const messageEl = document.createElement("p");
    messageEl.textContent = message;

    wrapper.append(reactor, eyebrowEl, headingEl, messageEl);

    if (actions.length) {
        const actionsContainer = document.createElement("div");
        actionsContainer.className = "empty-state-actions";

        actions.forEach(({ label, className = "mission-launch-button", onClick }) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = className;
            btn.textContent = label;
            btn.addEventListener("click", onClick);
            actionsContainer.append(btn);
        });

        wrapper.append(actionsContainer);
    }

    if (footer) {
        const footerEl = document.createElement("span");
        footerEl.className = "empty-footer";
        footerEl.textContent = footer;
        wrapper.append(footerEl);
    }

    return wrapper;
}

function createTaskCard(task) {
    const prioritySlug = String(task.priority || "Medium").toLowerCase();
    const categorySlug = String(task.category || "Personal").toLowerCase();
    const dueState = getDueState(task.due_date, task.completed);

    const card = document.createElement("article");
    card.className = `task-card priority-${prioritySlug}-card${task.completed ? " completed" : ""}`;
    card.dataset.taskId = String(task.id);

    const checkbox = document.createElement("button");
    checkbox.className = "task-check";
    checkbox.type = "button";
    checkbox.textContent = task.completed ? "✓" : "";
    checkbox.title = task.completed ? "Mark as active" : "Complete task";
    checkbox.setAttribute("aria-label", `${checkbox.title}: ${task.title}`);
    checkbox.setAttribute("aria-pressed", String(Boolean(task.completed)));
    checkbox.addEventListener("click", () => toggleTaskCompletion(task, checkbox));

    const content = document.createElement("div");
    content.className = "task-content";

    const titleRow = document.createElement("div");
    titleRow.className = "task-title-row";

    const title = document.createElement("h3");
    title.className = "task-title";
    title.textContent = task.title;
    titleRow.append(title);

    if (task.completed) {
        const badge = document.createElement("span");
        badge.className = "task-status-badge";
        badge.textContent = "Done";
        titleRow.append(badge);
    }

    const description = document.createElement("p");
    description.className = "task-description";
    description.textContent = task.description || "No description provided.";

    const metadata = document.createElement("div");
    metadata.className = "task-metadata";

    const category = document.createElement("span");
    category.className = `task-category ${categorySlug}`;
    category.textContent = task.category || "Personal";

    const priority = document.createElement("span");
    priority.className = `task-priority ${prioritySlug}`;
    priority.textContent = `${task.priority || "Medium"} Priority`;

    const dueDate = document.createElement("span");
    dueDate.className = `task-due-date${dueState ? ` ${dueState}` : ""}`;
    const duePrefix = dueState === "overdue"
        ? "OVERDUE · "
        : dueState === "today"
            ? "TODAY · "
            : "◷ ";
    dueDate.textContent = `${duePrefix}${formatDate(task.due_date)}`;

    metadata.append(category, priority, dueDate);
    content.append(titleRow, description, metadata);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "✎";
    editButton.title = "Edit task";
    editButton.setAttribute("aria-label", `Edit task: ${task.title}`);
    editButton.addEventListener("click", () => openEditModal(task));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-action";
    deleteButton.textContent = "×";
    deleteButton.title = "Delete task";
    deleteButton.setAttribute("aria-label", `Delete task: ${task.title}`);
    deleteButton.addEventListener("click", () => handleDeleteRequest(task));

    actions.append(editButton, deleteButton);
    card.append(checkbox, content, actions);

    return card;
}

// ==========================================
// DATA LOADING
// ==========================================

async function initializeDashboard() {
    if (!token) return;

    loadState = "loading";
    renderAll();

    try {
        const user = await apiRequest("/api/auth/me");
        sessionStorage.setItem("nexus_user", JSON.stringify(user));
        populateUserIdentity(user);
        addSessionLog(`Authenticated as ${user.email}.`, "system");

        await loadTasks({ logLoad: true });
    } catch (error) {
        if (error.message !== "Session expired. Please sign in again.") {
            loadState = "error";
            loadErrorMessage = error.message;
            addSessionLog(`Initialization failed: ${error.message}`, "error");
            renderAll();
        }
    }
}

async function loadTasks({ logLoad = false } = {}) {
    try {
        const data = await apiRequest("/api/tasks/");
        tasks = Array.isArray(data) ? data : [];
        loadState = "ready";
        loadErrorMessage = "";
        updateLastSyncLabel();
        renderAll();

        if (logLoad) {
            addSessionLog(`Loaded ${tasks.length} task(s) from API.`, "system");
        }
    } catch (error) {
        if (error.message === "Session expired. Please sign in again.") return;

        loadState = "error";
        loadErrorMessage = error.message;
        addSessionLog(`Failed to fetch tasks: ${error.message}`, "error");
        renderAll();
    }
}

// ==========================================
// STATISTICS, TELEMETRY & RENDERERS
// ==========================================

function updateProgressRing() {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const percentage = total ? Math.round((completed / total) * 100) : 0;
    const accent = THEME_ACCENT_HEX[prefs.theme] || "#52e8ff";

    const circle = $("progress-circle");
    if (circle) {
        circle.style.background = `conic-gradient(${accent} ${percentage * 3.6}deg, #1d2a42 0deg)`;
    }
}

function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const percentage = total ? Math.round((completed / total) * 100) : 0;

    // Overview stat cards
    $("total-tasks").textContent = total;
    $("pending-tasks").textContent = pending;
    $("completed-tasks").textContent = completed;
    $("completion-rate").textContent = `${percentage}%`;

    // Telemetry bars
    $("live-total").textContent = total;
    $("live-completed").textContent = completed;
    $("live-pending").textContent = pending;
    $("live-efficiency").textContent = `${percentage}%`;

    $("bar-total").style.width = `${total > 0 ? 100 : 0}%`;
    $("bar-completed").style.width = `${percentage}%`;
    $("bar-pending").style.width = `${total > 0 ? Math.round((pending / total) * 100) : 0}%`;
    $("bar-efficiency").style.width = `${percentage}%`;

    // Sidebar badge counts (always synchronized from canonical tasks array)
    const workCount = tasks.filter((t) => t.category === "Work").length;
    const personalCount = tasks.filter((t) => t.category === "Personal").length;
    const studyCount = tasks.filter((t) => t.category === "Study").length;

    $("all-count").textContent = total;
    $("active-count").textContent = pending;
    $("completed-count").textContent = completed;
    $("work-count").textContent = workCount;
    $("personal-count").textContent = personalCount;
    $("study-count").textContent = studyCount;

    // Overview intelligence summary
    $("panel-progress").textContent = `${percentage}%`;
    updateProgressRing();

    $("progress-description").textContent = total
        ? `${completed} of ${total} mission(s) completed.`
        : "Your progress starts with one task.";

    $("high-priority-count").textContent =
        tasks.filter((t) => t.priority === "High" && !t.completed).length;
    $("medium-priority-count").textContent =
        tasks.filter((t) => t.priority === "Medium" && !t.completed).length;
    $("low-priority-count").textContent =
        tasks.filter((t) => t.priority === "Low" && !t.completed).length;

    // Overview category distribution bars
    $("cat-pct-work").textContent = workCount;
    $("cat-pct-personal").textContent = personalCount;
    $("cat-pct-study").textContent = studyCount;

    $("cat-bar-work").style.width = `${total ? Math.round((workCount / total) * 100) : 0}%`;
    $("cat-bar-personal").style.width = `${total ? Math.round((personalCount / total) * 100) : 0}%`;
    $("cat-bar-study").style.width = `${total ? Math.round((studyCount / total) * 100) : 0}%`;

    // Settings synced count
    $("settings-task-count").textContent = String(total);
}

function renderOverviewRecentTasks() {
    recentTaskList.replaceChildren();

    if (loadState === "loading") {
        recentTaskList.append(
            createStatePanel({
                eyebrow: "NEXUS SYSTEM / SYNCING",
                title: "Loading recent missions...",
                message: "Connecting to the API and fetching your latest tasks.",
                symbol: "◌"
            })
        );
        return;
    }

    if (loadState === "error") {
        recentTaskList.append(
            createStatePanel({
                eyebrow: "NEXUS SYSTEM / CONNECTION ERROR",
                title: "Unable to load tasks",
                message: loadErrorMessage,
                symbol: "!",
                isError: true,
                actions: [
                    { label: "RETRY CONNECTION", onClick: () => initializeDashboard() }
                ]
            })
        );
        return;
    }

    if (!tasks.length) {
        recentTaskList.append(
            createStatePanel({
                eyebrow: "NEXUS SYSTEM / AWAITING INPUT",
                title: "No missions yet.",
                message: "Create your first task to start tracking live telemetry and productivity.",
                symbol: "N",
                actions: [
                    { label: "+ CREATE FIRST TASK", onClick: openCreateModal }
                ]
            })
        );
        return;
    }

    // Show the 5 most recently created tasks from the canonical tasks array
    const recent = [...tasks]
        .sort((a, b) => {
            const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
            const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
            return timeB - timeA || (b.id || 0) - (a.id || 0);
        })
        .slice(0, 5);

    recent.forEach((task) => {
        recentTaskList.append(createTaskCard(task));
    });
}

function getScopedTasksForRoute(config) {
    return tasks.filter((task) => {
        if (config.lockedStatus === "active" && task.completed) return false;
        if (config.lockedStatus === "completed" && !task.completed) return false;
        if (config.lockedCategory && task.category !== config.lockedCategory) return false;
        return true;
    });
}

function getVisibleTasksForActiveRoute() {
    const config = ROUTES[activeRoute];
    const query = searchQuery.toLowerCase();

    return getScopedTasksForRoute(config).filter((task) => {
        const effectiveStatus = config.lockedStatus || statusFilter;
        const effectiveCategory = config.lockedCategory || categoryFilter;

        const matchesStatus =
            effectiveStatus === "all" ||
            (effectiveStatus === "active" && !task.completed) ||
            (effectiveStatus === "completed" && task.completed);

        const matchesCategory =
            effectiveCategory === "all" || task.category === effectiveCategory;

        const matchesPriority =
            priorityFilter === "all" || task.priority === priorityFilter;

        const matchesSearch =
            !query ||
            task.title.toLowerCase().includes(query) ||
            (task.description || "").toLowerCase().includes(query) ||
            (task.category || "").toLowerCase().includes(query);

        return matchesStatus && matchesCategory && matchesPriority && matchesSearch;
    });
}

function resetTaskViewFilters() {
    const config = ROUTES[activeRoute];
    statusFilter = config.lockedStatus || "all";
    categoryFilter = config.lockedCategory || "all";
    priorityFilter = "all";
    searchQuery = "";

    $("task-search").value = "";
    $("priority-filter").value = "all";
    $("category-filter").value = categoryFilter;

    configureTaskToolbarForRoute(config);
    renderTaskView();
}

function renderTaskView() {
    const config = ROUTES[activeRoute];
    if (!config || config.viewId !== "view-tasks") return;

    // Update view-specific summary bar from canonical tasks
    const scopedTasks = getScopedTasksForRoute(config);
    const scopedCompleted = scopedTasks.filter((t) => t.completed).length;
    const scopedActive = scopedTasks.length - scopedCompleted;
    const scopedPct = scopedTasks.length
        ? Math.round((scopedCompleted / scopedTasks.length) * 100)
        : 0;

    const visibleTasks = getVisibleTasksForActiveRoute();

    $("view-shown-count").textContent = String(visibleTasks.length);
    $("view-active-count").textContent = String(scopedActive);
    $("view-completed-count").textContent = String(scopedCompleted);
    $("view-progress-pct").textContent = `${scopedPct}%`;
    $("view-progress-bar").style.width = `${scopedPct}%`;

    taskList.replaceChildren();

    if (loadState === "loading") {
        taskList.append(
            createStatePanel({
                eyebrow: "NEXUS SYSTEM / SYNCING",
                title: "Loading missions...",
                message: "Fetching tasks securely from your account.",
                symbol: "◌"
            })
        );
        return;
    }

    if (loadState === "error") {
        taskList.append(
            createStatePanel({
                eyebrow: "NEXUS SYSTEM / API ERROR",
                title: "Could not load tasks",
                message: loadErrorMessage,
                symbol: "!",
                isError: true,
                actions: [
                    { label: "RETRY SYNC", onClick: () => loadTasks({ logLoad: true }) }
                ]
            })
        );
        return;
    }

    if (!visibleTasks.length) {
        const hasActiveFilter =
            Boolean(searchQuery) ||
            priorityFilter !== "all" ||
            (!config.lockedStatus && statusFilter !== "all") ||
            (!config.lockedCategory && categoryFilter !== "all");

        if (hasActiveFilter) {
            taskList.append(
                createStatePanel({
                    eyebrow: "NEXUS SYSTEM / NO MATCHES",
                    title: searchQuery ? "No matching missions." : "No tasks match these filters.",
                    message: searchQuery
                        ? `No tasks matched "${searchQuery}" in this view.`
                        : "Try clearing one of your filters or create a new task.",
                    symbol: "⌕",
                    actions: [
                        { label: "RESET FILTERS", className: "secondary-button", onClick: resetTaskViewFilters },
                        { label: "+ NEW TASK", onClick: openCreateModal }
                    ]
                })
            );
            return;
        }

        const viewEmptyCopy = {
            tasks: {
                title: "Your workspace is empty.",
                message: "Create your first task and start executing your day."
            },
            "in-progress": {
                title: "All clear — nothing in progress.",
                message: "You have no pending tasks right now. Great momentum!"
            },
            completed: {
                title: "No completed tasks yet.",
                message: "Complete an active mission and it will be archived here."
            },
            "category/work": {
                title: "No Work tasks yet.",
                message: "Add a professional mission to organize your work queue."
            },
            "category/personal": {
                title: "No Personal tasks yet.",
                message: "Add a personal priority or daily routine here."
            },
            "category/study": {
                title: "No Study tasks yet.",
                message: "Add coursework, reading or research goals to start learning."
            }
        }[activeRoute] || {
            title: "No tasks here yet.",
            message: "Create a new mission to get started."
        };

        taskList.append(
            createStatePanel({
                eyebrow: config.eyebrow,
                title: viewEmptyCopy.title,
                message: viewEmptyCopy.message,
                symbol: activeRoute === "completed" ? "✓" : "N",
                actions: activeRoute === "completed"
                    ? [{ label: "VIEW IN PROGRESS →", onClick: () => navigateTo("in-progress") }]
                    : [
                        {
                            label: config.lockedCategory
                                ? `+ NEW ${config.lockedCategory.toUpperCase()} TASK`
                                : "+ NEW TASK",
                            onClick: openCreateModal
                        }
                    ]
            })
        );
        return;
    }

    visibleTasks.forEach((task) => {
        taskList.append(createTaskCard(task));
    });
}

function renderAll() {
    updateStatistics();
    renderOverviewRecentTasks();
    renderTaskView();
    renderSettingsAccountInfo();
}

// ==========================================
// MOBILE SIDEBAR
// ==========================================

function closeMobileSidebar() {
    sidebar.classList.remove("open");
    sidebarBackdrop.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
}

function toggleMobileSidebar() {
    const isOpen = sidebar.classList.toggle("open");
    sidebarBackdrop.classList.toggle("open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
}

// ==========================================
// TASK MODAL (CREATE / EDIT)
// ==========================================

function openCreateModal() {
    editingTaskId = null;
    taskForm.reset();

    const routeConfig = ROUTES[activeRoute];
    const defaultCat = routeConfig?.lockedCategory || prefs.defaultCategory || "Personal";
    const defaultPrio = priorityFilter !== "all" ? priorityFilter : (prefs.defaultPriority || "Medium");

    $("edit-task-id").value = "";
    $("task-category").value = defaultCat;
    $("task-priority").value = defaultPrio;
    $("modal-title").textContent = "Create New Task";
    $("save-task-button").textContent = "SAVE TASK ↗";

    showFormMessage("");
    taskModal.classList.add("open");
    $("task-title").focus();
}

function openEditModal(task) {
    editingTaskId = task.id;

    $("edit-task-id").value = String(task.id);
    $("task-title").value = task.title;
    $("task-description").value = task.description || "";
    $("task-category").value = task.category || "Personal";
    $("task-priority").value = task.priority || "Medium";
    $("task-due-date").value = task.due_date || "";

    $("modal-title").textContent = "Edit Mission";
    $("save-task-button").textContent = "UPDATE TASK ↗";

    showFormMessage("");
    taskModal.classList.add("open");
    $("task-title").focus();
}

function closeModal() {
    taskModal.classList.remove("open");
    taskForm.reset();
    editingTaskId = null;
    showFormMessage("");
}

taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = $("task-title").value.trim();
    if (!title) {
        showFormMessage("Please enter a task title.", true);
        $("task-title").focus();
        return;
    }

    const payload = {
        title,
        description: $("task-description").value.trim() || null,
        category: $("task-category").value,
        priority: $("task-priority").value,
        due_date: $("task-due-date").value || null
    };

    const isEditing = editingTaskId !== null;
    const targetId = editingTaskId;
    const button = $("save-task-button");

    button.disabled = true;
    button.textContent = "SAVING...";
    showFormMessage("");

    try {
        if (isEditing) {
            await apiRequest(`/api/tasks/${targetId}`, {
                method: "PATCH",
                body: JSON.stringify(payload)
            });
            addSessionLog(`Updated task "${title}".`);
            showToast("Task updated successfully.", "success");
        } else {
            await apiRequest("/api/tasks/", {
                method: "POST",
                body: JSON.stringify(payload)
            });
            addSessionLog(`Created task "${title}".`);
            showToast("New mission created.", "success");
        }

        closeModal();
        await loadTasks();
    } catch (error) {
        showFormMessage(error.message, true);
        addSessionLog(`Save failed: ${error.message}`, "error");
    } finally {
        button.disabled = false;
        button.textContent = isEditing ? "UPDATE TASK ↗" : "SAVE TASK ↗";
    }
});

// ==========================================
// TASK ACTIONS (COMPLETE / DELETE)
// ==========================================

async function toggleTaskCompletion(task, checkboxButton) {
    checkboxButton.disabled = true;
    const nextState = !task.completed;

    try {
        await apiRequest(`/api/tasks/${task.id}`, {
            method: "PATCH",
            body: JSON.stringify({ completed: nextState })
        });
        addSessionLog(
            nextState
                ? `Completed task "${task.title}".`
                : `Reopened task "${task.title}".`
        );
        showToast(nextState ? "Mission completed!" : "Mission moved to active.", "success");
        await loadTasks();
    } catch (error) {
        showToast(error.message, "error");
        addSessionLog(`Status update failed: ${error.message}`, "error");
    } finally {
        checkboxButton.disabled = false;
    }
}

function handleDeleteRequest(task) {
    if (!prefs.confirmDelete) {
        executeDeleteTask(task);
        return;
    }
    pendingDeleteTask = task;
    $("confirm-message").textContent =
        `Are you sure you want to permanently delete "${task.title}"?`;
    confirmModal.classList.add("open");
    $("accept-confirm").focus();
}

function closeConfirmDelete() {
    confirmModal.classList.remove("open");
    pendingDeleteTask = null;
}

async function executeDeleteTask(target) {
    const confirmBtn = $("accept-confirm");
    confirmBtn.disabled = true;
    confirmBtn.textContent = "DELETING...";

    try {
        await apiRequest(`/api/tasks/${target.id}`, {
            method: "DELETE"
        });
        addSessionLog(`Deleted task "${target.title}".`);
        showToast("Task removed.", "success");
        closeConfirmDelete();
        await loadTasks();
    } catch (error) {
        showToast(error.message, "error");
        addSessionLog(`Delete failed: ${error.message}`, "error");
    } finally {
        confirmBtn.disabled = false;
        confirmBtn.textContent = "DELETE TASK";
    }
}

// ==========================================
// NAVIGATION & CONTROL EVENT BINDINGS
// ==========================================

document.querySelectorAll("[data-route]").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        navigateTo(link.dataset.route);
    });
});

document.querySelectorAll("[data-route-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        navigateTo(link.dataset.routeLink);
    });
});

window.addEventListener("hashchange", () => {
    const targetRoute = parseRouteFromHash();
    navigateTo(targetRoute, { pushHistory: false });
});

// Task toolbar controls
document.querySelectorAll(".task-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
        statusFilter = tab.dataset.filter;
        configureTaskToolbarForRoute(ROUTES[activeRoute]);
        renderTaskView();
    });
});

$("category-filter").addEventListener("change", (event) => {
    categoryFilter = event.target.value;
    renderTaskView();
});

$("priority-filter").addEventListener("change", (event) => {
    priorityFilter = event.target.value;
    renderTaskView();
});

$("task-search").addEventListener("input", (event) => {
    searchQuery = event.target.value.trim();
    renderTaskView();
});

// Buttons & modals
$("overview-new-task-btn")?.addEventListener("click", openCreateModal);
$("add-task-button")?.addEventListener("click", openCreateModal);
$("close-modal").addEventListener("click", closeModal);
$("cancel-task").addEventListener("click", closeModal);

$("close-confirm").addEventListener("click", closeConfirmDelete);
$("cancel-confirm").addEventListener("click", closeConfirmDelete);
$("accept-confirm").addEventListener("click", () => {
    if (pendingDeleteTask) executeDeleteTask(pendingDeleteTask);
});

$("clear-log-button")?.addEventListener("click", clearSessionLog);

taskModal.addEventListener("click", (event) => {
    if (event.target === taskModal) closeModal();
});

confirmModal.addEventListener("click", (event) => {
    if (event.target === confirmModal) closeConfirmDelete();
});

function handleLogout() {
    addSessionLog("Signing out...", "system");
    redirectToLogin();
}

$("logout-button").addEventListener("click", handleLogout);
$("settings-logout-button")?.addEventListener("click", handleLogout);

menuButton.addEventListener("click", toggleMobileSidebar);
sidebarBackdrop.addEventListener("click", closeMobileSidebar);

document.addEventListener("keydown", (event) => {
    // Ctrl + K / Cmd + K → jump to task search (switches to All Tasks if needed)
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (ROUTES[activeRoute].viewId !== "view-tasks") {
            navigateTo("tasks");
        }
        const searchInput = $("task-search");
        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
        return;
    }

    // Escape → close open modal or mobile sidebar
    if (event.key === "Escape") {
        if (confirmModal.classList.contains("open")) {
            closeConfirmDelete();
        } else if (taskModal.classList.contains("open")) {
            closeModal();
        } else if (sidebar.classList.contains("open")) {
            closeMobileSidebar();
        }
    }
});

// ==========================================
// STARTUP
// ==========================================

applyPreferences();
bindSettingsControls();
updateLiveClock();
setInterval(updateLiveClock, 1000);
addSessionLog("Session event monitor initialized.", "system");

// Activate initial route from URL hash (defaults to #overview)
navigateTo(parseRouteFromHash(), { pushHistory: false });
initializeDashboard();
