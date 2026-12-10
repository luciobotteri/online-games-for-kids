"""Serve esclusivamente il gioco dal Mac ai dispositivi sulla stessa rete."""
import socket
import subprocess
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from socketserver import TCPServer
from urllib.parse import urlsplit

html = Path(__file__).with_name("Atlante-v2.html").read_bytes()


class QuizHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path not in ("/", "/Atlante-v2.html"):
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(html)))
        self.end_headers()
        self.wfile.write(html)


class QuizServer(ThreadingHTTPServer):
    def server_bind(self):
        # Il nome del server non è usato. Evita la risoluzione DNS all’avvio.
        TCPServer.server_bind(self)


def mac_wifi_address():
    """Preferisce l'IP Wi-Fi anche se il Mac usa una VPN per la rotta predefinita."""
    try:
        ports = subprocess.check_output(
            ["/usr/sbin/networksetup", "-listallhardwareports"], text=True, timeout=2
        )
        for block in ports.split("\n\n"):
            lines = block.splitlines()
            if "Hardware Port: Wi-Fi" in lines:
                device = next(line.split(": ", 1)[1] for line in lines if line.startswith("Device: "))
                return subprocess.check_output(
                    ["/usr/sbin/ipconfig", "getifaddr", device], text=True, timeout=2
                ).strip()
    except (OSError, ValueError, StopIteration, subprocess.SubprocessError):
        return None
    return None


def route_address():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
        try:
            # La connessione UDP individua l'interfaccia di uscita senza inviare dati.
            probe.connect(("192.0.2.1", 80))
            return probe.getsockname()[0]
        except OSError:
            return None


local_address = mac_wifi_address() or route_address()
if not local_address:
    raise SystemExit("Collega il Mac alla stessa rete Wi-Fi dell’iPhone e riprova.")

with QuizServer(("", 0), QuizHandler) as server:
    port = server.server_address[1]
    print(f"Apri in Safari su iPhone: http://{local_address}:{port}/", flush=True)
    print("Usa la stessa rete Wi-Fi del Mac. Per terminare, premi Ctrl+C.", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
