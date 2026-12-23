#ifndef AppSource
  #error AppSource must point to the prepared application directory.
#endif
#ifndef AppVersion
  #error AppVersion must be supplied.
#endif
#ifndef OutputDir
  #error OutputDir must be supplied.
#endif

#define AppName "Ignatius Web Server"
#define AppPublisher "Harley Ellis"
#define AppExeName "ignatius.exe"

[Setup]
AppId={{4F8C80D5-3FDB-4611-BEE1-C4A551EB2765}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher={#AppPublisher}
AppPublisherURL=https://github.com/HarEllis/IgnatiusWebServer
AppSupportURL=https://github.com/HarEllis/IgnatiusWebServer/issues
AppUpdatesURL=https://github.com/HarEllis/IgnatiusWebServer/releases
DefaultDirName={localappdata}\Programs\Ignatius Web Server
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64
ArchitecturesInstallIn64BitMode=x64
LicenseFile=..\src\LICENSE
SetupIconFile=..\src\lib\icons\ignatius.ico
UninstallDisplayIcon={app}\{#AppExeName}
OutputDir={#OutputDir}
OutputBaseFilename=Ignatius-Web-Server-Setup-{#AppVersion}
VersionInfoVersion={#AppVersion}
VersionInfoProductName={#AppName}
VersionInfoCompany={#AppPublisher}
CloseApplications=yes
WizardStyle=modern

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional shortcuts:"

[Files]
Source: "{#AppSource}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppExeName}"; WorkingDir: "{app}"; IconFilename: "{app}\lib\icons\ignatius.ico"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExeName}"; WorkingDir: "{app}"; IconFilename: "{app}\lib\icons\ignatius.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExeName}"; Description: "Launch {#AppName}"; WorkingDir: "{app}"; Flags: nowait postinstall skipifsilent
