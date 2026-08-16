=========================================================================
             REJİ KONTROL SİSTEMİ - KURULUM VE KULLANIM REHBERİ
=========================================================================

Bu projeyi çalıştırmak için internetten gerekli "motoru" (Node.js) indirmen
ve terminalden gerekli "parçaları" (Kütüphaneler) yüklemen gerekir.

AŞAMA 1: MOTORU İNDİRME (Manuel İşlem)
-------------------------------------------------------------------------
1. İnternet tarayıcından https://nodejs.org/ adresine git.
2. "LTS" (Önerilen sürüm) yazanı indir.
3. İnen dosyayı aç ve "Next > Next" diyerek bilgisayarına kur.
4. Kurulum bitince bilgisayarını yeniden başlatman önerilir.

AŞAMA 2: PARÇALARI İNDİRME (Terminal İşlemi - Sadece 1 Kere Yapılır)
-------------------------------------------------------------------------
Proje dosyalarının (html, js) olduğu klasörü aç.
1. Klasörün adres çubuğuna (yukarıdaki yol kısmına) "cmd" yaz ve Enter'a bas.
   (Siyah bir pencere açılacak).

2. Aşağıdaki komutu kopyala, siyah ekrana yapıştır ve Enter'a bas:
   (Bu komut proje kimliğini oluşturur)
   
   npm init -y

3. İşlem bitince aşağıdaki komutu yapıştır ve Enter'a bas:
   (Bu komut Electron, Express ve Socket.io'yu internetten indirir)
   
   npm install electron express socket.io

   *Not: İnternet hızına göre 1-2 dakika sürebilir, bekle.*

AŞAMA 3: SON AYAR (Package.json)
-------------------------------------------------------------------------
1. Klasörde oluşan "package.json" dosyasını not defteriyle aç.
2. "scripts" yazan kısmı bul. Muhtemelen şöyle yazar:
   "test": "echo \"Error: no test specified\" && exit 1"

3. O satırı sil ve yerine şunu yapıştır:
   "start": "electron ."

4. Dosyayı kaydet ve kapat.

AŞAMA 4: PROGRAMI BAŞLATMA (Her Yayın Öncesi)
-------------------------------------------------------------------------
Artık her şey hazır. Programı her çalıştırmak istediğinde:

1. Klasörde "cmd" yazıp siyah ekranı aç.
2. Şu komutu yaz ve Enter'a bas:

   npm start

3. Reji Kontrol Paneli açılacaktır.

-------------------------------------------------------------------------
DİĞER BİLGİSAYARLARI BAĞLAMA (Kürsü ve Head Ekranları)
-------------------------------------------------------------------------
1. Kontrol panelinde sağ alttaki "🔗 LİNKLER" butonuna bas.
2. Orada çıkan IP adreslerini (Örn: http://192.168.1.XX:3000...) ilgili
   bilgisayarların tarayıcısına (Chrome/Edge) yaz.
3. Sayfa açılınca tam ekran yapmak için klavyeden F11 tuşuna bas.

İyi Yayınlar!