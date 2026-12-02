/* ============================================================
   DERS: Birinci Mektup, Birinci Suâl (Hayatın beş tabakası)

   Yazım kuralı:
     metin     : Risale'nin kendi metni. Zor kelimenin anlamını hemen
                 arkasına (( )) içinde yaz. Örnek:  merâtib‑i hayat ((hayatın mertebeleri))
     aciklama  : sade açıklama (her paragraf ayrı bir satır)
     ornek     : günlük hayattan örnek (her paragraf ayrı bir satır)
   Daha önce bir derste anlamı yazılmış kelimede (()) yazman yeter,
   anlam lügatten kendiliğinden gelir. Örnek:  tenvir (())
   Anlamı sayfada göstermek ve sesli okumak istemezsen başına ~ koy: ((~sınırlı)).
   Lügatte ve kelime kartlarında yine çıkar.
   Sayfa numarası (eRisale'deki gibi): kitapta yeni sayfa hangi bölümle başlıyorsa
   o bölüme  sayfa: 26,  yaz. Numara bölümün üstünde kesik çizgiyle görünür.
   Bir bölümde olmayan kısmı yazmayabilirsin.
   ============================================================ */

RISALE.dersEkle({
  id: 'birinci-mektup-1',            // dosya adıyla aynı olmalı
  kitap: 'Mektûbât',
  baski: 'sayfalar eRisale’ye göre',
  baslik: 'Birinci Mektup: Hayatın Beş Tabakası',
  ozet: 'Hızır (as) hayatta mı? Cevap, hayatın beş basamağı üzerinden.',

  bolumler: [
    {
      baslik: 'Başlık',
      metin: [
        'Birinci Mektup',
        'بِاسْمِهِ سُبْحَانَهُ ((O’nun adıyla; O her kusurdan uzaktır))',
        'وَاِنْ مِنْ شَيْءٍ اِلَّا يُسَبِّحُ بِحَمْدِهِ ((“Hiçbir şey yoktur ki O’nu hamd ile tesbih etmesin.” İsrâ 44))',
        'Dört Suâlin ((~sorunun)) Muhtasar ((~kısa)) Cevabıdır',
      ],
      aciklama: [
        'Bu mektup dört soruya kısa cevaplardan oluşuyor. Baştaki âyet, her şeyin kendi diliyle Allah’ı andığını hatırlatıyor. Biz burada sadece birinci soruyu okuyoruz.',
      ],
    },
    {
      baslik: 'Soru ve kısa cevap',
      sekil: {"anlatim": "Şekle bakalım. Hayatın beş tabakasını alt alta yazdık. Birinci tabaka bizim hayatımız. İkinci tabaka Hızır ve İlyas aleyhimesselâmın hayatı. Üçüncü tabaka İdris ve İsa aleyhimesselâmın hayatı. Dördüncü tabaka şehitlerin hayatı. Beşinci tabaka da kabir ehlinin ruhânî hayatı. Su nasıl buz, su ve buhar hâlinde bulunur da hepsi yine sudur; hayat da öyle, hâlleri farklıdır. Hızır ikinci tabakada yaşıyor.", "tur": "akis", "baslik": "Hayatın beş tabakası", "adimlar": [{"ad": "Birinci: bizim hayatımız", "simge": "insan"}, {"ad": "İkinci: Hızır ve İlyas", "simge": "gunes"}, {"ad": "Üçüncü: İdris ve İsâ", "simge": "lamba"}, {"ad": "Dördüncü: şehitler", "simge": "ev"}, {"ad": "Beşinci: kabir ehli", "simge": "kus"}], "alt": "Hızır ikinci tabakada yaşıyor."},
      metin: [
        'Birinci Suâl: Hazret‑i Hızır Aleyhisselâm hayatta mıdır? Hayatta ise niçin bazı mühim ulemâ ((~önemli âlimler)) hayatını kabûl etmiyorlar?',
        'Elcevap ((~cevap)): Hayattadır; fakat merâtib‑i hayat ((~hayatın mertebeleri, basamakları)) beştir. O, ikinci mertebededir. Bu sebepten bazı ulemâ hayatında şüphe etmişler.',
      ],
      aciklama: [
        'Cevap çok kısa: Hızır hayatta. Ama “hayat” tek bir çeşit değil, beş basamağı var. Hızır’ın hayatı bizimkinden farklı, ikinci basamakta. Bazı âlimler hayatı sadece bizim bildiğimiz gibi düşündükleri için onun yaşadığından şüphe etmişler.',
      ],
      ornek: [
        'Suyu düşün: buz, sıvı su ve buhar. Üçü de sudur, ama çok farklı görünür. Suyu sadece buz olarak tanıyan biri, buharı görünce “bu su olamaz” diyebilir. Hayatın da böyle farklı hâlleri var.',
      ],
    },
    {
      baslik: 'Birinci tabaka: bizim hayatımız',
      sekil: {"anlatim": "Şekle bakalım. Ortada bizim hayatımız var, etrafında dört bağı. Tek yerde bulunuruz; cumartesi aynı saatte hem derse hem düğüne gidemeyiz, birini seçeriz. Yemeye içmeye muhtacız. Uykuya mecburuz; akşam olunca ne kadar istesek de uykuya yeniliriz. Zamana bağlıyız. Birinci tabaka hayat budur.", "tur": "merkez", "baslik": "Birinci tabakanın bağları", "merkez": {"ad": "Bizim hayatımız", "simge": "insan"}, "dallar": [{"ad": "Tek yerde bulunuruz", "simge": "konum"}, {"ad": "Yemeye içmeye muhtacız", "simge": "ekmek"}, {"ad": "Uykuya mecburuz", "simge": "ay"}, {"ad": "Zamana bağlıyız", "simge": "saat"}], "alt": "Zamana, mekâna ve bedene bağlı bir hayat."},
      metin: [
        'Birinci Tabaka‑i Hayat ((~hayatın birinci katmanı)): Bizim hayatımızdır ki, çok kayıtlarla ((~sınırlarla)) mukayyettir ((bağlıdır)).',
      ],
      aciklama: [
        'Bizim hayatımız sınırlarla dolu. Aynı anda sadece bir yerde olabiliriz. Yemeye, içmeye, uyumaya mecburuz. Zamana, mekâna ve bedenimize bağlıyız.',
      ],
      ornek: [
        'Aynı cumartesi hem camideki derse hem bir akrabanın düğününe davetlisin. İkisi de aynı saatte. Birini seçmek zorundasın, çünkü bedenin tek. Akşam da ne kadar istesen uykuya yenilirsin. Birinci tabaka hayat budur.',
      ],
    },
    {
      baslik: 'İkinci tabaka: Hızır ve İlyas (as)',
      sekil: {"anlatim": "Şekle bakalım. Ortada tek bir güneş var. Aynı anda pencerede, aynada ve su damlasında görünüyor. Güneş birdir, ama binlerce yerde görünür. Bu bir benzetme; Hızır ile İlyas aleyhimesselâmın aynı anda birçok yerde bulunabilmesini akla yaklaştırıyor.", "tur": "merkez", "baslik": "Tek güneş, binlerce yerde", "merkez": {"ad": "Güneş", "simge": "gunes"}, "dallar": [{"ad": "Pencerede", "simge": "pencere"}, {"ad": "Aynada", "simge": "ayna"}, {"ad": "Su damlasında", "simge": "su"}], "alt": "Bir benzetme: aynı anda birçok yerde olmak akla yaklaşır."},
      metin: [
        'İkinci Tabaka‑i Hayat: Hazret‑i Hızır ve İlyas Aleyhimesselâm’ın hayatlarıdır ki, bir derece serbesttir. Yani bir vakitte pek çok yerlerde bulunabilirler. Bizim gibi beşeriyet levâzımatıyla ((insan olmanın zorunlu ihtiyaçlarıyla)) dâimî ((~sürekli)) mukayyet ((~bağlı)) değillerdir. Bazen istedikleri vakit bizim gibi yerler, içerler; fakat bizim gibi mecbur değillerdir. Tevâtür ((yalan üzerinde birleşmeleri imkânsız sayıda kişinin bildirmesi)) derecesinde ehl‑i şühûd ve keşif ((~manevî gözü açık ve görülmeyeni görebilen)) olan evliyânın ((~velilerin)), Hazret‑i Hızır ile mâceraları, bu tabaka‑i hayatı tenvir ((~aydınlatır)) ve ispat eder. Hattâ makàmât‑ı velâyette ((~velilik makamları arasında)) bir makam vardır ki, “Makam‑ı Hızır” tâbir edilir ((~denir)). O makama gelen bir velî, Hızır’dan ders alır ve Hızır ile görüşür. Fakat bazen o makam sâhibi yanlış olarak ayn‑ı Hızır ((~Hızır’ın kendisi)) telâkki olunur ((sanılır)).',
      ],
      aciklama: [
        'Hızır ve İlyas’ın hayatı bizimki gibi sıkı bağlı değil, biraz serbest. Aynı anda birçok yerde bulunabilirler. İsterlerse yiyip içerler, ama bizim gibi buna muhtaç değiller. Pek çok velinin Hızır’la karşılaşması bunu gösteriyor. Bir de şu var: velilikte “Makam‑ı Hızır” denen bir derece var. O dereceye ulaşan veliyi görenler bazen yanlışlıkla Hızır’ın kendisini gördüklerini sanıyor.',
      ],
      ornek: [
        'Güneş tektir, ama aynı anda binlerce pencerede, aynada, su damlasında görünür. Bu bir benzetmedir, ama “aynı anda birçok yerde olmak” akla yatar hale gelir. Makam‑ı Hızır için de şöyle düşün: babasının yanında yetişen bir oğul telefonda babası gibi konuşur, arayan kişi onu babası sanır.',
      ],
    },
    {
      baslik: 'Üçüncü tabaka: İdris ve İsâ (as)',
      sekil: {"anlatim": "Şekle bakalım. Bir lamba düşünelim. Solda cam ve tel var: ağır ve bir yere bağlı. Sağda ışık var: ağırlığı yok, bütün odaya yayılır. İdris ve İsa aleyhimesselâmın bedenleri de ışık gibi incelmiş, nurlanmış. Ortadaki perdede yazdığı gibi: nurânî letâfet. Beden var, ama ağırlık ve ihtiyaç yok gibi.", "tur": "ikiyan", "baslik": "Lamba ve ışığı", "solBaslik": "Cam ve tel", "sagBaslik": "Işık", "satirlar": [["Ağır", "Ağırlığı yok"], ["Bir yere bağlı", "Bütün odaya yayılır"]], "perde": "Nurânî letâfet: beden var, ağırlık yok gibi", "solSimge": "lamba", "sagSimge": "nur"},
      metin: [
        'Üçüncü Tabaka‑i Hayat: Hazret‑i İdris ve İsâ Aleyhimesselâm’ın tabaka‑i hayatlarıdır ki, beşeriyet levâzımatından ((~insanın zorunlu ihtiyaçlarından)) tecerrüt ile ((sıyrılıp)), melek hayatı gibi bir hayata girerek nurânî bir letâfet ((nurlu bir incelik, hafiflik)) kesbeder ((kazanır)). Âdeta beden‑i misâlî ((ışık gibi, madde ağırlığı olmayan beden)) letâfetinde ve cesed‑i necmî ((yıldız gibi parlak beden)) nurâniyetinde olan cism‑i dünyevîleriyle ((~dünyadaki bedenleriyle)) semâvâtta ((~göklerde)) bulunurlar.',
      ],
      aciklama: [
        'İdris ve İsâ’nın hayatı daha da serbest. Yeme, içme gibi insan ihtiyaçlarından tamamen kurtulmuş, melek hayatına benzer bir hayat yaşıyorlar. Dünyadaki bedenleri yok olmamış, ama ışık gibi incelmiş ve nurlanmış. Bu bedenlerle göklerde bulunuyorlar.',
      ],
      ornek: [
        'Bir lambayı düşün: cam ve tel ağır ve bir yere bağlı. Ama ondan çıkan ışık bütün odaya yayılır, ağırlığı yoktur. “Nurânî letâfet” böyle bir incelik: beden var, ama ağırlık ve ihtiyaç yok gibi.',
      ],

    },
    {
      baslik: 'İsâ’nın (as) gelişi hadisinin sırrı',
      sekil: {"anlatim": "Şekle bakalım. Solda görünen kişi, sağda temsil ettiği. Büyükelçi imza atınca bütün devlet imzaladı deriz. Hazreti İsa da batıl eklerden arınmış Hıristiyanlık topluluğunun temsilcisidir. Deccal ise Allah'ı inkâr fikrini temsil eder. Perdede yazdığı gibi: asıl ölecek olan, inkâr fikridir.", "tur": "ikiyan", "baslik": "Bir kişi, bir topluluk", "solBaslik": "Görünen kişi", "sagBaslik": "Temsil ettiği", "satirlar": [["Büyükelçi", "Bütün devlet"], ["Hz. İsâ", "Arınmış Hıristiyanlık"], ["Deccal", "Allah’ı inkâr fikri"]], "perde": "Asıl ölecek olan, inkâr fikridir", "solSimge": "insan", "sagSimge": "kalabalik"},
      alt: true,
      sayfa: 26,
      metin: [
        '“Âhirzamanda Hazret‑i İsâ Aleyhisselâm gelecek, Şerîat‑ı Muhammediye (asm) ile amel edecek” meâlindeki ((~anlamındaki)) hadîsin sırrı şudur ki: Âhirzamanda felsefe‑i tabîiyenin ((her şeyi tabiata veren, Yaratıcı’yı yok sayan felsefenin)) verdiği cereyan‑ı küfrîye ((inkâr akımına)) ve inkâr‑ı ulûhiyete ((~Allah’ı inkâra)) karşı İsevîlik dini tasaffî ederek ((arınıp)) ve hurâfâttan ((~batıl inanışlardan)) tecerrüt edip ((~sıyrılıp)) İslâmiyete inkılâp edeceği ((dönüşeceği)) bir sırada; nasıl ki, İsevîlik şahs‑ı manevîsi ((~İsevîliğin toplu, manevî kişiliği)), vahy‑i semâvî ((~gökten inen vahiy)) kılıncıyla o müthiş dinsizliğin şahs‑ı manevîsini öldürür, öyle de; Hazret‑i İsâ Aleyhisselâm, İsevîlik şahs‑ı manevîsini temsîl ederek, dinsizliğin şahs‑ı manevîsini temsîl eden Deccâlı öldürür‥ yani inkâr‑ı ulûhiyet fikrini öldürecek.',
      ],
      aciklama: [
        'Hz. İsâ’nın âhirzamanda gelip İslâm şeriatıyla amel edeceğini bildiren hadisin bir sırrı burada anlatılıyor. Âhirzamanda Allah’ı inkâr eden güçlü bir akım çıkacak. Hıristiyanlık batıl eklerden arınıp İslâm’a yaklaşacak ve vahyin gücüyle bu inkâr akımını yenecek. Hz. İsâ bu arınmış topluluğun temsilcisi olarak, inkârın temsilcisi olan Deccal’i öldürecek. Yani asıl ölecek olan, Allah’ı inkâr fikridir.',
      ],
      ornek: [
        'Bir büyükelçi bir anlaşmayı imzaladığında “Türkiye imzaladı” deriz. Büyükelçi tek bir insandır, ama o anda bütün devletin şahs‑ı manevîsini temsil eder. Burada da bir kişi bir topluluğu, bir başka kişi de bir fikri temsil ediyor.',
      ],
    },
    {
      baslik: 'Dördüncü tabaka: şehitlerin hayatı',
      sekil: {"anlatim": "Şekle bakalım. Bir taşınmayı adım adım çizdik. Eski evinden çıkar. Kamyon yola düşer. Daha güzel bir eve yerleşir. Ve sevinir: yok olmadım, daha iyi bir yere geldim der. Şehit de kendini ölmüş değil, taşınmış bilir. Onun için ayrılık acısı çekmez.", "tur": "akis", "baslik": "Daha güzel bir eve taşınmak", "adimlar": [{"ad": "Eski evinden çıkar", "simge": "ev"}, {"ad": "Kamyon yola düşer", "simge": "kamyon"}, {"ad": "Daha güzel bir eve yerleşir", "simge": "ev"}, {"ad": "“Daha iyi bir yere geldim” der", "simge": "kalp"}], "alt": "Şehit kendini ölmüş değil, taşınmış bilir."},
      metin: [
        'Dördüncü Tabaka‑i Hayat: Şühedâ ((~şehitlerin)) hayatıdır. Nass‑ı Kur’ân’la ((~Kur’an’ın açık hükmüyle)), şühedânın, ehl‑i kubûrun ((kabirdekilerin, ölülerin)) fevkınde ((üstünde)) bir tabaka‑i hayatları vardır. Evet şühedâ, hayat‑ı dünyevîlerini ((~dünya hayatlarını)) tarîk‑ı hakta ((~Hak yolunda)) fedâ ettikleri için, Cenâb‑ı Hak kemâl‑i kereminden ((~cömertliğinin en güzeliyle)) onlara hayat‑ı dünyeviyeye benzer, fakat kedersiz, zahmetsiz bir hayatı âlem‑i Berzahta ((kabir âleminde, dünya ile âhiret arasında)) onlara ihsân eder ((~bağışlar)). Onlar kendilerini ölmüş bilmiyorlar‥ yalnız kendilerinin daha iyi bir âleme gittiklerini biliyorlar‥ kemâl‑i saâdetle ((~tam bir mutlulukla)) mütelezziz oluyorlar ((lezzet alıyorlar))‥ ölümdeki firâk ((ayrılık)) acılığını hissetmiyorlar.',
      ],
      aciklama: [
        'Şehitlerin hayatı, diğer ölülerin hayatından üstündür; bunu Kur’an açıkça bildiriyor (Âl‑i İmrân 169: “Allah yolunda öldürülenleri ölü sanma, onlar diridirler”). Dünya hayatlarını Allah yolunda verdikleri için Allah onlara kabir âleminde dünyadakine benzeyen, ama üzüntüsüz ve zahmetsiz bir hayat veriyor. Kendilerini ölmüş değil, daha güzel bir yere taşınmış biliyorlar. Bu yüzden ayrılık acısı çekmiyorlar.',
      ],
      ornek: [
        'Daha iyi bir şehre, daha güzel bir eve taşınan biri kendini “yok oldum” diye düşünmez. “Daha iyi bir yere geldim” der ve sevinir. Şehidin hâli buna benzer.',
      ],
    },
    {
      baslik: 'Rüya misali',
      sekil: {"anlatim": "Şekle bakalım. İki tatilci. Soldaki gün sayan: her sabah biletine bakar, üç gün kaldı, iki gün kaldı der; tadı yarım kalır. Sağdaki dönüşü aklına getirmez; tadını tam alır. Aynı otel, aynı deniz. Kabirde de böyle: öldüğünü bilen mümin, rüyada olduğunu bilen gibidir. Şehit ise kendini diri bilir; lezzeti tamdır.", "tur": "ikiyan", "baslik": "Aynı otelde iki tatilci", "solBaslik": "Gün sayan", "sagBaslik": "Dönüşü düşünmeyen", "satirlar": [["Biletine bakıp gün sayar", "Dönüşü aklına getirmez"], ["Tadı yarım kalır", "Tadını tam alır"], ["Öldüğünü bilen mümin", "Kendini diri bilen şehit"]], "perde": "Aynı otel, aynı deniz", "solSimge": "saat", "sagSimge": "gunes"},
      alt: true,
      metin: [
        'Ehl‑i kubûrun çendan ((gerçi)) rûhları bâkîdir ((~ölümsüzdür)), fakat kendilerini ölmüş biliyorlar. Berzahta aldıkları lezzet ve saâdet, şühedânın lezzetine yetişmez. Nasıl ki, iki adam bir rüyada Cennet gibi bir güzel saraya girerler. Birisi rüyada olduğunu bilir. Aldığı keyif ve lezzet pek noksandır. “Ben uyansam şu lezzet kaçacak” diye düşünür. Diğeri rüyada olduğunu bilmiyor, hakîki lezzet ile hakîki saâdete mazhar olur ((~kavuşur)).',
      ],
      aciklama: [
        'Kabirdeki diğer müminlerin ruhları da ölümsüzdür, ama onlar öldüklerini bilirler. Bu yüzden aldıkları lezzet şehitlerinki kadar olmaz. Üstad bunu rüya ile anlatıyor: rüyada olduğunu bilen, “uyanınca bu bitecek” diye düşündüğü için tam zevk alamaz. Bilmeyen ise tam bir mutluluk yaşar.',
      ],
      ornek: [
        'Tatilde biri her gün dönüş biletine bakıp “üç gün kaldı, iki gün kaldı” diye sayıyor. Diğeri dönüşü düşünmüyor. Aynı otelde, aynı denizde olsalar da ikincisi tatilin tadını çok daha fazla alır.',
      ],

    },
    {
      baslik: 'Hz. Hamza ve Ubeyd',
      sekil: {"anlatim": "Şekle bakalım. Ortada bir hakikat var: şehitler diridir. Etrafında dört şahit ona işaret ediyor: Kur'an, sayısız olay, Hazreti Hamza'nın yardımları ve Üstad'ın rüyası. Bir haberi tek kişiden duyunca belki deriz; bu kadar şahit bir araya gelince kesin deriz. Rüya tek başına delil değil, diğerlerine eklenen bir şahitliktir.", "tur": "cevre", "baslik": "Dört şahit, bir hakikat", "merkez": {"ad": "Şehitler diridir", "simge": "nur"}, "cevre": [{"ad": "Kur’an", "simge": "kitap"}, {"ad": "Sayısız olay", "simge": "kalabalik"}, {"ad": "Hz. Hamza", "simge": "eller"}, {"ad": "Üstad’ın rüyası", "simge": "ay"}], "alt": "Tek haber “belki” dedirtir; çok şahit “kesin” dedirtir."},
      alt: true,
      sayfa: 27,
      metin: [
        'İşte âlem‑i Berzahtaki emvât ((ölülerin)) ve şühedânın hayat‑ı Berzahiyeden ((~kabir hayatından)) istifadeleri, öyle farklıdır. Hadsiz ((~sayısız)) vâkıâtla ((~olaylarla)) ve rivâyâtla ((~nakledilen haberlerle)) şühedânın bu tarz‑ı hayata mazhariyetleri ((~kavuşmaları)) ve kendilerini sağ bildikleri sâbit ve kat’îdir ((~kesindir)).',
        'Hattâ Seyyidü’ş‑şühedâ ((~şehitlerin efendisi)) olan Hazret‑i Hamza Radıyallahu Anh, mükerrer ((~tekrar tekrar yaşanan)) vâkıâtla ((~)) kendine iltîcâ eden ((sığınan)) adamları muhâfaza etmesi‥ ve dünyevî işlerini görmesi ve gördürmesi gibi çok vâkıâtla, bu tabaka‑i hayat tenvir ((~)) ve ispat edilmiş.',
        'Hattâ – ben kendim – Ubeyd isminde bir yeğenim ve talebem vardı. Benim yanımda ve benim yerime şehit olduktan sonra, üç aylık mesâfede esârette ((~esirlikte)) bulunduğum zaman, mahall‑i defnini ((~gömüldüğü yeri)) bilmediğim hâlde, bence bir rüya‑yı sâdıkada ((doğru, gerçeğe uygun bir rüyada)), tahte’l‑arz ((yer altında)) bir menzil ((~ev, konak)) sûretindeki kabrine girmişim. Onu şühedâ tabaka‑i hayatında gördüm. O, beni ölmüş biliyormuş. Benim için çok ağladığını söyledi. Kendisini hayatta biliyor; fakat, Rus’un istîlâsından ((~işgalinden)) çekindiği için, yer altında kendine güzel bir menzil yapmış. İşte bu cüz’î ((~küçük, tek)) rüya, bazı şerâit ve emârâtla ((şartlar ve işaretlerle)), geçen hakikate, bana şühûd ((gözle görme)) derecesinde bir kanâat vermiştir.',
      ],
      aciklama: [
        'Ölülerin ve şehitlerin kabir hayatından aldıkları pay işte bu kadar farklıdır. Şehitlerin kendilerini diri bildiği, sayısız olay ve rivayetle kesinleşmiştir. Örneğin Hz. Hamza’nın kendisine sığınanları koruduğu ve işlerine yardım ettiği birçok olay anlatılır.',
        'Üstad kendi yaşadığını da anlatıyor: yeğeni ve talebesi Ubeyd, onun yanında şehit düşmüş. Üstad o sırada Rusya’da esirken, Ubeyd’in nereye gömüldüğünü bilmeden onu rüyasında görmüş. Ubeyd kendini diri biliyor, Üstad’ı ise öldü sanıp ağlıyormuş. Rus işgalinden çekindiği için yer altında güzel bir ev yapmış.',
        'Dikkat edilecek bir nokta: Üstad bu rüyayı tek başına delil yapmıyor. “Bazı şartlar ve işaretlerle” diyor; asıl delil Kur’an ve sayısız olay, rüya ise onun kalbinde bu hakikati pekiştiriyor.',
      ],
      ornek: [
        'Bir haberi tek bir kişiden duyarsak “belki” deriz. Ama aynı haberi birçok güvenilir kişi farklı yerlerden anlatırsa “kesin” deriz. Şehitlerin diri olduğu da böyle sayısız kaynakla sabit; Üstad’ın rüyası bunlara eklenen bir şahitliktir.',
      ],
    },
    {
      baslik: 'Beşinci tabaka: kabir ehlinin ruhânî hayatı',
      sekil: {"anlatim": "Şekle bakalım. Ortada ölüm var; onu bir kapı gibi çizdik, çünkü ölüm yok olmak değildir. Üç anlamı var. Birincisi yer değiştirmek; Türkiye'den Hollanda'ya göçen biri köyünde görünmez, ama yok olmamıştır. İkincisi ruhun bedenden kurtulup serbest kalması; kafesinden çıkan bir kuş gibi. Üçüncüsü terhis; askerliği biten asker üniformasını bırakıp evine döner.", "tur": "merkez", "baslik": "Ölüm yok olmak değil", "merkez": {"ad": "Ölüm", "simge": "kapi"}, "dallar": [{"ad": "Yer değiştirmek", "simge": "ucak"}, {"ad": "Ruhun serbest kalması", "simge": "kus"}, {"ad": "Terhis: görev bitti", "simge": "ev"}], "alt": "Ölüm bir tebdil-i mekândır, yani yer değiştirmektir."},
      metin: [
        'Beşinci Tabaka‑i Hayat: Ehl‑i kubûrun ((~kabirdekilerin)) hayat‑ı rûhânileridir ((~ruh olarak yaşadıkları hayattır)). Evet mevt ((ölüm)); tebdil‑i mekândır ((~yer değiştirmektir)), ıtlâk‑ı rûhtur ((ruhun serbest bırakılmasıdır)), vazifeden terhistir ((~görevden terhis edilmektir)); îdâm ((yok edilme)) ve adem ((yokluk)) ve fenâ ((yok olup gitme)) değildir. Hadsiz vâkıâtla ((~sayısız olayla)) ervâh‑ı evliyânın ((~velilerin ruhlarının)) temessülleri ((bir şekle girip görünmeleri)) ve ehl‑i keşfe ((~manevî gözü açık olanlara)) tezâhürleri ((~görünmeleri)) ve sâir ((~diğer)) ehl‑i kubûrun yakazaten ve menâmen ((uyanıkken ve rüyada)) bizlerle münâsebetleri ((~ilişkileri)) ve vâkıa mutâbık olarak ((~gerçeğe uygun şekilde)) bizlere ihbarâtları ((~haber vermeleri)) gibi çok delâil ((~deliller)), o tabaka‑i hayatı tenvir ve ispat eder. Zâten bekà‑i rûh’a ((~ruhun ölümsüzlüğüne)) dair “Yirmi dokuzuncu Söz” bu tabaka‑i hayatı delâil‑i kat’iyye ile ((~kesin delillerle)) ispat etmiştir.',
      ],
      aciklama: [
        'Beşinci basamak, kabirdeki bütün insanların ruh olarak yaşadığı hayattır. Ölüm yok olmak değildir. Ölüm üç şeydir: bir yerden başka bir yere geçmek, ruhun bedenden kurtulup serbest kalması ve dünyadaki görevin bitip terhis edilmek. Velilerin ruhlarının görünmesi, ölülerin rüyada ya da uyanıkken bizimle ilişki kurması ve doğru çıkan haberler vermesi bunun delilleridir. Ruhun ölümsüzlüğü Yirmi Dokuzuncu Söz’de ayrıca kesin delillerle anlatılmıştır.',
      ],
      ornek: [
        'Askerliğini bitiren bir asker terhis olur. Ama terhis olmak yok olmak değildir; üniformasını bırakıp evine, ailesine döner. Ya da Türkiye’den Hollanda’ya göçen birini düşün: memleketteki köyünde artık görünmez, ama yok olmamıştır, başka bir yerde yaşamaya devam ediyor. Ölüm de böyle bir “tebdil‑i mekân”dır.',
      ],
    },
  ],

  sorular: [
    'Hayatın beş tabakasını duyunca ölüme bakışımız nasıl değişiyor?',
    'Ölümü “terhis” ve “yer değiştirmek” olarak düşünmek, bir yakınımızı kaybettiğimizde bize ne kazandırır?',
    'Şehitler neden öldüklerini bilmiyor? Bundan Allah yolunda verilen bir şeyin değeri hakkında ne anlıyoruz?',
  ],
});
