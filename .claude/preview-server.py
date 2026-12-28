"""로컬 미리보기 서버. 기본 http.server는 대기열이 5개라 사진을 한꺼번에 부를 때 일부가 빠진다."""
import functools
import http.server
import pathlib

PORT = 4173
ROOT = pathlib.Path(__file__).resolve().parent.parent


class PreviewServer(http.server.ThreadingHTTPServer):
    request_queue_size = 128


handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
PreviewServer(("127.0.0.1", PORT), handler).serve_forever()
