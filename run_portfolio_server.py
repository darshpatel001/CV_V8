#!/usr/bin/env python3
"""Loopback-only local portfolio server with JSON and PDF upload endpoints."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json
import os
import base64
import tempfile
import secrets
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "data" / "portfolio.json"
HOST = "127.0.0.1"
PORT = 8010
MAX_BODY = 2 * 1024 * 1024
MAX_RESUME_BODY = 15 * 1024 * 1024
MAX_MEDIA_BODY = 56 * 1024 * 1024
MEDIA_DIR = ROOT / 'media'
MEDIA_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm', '.svg'}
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
        if endpoint not in ("/api/portfolio", "/api/resume", "/api/media", "/api/media/delete"):
            self.send_error(404, "Unknown endpoint")
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            limit = MAX_RESUME_BODY if endpoint == "/api/resume" else (MAX_MEDIA_BODY if endpoint == "/api/media" else MAX_BODY)
            if length <= 0 or length > limit:
                self.send_error(413, "Invalid request size")
                return
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
            if endpoint == "/api/media/delete":
                relative = str(payload.get("path", ""))
                candidate = (ROOT / relative).resolve()
                if candidate.parent != MEDIA_DIR.resolve() or not candidate.is_file():
                    self.send_error(400, "Invalid media path")
                    return
                candidate.unlink()
                response = json.dumps({"ok": True, "deleted": relative}).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(response)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(response)
                return
            if endpoint == "/api/media":
                original_name = Path(str(payload.get("filename", "upload"))).name
                extension = Path(original_name).suffix.lower()
                if extension not in MEDIA_EXTENSIONS:
                    self.send_error(400, "Unsupported media extension")
                    return
                raw = base64.b64decode(payload.get("data", ""), validate=True)
                if not raw or len(raw) > 40 * 1024 * 1024:
                    self.send_error(413, "Media file must be 40 MB or smaller")
                    return
                signatures = {
                    ".jpg": raw.startswith(b"\xff\xd8\xff"),
                    ".jpeg": raw.startswith(b"\xff\xd8\xff"),
                    ".png": raw.startswith(b"\x89PNG\r\n\x1a\n"),
                    ".gif": raw.startswith((b"GIF87a", b"GIF89a")),
                    ".webp": len(raw) >= 12 and raw[:4] == b"RIFF" and raw[8:12] == b"WEBP",
                    ".mp4": len(raw) >= 12 and raw[4:8] == b"ftyp",
                    ".webm": raw.startswith(b"\x1a\x45\xdf\xa3"),
                    ".svg": raw.lstrip().startswith(b"<svg") or (raw.lstrip().startswith(b"<?xml") and b"<svg" in raw[:1000]),
                }
                if extension == ".svg":
                    svg_text = raw.decode("utf-8", errors="strict")
                    lowered = svg_text.lower().replace("http://www.w3.org/2000/svg", "")
                    forbidden = ("<script", "<foreignobject", "javascript:", "onload=", "onerror=", "http://", "https://", "xlink:href=", 'href="//')
                    if any(token in lowered for token in forbidden):
                        self.send_error(400, "SVG contains scripts, event handlers or external references")
                        return
                if not signatures.get(extension, False):
                    self.send_error(400, "File content does not match its extension")
                    return
                MEDIA_DIR.mkdir(parents=True, exist_ok=True)
                safe_name = f"{secrets.token_hex(8)}{extension}"
                destination = MEDIA_DIR / safe_name
                with destination.open("wb") as f:
                    f.write(raw)
                media_type = "video" if extension in (".mp4", ".webm") else ("svg" if extension == ".svg" else ("gif" if extension == ".gif" else "photo"))
                relative = f"media/{safe_name}"
                response = json.dumps({"ok": True, "path": relative, "type": media_type, "filename": original_name, "bytes": len(raw)}).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(response)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(response)
                print(f"[uploaded] {relative} ({len(raw)} bytes)")
                return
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
