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
    title: 'Sevgili Elif’im 💌',
    text: 'Buraya Çağrı’nın mektubu gelecek.\n\n(src/dogumgunu.js dosyasında letter → text kısmını değiştir.)',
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
