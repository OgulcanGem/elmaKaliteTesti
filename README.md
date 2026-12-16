PomaLab - Yapay Zekâ ile Elma Kalite Tahmini
Projemiz hakkında
PomaLab, bir elmanın sahip olduğu özelliklere bakarak kaliteli olup olmadığını tahmin eden bir web uygulamasıdır. Bu projedeki amacımız, makine öğrenmesini günlük hayatta kullanılabilecek basit bir sistemle birleştirmektir.

Kullanıcı web sitesine girerek elmanın özelliklerini doldurur. Sistem bu bilgileri makine öğrenmesi modeline gönderir ve elmanın iyi veya kötü kaliteye sahip olduğunu tahmin eder.

Bu projeyle veri analizi, makine öğrenmesi, frontend ve backend geliştirmenin birbiriyle nasıl çalıştığını göstermeyi amaçladık.
Kullanılan veri seti
Projemizde Apple Quality adlı veri setini kullandık. Veri setinde 4.000 geçerli elma kaydı ve her elmaya ait aşağıdaki özellikler bulunmaktadır.
Özellik	Açıklaması
Size	Elmanın boyutu
Weight	Elmanın ağırlığı
Sweetness	Elmanın tatlılık seviyesi
Crunchiness	Elmanın gevreklik seviyesi
Juiciness	Elmanın sululuk seviyesi
Ripeness	Elmanın olgunluk seviyesi
Acidity	Elmanın asitlik seviyesi
Veri setinde ayrıca elmanın kalitesini gösteren Quality sütunu bulunmaktadır. Bu sütun, elmanın iyi (good) veya kötü (bad) olarak sınıflandırıldığını belirtmektedir.
Makine öğrenmesi kısmı
Makine öğrenmesi modelimizi Python ve Scikit-learn kütüphanesi ile hazırladık. Öncelikle veri setindeki eksik ve geçersiz verileri temizledik. Daha sonra verileri eğitim ve test olmak üzere ikiye ayırdık.

Toplam 4.000 verinin 3.200 tanesini modelin eğitimi için, 800 tanesini ise modelin başarısını ölçmek için kullandık. Modelin özellikleri daha iyi karşılaştırabilmesi için sayısal değerleri MinMax yöntemiyle ölçeklendirdik.

Model olarak SVC (Support Vector Classifier) algoritmasını tercih ettik. Bu algoritma, eğitim sırasında gördüğü iyi ve kötü elmaların özelliklerinden yararlanarak iki sınıfı birbirinden ayırmayı öğrenir. Böylece daha önce görmediği bir elma için de tahmin yapabilir.

Modelimizin test verileri üzerindeki sonuçları:
- Doğruluk oranı: %89,88
- ROC-AUC değeri: 0,964
Bu sonuçlar modelimizin test verilerinin büyük bir bölümünü doğru sınıflandırabildiğini göstermektedir. Ancak modelin her tahmininin doğru olacağı anlamına gelmez.
Web sitesi nasıl çalışıyor?
Web sitemizi HTML, CSS ve JavaScript kullanarak geliştirdik. Kullanıcının rahatça değer girebilmesi için sade ve modern bir arayüz oluşturduk.

Kullanıcı yedi özelliği girdikten sonra analiz butonuna basar. Girilen bilgiler JavaScript ile backend tarafındaki API'ye gönderilir. Backend önce değerlerin geçerli olup olmadığını kontrol eder. Ardından daha önce eğitilmiş makine öğrenmesi modelinin parametrelerini kullanarak tahmini hesaplar.

Sonuç kullanıcıya iyi kalite veya kötü kalite şeklinde gösterilir. Ayrıca modelin iki sınıf için hesapladığı tahmin olasılıkları da ekranda yer alır.

Girdi değerleri veri setinin kendi sayısal ölçeğindedir. Bu nedenle negatif değerler girilebilir. Bunlar gram, santimetre veya pH gibi fiziksel birimler değildir.
Kullandığımız teknolojiler
- HTML, CSS ve JavaScript: Web sitesi ve kullanıcı arayüzü.
- Node.js ve JavaScript: Backend ve API işlemleri.
- Python: Verilerin hazırlanması ve modelin eğitilmesi.
- Scikit-learn: Makine öğrenmesi modeli.
- GitHub: Proje dosyalarının saklanması ve takım çalışması.
