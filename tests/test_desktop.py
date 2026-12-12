"""Tests for the Windows app's Python side (desktop/kc_app.py). Run from the repository root:

    python -m unittest discover -s tests -p "test_*.py"

pywebview isn't needed: only the page server, version comparison and update checks are tested.
"""
import hashlib
import http.client
import json
import os
import sys
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "desktop"))
import kc_app  # noqa: E402


class VersionTests(unittest.TestCase):
    def test_versions_compare_as_numbers(self):
        v = kc_app.version_tuple
        self.assertGreater(v("1.10.0"), v("1.9.9"))
        self.assertEqual(v("v2.0.1"), (2, 0, 1))
        self.assertEqual(v("1.2.3-beta"), (1, 2, 3))
        self.assertGreater(v("1.0.1"), v("0.0.0"))


class InstallChecks(unittest.TestCase):
    def test_spots_kc_opened_from_inside_a_zip(self):
        self.assertTrue(kc_app.inside_zip(r"C:\\Users\\a\\AppData\\Local\\Temp\\Temp1_KC-portable.zip\\KC"))
        self.assertTrue(kc_app.inside_zip("C:/Users/a/AppData/Local/Temp/Temp3_KC-portable (1).zip/KC/"))
        self.assertFalse(kc_app.inside_zip(r"C:\\Users\\a\\Downloads\\KC-portable\\KC"))
        self.assertFalse(kc_app.inside_zip(r"C:\\Users\\a\\AppData\\Local\\Programs\\KC Kitchen Check"))

    def test_a_whole_copy_has_no_problem(self):
        self.assertIsNone(kc_app.install_problem())

    def test_missing_files_are_named(self):
        with mock.patch.object(kc_app, "app_root", return_value=Path(tempfile.mkdtemp())):
            self.assertIn("index.html", kc_app.install_problem())

    def test_from_source_is_not_portable(self):
        self.assertFalse(kc_app.portable())

    def test_selftest_serves_the_app(self):
        with mock.patch.object(kc_app, "PORT", 0), mock.patch.dict(os.environ, {"LOCALAPPDATA": tempfile.mkdtemp()}):
            self.assertEqual(kc_app.selftest(), 0)


class PageServerTests(unittest.TestCase):
    """The local server must serve the app's own files and nothing else on the disk."""

    @classmethod
    def setUpClass(cls):
        cls.server = kc_app.Server(("127.0.0.1", 0), kc_app.Handler)
        cls.port = cls.server.server_address[1]
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()

    def get(self, path, method="GET"):
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        c.request(method, path)
        r = c.getresponse()
        return r.status, r.read(), dict(r.getheaders())

    def test_serves_the_app(self):
        status, body, headers = self.get("/")
        self.assertEqual(status, 200)
        self.assertIn(b"KC", body[:2000])
        self.assertEqual(headers.get("Cache-Control"), "no-store")
        self.assertEqual(self.get("/index.html?demo#today")[0], 200)

    def test_refuses_anything_else(self):
        for path in ["/../LICENSE", "/desktop/kc_app.py", "/%2e%2e/README.md", "/tests/test.html", "/.git/config", "//etc/passwd"]:
            self.assertEqual(self.get(path)[0], 404, path)
        self.assertEqual(self.get("/", "HEAD")[0], 405)

    def test_refuses_other_host_names(self):
        # DNS rebinding: a web page whose own name points at 127.0.0.1 sends its own Host header
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        c.request("GET", "/", headers={"Host": f"evil.example:{self.port}"})
        self.assertEqual(c.getresponse().status, 421)

    def test_the_port_cant_be_shared(self):
        self.assertFalse(kc_app.Server.allow_reuse_address)
        import socket
        s = socket.socket()
        try:
            if hasattr(socket, "SO_REUSEADDR"):
                s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            with self.assertRaises(OSError):
                s.bind(("127.0.0.1", self.port))
        finally:
            s.close()


class FakeRelease(BaseHTTPRequestHandler):
    payload = b"MZ fake installer"

    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Length", str(len(self.payload)))
        self.end_headers()
        self.wfile.write(self.payload)

    def log_message(self, *a):
        pass


class UpdateTests(unittest.TestCase):
    """An update is only kept when it matches the checksum GitHub publishes for it."""

    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), FakeRelease)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.url = f"http://127.0.0.1:{cls.server.server_address[1]}/KC-Setup.exe"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        patcher = mock.patch.object(kc_app.tempfile, "gettempdir", return_value=self.tmp.name)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.addCleanup(self.tmp.cleanup)

    def updates(self, sha256, size=None):
        u = kc_app.Updates()
        u.release = dict(version="9.9.9", url=self.url, size=size, sha256=sha256)
        return u

    def test_a_matching_download_is_kept(self):
        good = hashlib.sha256(FakeRelease.payload).hexdigest()
        path = self.updates(good, len(FakeRelease.payload)).download()
        self.assertEqual(Path(path).read_bytes(), FakeRelease.payload)

    def test_a_tampered_download_is_thrown_away(self):
        with self.assertRaises(ValueError):
            self.updates("0" * 64).download()
        self.assertFalse(any(Path(self.tmp.name, "kc-update").glob("*.exe")))

    def test_a_wrong_size_is_thrown_away(self):
        good = hashlib.sha256(FakeRelease.payload).hexdigest()
        with self.assertRaises(ValueError):
            self.updates(good, 5).download()

    def test_no_checksum_means_no_update(self):
        with self.assertRaises(ValueError):
            self.updates("").download()

    def test_only_newer_stable_releases_are_picked(self):
        def release(tag, **kw):
            d = {"tag_name": tag, "assets": [{"name": "KC-Setup.exe", "browser_download_url": self.url, "size": 1,
                                              "digest": "sha256:" + "a" * 64}]}
            d.update(kw)
            return d

        def check(d):
            u = kc_app.Updates()
            body = json.dumps(d).encode()
            resp = mock.MagicMock()
            resp.__enter__.return_value = resp
            resp.read.return_value = body
            with mock.patch("urllib.request.urlopen", return_value=resp), mock.patch.object(kc_app, "__version__", "1.0.0"):
                u.check()
            return u.release

        self.assertEqual(check(release("v1.1.0"))["sha256"], "a" * 64)
        self.assertIsNone(check(release("v1.0.0")))
        self.assertIsNone(check(release("v0.9.0")))
        self.assertIsNone(check(release("v2.0.0", prerelease=True)))
        self.assertIsNone(check(release("v2.0.0", draft=True)))


if __name__ == "__main__":
    unittest.main()
