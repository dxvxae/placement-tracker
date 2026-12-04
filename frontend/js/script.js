
// =================================
// 1. PAGE INFORMATION
// =================================

const pages = {
    
    dashboard: {
        title: "Dashboard",
        description: "Overview of your placement activities",
        content: `
            <!-- Summary Cards -->
            <div class="dashboard-cards">

                <div class="stat-card">
                    <p>Total Applications</p>
                    <h2 id="total-applications">—</h2>
                    <span>Applications tracked</span>
                </div>

                <div class="stat-card">
                    <p>Selected</p>
                    <h2 id="selected-applications">—</h2>
                    <span>Successful outcomes</span>
                </div>

                <div class="stat-card">
                    <p>Interviews</p>
                    <h2 id="interviews-scheduled">—</h2>
                    <span>Scheduled interviews</span>
                </div>

                <div class="stat-card">
                    <p>Awaiting Response</p>
                    <h2 id="awaiting-response">—</h2>
                    <span>Pending applications</span>
                </div>

            </div>


            <!-- Dashboard Lower Section -->
            <div class="dashboard-sections">

                <!-- Recent Applications -->
                <div class="dashboard-panel">

                    <h2>Recent Applications</h2>
                    
                    <div id="recent-applications-list">
                        <p class="dashboard-note">Loading applications...</p>
                    </div>

                </div>


                <!-- Upcoming Events -->
                <div class="dashboard-panel">

                    <h2>Upcoming Events</h2>

                    <div id="dashboard-upcoming-events">
                        <p class="dashboard-note">Loading upcoming events...</p>
                    </div>

                </div>

            </div>
        `
    },

    applications: {
        title: "My Applications",
        description: "View and manage all your job applications",
        content: `
            <div class="dashboard-panel">
                <h2>My Applications</h2>
                <p>View and track all your placement applications.</p>

                <div class="application-filters">

                    <input
                        type="text"
                        id="search-applications"
                        placeholder="Search company or job role..."
                    >

                    <select id="filter-status">
                        <option value="">All Statuses</option>
                        <option value="Applied">Applied</option>
                        <option value="Assessment">Assessment</option>
                        <option value="Interview">Interview</option>
                        <option value="Selected">Selected</option>
                        <option value="Rejected">Rejected</option>
                        <option value="On Hold">On Hold</option>
                    </select>

                </div>

                <div id="applications-list">
                    <p>Loading applications...</p>
                </div>
            </div>
        `
    },

    "add-application": {
        title: "Add Application",
        description: "Record a new placement application",
        content: `
            <div class="dashboard-panel">
                <h2>Add a New Application</h2>
                <p>Enter the details of your placement application.</p>

                <form id="application-form">

                    <div class="form-group">
                        <label for="company_name">Company Name *</label>
                        <input type="text" id="company_name" required>
                    </div>

                    <div class="form-group">
                        <label for="job_role">Job Role *</label>
                        <input type="text" id="job_role" required>
                    </div>

                    <div class="form-group">
                        <label for="application_date">Application Date *</label>
                        <input type="date" id="application_date" required>
                    </div>

                    <div class="form-group">
                        <label for="status">Application Status *</label>
                        <select id="status" required>
                            <option value="">Select Status</option>
                            <option value="Applied">Applied</option>
                            <option value="Assessment">Assessment</option>
                            <option value="Interview">Interview</option>
                            <option value="Selected">Selected</option>
                            <option value="Rejected">Rejected</option>
                            <option value="On Hold">On Hold</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="assessment_date">Assessment Date</label>
                        <input type="date" id="assessment_date">
                    </div>

                    <div class="form-group">
                        <label for="interview_date">Interview Date</label>
                        <input type="date" id="interview_date">
                    </div>

                    <div class="form-group">
                        <label for="job_description">Job Description</label>
                        <textarea id="job_description"></textarea>
                    </div>

                    <div class="form-group">
                        <label for="notes">Notes</label>
                        <textarea id="notes"></textarea>
                    </div>

                    <button type="submit">Save Application</button>

                    <p id="form-message"></p>

                </form>
            </div>
        `
    },

    schedule: {
        title: "Interview Schedule",
        description: "Keep track of upcoming assessments and interviews",
        content: `
            <div class="schedule-container">
                <h2>Upcoming Assessments & Interviews</h2>
                <div id="schedule-list">
                    <p>Loading schedule...</p>
                </div>
            </div>
        `
    },

    analytics: {
        title: "Analytics",
        description: "Understand your placement progress",
        content: `
            <div class="analytics-container">

                <h2>Placement Analytics</h2>
                <p>Track your application progress and outcomes.</p>

                <div class="analytics-summary">
                    <div class="stat-card">
                        <h3>Total Applications</h3>
                        <p id="analytics-total">0</p>
                    </div>

                    <div class="stat-card">
                        <h3>Selected</h3>
                        <p id="analytics-selected">0</p>
                    </div>

                    <div class="stat-card">
                        <h3>Rejected</h3>
                        <p id="analytics-rejected">0</p>
                    </div>

                    <div class="stat-card">
                        <h3>Selection Rate</h3>
                        <p id="analytics-rate">0%</p>
                    </div>
                </div>

                <div class="analytics-status">
                    <h3>Applications by Status</h3>
                    <div id="analytics-status-list">
                        Loading analytics...
                    </div>
                </div>

            </div>
        `
    }

};


async function loadApplications() {

    const container = document.getElementById("applications-list");

    if (!container) return;

    try {

        const search = document.getElementById("search-applications").value;

        const status = document.getElementById("filter-status").value;

        const params = new URLSearchParams();

        if (search) {
            params.append("search", search);
        }

        if (status) {
            params.append("status", status);
        }

        const response = await fetch(
            `http://127.0.0.1:5000/api/applications?${params.toString()}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load applications.");
        }

        if (result.applications.length === 0) {
            container.innerHTML = `
                <p>No applications found. Add your first application!</p>
            `;
            return;
        }

        container.innerHTML = result.applications.map(application => `
            <div class="application-item">
                <div>
                    <h3>${escapeHTML(application.company_name)}</h3>
                    <p>${escapeHTML(application.job_role)}</p>
                    <p>Applied: ${escapeHTML(application.application_date)}</p>
                </div>

                <span class="status">
                    ${escapeHTML(application.status)}
                </span>

                <div class="application-actions">
                    <button type="button" class="edit-btn"
                        data-id="${application.id}">
                        Edit
                    </button>
                    <button type="button" class="delete-btn"
                        data-id="${application.id}">
                        Delete
                    </button>
                </div>
            </div>
        `).join("");

        container.querySelectorAll(".edit-btn").forEach(button => {
            button.addEventListener("click", () => {
                editApplication(button.dataset.id);
            });
        });
        container.querySelectorAll(".delete-btn").forEach(button => {
            button.addEventListener("click", () => {
                deleteApplication(button.dataset.id);
            });
        });

        

    } catch (error) {

        container.innerHTML = `
            <p>${escapeHTML(error.message)}</p>
        `;

    }
}

function setupApplicationFilters() {

    const searchInput = document.getElementById("search-applications");
    const statusFilter = document.getElementById("filter-status");

    if (!searchInput || !statusFilter) return;

    searchInput.addEventListener("input", loadApplications);
    statusFilter.addEventListener("change", loadApplications);
}

async function editApplication(id) {

    const container = document.getElementById("applications-list");

    try {

        const response = await fetch(
            `http://127.0.0.1:5000/api/applications/${id}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to retrieve application.");
        }

        const application = result.application || result;

        container.innerHTML = `
            <h3>Edit Application</h3>

            <form id="edit-application-form">

                <label>Company Name</label>
                <input type="text" id="edit-company"
                    value="${escapeHTML(application.company_name)}" required>

                <label>Job Role</label>
                <input type="text" id="edit-role"
                    value="${escapeHTML(application.job_role)}" required>

                <label>Application Date</label>
                <input type="date" id="edit-date"
                    value="${escapeHTML(application.application_date)}" required>

                <label>Status</label>
                <select id="edit-status" required>
                    ${["Applied", "Assessment", "Interview", "Selected", "Rejected", "On Hold"]
                        .map(status => `
                            <option value="${status}"
                                ${application.status === status ? "selected" : ""}>
                                ${status}
                            </option>
                        `).join("")}
                </select>

                <label>Assessment Date</label>
                <input type="date" id="edit-assessment"
                    value="${escapeHTML(application.assessment_date)}">

                <label>Interview Date</label>
                <input type="date" id="edit-interview"
                    value="${escapeHTML(application.interview_date)}">

                <label>Job Description</label>
                <textarea id="edit-description">${escapeHTML(application.job_description)}</textarea>

                <label>Notes</label>
                <textarea id="edit-notes">${escapeHTML(application.notes)}</textarea>

                <button type="submit">Update Application</button>
                <button type="button" id="cancel-edit">Cancel</button>

                <p id="edit-message"></p>

            </form>
        `;

        document.getElementById("cancel-edit").addEventListener("click", loadApplications);

        document.getElementById("edit-application-form")
            .addEventListener("submit", async function(event) {

                event.preventDefault();

                const data = {
                    company_name: document.getElementById("edit-company").value,
                    job_role: document.getElementById("edit-role").value,
                    application_date: document.getElementById("edit-date").value,
                    status: document.getElementById("edit-status").value,
                    assessment_date: document.getElementById("edit-assessment").value || null,
                    interview_date: document.getElementById("edit-interview").value || null,
                    job_description: document.getElementById("edit-description").value,
                    notes: document.getElementById("edit-notes").value
                };

                const message = document.getElementById("edit-message");

                try {

                    const updateResponse = await fetch(
                        `http://127.0.0.1:5000/api/applications/${id}`,
                        {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify(data)
                        }
                    );

                    const updateResult = await updateResponse.json();

                    if (!updateResponse.ok) {
                        throw new Error(updateResult.message || "Update failed.");
                    }

                    alert("Application updated successfully!");

                    loadApplications();

                } catch (error) {

                    message.textContent = error.message;

                }

            });

    } catch (error) {

        container.innerHTML = `<p>${escapeHTML(error.message)}</p>`;

    }
}


async function deleteApplication(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {

        const response = await fetch(
            `http://127.0.0.1:5000/api/applications/${id}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete application.");
        }

        alert("Application deleted successfully!");

        loadApplications();

    } catch (error) {

        alert(error.message);

    }
}


function setupAddApplicationForm() {

    const form = document.getElementById("application-form");

    if (!form) return;

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const data = {
            company_name: document.getElementById("company_name").value,
            job_role: document.getElementById("job_role").value,
            application_date: document.getElementById("application_date").value,
            status: document.getElementById("status").value,
            assessment_date: document.getElementById("assessment_date").value || null,
            interview_date: document.getElementById("interview_date").value || null,
            job_description: document.getElementById("job_description").value,
            notes: document.getElementById("notes").value
        };

        const message = document.getElementById("form-message");
        const button = form.querySelector('button[type="submit"]');

        button.disabled = true;
        message.textContent = "Saving application...";

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/applications",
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
                throw new Error(result.message || "Unable to save application.");
            }

            message.textContent = "Application added successfully!";
            form.reset();

        } catch (error) {

            message.textContent = error.message;

        } finally {

            button.disabled = false;

        }

    });
}


async function loadSchedule() {
    const container = document.getElementById("schedule-list");

    if (!container) return;

    try {
        const response = await fetch("http://127.0.0.1:5000/api/schedule");
        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error("Unable to load schedule");
        }

        if (data.schedule.length === 0) {
            container.innerHTML = "<p>No assessments or interviews scheduled yet.</p>";
            return;
        }

        const now = new Date();
        const today =
            `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        const upcoming = data.schedule.filter(
            event => event.event_date >= today &&
                     event.event_type === "Interview"
        );

        const assessments = data.schedule.filter(
            event => event.event_date >= today &&
                     event.event_type === "Assessment"
        );

        const past = data.schedule.filter(
            event => event.event_date < today
        );

        function renderEvents(events) {
            if (events.length === 0) {
                return "<p>No events in this section.</p>";
            }

            return events.map(event => `
                <div class="schedule-card">
                    <h3>${escapeHTML(event.company_name)}</h3>
                    <p>${escapeHTML(event.job_role)}</p>
                    <p><strong>${escapeHTML(event.event_type)}</strong></p>
                    <p>${escapeHTML(event.event_date)}</p>
                </div>
            `).join("");
        }

        container.innerHTML = `
            <h3>Upcoming Events</h3>
            <div class="schedule-grid">
                ${renderEvents(upcoming)}
            </div>

            <h3>Assessments</h3>
            <div class="schedule-grid">
                ${renderEvents(assessments)}
            </div>

            <h3>Past Events</h3>
            <div class="schedule-grid">
                ${renderEvents(past)}
            </div>
        `;

    } catch (error) {
        console.error("Schedule loading error:", error);
        container.innerHTML = "<p>Unable to load schedule. Please try again.</p>";
    }
}



async function loadDashboardUpcomingEvents() {
    const container = document.getElementById("dashboard-upcoming-events");

    if (!container) return;

    try {
        const response = await fetch("http://127.0.0.1:5000/api/schedule");
        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error("Unable to load upcoming events");
        }

        const now = new Date();
        const today =
            `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        const upcoming = data.schedule
            .filter(event => event.event_date >= today)
            .sort((a, b) => a.event_date.localeCompare(b.event_date));

        if (upcoming.length === 0) {
            container.innerHTML = `
                <p class="dashboard-note">
                    No upcoming events. Your scheduled assessments and interviews will appear here.
                </p>
            `;
            return;
        }

        container.innerHTML = upcoming.slice(0, 3).map(event => `
            <div class="event-item">
                <h3>${escapeHTML(event.company_name)}</h3>
                <p>${escapeHTML(event.event_type)} - ${escapeHTML(event.job_role)}</p>
                <p>${escapeHTML(event.event_date)}</p>
            </div>
        `).join("");

    } catch (error) {
        console.error("Dashboard events error:", error);

        container.innerHTML = `
            <p class="dashboard-note">
                Unable to load upcoming events.
            </p>
        `;
    }
}


async function loadAnalytics() {

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/api/applications"
        );

        const data = await response.json();

        const applications = data.applications;

        const total = applications.length;

        const selected = applications.filter(
            app => app.status === "Selected"
        ).length;

        const rejected = applications.filter(
            app => app.status === "Rejected"
        ).length;

        const selectionRate = total > 0
            ? ((selected / total) * 100).toFixed(1)
            : 0;

        document.getElementById("analytics-total").textContent = total;

        document.getElementById("analytics-selected").textContent = selected;

        document.getElementById("analytics-rejected").textContent = rejected;

        document.getElementById("analytics-rate").textContent =
            selectionRate + "%";

        const statuses = [
            "Applied",
            "Assessment",
            "Interview",
            "Selected",
            "Rejected",
            "On Hold"
        ];

        const statusList = document.getElementById(
            "analytics-status-list"
        );

        statusList.innerHTML = statuses.map(status => {

            const count = applications.filter(
                app => app.status === status
            ).length;

            const percentage = total > 0
                ? (count / total) * 100
                : 0;

            return `
                <div class="status-item">
                    <div class="status-info">
                        <span>${status}</span>
                        <span>${count}</span>
                    </div>

                    <div class="status-bar">
                        <div class="status-fill"
                             style="width: ${percentage}%">
                        </div>
                    </div>
                </div>
            `;

        }).join("");

    } catch (error) {

        console.error("Analytics loading error:", error);

        document.getElementById("analytics-status-list").textContent =
            "Unable to load analytics.";

    }
}

// =================================
// 2. GET HTML ELEMENTS
// =================================

const pageTitle = document.getElementById("page-title");

const pageDescription = document.getElementById("page-description");

const pageContent = document.getElementById("page-content");

const navigationButtons = document.querySelectorAll(".nav-item");


// =================================
// DASHBOARD API INTEGRATION
// =================================

async function loadDashboardStats() {

    try {
        // Request dashboard statistics from Flask
        const response = await fetch(
            "http://127.0.0.1:5000/api/dashboard"
        );

        if (!response.ok) {
            throw new Error("Failed to load dashboard statistics");
        }

        // Convert response into JSON
        const result = await response.json();

        const stats = result.dashboard;

        // Update dashboard numbers
        document.getElementById("total-applications").textContent =
            stats.total_applications;

        document.getElementById("selected-applications").textContent =
            stats.selected;

        document.getElementById("interviews-scheduled").textContent =
            stats.interviews_scheduled;

        document.getElementById("awaiting-response").textContent =
            stats.awaiting_response;

    } catch (error) {

        console.error("Dashboard API Error:", error);

    }
}


// =================================
// RECENT APPLICATIONS API
// =================================

async function loadRecentApplications() {

    const container = document.getElementById(
        "recent-applications-list"
    );

    try {
        // Retrieve applications from Flask
        const response = await fetch(
            "http://127.0.0.1:5000/api/applications"
        );

        if (!response.ok) {
            throw new Error("Failed to load applications");
        }

        const result = await response.json();

        const applications = result.applications;

        // Display message if database is empty
        if (applications.length === 0) {
            container.innerHTML = `
                <p class="dashboard-note">
                    No applications yet. Your recent applications
                    will appear here.
                </p>
            `;
            return;
        }

        // Display the three newest applications
        container.innerHTML = applications
            .slice(0, 3)
            .map(application => {

                const statusClass = {
                    "Applied": "applied",
                    "Assessment": "assessment",
                    "Interview": "interview",
                    "Selected": "selected",
                    "Rejected": "rejected",
                    "On Hold": "on-hold"
                }[application.status] || "";

                return `
                    <div class="application-item">
                        <div>
                            <h3>${escapeHTML(application.company_name)}</h3>
                            <p>${escapeHTML(application.job_role)}</p>
                        </div>

                        <span class="status ${statusClass}">
                            ${escapeHTML(application.status)}
                        </span>
                    </div>
                `;
            })
            .join("");

    } catch (error) {

        console.error("Recent Applications API Error:", error);

        container.innerHTML = `
            <p class="dashboard-note">
                Unable to load recent applications.
            </p>
        `;
    }
}

// Safely display text received from the database
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}



// =================================
// 3. PAGE SWITCHING FUNCTION
// =================================

function showPage(pageName) {

    const selectedPage = pages[pageName];

    // Check whether the requested page exists
    if (!selectedPage) {
        return;
    }

    // Update the page heading
    pageTitle.textContent = selectedPage.title;

    // Update the page description
    pageDescription.textContent = selectedPage.description;

    // Display the selected page content
    pageContent.innerHTML = selectedPage.content;

    // Load real dashboard statistics
    if (pageName === "dashboard") {
        loadDashboardStats();
        loadRecentApplications();
        loadDashboardUpcomingEvents();
    }

    if (pageName === "add-application") {
        setupAddApplicationForm();
    }

    if (pageName === "applications") {
        setupApplicationFilters();
        loadApplications();
    }

    if (pageName === "schedule") {
        loadSchedule();
    }

    if (pageName === "analytics") {
        loadAnalytics();
    }

    // Update the active navigation button
    navigationButtons.forEach(button => {

        button.classList.remove("active");

        if (button.dataset.page === pageName) {
            button.classList.add("active");
        }

    });

}


// =================================
// 4. NAVIGATION CLICK EVENTS
// =================================

navigationButtons.forEach(button => {

    button.addEventListener("click", () => {

        const pageName = button.dataset.page;

        showPage(pageName);

    });

});

// Theme Management
const themeToggle = document.getElementById("theme-toggle");

const savedTheme =
    localStorage.getItem("placement-tracker-theme") || "light";

// Apply saved theme
document.documentElement.dataset.theme = savedTheme;

// Update accessibility label
function updateThemeLabel(theme) {
    if (!themeToggle) return;

    themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
}

updateThemeLabel(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const currentTheme = document.documentElement.dataset.theme;

        const newTheme =
            currentTheme === "dark" ? "light" : "dark";

        document.documentElement.dataset.theme = newTheme;

        localStorage.setItem("placement-tracker-theme", newTheme);

        updateThemeLabel(newTheme);
    });
}

// =================================
// 5. LOAD DASHBOARD BY DEFAULT
// =================================

showPage("dashboard");
