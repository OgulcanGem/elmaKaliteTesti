# PomaLab – Elma Kalite Analizi

PomaLab, elmanın yedi sayısal özelliğini kullanarak iyi (good) veya kötü (bad) kalite tahmini yapan makine öğrenmesi projesidir. Amacımız Python ile eğittiğimiz bir sınıflandırma modelini herkesin kullanabileceği bir web uygulamasına dönüştürmektir.

## GitHub Pages'e yükleme (bu ZIP içerisindeki dosyalar)

1. ZIP'i bilgisayarında çıkart. ZIP'in kendisini GitHub'a yükleme.
2. GitHub deposunun **Code** ekranında `main` dalını aç.
3. **Add file → Upload files** üzerinden çıkan dört dosyayı doğrudan depo ana dizinine yükle: `index.html`, `README.md`, `.nojekyll` ve `pomalab-proje.zip`. Windows'ta `.nojekyll` görünmüyorsa Dosya Gezgini'nde gizli öğeleri göster veya GitHub'da aynı isimle boş bir dosya oluştur.
4. Commit changes ile kaydet. Eski bir `index.html` varsa yenisiyle değiştirilmelidir.
5. **Settings → Pages → Build and deployment** bölümünde Source: **Deploy from a branch**, Branch: **main**, Folder: **/(root)** seçip kaydet.
6. Actions bölümündeki yeni yayınlama işleminin yeşil olmasını bekle. Site: https://ogulcangem.github.io/elmaKaliteTesti/

`docs` klasörüne yükleme; bu sürüm ana dizinden çalışır. Bir API adresi, Render, Python veya Node.js sunucusu gerekmez.

## Projenin nasıl çalıştığı

Apple Quality veri setindeki 4.000 geçerli kayıt, 3.200 eğitim ve 800 test örneği olarak ayrıldı. Özellikler MinMaxScaler ile ölçeklendirildi. Python ve scikit-learn kullanılarak RBF çekirdekli SVC (C=10) eğitildi; olasılıklar eğitim verisindeki çapraz doğrulama karar skorlarıyla lojistik regresyon kullanılarak kalibre edildi.

- Size — Boyut
- Weight — Ağırlık
- Sweetness — Tatlılık
- Crunchiness — Gevreklik
- Juiciness — Sululuk
- Ripeness — Olgunluk
- Acidity — Asitlik

Girdiler veri setinin sayısal ölçeğindedir; gram, pH veya cm değildir. Negatif değerler girilebilir.

Bağımsız test verileri üzerinde doğruluk **%89,875** ve ROC-AUC **0,964162** elde edildi. Bu, her tahminin doğru çıkacağı ya da gıda güvenliğinin garanti edildiği anlamına gelmez.

Bu sürümde model yeniden eğitilmedi. Orijinal eğitilmiş destek vektörleri, ölçeklendirme, RBF katsayıları ve olasılık kalibrasyon parametreleri korundu. JavaScript aynı formülü tarayıcıda uygular. 10 Python referans tahminiyle sonuçlar karşılaştırılmıştır. Sunucu tarafında çalışan API artık gerekli değildir; tüm model parametreleri tarayıcıya açıktır. Girdiler bir API'ye gönderilmez ve son 5 tahmin mümkün olduğunda tarayıcının yerel depolamasında tutulur.

## Dosyalar

- `index.html`: tasarım, elma resmi, model ve tahmin kodu dahil tek dosyalık web sitesi. Çift tıklayarak da çalıştırılabilir.
- `.nojekyll`: GitHub Pages'in Jekyll işlemesini kapatır.
- `pomalab-proje.zip`: Python eğitim kodu, veri seti, eğitilmiş model, orijinal görsel, HTML şablonu, JavaScript kodu, derleme ve test dosyaları.

Kaynak ZIP'ini çıkartarak kodları inceleyebilirsin. Kaynak ZIP içerisinde komut satırıyla değişikliklerden sonra `npm run build`, tahmin doğrulaması için `npm test` çalıştırılabilir. İsteğe bağlı yeniden eğitim için önce `pip install -r requirements.txt`, sonra `python train.py` çalıştırılır. Yeni `index.html` üretmek için yeniden `npm run build` gerekir.

Veri seti: Apple Quality (orijinal projedeki atıf: Nidula Elgiriyewithana). Görsel: orijinal projedeki elma fotoğrafı (atıf: Kelsey Todd / Unsplash).

**Önemli:** Eski sürümdeki API adresiyle ilgili ayarlar bu sürümde kullanılmaz. Yükledikten sonra tarayıcı önbelleği için Ctrl+F5 ile sayfayı yenile.
