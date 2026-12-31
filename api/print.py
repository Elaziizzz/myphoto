"""Python function: ubah hasil JPG jadi PDF siap cetak dengan ukuran fisik yang pas."""
from http.server import BaseHTTPRequestHandler
from io import BytesIO

from PIL import Image

MAX_BYTES = 4 * 1024 * 1024
# ukuran piksel -> DPI: strip 600 dpi (2x6 & 4x6 inci), poster 300 dpi (6.4x8 inci)
SIZES = {(1200, 3600): 600, (2400, 3600): 600, (1920, 2400): 300}


class handler(BaseHTTPRequestHandler):
    def _send(self, code, body, ctype):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            if not 0 < length <= MAX_BYTES:
                return self._send(413, b"File terlalu besar", "text/plain")
            img = Image.open(BytesIO(self.rfile.read(length)), formats=["JPEG"])
            if img.size not in SIZES:
                return self._send(400, b"Ukuran gambar tidak dikenal", "text/plain")
            out = BytesIO()
            img.convert("RGB").save(out, "PDF", resolution=SIZES[img.size], quality=95)
            self._send(200, out.getvalue(), "application/pdf")
        except Exception:
            self._send(400, b"Gambar tidak bisa diproses", "text/plain")
