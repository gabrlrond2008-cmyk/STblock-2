!macro customInstall
  DetailPrint "Instalando Certificado de Seguridad STBLink..."
  ExecWait 'certutil -addstore -f root "$INSTDIR\root.crt"'
!macroend

!macro customUninstall
  DetailPrint "Removiendo Certificado de Seguridad STBLink..."
  ExecWait 'certutil -delstore root "STBLink Local Certificate"'
!macroend
