#!/usr/bin/env python3
"""로컬 실행: python3 tools/serve.py [포트]. http.server 와 같지만 연결 대기열이 커서 파일이 가끔 빠지지 않는다."""
import functools, http.server, pathlib, sys

class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
root = pathlib.Path(__file__).resolve().parent.parent
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
print(f'http://127.0.0.1:{port}/index.html')
Server(('127.0.0.1', port), handler).serve_forever()
