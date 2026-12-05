
# Placement Tracker

A web-based application that helps students manage and track their placement activities in one place.

Placement Tracker allows students to maintain company application details, monitor application progress, manage interview schedules, and view placement-related analytics.

## Project Objective

The main objective of this project is to simplify the placement preparation and application tracking process by providing students with a centralized workspace.

## Features

- Dashboard with placement activity summaries
- Add, view, update, and delete job applications
- Track application status and company details
- Search and filter applications
- Manage assessment and interview schedules
- View upcoming and past events
- Placement analytics and statistics
- Light and dark theme support
- Responsive user interface

## Technologies Used

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Python
- Flask

### Database
- SQLite

### Development Tools
- Visual Studio Code

## Project Structure

```text
placement_tracker/
│
├── backend/
│   ├── app.py
│   └── database.py
│   ├── models.py
│   ├── requirements.txt
│   └── verify_database.py
│
├── database/
│   ├── placement_tracker.db
|
├── frontend/
│   ├── index.html
│   ├── css/
|   |   ├── style.css
│   ├── js
|       ├── script.js
│
├── venv/
│
└── README.md
```

## Installation and Setup

### 1. Clone or Download the Project

Download the project to your local computer and open the project folder in Visual Studio Code.

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

### 3. Activate the Virtual Environment

For Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 4. Install Flask

```bash
pip install flask
```

### 5. Run the Backend Server

```bash
python backend/app.py
```

The Flask server will start locally.

### 6. Open the Frontend

Open `frontend/index.html` in your browser using VS Code Live Server or your preferred local web server.


## API Endpoints

The Flask backend provides REST API endpoints to manage placement-related data.

|Method | Endpoint                 | Purpose                                  |
|
| GET   | `/api/applications`      | Retrieve all applications                |
| POST  | `/api/applications`      | Add a new application                    |
| GET   | `/api/applications/<id>` | Retrieve a specific application          |
| PUT   | `/api/applications/<id>` | Update an application                    |
| DELETE| `/api/applications/<id>` | Delete an application                    |
| GET   | `/api/dashboard`         | Retrieve dashboard statistics            |
| GET   | `/api/schedule`          | Retrieve assessment and interview events |

The frontend communicates with the Flask backend using JavaScript Fetch API requests.

## Conclusion

Placement Tracker provides a centralized platform for students to organize and monitor their placement activities.

By combining application management, interview scheduling, dashboard insights, and analytics, the project aims to make the placement preparation process more organized and efficient.

The project also demonstrates the practical integration of frontend technologies, Python Flask, and SQLite database management.


## Application Screenshots

### Dashboard
![Placement Tracker Dashboard](screenshots/dashboard-light-theme.png)

### Dark Theme
![Dark Theme](screenshots/dashboard.png)

### My Applications
![My Applications](screenshots/my-applications.png)

### Interview Schedule
![Interview Schedule](screenshots/interview-schedule.png)

### Analytics
![Placement Analytics](screenshots/analytics.png)


