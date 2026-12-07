# PyInstaller recipe for the Windows app. Build from the repository root with:
#   pyinstaller --noconfirm --distpath dist --workpath build packaging/kc.spec
from PyInstaller.utils.hooks import collect_all

datas = [("../index.html", "app"), ("../kc-logo.png", "app"), ("../kc-logo.ico", "app")]
binaries, hidden = [], ["webview.platforms.winforms", "webview.platforms.edgechromium"]
d, b, h = collect_all("webview")
datas += d; binaries += b; hidden += h

a = Analysis(["../desktop/kc_app.py"], pathex=["../desktop"], datas=datas, binaries=binaries, hiddenimports=hidden)
pyz = PYZ(a.pure)
exe = EXE(pyz, a.scripts, [], exclude_binaries=True, name="KC", console=False, icon="../kc-logo.ico")
coll = COLLECT(exe, a.binaries, a.datas, name="KC")
