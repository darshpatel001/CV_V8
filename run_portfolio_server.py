#!/usr/bin/env python3
"""Loopback-only local portfolio server with JSON and PDF upload endpoints."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json
import os
import base64
import tempfile
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "data" / "portfolio.json"
HOST = "127.0.0.1"
PORT = 8010
MAX_BODY = 2 * 1024 * 1024
MAX_RESUME_BODY = 15 * 1024 * 1024
RESUME_FILE = ROOT / 'files' / 'Darsh_Patel_Resume.pdf'

class PortfolioHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        if self.path.split("?", 1)[0].endswith(".json"):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
            self.send_header("Pragma", "no-cache")
        super().end_headers()

    def do_POST(self):
        endpoint = urlparse(self.path).path
        if endpoint not in ("/api/portfolio", "/api/resume"):
            self.send_error(404, "Unknown endpoint")
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            limit = MAX_RESUME_BODY if endpoint == "/api/resume" else MAX_BODY
            if length <= 0 or length > limit:
                self.send_error(413, "Invalid request size")
                return
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
            if endpoint == "/api/resume":
                encoded = payload.get("data", "")
                raw = base64.b64decode(encoded, validate=True)
                if not raw.startswith(b"%PDF-"):
                    self.send_error(400, "Uploaded file is not a valid PDF")
                    return
                RESUME_FILE.parent.mkdir(parents=True, exist_ok=True)
                fd, temp_name = tempfile.mkstemp(prefix="resume-", suffix=".pdf", dir=str(RESUME_FILE.parent))
                try:
                    with os.fdopen(fd, "wb") as f:
                        f.write(raw)
                    os.replace(temp_name, RESUME_FILE)
                finally:
                    if os.path.exists(temp_name):
                        os.unlink(temp_name)
                response = json.dumps({"ok": True, "path": "files/Darsh_Patel_Resume.pdf"}).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(response)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(response)
                print(f"[saved] files/Darsh_Patel_Resume.pdf ({len(raw)} bytes)")
                return
            if not isinstance(payload, dict) or not isinstance(payload.get("profile"), dict) \
                    or not isinstance(payload.get("about"), dict) or not isinstance(payload.get("projects"), list):
                self.send_error(400, "Portfolio JSON must contain profile, about and projects")
                return
            DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
            fd, temp_name = tempfile.mkstemp(prefix="portfolio-", suffix=".json", dir=str(DATA_FILE.parent))
            try:
                with os.fdopen(fd, "w", encoding="utf-8") as f:
                    json.dump(payload, f, ensure_ascii=False, indent=2)
                    f.write("\n")
                os.replace(temp_name, DATA_FILE)
            finally:
                if os.path.exists(temp_name):
                    os.unlink(temp_name)
            response = json.dumps({"ok": True, "saved": "data/portfolio.json", "projects": len(payload["projects"])}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(response)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(response)
            print(f"[saved] data/portfolio.json ({len(payload['projects'])} projects)")
        except json.JSONDecodeError:
            self.send_error(400, "Invalid JSON")
        except Exception as exc:
            self.send_error(500, f"Could not save portfolio: {exc}")

if __name__ == "__main__":
    print(f"Portfolio server: http://localhost:{PORT}/")
    print(f"Admin Panel:     http://localhost:{PORT}/admin-local/")
    print("Admin saves are written directly to data/portfolio.json.")
    print("Press Ctrl+C in this window to stop the server.")
    ThreadingHTTPServer((HOST, PORT), PortfolioHandler).serve_forever()
