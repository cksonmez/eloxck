// ELİF'İN DOĞUM GÜNÜ 🎂 — yazıların hepsi burada. Kod bilmeden değiştirilebilir:
// sadece tırnak ('...') içindeki yazıları değiştir, virgülleri ve tırnakları silme.
//
// Fotoğraflar: assets/memories/ klasörüne .jpg olarak koy, burada adını yaz (uzantısız).
//   ör. dosya assets/memories/ilk-bulusma.jpg ise  photo: 'ilk-bulusma'
window.G = window.G || {};

G.BDAY = {
  name: 'Elif',
  age: 22,
  cakeText: 'iyi ki doğdun güzelimmm', // pastanın üstündeki yazı
  // Sürpriz ekranının açıldığı gün (yerel saatle): bu günün 00:00'ından ertesi sabah 06:00'ya kadar
  date: { y: 2026, m: 12, d: 10 },

  // ---------------------------------------------------------------- MEKTUP
  // Sürpriz ekranında mumlar üflenince ve haritanın sonunda pasta üflenince açılır.
  // Yeni satır için \n yaz (ya da satırı olduğu gibi bırak, yazı kendiliğinden kayar).
  letter: {
    title: 'İyi ki doğdun',
    // her biri bir sayfa (sayfalar çevrilerek okunur). Boş satır (\n\n) = yeni paragraf
    pages: [
      'Güzel meleğim, hayatımın en güzel şeyi, iyi ki doğdun, iyi ki o gün ye tarıklardan ayrılıp yanına koştum yendin beni, iyi ki o storyi attın konuşmaya başladık, rick and morty izledik, benle birlikte freddo içtin sana erik kiraz getirdim, iyi ki o çatıyı bulduk büyük gölde gezdik, iyi ki o gün spor salonunda tekrar karşılaştık, iyi ki stajların vardı bir yaz boyunca kendi kampüsümüzde hüküm sürdük. iyi ki o gün hukukta üşüdün benim tişörtümün içine girdin tişörtüm günlerce sen koktu.',
      'iyi ki o gün dutlar olgunlaşmıştı, senin canın iyi ki bi anda aramak istedi. her şey her an çok güzel kırıldı kopacak diye korktuğumuz yerleri daha da güçlenerek bağlanarak geçtik.\n\nhayatımın kızısın sen benim, zor günlerden geçtik geçiyoruz hepsini beraber atlatıyoruz, mükemmel bir ikiliyiz daha potansiyelimizin %4\'ünde falanız. manyak zamanlar yaşıycaz seninle. her yere gidicez, görücez, keşfedicez, eğlenicez. her yarışmaya katılıp beraber kazanıcaz.\n\nhayatımda olduğun için çok şanslıyım seni çok seviyorum, iyi ki varsın iyi ki benimlesin elom benim.',
    ],
    from: 'Çağrı',
    photo: null, // isteğe bağlı: ör. 'en-en-bas'
  },


  // ---------------------------------------------------------------- SORU KAPILARI
  // Kapının önünde ikiniz de durup S / ↓ basınca soru açılır. Test sayfası: sorular.html
  //
  //  Şıklı soru:   options: [...4 şık...], answer: doğru şıkkın sırası (1, 2, 3 ya da 4)
  //                Şık yazı ya da görsel olabilir: { img: 'assets/quiz/....jpg' }
  //                İkiniz de AYNI şıkkı seçince kapı açılır (Elif W/S + F, Çağrı ↑/↓ + K)
  //  Açık uçlu:    answers: ['kabul edilen cevap', 'başka yazılışı', ...]
  //                Büyük/küçük harf, boşluk ve noktalama fark etmez. Sayı cevaplarda
  //                sadece ilk sayıya bakılır ("4,08 saniye" = "4.08").
  //  suffix:       açık uçlu kutunun yanındaki sabit yazı (ör. '… Ağustos 2026' için 'Ağustos 2026')
  //  hint:         iki yanlıştan sonra görünen ipucu (isteğe bağlı)
  //  photo:        sorunun üstünde görünen fotoğraf (isteğe bağlı)
  questions: {
    q1: {
      photo: 'assets/quiz/q1.jpg',
      q: 'Evet, ışığın gazabına uğrayan o fotoğraf 📸 Peki bu fotoğrafı çektiğimiz yer olan Koru metronun ikinci çıkışından sola ve sonra da sağa dönüp gittiğimiz o ara yolda, sondan kaçıncı bankta oturup çektik bu fotoğrafı?',
      answers: ['2', 'iki', 'ikinci', 'sondan iki'],
      hint: 'Sondan sayın 😉 ne en sondaki, ne de çok uzakta',
    },
    q2: {
      photo: 'assets/quiz/q2.jpg',
      q: 'Yes aşkım, senle ilk fotomuz 🥹 Manyak iyi bir foto, üşümüş, uykusuz, yorgun… Peki bunu nerede çekmiştik? Aşağıdaki yerlerden hangisi?',
      options: [
        { img: 'assets/quiz/q2_y1.jpg' },
        { img: 'assets/quiz/q2_y2.jpg' },
        { img: 'assets/quiz/q2_dogru.jpg' },
        { img: 'assets/quiz/q2_y3.jpg' },
      ],
      answer: 3,
      hint: 'Kırmızı iğnelere iyi bakın 📍',
    },
    q3: {
      photo: 'assets/quiz/q3.jpg',
      q: 'Herkese gücünü gösteren Elif’omun o yumruğu 💪 Yumruk makinesine attığın o efsane yumruktan aldığın skor kaçtı?',
      options: ['1480', '1530', '1500', '1510'],
      answer: 3,
      hint: 'Yuvarlak bir sayıydı 💥',
    },
    q4: {
      photo: 'assets/quiz/q4.jpg',
      q: 'Peki ya bu efsane günün tarihi? 🏁 Ağustos’un kaçıydı?',
      suffix: 'Ağustos 2026',
      answers: ['19', 'on dokuz'],
      hint: 'Ayın ortasını biraz geçmişti ☀️',
    },
    q5: {
      photo: 'assets/quiz/q5.jpg',
      q: 'Bu elmaları birlikte manyak iyi bir şekilde toplayıp beraber yediğimiz gün 🍏 yarışta aramızdaki süre kaç saniyeydi?',
      options: ['4.18', '4.08', '3.98', '4.28'],
      answer: 2,
      hint: '4 saniyeyi geçmişti ama çok az ⏱️',
    },
    q6: {
      photo: 'assets/quiz/q6.jpg',
      q: 'Sana yemek yapmayı, bunları beğenmeni çok seviyorum 🥰 Hep yaparım sana yemek, hep sev sen (sen de yapabilirsin arada istersen, sorun olmaz 😌). Bu gün sana ne yemek yapmıştım?',
      answers: ['tavuk pilav', 'tavuklu pilav', 'pilav tavuk', 'pilav üstü tavuk', 'tavuk ve pilav'],
      hint: 'İçinde pirinç var 🍚',
    },
  },
};
