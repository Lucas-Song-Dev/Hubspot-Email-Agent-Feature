"""Run the chat API locally for development. Usage: pip install -r requirements.txt && python local_server.py"""
import os
import sys
import socketserver

# Load .env from the api folder so ANTHROPIC_API_KEY is set before any handler runs
_api_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, _api_dir)
try:
    from dotenv import load_dotenv
    load_dotenv(os.path.join(_api_dir, ".env"))
except ImportError:
    pass  # optional: run without python-dotenv if env vars are set elsewhere

from chat import handler as ChatHandler

PORT = 3000


class LoggingHandler(ChatHandler):
    """Log each request so you can see when the backend is hit."""
    def do_OPTIONS(self):
        print(f"[API] OPTIONS {self.path}", file=sys.stderr, flush=True)
        super().do_OPTIONS()

    def do_POST(self):
        print(f"[API] POST {self.path}", file=sys.stderr, flush=True)
        super().do_POST()


class ReusableAddress(socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    with ReusableAddress(("", PORT), LoggingHandler) as httpd:
        print(f"API running at http://localhost:{PORT}", file=sys.stderr, flush=True)
        print(f"[API] PID={os.getpid()} listening on 0.0.0.0:{PORT} (you should see [API] POST when requests hit)", file=sys.stderr, flush=True)
        print("POST /api/chat for chat endpoint.")
        has_key = "ANTHROPIC_API_KEY" in os.environ and os.environ.get("ANTHROPIC_API_KEY", "").strip()
        print(f"ANTHROPIC_API_KEY loaded: {'yes' if has_key else 'no (add it to api/.env)'}")
        httpd.serve_forever()
