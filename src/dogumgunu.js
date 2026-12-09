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
  // Haritadaki 5 soru kapısı (q1…q5). Kapının önünde ikiniz de durup S / ↓ basınca soru açılır.
  //
  //  Şıklı soru:   options: [...4 şık...], answer: doğru şıkkın sırası (1, 2, 3 ya da 4)
  //                İkiniz de AYNI şıkkı seçince kapı açılır (Elif A/D + S, Çağrı ←/→ + ↓)
  //  Açık uçlu:    answers: ['kabul edilen cevap', 'başka yazılışı', ...]
  //                Büyük/küçük harf, boşluk ve noktalama fark etmez.
  //  hint:         iki yanlıştan sonra görünen ipucu (isteğe bağlı)
  //  photo:        sorunun üstünde görünen fotoğraf (isteğe bağlı)
  //
  // ŞİMDİLİK yer tutucu sorular var: Çağrı kendi fotoğraflı sorularıyla değiştirecek.
  questions: {
    q1: {
      photo: null,
      q: 'Isınma sorusu 🎂 Elif bugün kaç yaşına giriyor?',
      options: ['21', '22', '23', 'Hep 18 💅'],
      answer: 2,
      hint: 'Pastada kaç mum vardı? 🕯️',
    },
    q2: {
      photo: null,
      q: 'Elif hangi gün doğdu? (10 Aralık 2001)',
      options: ['Pazartesi', 'Cuma', 'Pazar', 'Çarşamba'],
      answer: 1,
      hint: 'Haftanın en sevilmeyen günü… ama o gün çok güzel bir şey oldu 💖',
    },
    q3: {
      photo: null,
      q: 'Elif’in doğduğu yıl? (yazın, Enter’a basın)',
      answers: ['2001'],
      hint: '20…01 🙂',
    },
    q4: {
      photo: null,
      q: 'Bu oyunun adı ne? (yazın, Enter’a basın)',
      answers: ['eloxck'],
      hint: 'Harita seçim ekranının en üstünde kocaman yazıyor 👀',
    },
    q5: {
      photo: null,
      q: 'Son soru 💞 Çağrı Elif’i ne kadar seviyor?',
      options: ['Çok', 'Çok çok', 'Pastadaki mumlar kadar', 'Hepsinden fazla ♾️'],
      answer: 4,
      hint: 'Ölçülemez 😌',
    },
  },
};
