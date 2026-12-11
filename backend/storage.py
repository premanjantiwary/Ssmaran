"""SQLite-backed JSON collection storage with WAL mode and one-time JSON import."""
import json
import os
import sqlite3
from datetime import datetime


def _connect(db_path):
    conn = sqlite3.connect(db_path, timeout=15.0)
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA synchronous=NORMAL;")
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS collections (
            name TEXT PRIMARY KEY,
            json_data TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
        """
    )
    return conn


def load_collection(db_path, name, legacy_json_path=None):
    conn = _connect(db_path)
    try:
        cur = conn.execute("SELECT json_data FROM collections WHERE name = ?", (name,))
        row = cur.fetchone()
        if row is not None:
            data = json.loads(row[0])
            return data if isinstance(data, list) else []

        # One-time import from legacy JSON file if present
        initial = []
        if legacy_json_path and os.path.exists(legacy_json_path):
            with open(legacy_json_path, "r", encoding="utf-8") as f:
                loaded = json.load(f)
                if isinstance(loaded, list):
                    initial = loaded

        conn.execute("BEGIN IMMEDIATE")
        conn.execute(
            "INSERT OR IGNORE INTO collections (name, json_data, updated_at) VALUES (?, ?, ?)",
            (name, json.dumps(initial, ensure_ascii=False), datetime.now().isoformat()),
        )
        conn.commit()
        return initial
    finally:
        conn.close()


def save_collection(db_path, name, data):
    payload = json.dumps(data if isinstance(data, list) else [], ensure_ascii=False)
    conn = _connect(db_path)
    try:
        conn.execute("BEGIN IMMEDIATE")
        conn.execute(
            """
            INSERT INTO collections (name, json_data, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(name) DO UPDATE SET
                json_data = excluded.json_data,
                updated_at = excluded.updated_at
            """,
            (name, payload, datetime.now().isoformat()),
        )
        conn.commit()
    finally:
        conn.close()
