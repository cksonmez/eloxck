# eloxck başlatıcı: oyunu sekmesiz, adres çubuksuz kendi penceresinde açar.
# "Oyunu Baslat.bat" bunu siyah pencere göstermeden çalıştırır.
# - Arkada küçük bir sunucu açar (sadece bu bilgisayardan erişilir).
# - Edge'i (yoksa Chrome'u) "uygulama penceresi" modunda açar: sekme yok, adres çubuğu yok.
# - Oyun penceresi kapanınca sunucu da kapanır.
# - Pencerenin kendi tarayıcı profili var; harita ilerlemesi ve zorluk seçimi orada saklanır.
import ctypes
import functools
import http.server
import os
import socket
import subprocess
import threading

PORT = 8123  # sabit kalmalı: ilerleme kayıtları bu adrese bağlı
ROOT = os.path.dirname(os.path.abspath(__file__))
URL = f'http://127.0.0.1:{PORT}/'
PROFILE = os.path.join(os.environ.get('LOCALAPPDATA', ROOT), 'eloxck', 'tarayici')

BROWSERS = [
    os.path.expandvars(r'%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe'),
    os.path.expandvars(r'%ProgramFiles%\Microsoft\Edge\Application\msedge.exe'),
    os.path.expandvars(r'%ProgramFiles%\Google\Chrome\Application\chrome.exe'),
    os.path.expandvars(r'%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe'),
]


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):  # pencere yok, kayıt yazma
        pass


def port_busy():
    with socket.socket() as s:
        return s.connect_ex(('127.0.0.1', PORT)) == 0


def message(text):
    ctypes.windll.user32.MessageBoxW(0, text, 'eloxck', 0x40)


def main():
    browser = next((b for b in BROWSERS if os.path.exists(b)), None)
    if not browser:
        message('Edge ya da Chrome bulunamadı. Oyunu açmak için bunlardan biri gerekli.')
        return

    server = None
    if not port_busy():  # oyun zaten açıksa sunucuyu yeniden açma
        handler = functools.partial(Handler, directory=ROOT)
        server = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()

    os.makedirs(PROFILE, exist_ok=True)
    win = subprocess.Popen([
        browser,
        f'--app={URL}',
        f'--user-data-dir={PROFILE}',
        '--start-maximized',
        '--no-first-run',
        '--no-default-browser-check',
        '--autoplay-policy=no-user-gesture-required',
        '--disable-features=Translate,msEdgeStartupBoost',
    ])
    if server:
        win.wait()  # oyun penceresi kapanınca
        server.shutdown()


if __name__ == '__main__':
    main()
