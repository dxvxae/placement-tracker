from backend.database import get_db_connection

#connect to the database
connection = get_db_connection()

#Get the applications table structure
columns = connection.execute(
    "PRAGMA table_info(applications)"
).fetchall()

print("\nApplications table structure:\n")

for column in columns:
    print(f"Column: {column['name']} | Type: {column['type']}")

#close connection
connection.close()