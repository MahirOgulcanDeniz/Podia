@echo off
echo Dijital Isimlik icin Port 3000 aciliyor...
netsh advfirewall firewall add rule name="ISIMLIK_PORTU" dir=in action=allow protocol=TCP localport=3000 profile=any
echo.
echo ISLEM TAMAM! Artik diger cihazlar baglanabilir.
pause