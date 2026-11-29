export interface PlanetStat {
  label: string;
  val: string;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface PlanetMission {
  title: string;
  objective: string;
  questions: QuizQuestion[];
}

export interface PlanetData {
  id: string;
  name: string;
  order: number;
  category: string;
  shortCat: string;
  colorHex: string;
  tagline: string;
  stats: PlanetStat[];
  description: string;
  funFact: string;
  radius3D: number;
  orbitDist: number;
  orbitSpeed: number;
  rotSpeed: number;
  tilt: number;
  hasRing?: boolean;
  hasVerticalRing?: boolean;
  hasThinRing?: boolean;
  mission: PlanetMission;
}

export interface EvaluationQuestion extends QuizQuestion {
  level: 'Mudah' | 'Sedang' | 'Sulit';
}

export const PLANETS_DATA: PlanetData[] = [
  {
    id: 'merkurius',
    name: 'Merkurius',
    order: 1,
    category: 'Planet Terestrial (Planet Dalam)',
    shortCat: 'Terestrial',
    colorHex: '#a3a3a3',
    tagline: 'Planet terkecil dan terdekat dengan Matahari yang bergerak sangat cepat.',
    stats: [
      { label: 'Urutan', val: 'Ke-1 dari Matahari' },
      { label: 'Diameter', val: '4.878 km (0,38× Bumi)' },
      { label: 'Kala Rotasi', val: '59 hari (ukuran Bumi)' },
      { label: 'Kala Revolusi', val: '88 hari (ukuran Bumi)' },
      { label: 'Satelit Alami', val: 'Tidak ada (0)' },
      { label: 'Jarak & Suhu', val: '0,39 SA | -170°C s.d. 430°C' },
      { label: 'Massa & Gravitasi', val: '0,056× Bumi | 0,38× Bumi' },
      { label: 'Atmosfer', val: 'Kebanyakan Helium (tipis)' },
    ],
    description:
      'Merkurius merupakan planet terdekat dengan Matahari dan planet terkecil di Tata Surya. Nama Merkurius diambil dari nama dewa Romawi utusan para dewa yang geraknya cepat. Karena atmosfernya sangat tipis (kebanyakan Helium), Merkurius sulit menahan energi Matahari sehingga suhu malamnya sangat dingin (-170°C) dan siangnya sangat panas (430°C).',
    funFact:
      'Banyak yang mengira Merkurius planet terpanas karena paling dekat dengan Matahari, padahal bukan! Atmosfernya terlalu tipis untuk memerangkap panas. Merkurius juga kadang disebut bintang fajar atau bintang malam karena terlihat sesaat sebelum subuh dan setelah Matahari tenggelam.',
    radius3D: 1.55,
    orbitDist: 7.5,
    orbitSpeed: 0.015,
    rotSpeed: 0.004,
    tilt: 0.03,
    mission: {
      title: 'Misi Eksplorasi Merkurius',
      objective: 'Selidiki mengapa Merkurius bergerak cepat dan mengapa suhunya tidak sepanas Venus.',
      questions: [
        {
          q: 'Mengapa Merkurius BUKAN merupakan planet terpanas di Tata Surya meskipun jaraknya paling dekat dengan Matahari?',
          options: [
            'Karena Merkurius memiliki lapisan es yang sangat tebal di permukaannya',
            'Karena atmosfer Merkurius sangat tipis sehingga sulit memerangkap energi Matahari',
            'Karena Merkurius memiliki 2 satelit yang menghalangi cahaya Matahari',
            'Karena Merkurius berotasi sangat cepat dalam waktu 10 jam',
          ],
          answer: 1,
          explanation:
            'Benar! Atmosfer Merkurius sangat tipis (kebanyakan Helium), sehingga sulit menahan dan memerangkap energi panas dari Matahari.',
        },
        {
          q: 'Berdasarkan data karakteristik Merkurius, berapakah periode revolusi Merkurius mengelilingi Matahari dan jumlah satelitnya?',
          options: [
            '88 hari (ukuran Bumi) dan tidak memiliki satelit',
            '225 hari (ukuran Bumi) dan memiliki 1 satelit',
            '365,25 hari (ukuran Bumi) dan tidak memiliki satelit',
            '687 hari (ukuran Bumi) dan memiliki 2 satelit',
          ],
          answer: 0,
          explanation:
            'Tepat! Merkurius berevolusi sangat cepat dalam 88 hari ukuran Bumi dan tidak memiliki satelit alami.',
        },
      ],
    },
  },
  {
    id: 'venus',
    name: 'Venus',
    order: 2,
    category: 'Planet Terestrial (Planet Dalam)',
    shortCat: 'Terestrial',
    colorHex: '#f59e0b',
    tagline: 'Planet terpanas di Tata Surya dengan gerak rotasi berlawanan arah (retrograde).',
    stats: [
      { label: 'Urutan', val: 'Ke-2 dari Matahari' },
      { label: 'Diameter', val: '12.103 km (0,95× Bumi)' },
      { label: 'Kala Rotasi', val: '243 hari (ukuran Bumi)' },
      { label: 'Kala Revolusi', val: '225 hari (ukuran Bumi)' },
      { label: 'Satelit Alami', val: 'Tidak ada (0)' },
      { label: 'Jarak & Suhu', val: '0,72 SA | 460°C' },
      { label: 'Massa & Gravitasi', val: '0,815× Bumi | 0,9× Bumi' },
      { label: 'Atmosfer', val: 'Tebal 80 km, CO₂ & awan asam sulfat' },
    ],
    description:
      'Venus adalah planet kedua terdekat dari Matahari sekaligus planet terpanas di Tata Surya (460°C). Lapisan atmosfernya setebal 80 km dengan kandungan karbon dioksida sangat tinggi dan awan tetesan asam sulfat pekat yang memerangkap energi Matahari. Gerak rotasi Venus berlawanan arah dengan planet lain (dari timur ke barat), disebut gerakan retrograde.',
    funFact:
      'Venus merupakan planet pertama yang berhasil dijelajahi pesawat ruang angkasa pada tahun 1962! Menariknya lagi, periode rotasi Venus (243 hari) lebih lama dibandingkan periode revolusinya (225 hari).',
    radius3D: 1.95,
    orbitDist: 10.5,
    orbitSpeed: 0.0115,
    rotSpeed: -0.0025,
    tilt: 0.05,
    mission: {
      title: 'Misi Menembus Awan Venus',
      objective: 'Pecahkan rahasia suhu ekstrem 460°C dan arah rotasi unik planet Venus.',
      questions: [
        {
          q: 'Gerak rotasi Venus berlawanan arah dengan ketujuh planet lainnya, yaitu dari timur ke barat. Gerakan ini disebut...',
          options: ['Gerakan revolusi', 'Gerakan retrograde', 'Gerakan prograde', 'Gerakan satelit'],
          answer: 1,
          explanation:
            'Hebat! Rotasi Venus dari timur ke barat yang berlawanan arah dengan planet lain disebut gerakan retrograde.',
        },
        {
          q: 'Apa penyebab utama suhu permukaan Venus mencapai 460°C dan menjadikannya planet terpanas di Tata Surya?',
          options: [
            'Atmosfernya sangat tipis dan hanya berisi gas helium',
            'Jaraknya paling dekat dengan Matahari dibanding semua planet',
            'Atmosfernya tebal (80 km) dan kaya karbon dioksida yang memerangkap energi Matahari',
            'Permukaannya tertutup besi oksida yang menghasilkan panas sendiri',
          ],
          answer: 2,
          explanation:
            'Benar sekali! Lapisan atmosfer Venus yang tebal dengan kandungan karbon dioksida tinggi memerangkap energi Matahari dan menyebarkannya ke seluruh permukaan.',
        },
      ],
    },
  },
  {
    id: 'bumi',
    name: 'Bumi',
    order: 3,
    category: 'Planet Terestrial (Planet Dalam)',
    shortCat: 'Terestrial',
    colorHex: '#38bdf8',
    tagline: 'Rumah kita! Planet biru yang sempurna mendukung kehidupan makhluk hidup.',
    stats: [
      { label: 'Urutan', val: 'Ke-3 dari Matahari' },
      { label: 'Diameter', val: '12.756 km' },
      { label: 'Kala Rotasi', val: '1 hari (ukuran Bumi)' },
      { label: 'Kala Revolusi', val: '365,25 hari (ukuran Bumi)' },
      { label: 'Satelit Alami', val: '1 (Bulan)' },
      { label: 'Jarak & Suhu', val: '1 SA (149,6 jt km) | ~22°C' },
      { label: 'Massa & Gravitasi', val: '5,98×10²⁴ kg | 9,807 m/s²' },
      { label: 'Atmosfer', val: '78% N₂, 21% O₂, 1% CO₂ & gas lain' },
    ],
    description:
      'Bumi adalah planet urutan ketiga dalam Tata Surya yang menjadi tempat tinggal kita. Atmosfer Bumi terdiri atas 78% nitrogen, 21% oksigen, dan 1% gas lain (karbon dioksida, argon, uap air) yang melindungi kita dari meteorit serta energi Matahari berlebih. Bumi memiliki satu satelit alami yang disebut Bulan.',
    funFact:
      'Ada 6 faktor utama yang mendukung kehidupan di Bumi: (1) air dalam bentuk cairan, (2) atmosfer berkandungan sempurna, (3) suhu & permukaan yang tepat, (4) terlindung dari radiasi berbahaya, (5) ketersediaan nutrisi, dan (6) gravitasi Bumi.',
    radius3D: 2.0,
    orbitDist: 14.0,
    orbitSpeed: 0.0095,
    rotSpeed: 0.007,
    tilt: 0.41,
    mission: {
      title: 'Misi Pelindung Planet Bumi',
      objective: 'Identifikasi komposisi atmosfer dan faktor pendukung kehidupan di Bumi.',
      questions: [
        {
          q: 'Bagaimana komposisi utama kandungan penyusun atmosfer Bumi yang mendukung kehidupan makhluk hidup?',
          options: [
            '84% hidrogen dan 15% helium',
            '95% karbon dioksida dan 5% asam sulfat',
            '78% nitrogen, 21% oksigen, dan 1% karbon dioksida, argon, uap air serta gas lain',
            '50% oksigen dan 50% helium',
          ],
          answer: 2,
          explanation:
            'Tepat! Atmosfer Bumi tersusun atas 78% nitrogen, 21% oksigen, serta 1% karbon dioksida, argon, uap air, dan gas lain.',
        },
        {
          q: 'Berapakah jarak rata-rata Bumi dari Matahari yang dijadikan patokan 1 Satuan Astronomi (SA)?',
          options: ['4.878 km', '149.600.000 km', '12.756 km', '30,1 juta km'],
          answer: 1,
          explanation:
            'Benar! Jarak Bumi ke Matahari sekitar 149.600.000 km yang ditetapkan sebagai 1 SA (Satuan Astronomi).',
        },
      ],
    },
  },
  {
    id: 'mars',
    name: 'Mars',
    order: 4,
    category: 'Planet Terestrial (Planet Dalam)',
    shortCat: 'Terestrial',
    colorHex: '#ef4444',
    tagline: 'Planet Berkarat berwarna merah yang paling banyak diselidiki para ilmuwan.',
    stats: [
      { label: 'Urutan', val: 'Ke-4 dari Matahari' },
      { label: 'Diameter', val: '6.794 km (0,53× Bumi)' },
      { label: 'Kala Rotasi', val: '1,03 hari (ukuran Bumi)' },
      { label: 'Kala Revolusi', val: '687 hari (ukuran Bumi)' },
      { label: 'Satelit Alami', val: '2 (Phobos & Deimos)' },
      { label: 'Jarak & Suhu', val: '1,52 SA | -120°C s.d. 25°C' },
      { label: 'Massa & Gravitasi', val: '0,107× Bumi | 0,376× Bumi' },
      { label: 'Atmosfer', val: 'Sangat tipis, sebagian besar CO₂' },
    ],
    description:
      'Mars merupakan planet keempat dari Matahari dan planet yang paling banyak diselidiki ilmuwan. Ciri khas Mars adalah warna merah sehingga kerap disebut "Planet Berkarat". Warna merah tersebut berasal dari permukaannya yang kaya akan besi oksida (besi yang teroksidasi disebut karat). Mars memiliki dua satelit alami bernama Phobos dan Deimos.',
    funFact:
      'Jangan Menyerah seperti Pak Hall! Pada tahun 1877, astronom Asaph Hall hampir menghentikan pengamatannya terhadap Mars, tetapi istrinya terus menguatkannya. Esok malamnya ia menemukan Deimos, dan seminggu kemudian menemukan Phobos!',
    radius3D: 1.75,
    orbitDist: 17.5,
    orbitSpeed: 0.0078,
    rotSpeed: 0.0068,
    tilt: 0.44,
    mission: {
      title: 'Misi Penyelidikan Planet Merah',
      objective: 'Ungkap asal julukan Planet Berkarat dan nama kedua satelit alami Mars.',
      questions: [
        {
          q: 'Mengapa Mars memiliki warna merah khas sehingga sering dijuluki sebagai "Planet Berkarat"?',
          options: [
            'Karena permukaan Mars tertutup lautan magma cair',
            'Karena permukaan Mars kaya akan besi oksida (karat)',
            'Karena atmosfer Mars memancarkan cahaya merah dari gas helium',
            'Karena Mars menerima sinar Matahari paling besar',
          ],
          answer: 1,
          explanation:
            'Benar! Permukaan Mars kaya akan besi oksida (besi yang teroksidasi/karat) sehingga tampak berwarna merah.',
        },
        {
          q: 'Dua satelit alami milik planet Mars yang ditemukan oleh Asaph Hall pada tahun 1877 bernama...',
          options: ['Titan dan Europa', 'Bulan dan Triton', 'Phobos dan Deimos', 'Io dan Ganymede'],
          answer: 2,
          explanation: 'Tepat sekali! Phobos dan Deimos adalah dua satelit alami planet Mars.',
        },
      ],
    },
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    order: 5,
    category: 'Planet Jovian (Gas Raksasa)',
    shortCat: 'Jovian',
    colorHex: '#d97706',
    tagline: 'Planet terbesar di Tata Surya yang tersusun dari gas raksasa.',
    stats: [
      { label: 'Urutan', val: 'Ke-5 dari Matahari' },
      { label: 'Diameter', val: '142.984 km (11,21× Bumi)' },
      { label: 'Kala Rotasi', val: '9 jam 55 menit (ukuran Bumi)' },
      { label: 'Kala Revolusi', val: '11,8 tahun (ukuran Bumi)' },
      { label: 'Satelit & Cincin', val: '79 satelit dan 4 cincin' },
      { label: 'Jarak & Suhu', val: '5,2 SA | -150°C' },
      { label: 'Massa & Gravitasi', val: '318× Bumi | 2,525× Bumi' },
      { label: 'Atmosfer', val: '84% hidrogen & 15% helium' },
    ],
    description:
      'Jupiter adalah planet terbesar di Tata Surya dan termasuk kelompok Planet Jovian (gas raksasa). Ukurannya lebih dari dua kali ketujuh planet lain jika disatukan! Massanya mencapai 318 kali massa Bumi dan gravitasinya 2,525 kali gravitasi Bumi. Atmosfernya terdiri atas 84% hidrogen dan 15% helium dengan periode rotasi paling cepat (9 jam 55 menit).',
    funFact:
      'Jika kita menganggap Bumi seukuran buah anggur, maka Jupiter ukurannya sebesar bola basket! Meski Jupiter tidak ideal untuk kehidupan manusia, ilmuwan menemukan bahwa beberapa satelit Jupiter memiliki lautan.',
    radius3D: 2.55,
    orbitDist: 22.5,
    orbitSpeed: 0.0055,
    rotSpeed: 0.014,
    tilt: 0.05,
    mission: {
      title: 'Misi Raksasa Gas Jupiter',
      objective: 'Pelajari ukuran raksasa, atmosfer gas, dan rotasi super cepat Jupiter.',
      questions: [
        {
          q: 'Jika dibandingkan dengan menganggap Bumi seukuran buah anggur, maka ukuran Jupiter setara dengan...',
          options: ['Biji kacang hijau', 'Bola pingpong', 'Bola basket', 'Buah jeruk kecil'],
          answer: 2,
          explanation:
            'Benar! Karena diameter Jupiter 11,21 kali diameter Bumi, jika Bumi seukuran buah anggur maka Jupiter sebesar bola basket.',
        },
        {
          q: 'Jupiter termasuk kelompok Planet Jovian (gas raksasa). Apa kandungan utama penyusun atmosfer Jupiter?',
          options: [
            '78% nitrogen dan 21% oksigen',
            '84% hidrogen dan 15% helium',
            '90% karbon dioksida dan 10% uap air',
            '100% besi oksida dan debu batuan',
          ],
          answer: 1,
          explanation: 'Tepat! Atmosfer Jupiter tersusun atas 84% hidrogen dan 15% helium.',
        },
      ],
    },
  },
  {
    id: 'saturnus',
    name: 'Saturnus',
    order: 6,
    category: 'Planet Jovian (Gas Raksasa)',
    shortCat: 'Jovian',
    colorHex: '#eab308',
    tagline: '"Perhiasan Tata Surya" dengan 7 cincin menakjubkan dan 82 satelit.',
    stats: [
      { label: 'Urutan', val: 'Ke-6 dari Matahari' },
      { label: 'Diameter', val: '120.536 km (9,45× Bumi)' },
      { label: 'Kala Rotasi', val: '10 jam 39 menit (ukuran Bumi)' },
      { label: 'Kala Revolusi', val: '29,5 tahun (ukuran Bumi)' },
      { label: 'Satelit & Cincin', val: '82 satelit dan 7 cincin' },
      { label: 'Jarak & Suhu', val: '9,6 SA | -180°C' },
      { label: 'Massa & Gravitasi', val: '95,184× Bumi | 1,064× Bumi' },
      { label: 'Atmosfer', val: 'Lapisan tebal hidrogen & helium' },
    ],
    description:
      'Saturnus dijuluki sebagai "Perhiasan Tata Surya" karena penampilannya yang sangat indah. Ukuran diameternya setara dengan 9 buah Bumi yang dijajarkan (belum termasuk cincinnya). Saturnus memiliki susunan 7 cincin yang berjarak di antaranya serta 82 buah satelit. Atmosfernya berupa lapisan sangat tebal yang terdiri atas hidrogen dan helium.',
    funFact:
      'Meskipun Saturnus adalah planet raksasa terbesar kedua setelah Jupiter, periode rotasinya sangat cepat yaitu hanya 10 jam 39 menit ukuran Bumi, namun butuh 29,5 tahun untuk satu kali mengelilingi Matahari!',
    radius3D: 2.3,
    orbitDist: 28.0,
    orbitSpeed: 0.0042,
    rotSpeed: 0.012,
    tilt: 0.47,
    hasRing: true,
    mission: {
      title: 'Misi Perhiasan Tata Surya',
      objective: 'Amati cincin megah dan karakteristik fisik planet Saturnus.',
      questions: [
        {
          q: 'Saturnus dijuluki "Perhiasan Tata Surya". Berdasarkan Tabel Karakteristik Saturnus, berapa jumlah satelit dan cincinnya?',
          options: [
            '79 buah satelit dan 4 cincin',
            '82 buah satelit dan 7 cincin',
            '27 buah satelit dan 13 cincin',
            '14 buah satelit dan 5 cincin',
          ],
          answer: 1,
          explanation:
            'Benar! Saturnus memiliki 82 buah satelit dan 7 cincin menakjubkan yang berjarak di antaranya.',
        },
        {
          q: 'Ukuran diameter Saturnus (belum termasuk cincinnya) kira-kira setara dengan berapa buah Bumi yang dijajarkan?',
          options: ['3 buah Bumi', '5 buah Bumi', '9 buah Bumi', '20 buah Bumi'],
          answer: 2,
          explanation:
            'Tepat! Diameter Saturnus (120.536 km atau 9,45× diameter Bumi) setara dengan sekitar 9 buah Bumi yang dijajarkan.',
        },
      ],
    },
  },
  {
    id: 'uranus',
    name: 'Uranus',
    order: 7,
    category: 'Planet Jovian (Gas Raksasa)',
    shortCat: 'Jovian',
    colorHex: '#2dd4bf',
    tagline: 'Planet samping berwarna biru kehijauan dengan 13 cincin dan angin >600 km/jam.',
    stats: [
      { label: 'Urutan', val: 'Ke-7 dari Matahari' },
      { label: 'Diameter', val: '51.200 km (4,01× Bumi)' },
      { label: 'Kala Rotasi', val: '17 jam 14 menit (ukuran Bumi)' },
      { label: 'Kala Revolusi', val: '84 tahun (ukuran Bumi)' },
      { label: 'Satelit & Cincin', val: '27 satelit dan 13 cincin' },
      { label: 'Jarak & Suhu', val: '19,2 SA | -220°C' },
      { label: 'Massa & Gravitasi', val: '14,54× Bumi | 0,903× Bumi' },
      { label: 'Atmosfer', val: 'Hidrogen, helium, angin >600 km/jam' },
    ],
    description:
      'Uranus adalah planet ketujuh dari Matahari dengan suhu permukaan sangat dingin (-220°C). Cincin yang mengitarinya berjumlah 13 buah dengan gradasi warna dari yang paling gelap di bagian dalam. Keunikan utamanya adalah Uranus berotasi menyamping (miring ekstrem), sehingga disebut juga sebagai "planet samping".',
    funFact:
      'Saat pertama kali ditemukan melalui teleskop, Uranus sempat dianggap sebagai komet atau bintang! Atmosfernya sangat bergejolak dengan kecepatan angin lebih dari 600 km/jam.',
    radius3D: 2.05,
    orbitDist: 33.0,
    orbitSpeed: 0.0031,
    rotSpeed: -0.009,
    tilt: 1.7,
    hasVerticalRing: true,
    mission: {
      title: 'Misi Planet Samping Uranus',
      objective: 'Pahami keunikan rotasi menyamping dan cincin gradasi milik Uranus.',
      questions: [
        {
          q: 'Mengapa Uranus sering disebut juga sebagai "planet samping"?',
          options: [
            'Karena Uranus berada di samping Matahari',
            'Karena Uranus berotasi secara menyamping',
            'Karena Uranus tidak memiliki cincin sama sekali',
            'Karena Uranus hanya terlihat dari samping Bumi',
          ],
          answer: 1,
          explanation:
            'Benar! Uranus berotasi dengan sumbu yang sangat miring (menyamping), sehingga dijuluki planet samping.',
        },
        {
          q: 'Saat pertama kali ditemukan menggunakan teleskop, Uranus sempat dikira sebagai benda langit apa?',
          options: ['Satelit alami Saturnus', 'Asteroid raksasa', 'Komet atau bintang', 'Planet kerdil Pluto'],
          answer: 2,
          explanation:
            'Tepat! Saat pertama ditemukan lewat teleskop, Uranus sempat dianggap sebagai komet atau bintang.',
        },
      ],
    },
  },
  {
    id: 'neptunus',
    name: 'Neptunus',
    order: 8,
    category: 'Planet Jovian (Gas Raksasa)',
    shortCat: 'Jovian',
    colorHex: '#3b82f6',
    tagline: 'Planet terjauh dari Matahari yang ditemukan secara matematis terlebih dahulu.',
    stats: [
      { label: 'Urutan', val: 'Ke-8 (Terjauh)' },
      { label: 'Diameter', val: '49.528 km (3,88× Bumi)' },
      { label: 'Kala Rotasi', val: '16 jam 7 menit (ukuran Bumi)' },
      { label: 'Kala Revolusi', val: '165 tahun (ukuran Bumi)' },
      { label: 'Satelit & Cincin', val: '14 satelit dan 5 cincin' },
      { label: 'Jarak & Suhu', val: '30,1 SA | -220°C' },
      { label: 'Massa & Gravitasi', val: '17,15× Bumi | 1,135× Bumi' },
      { label: 'Atmosfer', val: 'Hidrogen, helium, angin >600 km/jam' },
    ],
    description:
      'Neptunus adalah planet terjauh dari Matahari dengan jarak 30,1 SA (sekitar 30 kali jarak Matahari ke Bumi) dan periode revolusi 165 tahun ukuran Bumi. Neptunus memiliki 5 cincin utama dan 4 busur cincin yang tersusun dari gumpalan debu, diduga terbentuk akibat gaya gravitasi dari 14 satelit yang dimilikinya.',
    funFact:
      'Penemuan Neptunus sangat unik! Jika planet lain ditemukan dengan mengamati lewat teleskop, Neptunus justru ditemukan melalui perhitungan matematis terlebih dahulu sebelum akhirnya diamati oleh peneliti!',
    radius3D: 2.0,
    orbitDist: 38.0,
    orbitSpeed: 0.0024,
    rotSpeed: 0.0095,
    tilt: 0.49,
    hasThinRing: true,
    mission: {
      title: 'Misi Batas Tata Surya Neptunus',
      objective: 'Pelajari kisah penemuan matematis Neptunus dan cincin debunya.',
      questions: [
        {
          q: 'Apa keunikan sejarah penemuan planet Neptunus dibandingkan planet-planet lainnya?',
          options: [
            'Ditemukan dengan mata telanjang sejak zaman kuno',
            'Ditemukan secara matematis terlebih dahulu sebelum diamati dengan teleskop',
            'Ditemukan pertama kali oleh pesawat luar angkasa tahun 1962',
            'Ditemukan oleh Asaph Hall bersama Phobos',
          ],
          answer: 1,
          explanation:
            'Luar biasa! Neptunus ditemukan secara matematis terlebih dahulu sebelum kemudian ada ilmuwan yang menelitinya lewat teleskop.',
        },
        {
          q: 'Berapa lama periode revolusi Neptunus mengelilingi Matahari dan berapa jaraknya dari Matahari?',
          options: [
            '84 tahun dan jaraknya 19,2 SA',
            '29,5 tahun dan jaraknya 9,6 SA',
            '165 tahun dan jaraknya 30,1 SA',
            '11,8 tahun dan jaraknya 5,2 SA',
          ],
          answer: 2,
          explanation:
            'Tepat! Sebagai planet terjauh, Neptunus berjarak 30,1 SA dari Matahari dan membutuhkan 165 tahun untuk sekali berevolusi.',
        },
      ],
    },
  },
];

export const EVALUATION_QUESTIONS: EvaluationQuestion[] = [
  {
    level: 'Mudah',
    q: 'Planet manakah yang merupakan planet terdekat dengan Matahari sekaligus planet terkecil di Tata Surya?',
    options: ['Venus', 'Merkurius', 'Mars', 'Bumi'],
    answer: 1,
    explanation:
      'Merkurius adalah planet pertama (terdekat dengan Matahari) dan memiliki diameter terkecil yaitu 4.878 km.',
  },
  {
    level: 'Mudah',
    q: 'Planet terbesar di Tata Surya kita yang ukurannya lebih dari dua kali ketujuh planet lain disatukan adalah...',
    options: ['Saturnus', 'Uranus', 'Jupiter', 'Neptunus'],
    answer: 2,
    explanation:
      'Jupiter adalah planet terbesar di Tata Surya dengan diameter 142.984 km (11,21 kali diameter Bumi).',
  },
  {
    level: 'Mudah',
    q: 'Julukan "Perhiasan Tata Surya" diberikan kepada planet yang memiliki 7 cincin menakjubkan, yaitu...',
    options: ['Saturnus', 'Jupiter', 'Neptunus', 'Venus'],
    answer: 0,
    explanation:
      'Saturnus disebut "Perhiasan Tata Surya" karena susunan 7 cincinnya yang berjarak di antaranya sangat memukau.',
  },
  {
    level: 'Sedang',
    q: 'Berdasarkan ukuran dan komposisi zat penyusunnya, manakah yang termasuk kelompok Planet Terestrial (tersusun atas batuan)?',
    options: [
      'Jupiter, Saturnus, Uranus, Neptunus',
      'Merkurius, Venus, Bumi, Mars',
      'Bumi, Mars, Jupiter, Saturnus',
      'Merkurius, Mars, Uranus, Neptunus',
    ],
    answer: 1,
    explanation:
      'Planet Terestrial (kuno) tersusun atas batuan dan dapat diamati tanpa alat bantu, terdiri dari Merkurius, Venus, Bumi, dan Mars.',
  },
  {
    level: 'Sedang',
    q: 'Mengapa Mars kerap dijuluki sebagai "Planet Berkarat"?',
    options: [
      'Karena permukaannya dipenuhi awan asam sulfat',
      'Karena atmosfernya mengandung banyak gas hidrogen',
      'Karena permukaannya kaya akan besi oksida (karat) yang memberi warna merah',
      'Karena suhu permukaannya mencapai 460°C',
    ],
    answer: 2,
    explanation:
      'Permukaan Mars kaya akan besi oksida. Besi yang teroksidasi disebut karat, sehingga memberi warna merah khas pada Mars.',
  },
  {
    level: 'Sedang',
    q: 'Planet manakah yang memiliki gerak rotasi berlawanan arah (dari timur ke barat / retrograde) dan suhu permukaan terpanas 460°C?',
    options: ['Merkurius', 'Venus', 'Mars', 'Saturnus'],
    answer: 1,
    explanation:
      'Venus berotasi dari timur ke barat (retrograde) dan memiliki atmosfer CO₂ sangat tebal (80 km) sehingga suhunya mencapai 460°C.',
  },
  {
    level: 'Sedang',
    q: 'Berikut ini yang BUKAN merupakan faktor pendukung kehidupan di Bumi menurut materi IPA Kelas VII adalah...',
    options: [
      'Adanya air dalam bentuk cairan dan ketersediaan nutrisi',
      'Atmosfer dengan kandungan nitrogen (78%) dan oksigen (21%) yang sempurna',
      'Adanya lapisan awan asam sulfat pekat setebal 80 km',
      'Gravitasi Bumi dan terlindungnya Bumi dari radiasi berbahaya',
    ],
    answer: 2,
    explanation: 'Awan asam sulfat pekat setebal 80 km adalah ciri atmosfer Venus, bukan Bumi.',
  },
  {
    level: 'Sulit',
    q: 'Meskipun Merkurius lebih dekat ke Matahari (0,39 SA) dibanding Venus (0,72 SA), suhu permukaan Venus (460°C) lebih panas daripada siang hari Merkurius (430°C). Kesimpulan ilmiah yang tepat adalah...',
    options: [
      'Jarak ke Matahari tidak memengaruhi suhu planet sama sekali',
      'Komposisi dan ketebalan atmosfer menentukan kemampuan planet memerangkap energi Matahari',
      'Planet yang memiliki banyak satelit selalu bersuhu lebih panas',
      'Planet dengan periode revolusi lebih singkat selalu lebih dingin',
    ],
    answer: 1,
    explanation:
      'Semakin tebal atmosfer yang kaya gas pemerangkap panas (seperti CO₂ di Venus), semakin banyak energi Matahari yang diperangkap dan dipantulkan ke permukaan.',
  },
  {
    level: 'Sulit',
    q: 'Perhatikan ciri-ciri berikut: (1) Termasuk Planet Jovian, (2) Suhu permukaan -220°C, (3) Memiliki 13 cincin dengan gradasi warna gelap di dalam, (4) Berotasi menyamping. Planet yang dimaksud adalah...',
    options: ['Neptunus', 'Saturnus', 'Uranus', 'Jupiter'],
    answer: 2,
    explanation:
      'Ciri-ciri tersebut adalah milik Uranus: Planet Jovian bersuhu -220°C, memiliki 13 cincin, dan berotasi menyamping (planet samping).',
  },
  {
    level: 'Sulit',
    q: 'Ilmuwan menduga bahwa 5 cincin utama dan 4 busur cincin debu pada planet Neptunus terbentuk akibat pengaruh...',
    options: [
      'Gaya gravitasi dari satelit-satelit yang dimiliki Neptunus',
      'Tumbukan atmosfer karbon dioksida dengan sinar Matahari',
      'Gerakan retrograde yang berlawanan arah jarum jam',
      'Jaraknya yang sangat dekat dengan sabuk planet terestrial',
    ],
    answer: 0,
    explanation:
      'Sesuai dokumen materi, ilmuwan menduga terbentuknya 5 cincin utama dan 4 busur cincin debu di Neptunus disebabkan oleh gaya gravitasi satelit-satelitnya.',
  },
];
