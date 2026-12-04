# Karakter resimleri

PNG dosyalarını bu isimlerle koyun. Arka plan şeffaf ya da düz beyaz olabilir, oyun boşlukları kendisi kırpar.
Bütün resimlerde karakter SAĞA bakmalı. Elif'in resimlerinde mızrak olmasın (oyun kendisi çiziyor), sadece stab.png'de olsun.

assets/sen/   idle.png (zorunlu) · walk1 · walk2 · sprint1 · sprint2 · jump · climb · lift · aim · hug · down
assets/elif/  idle.png (zorunlu) · walk1 · walk2 · skate1 · skate2 · slide · jump (ilk zıplama) · flip (havada parende) · climb · stab · hug · down
assets/kapak.png  ikinizin birlikte olduğu kapak resmi (başlık ekranı)

# Harita arka planları (isteğe bağlı)

Fotoğrafı yatay (16:9, en az 1920 piksel genişlik) hazırlayıp bu isimle koyun; oyun çizilmiş gökyüzü/tepeler yerine onu gösterir:

assets/maps/stadyum.jpg   Beytepe Stadyumu, güneşli
assets/maps/orman.jpg     orman, kapalı hava (yağmuru oyun kendisi ekler)
assets/maps/istanbul.jpg  Boğaz / İstanbul, parçalı bulutlu

Fotoğrafın alt kısmı oyunun zemininin arkasında kalır; asıl manzara üst 2/3'te olsun.

# Anı fotoğrafları

assets/memories/<ad>.jpg  (en fazla ~1100 piksel genişlik yeterli)
Hangi anının hangi haritada olduğu src/levels/<harita>.js içindeki `stars` listesinde: photo: '<ad>' ve text: 'yazı'.
Yıldızı toplayınca fotoğraf + yazı büyük bir kartta açılır (Enter / Boşluk ile devam).
