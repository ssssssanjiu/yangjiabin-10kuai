"""Local preview server for this site.

    python3 dev-server.py [port]      (default 5173)

Serves the folder with caching turned off, and answers /__mtime with the
latest change time of the site's HTML, JS and CSS, which assets/js/live.js
polls to reload open pages after an edit. Listens on this computer only.
"""
import functools
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
WATCH = ('.html', '.js', '.css')


def latest_change():
    newest = 0.0
    for folder, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if not d.startswith('.')]
        for name in files:
            if name.endswith(WATCH):
                newest = max(newest, os.path.getmtime(os.path.join(folder, name)))
    return newest


class Server(http.server.ThreadingHTTPServer):
    # a page asks for many files at once; the default backlog of 5 drops some
    request_queue_size = 128
    daemon_threads = True


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        if self.path.split('?')[0] == '/__mtime':
            body = repr(latest_change()).encode()
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()

    def log_message(self, *args):
        pass


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
    server = Server(('127.0.0.1', port), functools.partial(Handler, directory=ROOT))
    print(f'http://localhost:{port}/', flush=True)
    server.serve_forever()
