from backend.database import get_db_connection

#Initialize the database
def initialize_database():
    connection = get_db_connection()

    connection.execute(""" 
        CREATE TABLE IF NOT EXISTS applications(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            company_name TEXT NOT NULL,
            job_role TEXT NOT NULL,
            application_date DATE NOT NULL,
            status TEXT NOT NULL,
            assessment_date DATE,
            interview_date DATE,
            job_description TEXT,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()
    print("Applications table created successfully!")