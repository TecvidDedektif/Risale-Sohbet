/* ============================================================
   DERS: Birinci Mektup, İkinci Suâl (Ölüm nasıl nimet olur?)

   Yazım kuralı:
     metin     : Risale'nin kendi metni. Zor kelimenin anlamını hemen
                 arkasına (( )) içinde yaz. Örnek:  mevt ((ölüm))
     aciklama  : sade açıklama (her paragraf ayrı bir satır)
     ornek     : günlük hayattan örnek (her paragraf ayrı bir satır)
   Daha önce anlamı yazılmış kelimede (()) yazman yeter,
   anlam lügatten kendiliğinden gelir. Örnek:  mevt (())
   Anlamı sayfada göstermek ve sesli okumak istemezsen başına ~ koy: ((~sınırlı)).
   Lügatte ve kelime kartlarında yine çıkar.
   Sayfa numarası (eRisale'deki gibi): kitapta yeni sayfa hangi bölümle başlıyorsa
   o bölüme  sayfa: 28,  yaz. Numara bölümün üstünde kesik çizgiyle görünür.
   ============================================================ */

RISALE.dersEkle({
  id: 'birinci-mektup-2',            // dosya adıyla aynı olmalı
  kitap: 'Mektûbât',
  baski: 'sayfalar eRisale’ye göre',
  baslik: 'Birinci Mektup: Ölüm Nasıl Nimet Olur?',
  ozet: 'İkinci Suâl: ölüm de hayat gibi yaratılmıştır. Çekirdek ve sümbül misali, nimet oluşunun dört yönü.',

  bolumler: [
    {
      baslik: 'Soru',
      sekil: {"anlatim": "Şekle bakalım. Bir binanın yıkılışına iki göz bakıyor. Dışarıdan bakan, yazık oldu, yıkıldı der; ona göre her şey dağılıp gidiyor. Planı bilen mühendis ise yerine daha güzelinin yapılacağını bilir; onun gözünde bu planlı bir geçiştir. Soru şu: ölüme hangi gözle bakacağız?", "tur": "ikiyan", "baslik": "Bir yıkıma iki göz", "solBaslik": "Dışarıdan bakan", "sagBaslik": "Planı bilen mühendis", "satirlar": [["“Yazık oldu, yıkıldı”", "“Yerine daha güzeli yapılacak”"], ["Dağılıp gidiyor", "Planlı bir geçiş"]], "perde": "Ölüme hangi gözle bakacağız?", "solSimge": "kirik", "sagSimge": "bina"},
      sayfa: 28,
      metin: [
        'İkinci Suâl',
        'Furkàn‑ı Hakîm’de ((~hikmetli Kur’an’da)) اَلَّذ۪ي خَلَقَ الْمَوْتَ وَالْحَيٰوةَ لِيَبْلُوَكُمْ اَيُّكُمْ اَحْسَنُ عَمَلًا ((“O, hanginizin daha güzel amel yapacağını sınamak için ölümü ve hayatı yaratandır.” Mülk 2)) gibi âyetlerde; “Mevt (()) dahi, hayat gibi mahlûktur ((~yaratılmıştır)), hem bir nîmettir.” diye ifhâm ediliyor ((anlatılıyor, bildiriliyor)). Hâlbuki zâhiren ((~görünüşte)) mevt; inhilâldir ((dağılmaktır)), ademdir ((yokluktur)), tefessühtür ((çürümektir)), hayatın sönmesidir, hêdimü’l‑lezzâttır ((lezzetleri yıkıp bitirendir))‥ nasıl mahlûk ve nîmet olabilir?',
      ],
      aciklama: [
        'Kur’an, Mülk Sûresi’nde ölümün de hayat gibi “yaratıldığını” söylüyor. Yaratılan bir şey ise boş ve anlamsız olamaz; üstelik âyetlerden ölümün bir nimet olduğu da anlaşılıyor. Soru şu: ölüm dışarıdan bakınca dağılmak, çürümek, yok olmak ve bütün lezzetlerin bitmesi gibi görünüyor. Böyle bir şey nasıl “yaratılmış” ve “nimet” olabilir?',
      ],
      ornek: [
        'Bir binanın yıkıldığını gören biri önce “yazık oldu” der. Ama yıkımı bir mühendis planlamışsa ve yerine daha güzeli yapılacaksa, o yıkım da işin bir parçasıdır. Soru, ölüme hangi gözle bakacağımızı soruyor.',
      ],
    },
    {
      baslik: 'Kısa cevap: ölüm bir terhistir',
      sekil: {"anlatim": "Şekle bakalım. Bir okul yolu çizdik. Dünya okulunda görev yaparız. Son gün gelir; bu ölümdür. Ama bu bir yok oluş değil, mezuniyettir; yani terhis. Asıl hayat işte o zaman başlar. Altta yazdığı gibi: bu, sonsuz hayata bir davettir.", "tur": "akis", "baslik": "Dünya okulundan mezuniyet", "adimlar": [{"ad": "Dünya okulu: görev", "simge": "kitap"}, {"ad": "Son gün: ölüm", "simge": "saat"}, {"ad": "Mezuniyet: terhis", "simge": "kep"}, {"ad": "Asıl hayat başlar", "simge": "nur"}], "alt": "Ölüm; terhis, mola ve sonsuz hayata davettir."},
      metin: [
        'Elcevap: “Birinci Suâl”in cevabının âhirinde ((~sonunda)) denildiği gibi; mevt, vazife‑i hayattan ((~hayat görevinden)) bir terhistir ((~)), bir paydostur ((~iş bırakmadır, moladır)), bir tebdil‑i mekândır ((~)), bir tahvîl‑i vücûddur ((~vücudun başka bir hâle geçmesidir)), hayat‑ı bâkiyeye ((~sonsuz hayata)) bir dâvettir, bir mebde’dir ((başlangıçtır)), bir hayat‑ı bâkiyenin mukaddimesidir ((~girişidir)). Nasıl ki, hayatın dünyaya gelmesi bir halk ((yaratma)) ve takdir ((ölçüp belirleme)) iledir. Öyle de; dünyadan gitmesi de bir halk ve takdir ile, bir hikmet ve tedbir ((~düzenleme)) iledir.',
      ],
      aciklama: [
        'Cevap, birinci sorunun sonuna bağlanıyor: ölüm yok olmak değildir. Hayat görevinden terhistir, moladır, bir yerden başka bir yere geçmektir, sonsuz hayata davettir ve o hayatın başlangıcıdır.',
        'Doğum nasıl Allah’ın yaratması ve planıyla oluyorsa, ölüm de öyledir. Rastgele bir kaza değil, hikmetle düzenlenmiş bir geçiştir.',
      ],
      ornek: [
        'Okulun son günü bir bitiştir, ama kimse mezuniyete “yok oluş” demez. Diploma töreni, asıl hayatın başladığı gündür. Ölüm de dünya okulundan mezuniyet gibidir.',
      ],
    },
    {
      baslik: 'Çekirdeğin ölümü, sümbülün hayatı',
      sekil: {"anlatim": "Şekle bakalım. Saksıya bir fasulye ektik. Tohum toprağa girer. Toprak altında yarılır, şekli bozulur. Burada yol ikiye ayrılır. Erken bakan, bozuldu diye üzülür. Sabreden ise yeşil filizi görür. Bozulma sandığı şey, filizin doğumuydu. Altta yazdığı gibi: çekirdeğin ölümü, sümbülün hayatıdır.", "tur": "yol", "baslik": "Saksıdaki fasulye", "adimlar": [{"ad": "Tohum toprağa girer", "simge": "tohum"}, {"ad": "Toprak altında yarılır", "simge": "toprak"}], "dallar": [{"ad": "Erken bakan", "not": "“Bozuldu” diye üzülür", "simge": "soru", "ton": "soluk"}, {"ad": "Sabreden", "not": "Yeşil filizi görür", "simge": "fidan", "ton": "parlak"}], "alt": "Çekirdeğin ölümü, sümbülün hayatıdır."},
      metin: [
        'Çünkü, en basit tabaka‑i hayat olan hayat‑ı nebâtiyenin ((bitki hayatının)) mevti, hayattan daha muntazam ((~düzenli)) bir eser-i sanat ((~sanat eseri)) olduğunu gösteriyor. Zîra ((~çünkü)) meyvelerin, çekirdeklerin, tohumların mevti, tefessüh ((~çürüme)) ile, çürümek ve dağılmakla göründüğü hâlde, gayet muntazam bir muâmele‑i kimyeviye ((~kimyasal işlem)) ve mîzanlı ((~ölçülü)) bir imtizacât‑ı unsuriye ((elementlerin birbirine karışması)) ve hikmetli bir teşekkülât‑ı zerreviyeden ((zerrelerin düzenlenmesinden)) ibaret olan bir yoğurmaktır ki, bu görünmeyen intizamlı ((~düzenli)) ve hikmetli ölümü, sünbülün ((başağın, filizin)) hayatıyla tezâhür ediyor ((~ortaya çıkıyor)).',
        'Demek çekirdeğin mevti, sünbülün mebde-i hayatıdır ((~hayatının başlangıcıdır)); belki ayn‑ı hayatı ((~hayatının ta kendisi)) hükmünde olduğu için, şu ölüm dahi, hayat kadar mahlûk ve muntazamdır.',
      ],
      aciklama: [
        'Delil en basit hayattan, bitkiden geliyor. Toprağa düşen tohum dışarıdan bakınca çürüyor ve dağılıyor gibidir. Oysa toprağın altında çok düzenli bir kimya işliyor: maddeler ölçüyle karışıyor, zerreler hikmetle diziliyor. Bu görünmeyen düzen, filiz topraktan çıkınca belli oluyor.',
        'Yani çekirdeğin ölümü, sümbülün hayatının başlangıcıdır; hatta hayatının ta kendisi gibidir. Öyleyse bu ölüm de hayat kadar yaratılmış ve düzenlidir.',
      ],
      ornek: [
        'Saksıya fasulye eken bir çocuk, birkaç gün sonra tohumu merak edip toprağı açarsa yarılmış, şekli bozulmuş bir tane görür ve “bozuldu” diye üzülür. Bir hafta sabretse aynı taneden yeşil bir filizin çıktığını görecekti. Bozulma sandığı şey, filizin doğumuydu.',
      ],
    },
    {
      baslik: 'Yiyeceklerin ölümü',
      sekil: {"anlatim": "Şekle bakalım. Elmanın yükselişini basamak basamak çizdik. İlk basamakta bitki hayatı: daldaki elma. Sonra midede ölür; kana ve enerjiye karışır. Ve insan hayatına yükselir: artık senin ayağınla yürür, aklınla düşünür, dilinle dua eder. Bu ölüm bir kayıp değil, bir terfidir.", "tur": "basamak", "baslik": "Elmanın terfisi", "basamaklar": [{"ad": "Bitki", "not": "daldaki elma", "simge": "elma"}, {"ad": "Midede “ölür”", "not": "kana, enerjiye karışır", "simge": "alev"}, {"ad": "İnsan", "not": "yürür, düşünür, dua eder", "simge": "insan"}], "alt": "Bu ölüm kayıp değil, terfidir."},
      alt: true,
      metin: [
        'Hem zîhayat ((canlı)) meyvelerin yâhut hayvanların mide‑i insaniyede ((~insan midesinde)) ölümleri, hayat‑ı insaniyeye ((~insan hayatına)) çıkmalarına menşe ((~kaynak, sebep)) olduğundan; “o mevt, onların hayatından daha muntazam ve mahlûk” denilir.',
      ],
      aciklama: [
        'İkinci delil: bir meyve ya da hayvan, insanın midesinde “ölür”. Ama o ölümle insan bedenine karışır ve bitki ya da hayvan hayatından insan hayatına yükselir. Bu ölüm bir kayıp değil, bir terfidir; o yüzden hayatlarından bile daha düzenli ve yaratılmış sayılır.',
      ],
      ornek: [
        'Sabah yediğin elma, öğlene kadar senin kanına ve enerjine karışır; yürüyen ayağında, düşünen aklında, dua eden dilinde pay sahibi olur. Dalındaki elma bunu yapamazdı.',
      ],
    },
    {
      baslik: 'Sonuç: insan da bir çekirdek gibidir',
      sekil: {"anlatim": "Şekle bakalım. Solda bahçeye gömülen bir lale soğanı, sağda insan. Soğan toprağa gömülür; insan kabre konur. Soğan kış boyu bekler; insan da bir süre kabir âleminde kalır. Soğan baharda çiçek açar; insan da sonsuz hayatın filizini verir. Ortadaki perdede yazdığı gibi: toprağa girmek, çiçeğin ilk adımıdır.", "tur": "ikiyan", "baslik": "Lale soğanı ve insan", "solBaslik": "Lale soğanı", "sagBaslik": "İnsan", "satirlar": [["Toprağa gömülür", "Kabre konur"], ["Kış boyu bekler", "Kabir âleminde kalır"], ["Baharda çiçek açar", "Sonsuz hayatın filizini verir"]], "perde": "Toprağa girmek, çiçeğin ilk adımıdır", "solSimge": "cicek", "sagSimge": "insan"},
      metin: [
        'İşte en ednâ ((en aşağı, en basit)) tabaka‑i hayat olan hayat‑ı nebâtiyenin mevti, böyle mahlûk, hikmetli ve intizamlı olsa, tabaka‑i hayatın en ulvîsi ((~en yücesi)) olan hayat‑ı insaniyenin ((~insan hayatının)) başına gelen mevt; elbette yer altına girmiş bir çekirdeğin hava âleminde bir ağaç olması gibi, yer altına giren bir insan da, âlem‑i Berzahta (()), elbette bir hayat‑ı bâkiye ((~sonsuz hayat)) sümbülü verecektir.',
        'Amma ((~ama)) mevt, nîmet olduğunun ciheti ((~yönü)) ise, çok vücûhundan ((yönlerinden)) dört vechine ((~yönüne)) işâret ederiz.',
      ],
      aciklama: [
        'En basit hayat olan bitkinin ölümü bile bu kadar düzenli ve hikmetliyse, hayatın en yücesi olan insan hayatının ölümü elbette öyledir. Toprağa giren çekirdek hava âleminde ağaç olur. Toprağa giren insan da kabir âleminde sonsuz hayatın filizini verir.',
        'Buraya kadar ölümün “yaratılmış” olduğu anlatıldı. Şimdi “nimet” oluşunun pek çok yönünden dördü sayılacak.',
      ],
      ornek: [
        'Bahçesine lale soğanı gömen biri “gömdüm, bitti” diye yas tutmaz. Kış boyunca toprağa bakar ve baharı bekler, çünkü soğanın toprağa girmesinin çiçeğin ilk adımı olduğunu bilir.',
      ],
    },
    {
      baslik: 'Birinci yön: sevdiklerine kavuşmak',
      sekil: {"anlatim": "Şekle bakalım. Havaalanında bir kesin dönüş. Ortada yıllarca gurbette çalışmış, şimdi gurbetten dönen biri var. Etrafında onu bekleyenler: annesi, kardeşleri, çocukluk arkadaşları. Onun için bu bir ayrılık değil, kavuşma günüdür. Mümin için ölüm de böyle: önden giden anne baba, dedeler ve eski dostlarla kavuşma kapısıdır.", "tur": "cevre", "baslik": "Havaalanında kavuşma", "merkez": {"ad": "Gurbetten dönen", "simge": "ucak"}, "cevre": [{"ad": "Annesi", "simge": "kalp"}, {"ad": "Kardeşleri", "simge": "kalabalik"}, {"ad": "Arkadaşları", "simge": "eller"}], "alt": "Mümin için ölüm de bir kavuşma kapısıdır."},
      sayfa: 29,
      metin: [
        'Birincisi: Ağırlaşmış olan vazife‑i hayattan ve tekâlif‑i hayatiyeden ((hayatın yüklerinden, sorumluluklarından)) âzat edip ((~kurtarıp)), yüzde doksan dokuz ahbabına ((~dostlarına, sevdiklerine)) kavuşmak için, âlem‑i Berzahta bir visâl ((kavuşma)) kapısı olduğundan, en büyük bir nîmettir.',
      ],
      aciklama: [
        'İnsan yaşlandıkça hayatın yükü ağırlaşır ve sevdiklerinin çoğu öbür tarafa göçmüş olur: anne baba, dedeler, eski dostlar. Ölüm, insanı bu ağırlaşan yükten kurtarır ve o sevdiklerine kavuşturan kapı olur.',
      ],
      ornek: [
        'Yıllarca gurbette çalışmış biri kesin dönüş yaptığında işini ve alıştığı sokağı geride bırakır. Ama havaalanında onu annesi, kardeşleri ve çocukluk arkadaşları karşılar. Onun için o gün bir ayrılık değil, kavuşma günüdür.',
      ],
    },
    {
      baslik: 'İkinci yön: zindandan ferahlığa',
      sekil: {"anlatim": "Şekle bakalım. Solda bir bekleme salonu, sağda kapının ardı. Salon kalabalık ve havasız; insan saatlerce ayakta bekler. Kapının ardı ferah ve geniş; orada onu bekleyenler var. Adı okununca sevinir, salonu bıraktığına üzülmez. Mümin için dünya da dar ve sarsıntılıdır; ölüm onu sonsuz ve acısız bir rahmete çıkarır.", "tur": "ikiyan", "baslik": "Bekleme salonu ve kapının ardı", "solBaslik": "Bekleme salonu", "sagBaslik": "Kapının ardı", "satirlar": [["Kalabalık, havasız", "Ferah, geniş"], ["Saatlerce ayakta", "Seni bekleyenler var"], ["Dünya: dar, sarsıntılı", "Rahmet: sonsuz, acısız"]], "perde": "Adın okununca sevinirsin", "solSimge": "saat", "sagSimge": "kapi"},
      alt: true,
      metin: [
        'İkincisi: Dar, sıkıntılı, dağdağalı ((gürültülü, karışık)), zelzeleli ((~sarsıntılı)) dünya zindânından çıkarıp; vüs’atli ((geniş, ferah)), sürûrlu ((~sevinçli)), ızdırapsız ((~acısız)), bâkî ((~sonsuz)) bir hayata mazhariyetle ((~kavuşmakla)) Mahbûb‑u Bâkî’nin ((sonsuz Sevgili’nin, yani Allah’ın)) dâire‑i rahmetine ((~rahmet dairesine)) girmektir.',
      ],
      aciklama: [
        'Dünya, iman edenin gözünde dar, gürültülü ve sarsıntılı bir yerdir. Ölüm, oradan çıkıp geniş, sevinçli, acısız ve sonsuz bir hayata, Allah’ın rahmetine girmektir.',
      ],
      ornek: [
        'Kalabalık ve havasız bir bekleme salonunda saatlerce ayakta bekleyen biri, adı okununca sevinir. Çünkü kapının arkasında ferah bir yer ve onu bekleyenler vardır. Salonu bıraktığı için üzülmez.',
      ],
    },
    {
      baslik: 'Üçüncü yön: yaşlılığın ağırlığı',
      sekil: {"anlatim": "Şekle bakalım. Sonbahar gelir, kış yaklaşır. Burada iki ihtimal var. Yaprak dökülmeseydi, kar üstünde birikir, dallar kırılırdı. Yaprak dökülünce ağaç rahatlar, baharda yenisi çıkar. Altta yazdığı gibi: yaprağın düşmesi ağaca zarar değil, rahmettir. Hiç ölmeden sonsuza kadar yaşlanmak da insanın kendisi için ne kadar ağır olurdu.", "tur": "yol", "baslik": "Ağaç yaprağını neden döker?", "adimlar": [{"ad": "Sonbahar gelir", "simge": "yaprak"}, {"ad": "Kış yaklaşır", "simge": "kar"}], "dallar": [{"ad": "Yaprak dökülmeseydi", "not": "Kar birikir, dallar kırılırdı", "simge": "kirikdal", "ton": "soluk"}, {"ad": "Yaprak dökülünce", "not": "Ağaç rahatlar, baharda yenisi çıkar", "simge": "agac", "ton": "parlak"}], "alt": "Yaprağın düşmesi ağaca zarar değil, rahmettir."},
      alt: true,
      metin: [
        'Üçüncüsü: İhtiyarlık gibi, şerâit‑i hayatiyeyi ((~hayat şartlarını)) ağırlaştıran bir çok esbap ((~sebepler)) vardır ki; mevti, hayatın pek fevkınde (()) nîmet olarak gösterir.',
        'Meselâ, sana ızdırap ((~acı, üzüntü)) veren pek ihtiyar olmuş peder ve vâliden ((baban ve annen)) ile beraber, ceddin ((~dedenin)) cedleri ((~dedeleri)), sefâlet‑i hâlleriyle ((~perişan hâlleriyle)) senin önünde şimdi bulunsaydı; hayat ne kadar nıkmet ((azap, sıkıntı)), mevt ne kadar nîmet olduğunu bilecektin.',
        'Hem meselâ, güzel çiçeklerin âşıkları olan güzel sineklerin ((~uçan küçük böceklerin)), kışın şedâidi ((şiddetli zorlukları)) içinde hayatları ne kadar zahmet‥ ve ölümleri ne kadar rahmet olduğu anlaşılır.',
      ],
      aciklama: [
        'Yaşlılık gibi, hayatı ağırlaştıran sebepler vardır. Ölüm hiç olmasaydı, çok yaşlanmış anne babanla birlikte dedelerinin dedeleri de güçsüz ve perişan hâlde önünde duracaktı. O zaman ölümsüz bir hayatın ne kadar ağır, ölümün ne kadar büyük bir nimet olduğunu anlardın.',
        'Çiçeklere âşık böcekler de böyledir: kış gelip çiçekler gidince yaşamak onlar için zahmet, ölüm ise rahmettir.',
        'Dikkat edilecek nokta: burada yaşlılar yük sayılmıyor. Anlatılan, hiç ölmeden sonsuza kadar yaşlanmanın insanın kendisi için ne kadar ağır olacağıdır.',
      ],
      ornek: [
        'Sonbaharda ağaç yaprağını döker. Dökmeseydi kışın kar o yaprakların üstünde birikir ve dalları kırardı. Yaprağın düşmesi ağaca zarar değil, rahmettir; baharda yenisi gelir.',
      ],
    },
    {
      baslik: 'Dördüncü yön: uykunun büyük kardeşi',
      sekil: {"anlatim": "Şekle bakalım. Solda uyku, sağda ölüm. Uyku küçük kardeştir; ölüm büyük. Uyku her gece uğrar; yorgunu ve hastayı dinlendirir. Ağrıdan kıvranan bir hasta sabaha karşı uyuyunca başındakiler, şükür biraz dinlendi der. Ölüm ise eceliyle, Allah'ın takdir ettiği vakitte gelir; ağır dertler içindeki bir mümine o zaman rahmet olur. Perdede yazdığı gibi: vakti Rabbimiz belirler, hayat bir emanettir.", "tur": "ikiyan", "baslik": "İki kardeş: uyku ve ölüm", "solBaslik": "Uyku", "sagBaslik": "Ölüm", "satirlar": [["Küçük kardeş", "Büyük kardeş"], ["Her gece uğrar", "Eceliyle, vakti gelince"], ["Yorgunu, hastayı dinlendirir", "Dertli mümine rahmet olur"]], "perde": "Vakti Rabbimiz belirler; hayat bir emanettir", "solSimge": "ay", "sagSimge": "nur"},
      alt: true,
      metin: [
        'Dördüncüsü: Nevm ((uyku)), nasıl ki bir rahat, bir rahmet, bir istirahattir; hususan ((~özellikle)) musîbet‑zedeler ((~başına musibet gelmiş olanlar)), yaralılar, hastalar için. Öyle de; nevmin büyük kardeşi olan mevt dahi, musîbet‑zedelere ve intihara sevkeden ((~sürükleyen)) belâlarla müptelâ olanlar ((~yakalanmış olanlar)) için ayn-ı nîmet ((~nimetin ta kendisi)) ve rahmettir.',
      ],
      aciklama: [
        'Uyku herkes için dinlenmedir; dertli, yaralı ve hasta için ise ayrıca bir rahmettir. Ölüm, uykunun büyük kardeşidir. Çok ağır dertlere düşmüş bir mümin için, eceliyle geldiğinde bir dinlenme ve rahmet olur.',
        'Dikkat edilecek nokta: bu cümle intiharı hoş görmez. İslam’da insanın kendi canına kıyması haramdır, çünkü hayat bir emanettir. Üstad burada ölümü aramayı değil, Allah’ın takdir ettiği vakitte gelen ölümün rahmet yönünü anlatıyor.',
        'Sohbette biri gerçekten böyle ağır bir sıkıntıdan söz ederse konuyu geçiştirmeyin. Onu yalnız bırakmayın ve bir doktordan ya da uzmandan yardım almasına destek olun.',
      ],
      ornek: [
        'Gece boyunca ağrıdan kıvranan bir hasta sabaha karşı uykuya dalınca yüzü gevşer. Başında bekleyenler “şükür, biraz dinlendi” der. Uyku ona o an verilmiş bir rahmettir.',
      ],
    },
    {
      baslik: 'Bir kayıt: dalâlet ehli için',
      sekil: {"anlatim": "Şekle bakalım. İki yolcu yola çıkmış. Solda iman gözüyle bakan, sağda imansız bakışla. Soldakinin varacağı yer belli; orada sevdikleri bekliyor. Ölüm onun için kavuşma ve nimettir. Sağdakine göre nereye gittiği meçhul, kimsesi de yok; onun gözünde her şey sıkıntı üstüne sıkıntı. Perdede yazdığı gibi: yol aynı, yolcunun bildiği farklı. Sayılan dört nimet, iman edenler içindir.", "tur": "ikiyan", "baslik": "Aynı yol, iki yolcu", "solBaslik": "İman gözüyle", "sagBaslik": "İmansız bakışla", "satirlar": [["Varacağı yer belli", "Nereye gittiği meçhul"], ["Sevdikleri bekliyor", "Kimsesi yok"], ["Ölüm: kavuşma, nimet", "Sıkıntı üstüne sıkıntı"]], "perde": "Yol aynı, yolcunun bildiği farklı", "solSimge": "nur", "sagSimge": "soru"},
      alt: true,
      metin: [
        'Amma ehl‑i dalâlet ((~doğru yoldan sapmış, imansız olanlar)) için, müteaddit ((birçok)) Söz’lerde kat’î ((~kesin)) ispat edildiği gibi; mevt dahi hayat gibi nıkmet ((~)) içinde nıkmet, azap içinde azaptır‥ o, bahisten ((~konudan)) hariçtir ((~dışındadır)).',
      ],
      aciklama: [
        'Sayılan dört nimet yönü iman edenler içindir. İmansız bir bakışta ölüm de hayat da sıkıntı üstüne sıkıntıdır. Bu, başka Söz’lerde ispat edilmiştir ve bu sorunun konusu değildir.',
      ],
      ornek: [
        'Aynı yolculuk, varacağı yerde sevdikleri bekleyen biri için sevinçtir. Nereye gittiğini bilmeyen ve kimsesi olmayan biri için ise korkudur. Yol aynı, yolcunun bildiği farklı.',
      ],
    },
  ],

  sorular: [
    'Ölüme “yaratılmış ve düzenli bir geçiş” olarak bakmak, ona “yok oluş” diye bakmaktan nasıl farklı hissettiriyor?',
    'Çekirdek ve sümbül misali sana ne anlatıyor? Hayatında “bir şey bitti ama daha güzeli başladı” dediğin bir an oldu mu?',
    'Sayılan dört yönden hangisi sana en yakın geldi, neden?',
  ],
});
