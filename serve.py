"""Local dev server for the Agrivision web app.

    python serve.py            # http://localhost:8000
    python serve.py --port 9000

Open the printed LAN address on a phone connected to the same Wi-Fi. Over plain HTTP the
browser blocks the live camera preview, so the app falls back to "Take photo", which opens
the phone's camera app. Deploy to an HTTPS host (GitHub Pages, Netlify) for the live preview.
"""
import argparse
import functools
import http.server
import socket
from pathlib import Path

WEB = Path(__file__).resolve().parent / "web"


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".wasm": "application/wasm",
        ".mjs": "text/javascript",
        ".js": "text/javascript",
        ".onnx": "application/octet-stream",
        ".webmanifest": "application/manifest+json",
    }

    def end_headers(self):
        # Cross-origin isolation lets ONNX Runtime use multiple WASM threads.
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def lan_ip():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
        except OSError:
            return "127.0.0.1"


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8000)
    port = ap.parse_args().port
    server = http.server.ThreadingHTTPServer(("0.0.0.0", port), functools.partial(Handler, directory=str(WEB)))
    print(f"Agrivision running:\n  This computer: http://localhost:{port}\n  Phone (same Wi-Fi): http://{lan_ip()}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
