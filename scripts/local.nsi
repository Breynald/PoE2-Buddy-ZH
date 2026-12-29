Unicode true
!include "MUI2.nsh"
Name "PoE2 Buddy 繁中版"
OutFile "${OUT}\${SETUP}"
InstallDir "$LOCALAPPDATA\Programs\PoE2-Buddy-ZH"
RequestExecutionLevel user
SetCompressor zlib

VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "PoE2 Buddy 繁中版"
VIAddVersionKey "FileDescription" "PoE2 Buddy 繁中版 安裝程式"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "LegalCopyright" "PoE2 Buddy Community / Camyana, MIT"
!define MUI_ICON "${STAGE}\resources\app\assets\icon.ico"
!define MUI_UNICON "${STAGE}\resources\app\assets\icon.ico"
!define MUI_WELCOMEPAGE_TEXT "請先從系統匣結束舊版程式。安裝範圍僅限目前使用者。此為本機測試版，未連接發布來源。"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\PoE2-Buddy-ZH.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "TradChinese"
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\PoE2-Buddy-ZH"
Section
 SetShellVarContext current
 SetOutPath "$INSTDIR"
 File /r "${STAGE}\*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortCut "$SMPROGRAMS\PoE2 Buddy 繁中版.lnk" "$INSTDIR\PoE2-Buddy-ZH.exe"
 CreateShortCut "$DESKTOP\PoE2 Buddy 繁中版.lnk" "$INSTDIR\PoE2-Buddy-ZH.exe"
 WriteRegStr HKCU "${REGKEY}" "DisplayName" "PoE2 Buddy 繁中版"
 WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "${VER}"
 WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\PoE2-Buddy-ZH.exe"
 WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
 WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1
SectionEnd
Section "Uninstall"
 SetShellVarContext current
 StrCmp "$INSTDIR" "$LOCALAPPDATA\Programs\PoE2-Buddy-ZH" +2
 Abort
 Delete "$SMPROGRAMS\PoE2 Buddy 繁中版.lnk"
 Delete "$DESKTOP\PoE2 Buddy 繁中版.lnk"
 DeleteRegKey HKCU "${REGKEY}"
 !include "${OUT}\remove-files.nsh"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
SectionEnd

