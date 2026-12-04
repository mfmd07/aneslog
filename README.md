# AnesLog v1.0 — kişisel anestezi vaka günlüğü (prototip)

Bu paket statik bir PWA kaynak kodudur. Hasta verisi, fotoğraf, API anahtarı, sunucu veritabanı veya gerçek örnek kayıt içermez. Kütüphane/CDN bağımlılığı yoktur. Gerçek hasta verisi için kurum onayı, hukuki değerlendirme, güvenlik incelemesi ve iPhone üzerinde kabul testi gereklidir.

## Yayınlama (alan adı gerekmez)
1. GitHub hesabında `aneslog` adlı bir depo oluştur. Ücretsiz GitHub Pages için public depo kullanılır; yalnızca bu uygulamanın kaynak dosyalarını yükle. Yedekler veya hasta kayıtları ASLA yüklenmemeli.
2. ZIP'i aç. İçindeki dosyaları (index.html kök dizinde olacak şekilde) depoya yükle. `.nojekyll` varsa dahil et. `test.mjs` ve bu README yayın için gerekli değildir.
3. Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save. GitHub'ın verdiği HTTPS adresini kullan. Adresin sabit kalması önemlidir: başka origin yeni boş veritabanı anlamına gelir.
4. iPhone Safari'de adresi aç → Paylaş → Ana Ekrana Ekle → Web Uygulaması Olarak Aç. Ana ekran simgesinden aç, en az 12 karakterlik güçlü bir arşiv parolası belirle. Parola kaybolursa kurtarma mümkün değildir.
5. İlk denemeyi kurgusal veriyle yap. Yedek indir, Dosyalar'da olduğunu doğrula, geri yüklemeyi dene. Uçak modunda uygulamayı kapatıp aç, kaydet ve tekrar aç. Üretim kullanımına geçmeden önce güvenlik incelemesi yaptır.

GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Bilgisayarda yerel test
Python 3 yüklüyse, ZIP'i açıp terminali klasörde başlat: `python -m http.server 8000` ve tarayıcıda `http://localhost:8000` aç. Dosyayı doğrudan file:// üzerinden açmak PWA için uygun değildir. Node 22+ ile `node test.mjs` çekirdek testlerini çalıştırır.

## Kullanım
- Yeni vaka → Canlı Metin ile etiketteki yazıyı kopyala/yapıştır → Metni ayrıştır. OCR çıktısını elle doğrula. Varsayılan kimlik alanı kapalıdır. İşlem no da kişisel veri olabilir; kurum onayı yoksa rastgele vaka kodu kullan. TC ve doğum tarihi için alan yoktur. Serbest metne kimlik bilgisi yazma.
- Birden çok teknik, birden çok blok ve blok başına birden çok lokal anestezik kaydedilebilir. Doz hesabı yalnızca girilen yüzde ve mL'nin mg karşılığıdır; güvenli doz tavsiyesi değildir.
- Şablon/kopyalama hasta kodu, isim, yaş ve sayısal dozları kopyalamaz. Şablondaki teknikleri ve girişimleri her vaka için yeniden doğrula.
- Takvim, arşiv filtreleri, favoriler, taslak, istatistikler, CSV ve tarayıcı yazdırma/PDF raporu bulunur. CSV doğrudan kimlik alanları ve serbest notları içermez; özel vaka/etiket adlarında kişisel bilgi yazılmışsa bunlar çıkabilir.
- Kayıtlar IndexedDB'de AES-256-GCM, PBKDF2-SHA256 600.000 iterasyon ve rastgele salt/IV ile şifreli tutulur. Açık oturumda veri bellektedir. Zaman aşımında kaydedilmemiş form kaybolabilir: taslak kaydet. Bir seferde tek sekme/uygulama penceresi kullan. Şifreli JSON yedek dışarı aktarılır; yedekleme uyarısı 7 gün sonra görünür. Dosya gerçekten kaydedildi mi kontrol et. Tarayıcı verisinin temizlenmesi, adres değişikliği veya cihaz kaybında yedekten geri dön.
- Hizmet çalışanı yalnızca aynı origin'deki uygulama dosyalarını önbellekler. Uygulama veri gönderimi için API kullanmaz. HTTPS yayın hesabını 2FA ile koru; dağıtılan kod değişirse güvenlik modeli de değişebilir.

## Durum ve sınırlar
- Çekirdek Node testleri başarılı: etiket ayrıştırma, Türkçe normalizasyon, ilaç miktarı aritmetiği, AES-GCM şifreleme/çözme, yanlış parola ve değiştirilmiş şifreli içeriğin reddi. JS sözdizimi kontrol edildi.
- Tarayıcı test ortamı yerel web adreslerine erişimi engelledi; bu nedenle IndexedDB tarayıcı testi, arayüz uçtan uca testi, Service Worker ve gerçek iPhone çevrimdışı testi yapılmadı. Güvenlik denetimi yapılmadı.
- Tesseract.js ve dil modelleri çevrimdışı paket ortamında indirilemedi; fotoğraf OCR yalnızca deneysel tarayıcı TextDetector desteği olduğunda çalışır. iPhone'da bu özellik beklenmemeli. Canlı Metin metin ayrıştırma ve manuel giriş hazır.
- Türkçe arayüz, İngilizce başlıklı özet rapor (özel liste adları kullanıcı dilinde). Tam İngilizce arayüz, gerçek XLSX, doğrudan PDF üretimi, haftalık takvim, toplu düzenleme, özelleştirilebilir alan gizleme, düzenleme geçmişi, doz geçmişi önerisi ve gerçek Face ID/PIN sonraki sürüme bırakılmıştır. Parola değiştirme ve çoklu sekme çakışma yönetimi de yoktur.
- Uygulama henüz yayınlanmadı. Bu bir klinik karar destek sistemi veya resmi tıbbi kayıt sistemi değildir.
