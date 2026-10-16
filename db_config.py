"""
db_config.py
============
Universal SQLite database path resolver.
Supports local development, production, and Vercel serverless environments.
On Vercel, automatically copies the packaged schemes_dev.db to /tmp/schemes_dev.db
so full read and write functionality works seamlessly without filesystem errors.
"""

import os
import shutil
import sqlite3
from pathlib import Path

_BASE_DIR = Path(__file__).resolve().parent
_SRC_DB_PATH = _BASE_DIR / "schemes_dev.db"


def get_db_path() -> Path:
    """
    Returns the appropriate path to schemes_dev.db.
    On Vercel / AWS Lambda, uses /tmp/schemes_dev.db (writable) with initial data copied.
    """
    is_serverless = bool(os.getenv("VERCEL") or os.environ.get("AWS_LAMBDA_FUNCTION_NAME"))
    if is_serverless:
        tmp_db = Path("/tmp/schemes_dev.db")
        if not tmp_db.exists() and _SRC_DB_PATH.exists():
            try:
                shutil.copy2(str(_SRC_DB_PATH), str(tmp_db))
            except Exception as e:
                print(f"[db_config] Warning: Failed to copy SQLite to /tmp: {e}")
        return tmp_db if tmp_db.exists() else _SRC_DB_PATH
    return _SRC_DB_PATH


def get_db_connection() -> sqlite3.Connection:
    """
    Opens a SQLite connection with Row factory.
    """
    db_path = get_db_path()
    conn = sqlite3.connect(str(db_path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn
