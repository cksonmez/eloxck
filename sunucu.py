# eloxck'u tarayıcıda açmak için küçük sunucu.
# Çalıştır:  python sunucu.py   sonra tarayıcıda http://localhost:8123
# Tarayıcı dosyaların eski halini saklamasın diye önbelleği kapatır
# (resim ya da kod değişince yenile tuşu yeter).
import http.server
import os
import socketserver

os.chdir(os.path.dirname(os.path.abspath(__file__)))  # hep bu klasörü sun


class TazeHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


socketserver.TCPServer.allow_reuse_address = True
# sadece bu bilgisayardan açılabilsin (ağdaki başka cihazlar göremesin)
with socketserver.TCPServer(('127.0.0.1', 8123), TazeHandler) as httpd:
    print('eloxck hazır: http://localhost:8123  (kapatmak için Ctrl+C)')
    httpd.serve_forever()
