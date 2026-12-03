import { Locale, ToolProject } from '../types/soldev';

export const GITHUB_PROFILE_URL = 'https://github.com/aizz-SolDev';
export const CONTACT_EMAIL = 'diofaizrizqullah@gmail.com';

export const TOOL_PROJECTS: ToolProject[] = [
  {
    id: 'linkasd',
    number: '01',
    name: 'LinkASD',
    subtitle: {
      id: 'SolDev Mirror · Android ke Desktop Windows',
      en: 'SolDev Mirror · Android to Windows Desktop',
    },
    category: 'Android & Mirror',
    language: 'Python',
    platform: 'Windows · Android',
    license: 'GPL-3.0',
    repoSlug: 'aizz-SolDev/Phone_ASD',
    githubUrl: 'https://github.com/aizz-SolDev/Phone_ASD',
    commitsUrl: 'https://github.com/aizz-SolDev/Phone_ASD/commits/main',
    shortDescription: {
      id: 'Mirror layar Android ke Windows via USB atau Wi-Fi, lalu kendalikan penuh lewat mouse, keyboard, dan gesture.',
      en: 'Mirror Android to Windows over USB or Wi-Fi, then control it seamlessly using your mouse, keyboard, and gestures.',
    },
    problem: {
      id: 'Mengelola perangkat Android saat bekerja di PC sering memaksa pengguna bolak-balik memegang ponsel atau bergantung pada tool berbayar dengan iklan dan latensi tinggi.',
      en: 'Managing an Android device while working on a PC often forces constant phone switching or reliance on bloated paid mirroring tools with high latency.',
    },
    solution: {
      id: 'Menghadirkan shell desktop ringan berbasis protokol kontrol scrcpy dan ADB yang mendukung koneksi kabel USB maupun Wireless debugging dengan deteksi mDNS otomatis.',
      en: 'Delivers a lightweight desktop shell powered by scrcpy control protocols and ADB, supporting both wired USB and mDNS-assisted Wireless debugging.',
    },
    availabilityNote: {
      id: 'Rilis Windows dan source code GPL-3.0 tersedia di GitHub Releases. Jika belum ada installer, ikuti panduan build lokal di README.',
      en: 'Windows releases and GPL-3.0 source code are hosted on GitHub Releases. If no installer is published yet, follow the local build guide in the README.',
    },
    features: [
      {
        title: { id: 'Streaming Android Latensi Rendah', en: 'Low-Latency Android Streaming' },
        description: {
          id: 'Menampilkan layar perangkat langsung di jendela desktop melalui pipeline video scrcpy-server.',
          en: 'Streams your device display directly into a desktop window using the scrcpy-server video pipeline.',
        },
      },
      {
        title: { id: 'Koneksi USB & Wi-Fi Fleksibel', en: 'Flexible USB & Wi-Fi Connection' },
        description: {
          id: 'Mendukung deteksi USB debugging, Wireless pairing, ADB TCP, dan penemuan perangkat mDNS.',
          en: 'Supports USB debugging detection, Wireless pairing, ADB TCP connections, and mDNS discovery.',
        },
      },
      {
        title: { id: 'Kontrol Mouse & Keyboard Penuh', en: 'Full Mouse & Keyboard Control' },
        description: {
          id: 'Kirim tap, drag, swipe, dan pintasan navigasi (Home, Back, Recent) dengan fallback ADB.',
          en: 'Send taps, drags, swipes, and navigation shortcuts (Home, Back, Recent) with ADB fallback.',
        },
      },
    ],
    specs: ['Python', 'scrcpy-server', 'ADB / mDNS', 'Windows 10/11', 'GPL-3.0'],
    image: '/src/assets/images/tool_linkasd_mirror_1796319972633.jpg',
    hasInteractiveSimulator: true,
  },
  {
    id: 'pingasd',
    number: '02',
    name: 'PingASD',
    subtitle: {
      id: 'Ping Checker · Pemantau Latensi & Jaringan Portabel',
      en: 'Ping Checker · Portable Latency & Network Monitor',
    },
    category: 'Network & Ping',
    language: 'C#',
    platform: 'Windows 10 / 11',
    license: 'Open Source',
    repoSlug: 'aizz-SolDev/game-ping-checker',
    githubUrl: 'https://github.com/aizz-SolDev/game-ping-checker',
    commitsUrl: 'https://github.com/aizz-SolDev/game-ping-checker/commits/main',
    shortDescription: {
      id: 'Cek latensi server game dan web secara paralel, IP publik, nama ISP, serta kecepatan bandwidth real-time di Windows.',
      en: 'Monitor parallel game and web server latency, public IP, ISP details, and live bandwidth speed on Windows.',
    },
    problem: {
      id: 'Gamer dan pengguna rumahan sering kesulitan membedakan apakah lag berasal dari server game tertentu, ISP lokal, atau lonjakan trafik di PC sendiri.',
      en: 'Gamers and desktop users often struggle to tell whether lag comes from a specific game server, their local ISP, or background PC bandwidth spikes.',
    },
    solution: {
      id: 'Utilitas portabel .NET Framework 4.0 yang melakukan ping paralel setiap 1 detik ke server game populer sekaligus menampilkan IP publik, ISP, dan grafik bandwidth KB/s atau MB/s.',
      en: 'A portable .NET Framework 4.0 utility running 1-second parallel pings to popular game servers while tracking public IP, ISP, and live KB/s or MB/s throughput.',
    },
    availabilityNote: {
      id: 'Rilis portabel Windows tersedia di GitHub Releases. Tidak memerlukan instalasi rumit.',
      en: 'Portable Windows releases are available directly on GitHub Releases with zero heavy installation.',
    },
    features: [
      {
        title: { id: 'Ping Paralel 1 Detik', en: '1-Second Parallel Pings' },
        description: {
          id: 'Memeriksa banyak target sekaligus (Valorant, Genshin Impact, eFootball, Mobile Legends, Roblox, Cloudflare, Google).',
          en: 'Probes multiple targets simultaneously (Valorant, Genshin Impact, eFootball, Mobile Legends, Roblox, Cloudflare, Google).',
        },
      },
      {
        title: { id: 'Deteksi IP Publik & ISP Otomatis', en: 'Automatic Public IP & ISP Detection' },
        description: {
          id: 'Menampilkan IP publik dan nama ISP aktif dengan deteksi ulang otomatis ketika jaringan berpindah.',
          en: 'Displays active public IP and ISP name with automatic re-detection whenever your network changes.',
        },
      },
      {
        title: { id: 'Monitor Bandwidth Langsung', en: 'Live Bandwidth Monitor' },
        description: {
          id: 'Pantau trafik upload dan download secara real-time dengan opsi tampilan satuan KB/s maupun MB/s.',
          en: 'Track real-time upload and download speeds with toggleable KB/s and MB/s units.',
        },
      },
    ],
    specs: ['C#', '.NET Framework 4.0', 'Parallel ICMP', 'Portable EXE', 'Windows 10/11'],
    image: '/src/assets/images/tool_pingasd_network_1796319974085.jpg',
    hasInteractiveSimulator: true,
  },
  {
    id: 'asdboost',
    number: '03',
    name: 'ASDboost',
    subtitle: {
      id: 'AeroBoost · Kontrol Performa Game & Mini HUD Ringan',
      en: 'AeroBoost · Game Performance Control & Ultra-Light HUD',
    },
    category: 'System & HUD',
    language: 'Windows',
    platform: 'Windows 10 / 11',
    license: 'Open Source',
    repoSlug: 'aizz-SolDev/aeroboost',
    githubUrl: 'https://github.com/aizz-SolDev/aeroboost',
    commitsUrl: 'https://github.com/aizz-SolDev/aeroboost/commits/main',
    shortDescription: {
      id: 'Optimizer game portabel yang aman dengan pemulihan power plan otomatis dan HUD pemantauan CPU, GPU, memori, serta jaringan.',
      en: 'Safe portable game optimizer with automatic power-plan restoration and an ultra-light CPU, GPU, memory, and network HUD.',
    },
    problem: {
      id: 'Banyak aplikasi booster pihak ketiga mengubah pengaturan sistem secara permanen atau justru membebani RAM dan CPU dengan proses background yang berat.',
      en: 'Many third-party game boosters leave permanent system changes behind or consume excessive RAM and CPU with bloated background services.',
    },
    solution: {
      id: 'AeroBoost menerapkan skema daya dan tweak terukur saat aktif, lalu memulihkan konfigurasi Windows awal ketika boost dimatikan atau aplikasi ditutup.',
      en: 'AeroBoost applies targeted power plans and safe tweaks while active, then restores your previous Windows settings when boost is disabled or closed.',
    },
    availabilityNote: {
      id: 'Rilis Windows tersedia di GitHub. Disarankan membaca catatan rilis dan daftar tweak sebelum dijalankan.',
      en: 'Windows releases are hosted on GitHub. Review the release notes and restoration behavior before running.',
    },
    features: [
      {
        title: { id: 'Gaming Boost & Pemulihan Power Plan', en: 'Gaming Boost & Power-Plan Restore' },
        description: {
          id: 'Mengaktifkan skema performa tinggi selama sesi bermain dan mengembalikan pengaturan awal saat keluar.',
          en: 'Activates high-performance power schemes during play and restores prior settings cleanly upon exit.',
        },
      },
      {
        title: { id: 'Mini HUD Pemantauan Sistem', en: 'Ultra-Light System Mini HUD' },
        description: {
          id: 'Menampilkan metrik ringkas CPU, GPU, RAM, disk, dan jaringan langsung di atas layar game.',
          en: 'Displays compact CPU, GPU, memory, disk, and network metrics directly over your game screen.',
        },
      },
      {
        title: { id: 'Tweak Sistem & Jaringan Terkontrol', en: 'Auditable System & Network Tweaks' },
        description: {
          id: 'Perubahan sistem terdokumentasi terbuka di repositori sehingga dapat diverifikasi langsung.',
          en: 'All system and network adjustments are documented transparently in the public repository.',
        },
      },
    ],
    specs: ['Windows Native', 'Power Plan API', 'Mini Overlay HUD', 'Portable'],
    image: '/src/assets/images/tool_asdboost_hud_1796319974082.jpg',
    hasInteractiveSimulator: true,
  },
  {
    id: 'asdmonitoring',
    number: '04',
    name: 'ASDmonitoring',
    subtitle: {
      id: 'Utilitas Pemantauan · Dalam Tahap Pengembangan',
      en: 'Monitoring Utility · Early Development',
    },
    category: 'System & HUD',
    language: 'Utility',
    platform: 'Windows',
    license: 'Public Repo',
    repoSlug: 'aizz-SolDev/monitoring-app',
    githubUrl: 'https://github.com/aizz-SolDev/monitoring-app',
    commitsUrl: 'https://github.com/aizz-SolDev/monitoring-app/commits/main',
    shortDescription: {
      id: 'Repositori publik proyek utilitas monitoring baru; dokumentasi fitur dan panduan rilis sedang disiapkan secara bertahap.',
      en: 'Public repository for an upcoming monitoring utility; feature documentation and release guides are being prepared.',
    },
    problem: {
      id: 'Banyak halaman proyek menampilkan janji fitur fiktif sebelum kodenya benar-benar siap digunakan oleh publik.',
      en: 'Many project hubs advertise speculative features before the codebase is genuinely ready for public use.',
    },
    solution: {
      id: 'Menyajikan status repositori apa adanya (transparan tanpa klaim spesifikasi berlebihan) sambil tetap menautkan riwayat commit terbaru di GitHub.',
      en: 'Reports the repository status transparently—without unverified claims—while linking directly to live GitHub commit activity.',
    },
    availabilityNote: {
      id: 'Saat ini repositori hanya berisi file versi awal (VERSION.txt). Pantau commit terbaru di GitHub untuk pembaruan rilis perdana.',
      en: 'Currently the repository contains initial versioning files (VERSION.txt). Follow GitHub commits for the upcoming initial release.',
    },
    features: [
      {
        title: { id: 'Status Transparan & Terverifikasi', en: 'Transparent & Verified Status' },
        description: {
          id: 'Halaman ini tidak membuat klaim spesifikasi yang belum dipublikasikan di repositori resmi.',
          en: 'Avoids publishing unverified feature specifications until documented in the official repository.',
        },
      },
      {
        title: { id: 'Pelacakan Commit Langsung', en: 'Direct Commit Tracking' },
        description: {
          id: 'Pengguna dapat memantau progres pengembangan dan pembaruan versi langsung melalui riwayat GitHub.',
          en: 'Visitors can inspect active progress and version updates directly via GitHub commit history.',
        },
      },
    ],
    specs: ['Utility', 'GitHub Tracked', 'Early Stage'],
    hasInteractiveSimulator: false,
  },
];

export const SITE_COPY: Record<
  Locale,
  {
    nav: {
      projects: string;
      philosophy: string;
      releases: string;
      github: string;
      cta: string;
    };
    hero: {
      kicker: string;
      headlineTop: string;
      headlineEmphasis: string;
      bio: string;
      primaryCta: string;
      secondaryCta: string;
      cinemaOn: string;
      cinemaOff: string;
      stageLabel: string;
      stageCaption: string;
      stageOpen: string;
    };
    metrics: Array<{ value: string; label: string; detail: string }>;
    marquee: string;
    projects: {
      kicker: string;
      heading: string;
      subheading: string;
      problemLabel: string;
      inspectLabel: string;
      categories: Array<{ id: 'All Tools' | 'Android & Mirror' | 'Network & Ping' | 'System & HUD'; label: string }>;
    };
    releases: {
      kicker: string;
      heading: string;
      subheading: string;
      checking: string;
      noRelease: string;
      error: string;
      downloadBtn: string;
      repoBtn: string;
      downloadsUnit: string;
    };
    philosophy: {
      kicker: string;
      heading: string;
      subheading: string;
      quote: string;
      cardTitle: string;
      cardSubtitle: string;
      rollUp: string;
      openScroll: string;
      bodyPrimary: string;
      bodySecondary: string;
      pillars: Array<{ title: string; detail: string }>;
    };
    footer: {
      heading: string;
      subheading: string;
      githubBtn: string;
      contactBtn: string;
      supportBtn: string;
      supportToast: string;
      copyright: string;
    };
    modal: {
      problemTitle: string;
      solutionTitle: string;
      featuresTitle: string;
      availabilityTitle: string;
      viewGithub: string;
      viewCommits: string;
      downloadWindows: string;
      noInstaller: string;
      simulatorTitle: string;
    };
  }
> = {
  id: {
    nav: {
      projects: 'Proyek',
      philosophy: 'Filosofi',
      releases: 'Rilis',
      github: 'GitHub',
      cta: 'Jelajahi Tools',
    },
    hero: {
      kicker: 'Aizz SolDev · Independent Software Lab',
      headlineTop: 'Tools yang dibuat',
      headlineEmphasis: 'untuk dipakai.',
      bio: 'Kumpulan aplikasi desktop Windows dan jembatan Android buatan Aizz SolDev — dirancang ringan, bebas bloatware, dan lahir dari kebutuhan nyata sehari-hari.',
      primaryCta: 'Jelajahi Proyek',
      secondaryCta: 'Buka GitHub',
      cinemaOn: 'Cinema Mode Aktif',
      cinemaOff: 'Cinema Mode',
      stageLabel: 'SOROTAN UTAMA · LINKASD',
      stageCaption: 'Mirror Android ke Windows via USB & Wi-Fi',
      stageOpen: 'Buka LinkASD',
    },
    metrics: [
      { value: '04', label: 'Proyek Aktif', detail: 'LinkASD, PingASD, ASDboost, Monitoring' },
      { value: 'Win + And', label: 'Fokus Platform', detail: 'Utilitas portabel & desktop shell' },
      { value: 'Live API', label: 'GitHub Releases', detail: 'Status rilis & unduhan real-time' },
      { value: 'Open', label: 'Kode Terbuka', detail: 'Dibangun untuk dipelajari & dipakai' },
    ],
    marquee:
      'LinkASD Android Mirror · PingASD Latency Monitor · ASDboost Portable HUD · Windows Utilities · Open Source Craft',
    projects: {
      kicker: 'Produk & Eksperimen',
      heading: 'Dibangun dari masalah nyata',
      subheading:
        'Setiap utilitas lahir dari hambatan teknis sehari-hari—lalu dirancang ulang menjadi software yang ringkas, cepat, dan mudah dipelajari.',
      problemLabel: 'Masalah yang diselesaikan',
      inspectLabel: 'Detail & Simulasi',
      categories: [
        { id: 'All Tools', label: 'Semua' },
        { id: 'Android & Mirror', label: 'Android & Mirror' },
        { id: 'Network & Ping', label: 'Jaringan & Ping' },
        { id: 'System & HUD', label: 'Sistem & HUD' },
      ],
    },
    releases: {
      kicker: 'Distribusi Langsung',
      heading: 'Status Rilis GitHub',
      subheading:
        'Seluruh unduhan dilayani langsung dari GitHub Releases resmi tanpa installer pihak ketiga yang disisipi adware.',
      checking: 'Memeriksa rilis...',
      noRelease: 'Belum ada rilis biner',
      error: 'Cek langsung di GitHub',
      downloadBtn: 'Unduh Rilis',
      repoBtn: 'Repository',
      downloadsUnit: 'unduhan',
    },
    philosophy: {
      kicker: 'Tentang Aizz SolDev',
      heading: 'Berawal dari kebutuhan nyata.',
      subheading:
        'Di tengah aktivitas sehari-hari, kita sering membutuhkan software kecil yang cepat dan akurat—tanpa iklan, paywall, atau proses latar yang berat.',
      quote:
        'Tujuannya sederhana: membuat software yang benar-benar berguna, bisa dipelajari kodenya, dan terus dirawat sesuai kebutuhan pengguna.',
      cardTitle: 'Bukan sekadar membuat aplikasi.',
      cardSubtitle: 'Prinsip rekayasa di balik setiap proyek Aizz SolDev',
      rollUp: 'Tutup Catatan',
      openScroll: 'Buka Catatan',
      bodyPrimary:
        'Banyak aplikasi utilitas di internet yang awalnya membantu, tetapi kemudian berbayar penuh, penuh iklan, atau berhenti dirawat oleh pengembangnya.',
      bodySecondary:
        'Aizz SolDev berangkat dari pengalaman itu: mempelajari fondasi proyek open source seperti protokol scrcpy, ICMP paralel, dan manajemen daya Windows, lalu merakitnya menjadi utilitas yang ringan dan jujur.',
      pillars: [
        {
          title: '01. Ringan & Portabel',
          detail: 'Utilitas dirancang agar bisa langsung dijalankan tanpa membebani RAM atau registry secara berlebihan.',
        },
        {
          title: '02. Transparan & Open Source',
          detail: 'Setiap fitur, tweak sistem, hingga status dokumentasi ditulis apa adanya dan bisa diaudit di GitHub.',
        },
        {
          title: '03. Aman & Dapat Dipulihkan',
          detail: 'Optimasi seperti power plan pada ASDboost dirancang untuk memulihkan konfigurasi awal saat sesi selesai.',
        },
      ],
    },
    footer: {
      heading: 'Punya ide utilitas atau ingin berkolaborasi?',
      subheading:
        'Jelajahi kode sumber di GitHub atau hubungi langsung untuk diskusi pengembangan software Windows dan antarmuka web.',
      githubBtn: 'Lihat Semua Repo',
      contactBtn: 'Hubungi Saya',
      supportBtn: 'Dukung di Saweria',
      supportToast: 'Coming soon — developer masih sanggup ngopi sendiri dulu.',
      copyright: 'Independent software lab · Dibangun dan dirawat terbuka di GitHub Pages.',
    },
    modal: {
      problemTitle: 'Masalah Nyata',
      solutionTitle: 'Pendekatan Solusi',
      featuresTitle: 'Fitur Utama',
      availabilityTitle: 'Ketersediaan & Rilis',
      viewGithub: 'Buka GitHub',
      viewCommits: 'Lihat Commit Terbaru',
      downloadWindows: 'Unduh untuk Windows',
      noInstaller: 'Belum ada installer resmi — lihat panduan build di README',
      simulatorTitle: 'Pratinjau Interaktif di Browser',
    },
  },
  en: {
    nav: {
      projects: 'Projects',
      philosophy: 'Philosophy',
      releases: 'Releases',
      github: 'GitHub',
      cta: 'Explore Tools',
    },
    hero: {
      kicker: 'Aizz SolDev · Independent Software Lab',
      headlineTop: 'Tools built',
      headlineEmphasis: 'to be useful.',
      bio: 'A focused collection of Windows desktop utilities and Android bridges built by Aizz SolDev — engineered to stay lightweight, ad-free, and grounded in everyday needs.',
      primaryCta: 'Explore Projects',
      secondaryCta: 'Open GitHub',
      cinemaOn: 'Cinema Mode On',
      cinemaOff: 'Cinema Mode',
      stageLabel: 'FEATURED TOOL · LINKASD',
      stageCaption: 'Mirror Android to Windows over USB & Wi-Fi',
      stageOpen: 'Explore LinkASD',
    },
    metrics: [
      { value: '04', label: 'Active Projects', detail: 'LinkASD, PingASD, ASDboost, Monitoring' },
      { value: 'Win + And', label: 'Platform Focus', detail: 'Portable utilities & desktop shells' },
      { value: 'Live API', label: 'GitHub Releases', detail: 'Real-time release & download counts' },
      { value: 'Open', label: 'Source Available', detail: 'Built to be learned and used' },
    ],
    marquee:
      'LinkASD Android Mirror · PingASD Latency Monitor · ASDboost Portable HUD · Windows Utilities · Open Source Craft',
    projects: {
      kicker: 'Products & Experiments',
      heading: 'Built from real needs',
      subheading:
        'Each utility starts from everyday desktop friction—refined into fast, transparent software anyone can inspect and run.',
      problemLabel: 'The problem',
      inspectLabel: 'Details & Simulator',
      categories: [
        { id: 'All Tools', label: 'All Tools' },
        { id: 'Android & Mirror', label: 'Android & Mirror' },
        { id: 'Network & Ping', label: 'Network & Ping' },
        { id: 'System & HUD', label: 'System & HUD' },
      ],
    },
    releases: {
      kicker: 'Direct Distribution',
      heading: 'Live GitHub Releases',
      subheading:
        'Every binary is served directly from official GitHub Releases with zero third-party adware wrappers.',
      checking: 'Checking release...',
      noRelease: 'No binary release yet',
      error: 'Check directly on GitHub',
      downloadBtn: 'Download Release',
      repoBtn: 'Repository',
      downloadsUnit: 'downloads',
    },
    philosophy: {
      kicker: 'About Aizz SolDev',
      heading: 'Built from real needs.',
      subheading:
        'Everyday workflows often call for small, reliable utilities—without intrusive ads, paywalls, or heavy background processes.',
      quote:
        'The goal is simple: make software that is genuinely useful, learnable, and maintained around what people actually need.',
      cardTitle: 'More than building an app.',
      cardSubtitle: 'Engineering principles behind Aizz SolDev',
      rollUp: 'Roll Up',
      openScroll: 'Open Note',
      bodyPrimary:
        'Too many everyday utilities start simple, then become locked behind subscriptions, cluttered with ads, or abandoned entirely.',
      bodySecondary:
        'Aizz SolDev grew from studying open-source foundations—like scrcpy control protocols, parallel ICMP probing, and Windows power management—and shaping them into lean, honest tools.',
      pillars: [
        {
          title: '01. Lightweight & Portable',
          detail: 'Utilities are built to launch quickly without bloating memory or cluttering your system.',
        },
        {
          title: '02. Transparent & Open Source',
          detail: 'Every feature, tweak, and documentation status is stated honestly and verifiable on GitHub.',
        },
        {
          title: '03. Safe & Reversible',
          detail: 'Power-plan optimizations in ASDboost are designed to restore your original configuration on exit.',
        },
      ],
    },
    footer: {
      heading: 'Have a tool idea or want to collaborate?',
      subheading:
        'Browse the open-source repositories on GitHub or reach out directly to discuss Windows utilities and web engineering.',
      githubBtn: 'Browse Repositories',
      contactBtn: 'Contact Me',
      supportBtn: 'Support on Saweria',
      supportToast: 'Coming soon — the developer is doing fine for now.',
      copyright: 'Independent software lab · Built and maintained openly on GitHub.',
    },
    modal: {
      problemTitle: 'The Problem',
      solutionTitle: 'The Solution',
      featuresTitle: 'Key Capabilities',
      availabilityTitle: 'Availability & Releases',
      viewGithub: 'View on GitHub',
      viewCommits: 'View Recent Commits',
      downloadWindows: 'Download for Windows',
      noInstaller: 'No official installer yet — check README for local build steps',
      simulatorTitle: 'Interactive Browser Preview',
    },
  },
};
