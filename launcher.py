# -*- coding: utf-8 -*-
"""易经六十四卦结构实验室 —— 本地单文件启动器"""
import http.server
import socketserver
import socket
import sys
import threading
import webbrowser
import os


def find_web_root():
    if getattr(sys, 'frozen', False):
        candidates = [
            os.path.join(getattr(sys, '_MEIPASS', ''), 'www'),
            os.path.join(os.path.dirname(sys.executable), 'www'),
        ]
    else:
        candidates = [os.path.join(os.path.dirname(os.path.abspath(__file__)), 'www')]
    for c in candidates:
        if c and os.path.isfile(os.path.join(c, 'index.html')):
            return c
    raise RuntimeError('找不到 www 目录：' + repr(candidates))


WEB_ROOT = find_web_root()


def pick_port():
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.bind(('127.0.0.1', 0))
    port = s.getsockname()[1]
    s.close()
    return port


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_ROOT, **kwargs)

    def log_message(self, fmt, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        if self.path.split('?')[0] == '/quit':
            body = b'bye'
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            threading.Thread(target=self.server.shutdown, daemon=True).start()
            return
        super().do_GET()


def open_browser(url):
    try:
        webbrowser.get('windows-default').open(url, new=2, autoraise=True)
        return
    except Exception:
        pass
    webbrowser.open_new(url)


def main():
    port = pick_port()
    url = 'http://127.0.0.1:%d/index.html' % port
    with socketserver.TCPServer(('127.0.0.1', port), QuietHandler) as httpd:
        threading.Thread(target=open_browser, args=(url,), daemon=True).start()
        try:
            httpd.serve_forever(poll_interval=0.2)
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
