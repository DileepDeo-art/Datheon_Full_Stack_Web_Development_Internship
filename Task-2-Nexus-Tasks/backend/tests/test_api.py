"""End-to-end API tests for NEXUS TASKS using stdlib unittest + urllib.

Runs against an isolated temporary SQLite database so the developer's
nexus_tasks.db is never modified.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
PORT = 8765
BASE_URL = f"http://127.0.0.1:{PORT}"


def request_json(
    method: str,
    path: str,
    body: dict | None = None,
    token: str | None = None,
    headers: dict | None = None
) -> tuple[int, dict | list | str | None, dict[str, str]]:
    req_headers = {"Accept": "application/json"}
    if token:
        req_headers["Authorization"] = f"Bearer {token}"
    if body is not None:
        req_headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode("utf-8")
    else:
        data = None
    if headers:
        req_headers.update(headers)

    req = urllib.request.Request(
        f"{BASE_URL}{path}",
        data=data,
        headers=req_headers,
        method=method
    )

    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            raw = resp.read().decode("utf-8")
            content_type = resp.headers.get("Content-Type", "")
            if not raw:
                parsed = None
            elif "application/json" in content_type:
                parsed = json.loads(raw)
            else:
                parsed = raw
            return resp.status, parsed, dict(resp.headers.items())
    except urllib.error.HTTPError as err:
        try:
            raw = err.read().decode("utf-8")
            content_type = err.headers.get("Content-Type", "")
            if not raw:
                parsed = None
            elif "application/json" in content_type:
                parsed = json.loads(raw)
            else:
                parsed = raw
            return err.code, parsed, dict(err.headers.items())
        finally:
            err.close()


class NexusTasksApiTests(unittest.TestCase):
    server_proc: subprocess.Popen | None = None
    temp_dir: tempfile.TemporaryDirectory | None = None

    @classmethod
    def setUpClass(cls) -> None:
        cls.temp_dir = tempfile.TemporaryDirectory()
        test_db_path = Path(cls.temp_dir.name) / "test_nexus.db"

        env = os.environ.copy()
        env["DATABASE_URL"] = f"sqlite:///{test_db_path.as_posix()}"
        env["JWT_SECRET_KEY"] = "test-secret-key-for-automated-tests-only-1234567890"
        env["CORS_ORIGINS"] = "http://localhost:5173,http://127.0.0.1:5173"

        cls.server_proc = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "main:app",
                "--host",
                "127.0.0.1",
                "--port",
                str(PORT)
            ],
            cwd=str(BACKEND_DIR),
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )

        # Wait for health endpoint to come up
        deadline = time.time() + 15
        while time.time() < deadline:
            try:
                status, payload, _ = request_json("GET", "/api/health")
                if status == 200 and payload and payload.get("status") == "ok":
                    return
            except Exception:
                time.sleep(0.2)

        cls.tearDownClass()
        raise RuntimeError("FastAPI test server failed to start in time.")

    @classmethod
    def tearDownClass(cls) -> None:
        if cls.server_proc and cls.server_proc.poll() is None:
            cls.server_proc.terminate()
            try:
                cls.server_proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                cls.server_proc.kill()
        if cls.temp_dir:
            cls.temp_dir.cleanup()

    def test_01_root_and_health(self) -> None:
        status, data, _ = request_json("GET", "/")
        self.assertEqual(status, 200)
        self.assertEqual(data["status"], "online")

        status, health, _ = request_json("GET", "/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(health["status"], "ok")
        self.assertEqual(health["database"], "connected")

    def test_02_cors_preflight(self) -> None:
        status, _, headers = request_json(
            "OPTIONS",
            "/api/auth/login",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type"
            }
        )
        self.assertEqual(status, 200)
        lower_headers = {k.lower(): v for k, v in headers.items()}
        self.assertEqual(
            lower_headers.get("access-control-allow-origin"),
            "http://localhost:5173"
        )

    def test_03_auth_validation_and_unauthenticated_access(self) -> None:
        # Missing token returns 401 (not 403)
        status, _, _ = request_json("GET", "/api/auth/me")
        self.assertEqual(status, 401)

        # Invalid token returns 401
        status, _, _ = request_json("GET", "/api/tasks/", token="invalid.jwt.token")
        self.assertEqual(status, 401)

        # Weak password rejected
        status, _, _ = request_json(
            "POST",
            "/api/auth/signup",
            {"name": "Short Pass", "email": "short@example.com", "password": "123"}
        )
        self.assertEqual(status, 422)

        # Blank name rejected
        status, _, _ = request_json(
            "POST",
            "/api/auth/signup",
            {"name": "   ", "email": "blank@example.com", "password": "StrongPassword123!"}
        )
        self.assertEqual(status, 422)

    def test_04_signup_login_duplicate_and_isolation(self) -> None:
        # User A signup (mixed case email normalized)
        status, user_a_auth, _ = request_json(
            "POST",
            "/api/auth/signup",
            {
                "name": "Alice Commander",
                "email": "Alice@Example.com",
                "password": "StrongPassword123!"
            }
        )
        self.assertEqual(status, 201)
        token_a = user_a_auth["access_token"]
        self.assertEqual(user_a_auth["user"]["email"], "alice@example.com")

        # Duplicate signup (different case) -> 409
        status, dup_err, _ = request_json(
            "POST",
            "/api/auth/signup",
            {
                "name": "Alice Duplicate",
                "email": "alice@example.com",
                "password": "StrongPassword123!"
            }
        )
        self.assertEqual(status, 409)
        self.assertIn("registered", dup_err["detail"].lower())

        # Wrong password -> 401 JSON
        status, bad_login, _ = request_json(
            "POST",
            "/api/auth/login",
            {"email": "alice@example.com", "password": "WrongPassword!"}
        )
        self.assertEqual(status, 401)
        self.assertEqual(bad_login["detail"], "Invalid email or password")

        # Valid login (case-insensitive email) -> 200
        status, login_a, _ = request_json(
            "POST",
            "/api/auth/login",
            {"email": "ALICE@example.com", "password": "StrongPassword123!"}
        )
        self.assertEqual(status, 200)
        self.assertTrue(login_a["access_token"])

        # /api/auth/me returns user A
        status, me_a, _ = request_json("GET", "/api/auth/me", token=token_a)
        self.assertEqual(status, 200)
        self.assertEqual(me_a["email"], "alice@example.com")

        # User A creates task
        status, created_task, _ = request_json(
            "POST",
            "/api/tasks/",
            {
                "title": "Launch Orbital Module",
                "description": "Verify telemetry and API routes.",
                "category": "Work",
                "priority": "High",
                "due_date": "2026-12-30"
            },
            token=token_a
        )
        self.assertEqual(status, 201)
        task_id = created_task["id"]
        self.assertFalse(created_task["completed"])

        # Invalid category rejected
        status, _, _ = request_json(
            "POST",
            "/api/tasks/",
            {"title": "Bad Cat", "category": "Invalid", "priority": "High"},
            token=token_a
        )
        self.assertEqual(status, 422)

        # User A reads, updates, completes task
        status, fetched, _ = request_json("GET", f"/api/tasks/{task_id}", token=token_a)
        self.assertEqual(status, 200)
        self.assertEqual(fetched["title"], "Launch Orbital Module")

        status, updated, _ = request_json(
            "PATCH",
            f"/api/tasks/{task_id}",
            {"title": "Launch Orbital Module v2", "completed": True},
            token=token_a
        )
        self.assertEqual(status, 200)
        self.assertEqual(updated["title"], "Launch Orbital Module v2")
        self.assertTrue(updated["completed"])

        # Setting non-nullable field to null returns 400
        status, null_err, _ = request_json(
            "PATCH",
            f"/api/tasks/{task_id}",
            {"title": None},
            token=token_a
        )
        self.assertEqual(status, 400)
        self.assertIn("null", null_err["detail"].lower())

        # Optional query filters work
        status, filtered, _ = request_json(
            "GET",
            "/api/tasks/?category=Work&priority=High&completed=true&search=Orbital",
            token=token_a
        )
        self.assertEqual(status, 200)
        self.assertEqual(len(filtered), 1)

        # User B signup & strict isolation check
        status, user_b_auth, _ = request_json(
            "POST",
            "/api/auth/signup",
            {
                "name": "Bob Operator",
                "email": "bob@example.com",
                "password": "AnotherStrongPassword123!"
            }
        )
        self.assertEqual(status, 201)
        token_b = user_b_auth["access_token"]

        status, list_b, _ = request_json("GET", "/api/tasks/", token=token_b)
        self.assertEqual(status, 200)
        self.assertEqual(list_b, [])

        # User B cannot GET, PATCH, or DELETE User A's task
        for method, body in [
            ("GET", None),
            ("PATCH", {"title": "Hijacked"}),
            ("DELETE", None)
        ]:
            status, _, _ = request_json(method, f"/api/tasks/{task_id}", body=body, token=token_b)
            self.assertEqual(status, 404)

        # User A deletes own task -> 204
        status, deleted, _ = request_json("DELETE", f"/api/tasks/{task_id}", token=token_a)
        self.assertEqual(status, 204)
        self.assertIsNone(deleted)

        # Verify task is gone
        status, _, _ = request_json("GET", f"/api/tasks/{task_id}", token=token_a)
        self.assertEqual(status, 404)


if __name__ == "__main__":
    unittest.main(verbosity=2)
