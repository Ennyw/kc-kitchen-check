"""KC as a Windows app: its own window, icon and Start-menu entry, working offline.

The app serves the bundled index.html from 127.0.0.1 on a fixed port, so the page's origin (and with it
the browser database that holds every record) stays the same from one start to the next. The window's
browser data lives in %LOCALAPPDATA%\\KC Kitchen Check\\WebView, which updates and uninstalls leave alone.

    python desktop/kc_app.py          run from the source folder (needs: pip install pywebview)
"""
import ctypes
import hashlib
import os
import socket
import subprocess
import sys
import tempfile
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

try:
    from kc_version import __version__
except ImportError:                       # running from source
    __version__ = "0.0.0"

NAME = "KC – Kitchen Check"
PORT = int(os.environ.get("KC_PORT") or 47815)   # never change: the records belong to this origin
REPO = "Ennyw/kc-kitchen-check"
ASSET = "KC-Setup.exe"
PORTABLE_ASSET = "KC-portable.zip"
PORTABLE_MARK = "KC-portable.txt"      # shipped in the zip, never by the installer
WEB_APP = "https://ennyw.github.io/kc-kitchen-check/"
FILES = {"/": "index.html", "/index.html": "index.html", "/kc-logo.png": "kc-logo.png", "/kc-logo.ico": "kc-logo.ico"}


def app_root():
    """Where index.html is: inside the bundle when packaged, else the repository folder."""
    if getattr(sys, "frozen", False):
        return Path(getattr(sys, "_MEIPASS", Path(sys.executable).parent)) / "app"
    return Path(__file__).resolve().parent.parent


def exe_dir():
    return Path(sys.executable).resolve().parent if getattr(sys, "frozen", False) else app_root()


def packaged():
    """Installed from the Microsoft Store (MSIX). The Store keeps it up to date, so KC's own updater stays off."""
    if os.name != "nt":
        return False
    try:
        n = ctypes.c_uint32(0)
        return ctypes.windll.kernel32.GetCurrentPackageFullName(ctypes.byref(n), None) != 15700  # APPMODEL_ERROR_NO_PACKAGE
    except (AttributeError, OSError):
        return False


def portable():
    """The zip version: runs from any folder the user can write to, and never installs anything."""
    return getattr(sys, "frozen", False) and (exe_dir() / PORTABLE_MARK).exists()


def inside_zip(path):
    """Opening KC.exe straight from a zip in File Explorer runs it from a temporary copy of that one file,
    without the rest of the app. Explorer names that copy's folder like Temp1_KC-portable.zip."""
    import re
    return bool(re.search(r"[\\/]Temp\d+_[^\\/]*\.zip[\\/]", str(path), re.I))


def install_problem():
    """Why this copy can't start, in words for the person who opened it, or None."""
    if inside_zip(exe_dir()):
        return ("KC is still inside the zip file.\n\nRight-click KC-portable.zip, choose Extract All..., "
                "then open KC.exe from the folder it makes.")
    missing = [n for n in set(FILES.values()) if not (app_root() / n).exists()]
    if missing:
        return ("Some of KC's files are missing (" + ", ".join(sorted(missing)) + ").\n\nExtract the whole zip again, "
                "or reinstall KC. If your antivirus removed them, ask IT to allow KC.")
    return None


def message(text, error=True):
    if os.name == "nt":
        ctypes.windll.user32.MessageBoxW(None, text, NAME, 0x10 if error else 0x40)
    elif sys.stderr:                       # a windowed build has no console to print to
        print(text, file=sys.stderr)


def data_dir():
    base = Path(os.environ.get("LOCALAPPDATA") or Path.home()) / "KC Kitchen Check"
    (base / "WebView").mkdir(parents=True, exist_ok=True)
    return base


# ---------- one copy at a time ----------

def already_running():
    """True if another copy owns the app mutex. That copy's window is brought to the front instead."""
    if os.name != "nt":
        return False
    ctypes.windll.kernel32.CreateMutexW(None, False, "Local\\KCKitchenCheck")
    if ctypes.windll.kernel32.GetLastError() != 183:          # ERROR_ALREADY_EXISTS
        return False
    hwnd = ctypes.windll.user32.FindWindowW(None, NAME)
    if hwnd:
        ctypes.windll.user32.ShowWindow(hwnd, 9)                # SW_RESTORE
        ctypes.windll.user32.SetForegroundWindow(hwnd)
    return True


# ---------- the local page server ----------

class Handler(SimpleHTTPRequestHandler):
    """Serves only the app's own files, never anything else on the disk."""

    def do_GET(self):
        # only this computer's own address: a web page that points its own name at 127.0.0.1 (DNS rebinding)
        # gets nothing
        port = self.server.server_address[1]
        if self.headers.get("Host", "") not in (f"127.0.0.1:{port}", f"localhost:{port}"):
            self.send_error(421)
            return
        name = FILES.get(self.path.split("?")[0].split("#")[0])
        if not name:
            self.send_error(404)
            return
        body = (app_root() / name).read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(name))
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_HEAD(self):
        self.send_error(405)

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    """Holds the port for KC alone.

    Python's server normally sets SO_REUSEADDR, which on Windows lets another program bind the same port on
    top of KC and answer some of its requests, records and all. SO_EXCLUSIVEADDRUSE refuses that, and if
    another program already holds the port KC refuses to start instead of sharing it.
    """
    allow_reuse_address = False

    def server_bind(self):
        if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def start_server():
    server = Server(("127.0.0.1", PORT), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


# ---------- updates ----------

def version_tuple(v):
    import re
    return tuple(int(x) for x in re.findall(r"\d+", str(v).split("-")[0])[:3])


class Updates:
    """Keeps the app up to date by itself, from the GitHub releases of the repository.

    On start and every 6 hours it looks for a newer release. A newer installer is downloaded in the
    background and checked against the SHA-256 digest GitHub publishes; anything that doesn't match is
    thrown away. The verified installer runs silently when KC is closed (or straight away if the chef taps
    "Restart to update"), replaces the app and opens it again. Records live in the window's own data
    folder, which the installer never touches.
    """

    def __init__(self):
        self.release, self.ready_path, self.status, self.busy = None, None, "", False

    def enabled(self):
        if packaged():
            return False
        return getattr(sys, "frozen", False) or bool(os.environ.get("KC_FORCE_UPDATE_CHECK"))

    def loop(self):
        if not self.enabled():
            return
        time.sleep(20)                                    # let the window settle first
        while True:
            try:
                self.check()
                if self.release and portable():
                    # nothing is installed: say there's a new version and where to get it
                    self.status = f"Version {self.release['version']} is available"
                elif self.release and not self.ready_path:
                    self.status = f"Downloading version {self.release['version']}"
                    self.ready_path = self.download()
                    self.status = f"Version {self.release['version']} installs when KC closes"
            except Exception as e:
                self.status = "Update failed: " + str(e)[:160]
            time.sleep(6 * 3600)

    def check(self):
        import json
        import urllib.request
        req = urllib.request.Request(f"https://api.github.com/repos/{REPO}/releases/latest",
                                     headers={"Accept": "application/vnd.github+json", "User-Agent": "KC-app"})
        with urllib.request.urlopen(req, timeout=20) as r:
            d = json.load(r)
        if d.get("draft") or d.get("prerelease"):
            return
        v = str(d.get("tag_name", "")).lstrip("v")
        for a in d.get("assets", []):
            if a.get("name") == (PORTABLE_ASSET if portable() else ASSET) and version_tuple(v) > version_tuple(__version__):
                if not self.release or self.release["version"] != v:
                    self.ready_path = None
                self.release = dict(version=v, url=a["browser_download_url"], size=a.get("size"),
                                    sha256=(a.get("digest") or "").removeprefix("sha256:"))

    def download(self):
        rel = self.release
        if not rel.get("sha256"):
            raise ValueError("GitHub gave no checksum for this update, so it can't be checked")
        import urllib.request
        folder = Path(tempfile.gettempdir()) / "kc-update"
        folder.mkdir(parents=True, exist_ok=True)
        path, tmp, h = folder / f"KC-Setup-{rel['version']}.exe", folder / "download.part", hashlib.sha256()
        req = urllib.request.Request(rel["url"], headers={"User-Agent": "KC-app"})
        with urllib.request.urlopen(req, timeout=60) as r, open(tmp, "wb") as f:
            while chunk := r.read(1 << 20):
                f.write(chunk)
                h.update(chunk)
        if h.hexdigest() != rel["sha256"] or (rel.get("size") and tmp.stat().st_size != rel["size"]):
            tmp.unlink(missing_ok=True)
            raise ValueError("the download didn't match its checksum and was thrown away")
        tmp.replace(path)
        return path

    def install(self):
        """Starts the verified installer detached; it waits for KC to close, updates it and reopens it."""
        path = self.ready_path or self.download()
        log = path.parent / "install.log"
        flags = subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP if os.name == "nt" else 0
        subprocess.Popen([str(path), "/VERYSILENT", "/SUPPRESSMSGBOXES", "/NORESTART", "/CLOSEAPPLICATIONS",
                          f"/LOG={log}"], creationflags=flags, close_fds=True)


class Api:
    """Called from the page as window.pywebview.api.*"""

    def __init__(self, updates):
        self._u = updates

    def info(self):
        u = self._u
        return {"app": "desktop", "version": __version__, "update": u.ready_path and u.release["version"],
                "status": u.status, "portable": portable(),
                "available": u.release["version"] if u.release and portable() else None}

    def open_download(self):
        import webbrowser
        webbrowser.open(f"https://github.com/{REPO}/releases/latest/download/{PORTABLE_ASSET}")
        return {"ok": True}

    def install_update(self):
        if not self._u.ready_path or self._u.busy:
            return {"ok": False, "error": "No update is ready yet"}
        self._u.busy = True
        try:
            self._u.install()
        except Exception as e:
            self._u.busy = False
            return {"ok": False, "error": str(e)[:200]}
        threading.Timer(1.5, lambda: os._exit(0)).start()     # the installer waits for us to close
        return {"ok": True}


# ---------- the window ----------

def title_bar(hwnd, dark):
    """Draws the Windows title bar dark or light to match the app."""
    dwm = ctypes.windll.dwmapi
    for attr in (20, 19):                                         # immersive dark mode (19 on early Windows 10)
        on = ctypes.c_int(1 if dark else 0)
        if dwm.DwmSetWindowAttribute(hwnd, attr, ctypes.byref(on), 4) == 0:
            break
    for attr, colour in ((35, 0x1D1E1F if dark else 0xF1F5F6), (36, 0xE8EEF0 if dark else 0x18191A)):  # Windows 11
        c = ctypes.c_int(colour)
        dwm.DwmSetWindowAttribute(hwnd, attr, ctypes.byref(c), 4)


def follow_theme(win, updates):
    threading.Thread(target=updates.loop, daemon=True).start()
    last = None
    while True:
        try:
            theme = win.evaluate_js("document.documentElement.dataset.theme || 'light'")
            hwnd = int(win.native.Handle.ToInt64()) if getattr(win, "native", None) else ctypes.windll.user32.FindWindowW(None, NAME)
            if theme != last and hwnd and os.name == "nt":
                title_bar(hwnd, theme == "dark")
                last = theme
        except Exception:
            pass
        time.sleep(1)


def selftest():
    """KC.exe --selftest: checks this copy can serve the app, without opening a window. Exit code 0 means it can.
    Used by the Windows build to test the installed and the portable copy."""
    problem = install_problem()
    if problem:
        if sys.stderr:
            print(problem, file=sys.stderr)
        return 2
    import http.client
    server = start_server()
    try:
        c = http.client.HTTPConnection("127.0.0.1", server.server_address[1], timeout=10)
        c.request("GET", "/")
        r = c.getresponse()
        body = r.read()
        ok = r.status == 200 and b"Kitchen Check" in body and data_dir().is_dir()
        if ok and os.environ.get("KC_EXPECT_PACKAGED") and not packaged():
            return 4
        return 0 if ok else 3
    finally:
        server.shutdown()


def main():
    if "--selftest" in sys.argv:
        os._exit(selftest())
    problem = install_problem()
    if problem:
        message(problem)
        return
    if already_running():
        return
    try:
        start_server()
    except OSError:
        message(f"KC couldn't start: port {PORT} on this computer is in use by another program. "
                "Close it and open KC again.")
        return
    try:
        import webview
        webview.settings["ALLOW_DOWNLOADS"] = True
        updates = Updates()
        win = webview.create_window(NAME, f"http://127.0.0.1:{PORT}/", js_api=Api(updates),
                                    width=1360, height=900, min_size=(380, 600), background_color="#F6F5F1")
        webview.start(partial(follow_theme, win, updates), private_mode=False,
                      storage_path=str(data_dir() / "WebView"))
    except Exception as e:
        # most often: Microsoft Edge WebView2 is missing or blocked on this PC
        message("KC couldn't open its window on this computer (" + str(e)[:200] + ").\n\n"
                "It usually means Microsoft Edge WebView2 is missing or blocked. Ask IT to install the "
                "WebView2 Runtime, or use KC in Microsoft Edge instead: open " + WEB_APP +
                " and choose Install KC from the address bar. The browser version keeps its own records.")
        os._exit(1)
    if updates.ready_path and not updates.busy:         # the window was closed: install the waiting update now
        try:
            updates.install()
        except Exception:
            pass
    os._exit(0)


if __name__ == "__main__":
    main()
