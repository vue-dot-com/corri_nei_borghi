"""
serve.py — local preview of the site, like `python -m http.server`, but every answer carries
"Cache-Control: no-cache".

Why: the plain Python server sends no cache header, so the browser guesses how long each file stays
fresh from its age. Files unchanged for weeks are then reused for days, and after an edit the browser
mixes the new page with old stylesheets and components (broken layout, empty boxes). With no-cache the
browser asks for every file each time and gets a 304 when it did not change.

Used by: the "static" launch configuration in .claude/launch.json. Not deployed (tools/ is excluded
in .github/workflows/deploy-ftp.yml). Standard library only.

Usage (from the repository root):
    python tools/serve.py          # http://localhost:8919/
    python tools/serve.py 8000     # another port
"""

import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PORT = 8919


class NoCacheHandler(SimpleHTTPRequestHandler):
    """Serves the repository root and tells the browser to revalidate every file."""

    def end_headers(self):
        """Adds the no-cache header to every answer, then ends the headers."""
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def main():
    """Starts the server on the port given as first argument (default 8919)."""
    port = int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PORT
    handler = partial(NoCacheHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("", port), handler) as server:
        print(f"Preview: http://localhost:{port}/  (Ctrl+C to stop)")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
