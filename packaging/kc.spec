# PyInstaller recipe for the Windows app. Build from the repository root with:
#   pyinstaller --noconfirm --distpath dist --workpath build packaging/kc.spec
import os
import re
from PyInstaller.utils.hooks import collect_all
from PyInstaller.utils.win32.versioninfo import (FixedFileInfo, StringFileInfo, StringStruct, StringTable,
                                                 VarFileInfo, VarStruct, VSVersionInfo)

# name and version on KC.exe's Properties › Details tab, from the release tag (code signing checks they match)
_v = re.search(r'"([^"]+)"', open(os.path.join(SPECPATH, "..", "desktop", "kc_version.py")).read()).group(1)
_n = tuple(int(x) for x in (re.findall(r"\d+", _v.split("-")[0]) + ["0", "0", "0"])[:3]) + (0,)
_ns = ".".join(map(str, _n))
version_info = VSVersionInfo(
    ffi=FixedFileInfo(filevers=_n, prodvers=_n),
    kids=[StringFileInfo([StringTable("080904B0", [
        StringStruct("CompanyName", "KC Kitchen Check"), StringStruct("FileDescription", "KC Kitchen Check"),
        StringStruct("FileVersion", _ns), StringStruct("InternalName", "KC"), StringStruct("OriginalFilename", "KC.exe"),
        StringStruct("ProductName", "KC Kitchen Check"), StringStruct("ProductVersion", _v),
        StringStruct("LegalCopyright", "MIT License")])]),
          VarFileInfo([VarStruct("Translation", [0x0809, 1200])])])

datas = [("../index.html", "app"), ("../kc-logo.png", "app"), ("../kc-logo.ico", "app")]
binaries, hidden = [], ["webview.platforms.winforms", "webview.platforms.edgechromium"]
d, b, h = collect_all("webview")
datas += d; binaries += b; hidden += h

a = Analysis(["../desktop/kc_app.py"], pathex=["../desktop"], datas=datas, binaries=binaries, hiddenimports=hidden)
pyz = PYZ(a.pure)
exe = EXE(pyz, a.scripts, [], exclude_binaries=True, name="KC", console=False, icon="../kc-logo.ico",
          version=version_info)
coll = COLLECT(exe, a.binaries, a.datas, name="KC")
