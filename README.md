# eloxck

Çağrı ve Elif için iki kişilik, tarayıcıda çalışan bir parkur oyunu (Phaser 3).

## Çalıştırma

**Oyunu Baslat.bat**'a çift tıklayın. Oyun sekmesiz, adres çubuksuz kendi penceresinde açılır
(Edge'in uygulama penceresi; Edge yoksa Chrome). Pencere kapanınca arkadaki sunucu da kapanır.
İlerleme ve zorluk seçimi bu pencerenin kendi profilinde saklanır (`%LOCALAPPDATA%\eloxck`).

Geliştirirken: `python sunucu.py` sonra tarayıcıda http://localhost:8123

`lib/phaser.min.js` oyun motorudur, silinmemeli.

## Dosyalar

- `src/config.js`: hız, zıplama, tuşlar gibi ayarlar
- `src/levels/`: haritalar. `stadyum.js` (Beytepe), `orman.js`, `istanbul.js`; anı metinleri `stars` listesinde
- `src/scenes/game_maps.js`: haritaya özel şeyler (engeller, koşucular, çamur, mantarlar, kamp ateşi, halüsinasyon, vapur, martılar)
- `src/maptex.js`: haritaların kodla çizilen görselleri
- `src/player.js`: iki karakterin hareketleri ve yetenekleri
- `src/scenes/game.js`: oyunun ana mantığı (kasa, kapı, ok, mızrak, kavga bulutları…)
- `src/textures.js`: GEÇİCİ çizimler (gerçek karakter görselleriyle değiştirilecek)
