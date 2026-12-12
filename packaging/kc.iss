; Inno Setup recipe: builds KC-Setup.exe from the PyInstaller output in ..\dist\KC.
; Per-user install, no admin rights. Build:  iscc /DAppVersion=1.0.0 packaging\kc.iss
; Records live in %LOCALAPPDATA%\KC Kitchen Check, which updates and uninstalling never touch.
#ifndef AppVersion
  #define AppVersion "0.0.0"
#endif
#ifndef NumVersion
  #define NumVersion "0.0.0.0"
#endif

[Setup]
AppId={{B4E2A6C1-7F3D-4C59-8E21-3A9D6F0C5B72}
AppName=KC Kitchen Check
AppVersion={#AppVersion}
AppPublisher=KC Kitchen Check
AppPublisherURL=https://github.com/Ennyw/kc-kitchen-check
DefaultDirName={localappdata}\Programs\KC Kitchen Check
DefaultGroupName=KC Kitchen Check
PrivilegesRequired=lowest
OutputDir=..\dist
OutputBaseFilename=KC-Setup
SetupIconFile=..\kc-logo.ico
UninstallDisplayIcon={app}\KC.exe
UninstallDisplayName=KC Kitchen Check
Compression=lzma2
SolidCompression=yes
CloseApplications=force
WizardStyle=modern
DisableProgramGroupPage=yes
; installs for this user only: never asks for admin, which a work PC usually refuses
UsedUserAreasWarning=no
VersionInfoProductName=KC Kitchen Check
VersionInfoVersion={#NumVersion}
VersionInfoProductVersion={#NumVersion}
VersionInfoDescription=KC Kitchen Check setup

[Files]
Source: "..\dist\KC\*"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion

[Icons]
Name: "{autodesktop}\KC Kitchen Check"; Filename: "{app}\KC.exe"
Name: "{autoprograms}\KC Kitchen Check"; Filename: "{app}\KC.exe"

[Run]
Filename: "{app}\KC.exe"; Description: "Open KC"; Flags: nowait postinstall skipifsilent
; after an update installed from inside KC, open it again
Filename: "{app}\KC.exe"; Flags: nowait; Check: WizardSilent and not NoLaunch

[UninstallRun]
Filename: "{sys}\taskkill.exe"; Parameters: "/F /IM KC.exe"; Flags: runhidden; RunOnceId: "StopKC"

[Code]
// /NOLAUNCH=1: a silent install that doesn't open KC afterwards (used by the Windows build's tests)
function NoLaunch: Boolean;
begin
  Result := ExpandConstant('{param:NOLAUNCH|0}') = '1';
end;
