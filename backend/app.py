
from flask import Flask, jsonify, request
from flask_cors import CORS

from backend.models import initialize_database
from backend.database import get_db_connection

# Create Flask application
app = Flask(__name__)
CORS(app)

# Initialize database when application starts
initialize_database()


# Health check route
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "success",
        "message": "Placement Tracker Backend is running!",
        "database": "Connected"
    })


# API: Add a new application
@app.route("/api/applications", methods=["POST"])
def add_application():

    # Receive JSON data from the request
    data = request.get_json(silent=True)

    # Check whether JSON data was provided
    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Please provide valid JSON data."
        }), 400

    # Required fields
    required_fields = [
        "company_name",
        "job_role",
        "application_date",
        "status"
    ]

    # Check for missing fields
    missing_fields = [
        field for field in required_fields
        if not data.get(field)
    ]

    if missing_fields:
        return jsonify({
            "status": "error",
            "message": "Missing required fields.",
            "missing_fields": missing_fields
        }), 400

    # Allowed application statuses
    allowed_statuses = [
        "Applied",
        "Assessment",
        "Interview",
        "Selected",
        "Rejected",
        "On Hold"
    ]

    if data["status"] not in allowed_statuses:
        return jsonify({
            "status": "error",
            "message": "Invalid application status."
        }), 400

    # Connect to database
    connection = get_db_connection()

    try:
        cursor = connection.execute("""
            INSERT INTO applications (
                company_name,
                job_role,
                application_date,
                status,
                assessment_date,
                interview_date,
                job_description,
                notes
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data["company_name"],
            data["job_role"],
            data["application_date"],
            data["status"],
            data.get("assessment_date"),
            data.get("interview_date"),
            data.get("job_description"),
            data.get("notes")
        ))

        # Save changes
        connection.commit()

        # Get newly created application ID
        application_id = cursor.lastrowid

        return jsonify({
            "status": "success",
            "message": "Application added successfully!",
            "application_id": application_id
        }), 201

    finally:
        connection.close()



# API: Get and filter applications
@app.route("/api/applications", methods=["GET"])
def get_applications():

    connection = get_db_connection()

    try:
        # Read search and filter parameters
        search = request.args.get("search", "").strip()
        status = request.args.get("status", "").strip()

        # Base SQL query
        query = "SELECT * FROM applications WHERE 1=1"
        parameters = []

        # Search company name or job role
        if search:
            query += """
                AND (
                    company_name LIKE ?
                    OR job_role LIKE ?
                )
            """
            search_value = f"%{search}%"
            parameters.extend([search_value, search_value])

        # Filter by application status
        if status:
            allowed_statuses = [
                "Applied",
                "Assessment",
                "Interview",
                "Selected",
                "Rejected",
                "On Hold"
            ]

            if status not in allowed_statuses:
                return jsonify({
                    "status": "error",
                    "message": "Invalid application status."
                }), 400

            query += " AND status = ?"
            parameters.append(status)

        # Show newest applications first
        query += " ORDER BY id DESC"

        applications = connection.execute(
            query, parameters
        ).fetchall()

        application_list = [
            dict(application) for application in applications
        ]

        return jsonify({
            "status": "success",
            "total_applications": len(application_list),
            "applications": application_list
        }), 200

    finally:
        connection.close()


    # Connect to database
    connection = get_db_connection()

    try:
        # Retrieve all applications
        applications = connection.execute("""
            SELECT * FROM applications
            ORDER BY id DESC
        """).fetchall()

        # Convert database rows into dictionaries
        application_list = [
            dict(application) for application in applications
        ]

        return jsonify({
            "status": "success",
            "total_applications": len(application_list),
            "applications": application_list
        }), 200

    finally:
        connection.close()


# API: Get a single application by ID
@app.route("/api/applications/<int:application_id>", methods=["GET"])
def get_application(application_id):

    # Connect to database
    connection = get_db_connection()

    try:
        # Find application using its ID
        application = connection.execute("""
            SELECT * FROM applications
            WHERE id = ?
        """, (application_id,)).fetchone()

        # Check whether application exists
        if application is None:
            return jsonify({
                "status": "error",
                "message": "Application not found."
            }), 404

        # Return application details
        return jsonify({
            "status": "success",
            "application": dict(application)
        }), 200

    finally:
        connection.close()


# API: Update an existing application
@app.route("/api/applications/<int:application_id>", methods=["PUT"])
def update_application(application_id):

    # Receive updated JSON data
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "message": "Please provide valid JSON data."
        }), 400

    # Allowed application fields
    allowed_fields = [
        "company_name",
        "job_role",
        "application_date",
        "status",
        "assessment_date",
        "interview_date",
        "job_description",
        "notes"
    ]

    # Keep only fields that are allowed
    update_fields = {
        field: data[field]
        for field in allowed_fields
        if field in data
    }

    if not update_fields:
        return jsonify({
            "status": "error",
            "message": "No valid fields provided for update."
        }), 400

    # Validate required fields if supplied
    required_fields = [
        "company_name",
        "job_role",
        "application_date",
        "status"
    ]

    for field in required_fields:
        if field in update_fields and not update_fields[field]:
            return jsonify({
                "status": "error",
                "message": f"{field} cannot be empty."
            }), 400

    # Validate status if supplied
    allowed_statuses = [
        "Applied",
        "Assessment",
        "Interview",
        "Selected",
        "Rejected",
        "On Hold"
    ]

    if (
        "status" in update_fields
        and update_fields["status"] not in allowed_statuses
    ):
        return jsonify({
            "status": "error",
            "message": "Invalid application status."
        }), 400

    connection = get_db_connection()

    try:
        # Check whether application exists
        existing_application = connection.execute(
            "SELECT id FROM applications WHERE id = ?",
            (application_id,)
        ).fetchone()

        if existing_application is None:
            return jsonify({
                "status": "error",
                "message": "Application not found."
            }), 404

        # Build update query using allowed column names
        fields = list(update_fields.keys())

        set_clause = ", ".join(
            f"{field} = ?" for field in fields
        )

        values = list(update_fields.values())
        values.append(application_id)

        connection.execute(
            f"UPDATE applications SET {set_clause} WHERE id = ?",
            values
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Application updated successfully!",
            "application_id": application_id
        }), 200

    finally:
        connection.close()


# API: Delete an application
@app.route("/api/applications/<int:application_id>", methods=["DELETE"])
def delete_application(application_id):

    connection = get_db_connection()

    try:
        # Check whether application exists
        application = connection.execute(
            "SELECT id FROM applications WHERE id = ?",
            (application_id,)
        ).fetchone()

        if application is None:
            return jsonify({
                "status": "error",
                "message": "Application not found."
            }), 404

        # Delete application
        connection.execute(
            "DELETE FROM applications WHERE id = ?",
            (application_id,)
        )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Application deleted successfully!",
            "application_id": application_id
        }), 200

    finally:
        connection.close()


# API: Get dashboard statistics
@app.route("/api/dashboard", methods=["GET"])
def get_dashboard():

    connection = get_db_connection()

    try:
        # Calculate total applications
        total = connection.execute("""
            SELECT COUNT(*) FROM applications
        """).fetchone()[0]

        # Calculate selected applications
        selected = connection.execute("""
            SELECT COUNT(*) FROM applications
            WHERE status = 'Selected'
        """).fetchone()[0]

        # Calculate applications with interviews scheduled
        interviews = connection.execute("""
            SELECT COUNT(*) FROM applications
            WHERE interview_date IS NOT NULL
              AND interview_date != ''
        """).fetchone()[0]

        # Calculate applications awaiting response
        awaiting = connection.execute("""
            SELECT COUNT(*) FROM applications
            WHERE status IN ('Applied', 'On Hold')
        """).fetchone()[0]

        return jsonify({
            "status": "success",
            "dashboard": {
                "total_applications": total,
                "selected": selected,
                "interviews_scheduled": interviews,
                "awaiting_response": awaiting
            }
        }), 200

    finally:
        connection.close()


# API: Get assessment and interview schedule
@app.route("/api/schedule", methods=["GET"])
def get_schedule():

    connection = get_db_connection()

    try:

        # Retrieve applications with assessment or interview dates
        events = connection.execute("""
            SELECT
                id,
                company_name,
                job_role,
                assessment_date,
                interview_date
            FROM applications
            WHERE
                (assessment_date IS NOT NULL AND assessment_date != '')
                OR
                (interview_date IS NOT NULL AND interview_date != '')
            ORDER BY
                COALESCE(
                    NULLIF(assessment_date, ''),
                    NULLIF(interview_date, '')
                ) ASC
        """).fetchall()

        schedule = []

        for event in events:

            if event["assessment_date"]:
                schedule.append({
                    "application_id": event["id"],
                    "company_name": event["company_name"],
                    "job_role": event["job_role"],
                    "event_type": "Assessment",
                    "event_date": event["assessment_date"]
                })

            if event["interview_date"]:
                schedule.append({
                    "application_id": event["id"],
                    "company_name": event["company_name"],
                    "job_role": event["job_role"],
                    "event_type": "Interview",
                    "event_date": event["interview_date"]
                })

        schedule.sort(key=lambda event: event["event_date"])

        return jsonify({
            "status": "success",
            "total_events": len(schedule),
            "schedule": schedule
        }), 200

    finally:
        connection.close()


# Run Flask server
if __name__ == "__main__":
    app.run(debug=True)
