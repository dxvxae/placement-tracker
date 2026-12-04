import sqlite3
import os

#Get the main project directory
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

#Set the database file location
DATABASE_PATH = os.path.join(
    BASE_DIR,
    "database",
    "placement_tracker.db"
)

#Create database connection
def get_db_connection():
    connection = sqlite3.connect(DATABASE_PATH)

    #Return database rows as dictionary-like objects
    connection.row_factory = sqlite3.Row

    return connection

