import http.server
import socketserver
import os
import sys

PORT = 3002
DIRECTORY = "frontend/dist"

class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_GET(self):
        # Si el archivo no existe físicamente, servir index.html
        path = self.translate_path(self.path)
        if not os.path.exists(path):
            self.path = 'index.html'
        return super().do_GET()

if __name__ == "__main__":
    if not os.path.exists(DIRECTORY):
        print(f"Error: No se encontró la carpeta {DIRECTORY}. ¿Has hecho 'npm run build'?")
        sys.exit(1)
        
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), SPAHandler) as httpd:
        print(f"Sirviendo Frontend (SPA) en el puerto {PORT}...")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServidor detenido.")
            httpd.server_close()
