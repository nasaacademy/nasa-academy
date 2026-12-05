import type { Locale } from "@/lib/i18n";
import type { CourseKey } from "./site";

type Item = { title: string; text: string };
type Fact = { value: string; label: string };

export type Dictionary = {
  meta: { title: string; description: string };
  langName: string;
  nav: { about: string; courses: string; gallery: string; contact: string; cta: string; menu: string };
  hero: {
    badge: string;
    title: [before: string, highlight: string, after: string];
    subtitle: string;
    primary: string;
    secondary: string;
    stats: Fact[];
  };
  about: { title: string; text: string; facts: Fact[]; photoAlt: string };
  courses: {
    title: string;
    subtitle: string;
    price: (amount: string) => string;
    askPrice: string;
    more: string;
    items: Record<CourseKey, { name: string; text: string; tags: string[] }>;
  };
  gallery: { title: string; subtitle: string; more: string; captions: string[] };
  results: {
    title: string;
    subtitle: string;
    outcomes: Item[];
    wall: string;
    channel: Item & { action: string };
  };
  contact: {
    title: string;
    subtitle: string;
    telegram: { title: string; action: string };
    instagram: { title: string; action: string };
    phone: string;
    call: string;
    address: string;
    map: string;
    hours: string;
    hoursValue: string;
  };
  footer: { tagline: string; rights: string; staff: string };
};

const uz: Dictionary = {
  meta: {
    title: "NASA Academy — o'quv markazi",
    description:
      "IT, ingliz tili (CEFR, IELTS), matematika, kimyo va biologiya, rus va turk tili, tarix va huquq kurslari. Buxoro tumani, Rabotiqalmoq MFY.",
  },
  langName: "O'zbekcha",
  nav: {
    about: "Biz haqimizda",
    courses: "Kurslar",
    gallery: "Galereya",
    contact: "Aloqa",
    cta: "Kursga yozilish",
    menu: "Menyu",
  },
  hero: {
    badge: "Buxoroda “Ko'mak” loyihasi orqali ochilgan birinchi markaz",
    title: ["Bilim — kelajakka ", "parvoz", " uchun yoqilg'i"],
    subtitle:
      "IT, ingliz tili, matematika, kimyo va biologiya hamda boshqa yo'nalishlarda tajribali ustozlar bilan kelajak kasbini egallang.",
    primary: "Kursga yozilish",
    secondary: "Kurslarni ko'rish",
    stats: [
      { value: "105", label: "o'quvchi tahsil olmoqda" },
      { value: "5", label: "tajribali ustoz" },
      { value: "30+", label: "yillik ustozlar tajribasi" },
    ],
  },
  about: {
    title: "NASA Academy nima?",
    text: "Yevropada o'qib kelgan tadbirkor va dasturchi Doston Nabotov tomonidan ochilgan zamonaviy o'quv markazi. Markaz 2026-yil 1-martda 10 nafar o'quvchi bilan ish boshladi — bugun bizda 105 nafar o'quvchi tahsil olmoqda.",
    facts: [
      { value: "1-mart 2026", label: "tashkil topgan sana" },
      { value: "№1", label: "Buxoroda “Ko'mak” loyihasi orqali ochilgan birinchi o'quv markazi" },
      { value: "21-maktab", label: "hamkor maktabimiz" },
      { value: "5,0 ★", label: "Google Maps bahosi" },
    ],
    photoAlt: "NASA Academy binosi",
  },
  courses: {
    title: "6 ta yo'nalish — bitta maqsad",
    subtitle: "Boshlang'ich darajadan sertifikat va oliy ta'limga kirishgacha — har bir yo'nalishda bosqichma-bosqich dastur.",
    price: (amount) => `${amount} so'mdan / oy`,
    askPrice: "Narxini so'rang",
    more: "Batafsil",
    items: {
      english: {
        name: "Ingliz tili",
        text: "General English, CEFR va IELTS sertifikatiga tayyorlov. Intensiv va individual kurslar.",
        tags: ["General English", "CEFR", "IELTS"],
      },
      it: {
        name: "IT dasturlash",
        text: "Kompyuter savodxonligi, web dizayn, web dasturlash va sun'iy intellekt — real loyihalar bilan.",
        tags: ["Web dizayn", "Frontend", "Backend", "Sun'iy intellekt"],
      },
      math: {
        name: "Matematika",
        text: "Prezident maktablariga va yuqori sinf o'quvchilarini SAT sertifikatiga tayyorlov.",
        tags: ["Prezident maktablari", "SAT"],
      },
      science: {
        name: "Kimyo va biologiya",
        text: "Sertifikatga va tibbiyot universitetlariga kirishga tayyorlov.",
        tags: ["Sertifikat", "Tibbiyot OTM"],
      },
      languages: {
        name: "Rus tili va turk tili",
        text: "Sertifikatga va nufuzli universitetlarga (masalan, Moskva) kirishga tayyorlov, qulay so'zlashuv.",
        tags: ["Sertifikat", "So'zlashuv"],
      },
      history: {
        name: "Tarix va huquq",
        text: "Sertifikatga va oliy o'quv yurtlariga kirishga tayyorlov.",
        tags: ["Sertifikat", "Abituriyent"],
      },
    },
  },
  gallery: {
    title: "Hayotimizdan lavhalar",
    subtitle: "O'quvchilarimiz, darslar va tadbirlardan lavhalar.",
    more: "Instagramda ko'proq",
    captions: [
      "Bizning o'quvchilar",
      "IELTS marafon — Buxoro",
      "Zamonaviy sinfxonalar",
      "“Yoshlar tashabbuslari marafoni”da",
      "Rivojlanish rejasi taqdimoti",
      "Rahbarlarning markazga tashrifi",
    ],
  },
  results: {
    title: "Chet tili + IT = ochiq eshiklar",
    subtitle:
      "Til sertifikati va IT kasbini egallash uchun o'quvchiga taxminan 1,5 yil kerak bo'ladi. Maqsadni oldindan belgilaymiz va unga bosqichma-bosqich olib boramiz.",
    outcomes: [
      { title: "IELTS va CEFR sertifikati", text: "Xorijda o'qish, grantlar va yaxshi ish o'rinlari kaliti." },
      { title: "Oliy ta'limga kirish", text: "Tibbiyot va nufuzli universitetlar hamda Prezident maktablariga puxta tayyorgarlik." },
      { title: "Erkin muloqot", text: "Ingliz, rus va turk tillarida ishonch bilan gapirish." },
      { title: "IT kasbi", text: "Web dizayn, frontend, backend va sun'iy intellekt — real loyihalar bilan." },
    ],
    wall: "Faxrlarimiz",
    channel: {
      title: "O'quvchilarimiz natijalari — Telegram kanalimizda",
      text: "Sertifikatlar, imtihon ballari va yutuqlarni kuzatib boring.",
      action: "Kanalga o'tish",
    },
  },
  contact: {
    title: "Biz bilan bog'laning",
    subtitle: "Kurslar, narxlar va dars jadvali haqida ma'lumot olish uchun qo'ng'iroq qiling yoki yozing.",
    telegram: { title: "Telegram", action: "Yozish" },
    instagram: { title: "Instagram", action: "Kuzatish" },
    phone: "Telefon",
    call: "Qo'ng'iroq",
    address: "Manzil",
    map: "Xaritada",
    hours: "Ish vaqti",
    hoursValue: "Du–Sha 9:00–19:00 · Yak 9:00–14:00",
  },
  footer: {
    tagline: "Kelajak kasbini egalla.",
    rights: "Barcha huquqlar himoyalangan.",
    staff: "Xodimlar uchun",
  },
};

const ru: Dictionary = {
  meta: {
    title: "NASA Academy — учебный центр",
    description:
      "Курсы IT, английского (CEFR, IELTS), математики, химии и биологии, русского и турецкого, истории и права. Бухарский район, МСГ Работикалмок.",
  },
  langName: "Русский",
  nav: {
    about: "О нас",
    courses: "Курсы",
    gallery: "Галерея",
    contact: "Контакты",
    cta: "Записаться",
    menu: "Меню",
  },
  hero: {
    badge: "Первый центр в Бухаре, открытый по проекту «Кўмак»",
    title: ["Знания — топливо для ", "взлёта", " в будущее"],
    subtitle:
      "IT, английский, математика, химия и биология и другие направления — освойте профессию будущего с опытными преподавателями.",
    primary: "Записаться на курс",
    secondary: "Смотреть курсы",
    stats: [
      { value: "105", label: "учеников сейчас" },
      { value: "5", label: "опытных преподавателей" },
      { value: "30+", label: "лет общего опыта преподавателей" },
    ],
  },
  about: {
    title: "Что такое NASA Academy?",
    text: "Современный учебный центр, основанный предпринимателем и программистом Достоном Наботовым, получившим образование в Европе. Центр начал работу 1 марта 2026 года с 10 учениками — сегодня у нас учатся 105 человек.",
    facts: [
      { value: "1 марта 2026", label: "дата основания" },
      { value: "№1", label: "первый учебный центр в Бухаре, открытый по проекту «Кўмак»" },
      { value: "Школа №21", label: "наш партнёр" },
      { value: "5,0 ★", label: "оценка в Google Maps" },
    ],
    photoAlt: "Здание NASA Academy",
  },
  courses: {
    title: "6 направлений — одна цель",
    subtitle: "От начального уровня до сертификата и поступления в вуз — пошаговая программа по каждому направлению.",
    price: (amount) => `от ${amount} сум / мес`,
    askPrice: "Цена по запросу",
    more: "Подробнее",
    items: {
      english: {
        name: "Английский язык",
        text: "General English, подготовка к CEFR и IELTS. Интенсивные и индивидуальные курсы.",
        tags: ["General English", "CEFR", "IELTS"],
      },
      it: {
        name: "IT и программирование",
        text: "Компьютерная грамотность, веб-дизайн, веб-программирование и искусственный интеллект — на реальных проектах.",
        tags: ["Веб-дизайн", "Frontend", "Backend", "ИИ"],
      },
      math: {
        name: "Математика",
        text: "Подготовка к президентским школам и к сертификату SAT для старшеклассников.",
        tags: ["Президентские школы", "SAT"],
      },
      science: {
        name: "Химия и биология",
        text: "Подготовка к сертификату и поступлению в медицинские вузы.",
        tags: ["Сертификат", "Медвузы"],
      },
      languages: {
        name: "Русский и турецкий языки",
        text: "Подготовка к сертификату и поступлению в престижные вузы (например, в Москве), свободная разговорная речь.",
        tags: ["Сертификат", "Разговорный"],
      },
      history: {
        name: "История и право",
        text: "Подготовка к сертификату и поступлению в вузы.",
        tags: ["Сертификат", "Абитуриентам"],
      },
    },
  },
  gallery: {
    title: "Моменты нашей жизни",
    subtitle: "Наши ученики, занятия и мероприятия.",
    more: "Больше в Instagram",
    captions: [
      "Наши ученики",
      "IELTS-марафон — Бухара",
      "Современные классы",
      "На «Марафоне молодёжных инициатив»",
      "Презентация плана развития",
      "Визит руководителей в центр",
    ],
  },
  results: {
    title: "Иностранный язык + IT = открытые двери",
    subtitle:
      "Чтобы получить языковой сертификат и освоить IT-профессию, ученику нужно около 1,5 лет. Мы заранее ставим цель и шаг за шагом ведём к ней.",
    outcomes: [
      { title: "Сертификат IELTS и CEFR", text: "Ключ к учёбе за рубежом, грантам и хорошей работе." },
      { title: "Поступление в вуз", text: "Надёжная подготовка в медицинские и престижные вузы и президентские школы." },
      { title: "Свободное общение", text: "Уверенная речь на английском, русском и турецком." },
      { title: "Профессия в IT", text: "Веб-дизайн, frontend, backend и ИИ — на реальных проектах." },
    ],
    wall: "Наша гордость",
    channel: {
      title: "Результаты наших учеников — в Telegram-канале",
      text: "Следите за сертификатами, баллами экзаменов и достижениями.",
      action: "Перейти в канал",
    },
  },
  contact: {
    title: "Свяжитесь с нами",
    subtitle: "Позвоните или напишите, чтобы узнать о курсах, ценах и расписании.",
    telegram: { title: "Telegram", action: "Написать" },
    instagram: { title: "Instagram", action: "Подписаться" },
    phone: "Телефон",
    call: "Позвонить",
    address: "Адрес",
    map: "На карте",
    hours: "Часы работы",
    hoursValue: "Пн–Сб 9:00–19:00 · Вс 9:00–14:00",
  },
  footer: {
    tagline: "Освой профессию будущего.",
    rights: "Все права защищены.",
    staff: "Для сотрудников",
  },
};

const en: Dictionary = {
  meta: {
    title: "NASA Academy — learning center",
    description:
      "IT, English (CEFR, IELTS), maths, chemistry and biology, Russian and Turkish, history and law courses. Bukhara district, Rabotiqalmoq.",
  },
  langName: "English",
  nav: {
    about: "About",
    courses: "Courses",
    gallery: "Gallery",
    contact: "Contact",
    cta: "Enroll",
    menu: "Menu",
  },
  hero: {
    badge: "The first center in Bukhara opened through the “Ko'mak” program",
    title: ["Knowledge is the fuel for your ", "launch", " into the future"],
    subtitle:
      "IT, English, maths, chemistry and biology and more — master the profession of the future with experienced teachers.",
    primary: "Enroll in a course",
    secondary: "See courses",
    stats: [
      { value: "105", label: "students today" },
      { value: "5", label: "experienced teachers" },
      { value: "30+", label: "years of combined teaching experience" },
    ],
  },
  about: {
    title: "What is NASA Academy?",
    text: "A modern learning center founded by Doston Nabotov, an entrepreneur and programmer who studied in Europe. We opened on 1 March 2026 with 10 students — today 105 students study with us.",
    facts: [
      { value: "1 Mar 2026", label: "founded" },
      { value: "No. 1", label: "the first learning center in Bukhara opened through the “Ko'mak” program" },
      { value: "School 21", label: "our partner school" },
      { value: "5.0 ★", label: "Google Maps rating" },
    ],
    photoAlt: "The NASA Academy building",
  },
  courses: {
    title: "6 subjects, one goal",
    subtitle: "From first steps to certificates and university admission — a step-by-step program in every subject.",
    price: (amount) => `from ${amount} UZS / mo`,
    askPrice: "Ask for price",
    more: "Learn more",
    items: {
      english: {
        name: "English",
        text: "General English, CEFR and IELTS preparation. Intensive and one-to-one courses.",
        tags: ["General English", "CEFR", "IELTS"],
      },
      it: {
        name: "IT & programming",
        text: "Computer literacy, web design, web development and artificial intelligence — with real projects.",
        tags: ["Web design", "Frontend", "Backend", "AI"],
      },
      math: {
        name: "Maths",
        text: "Preparation for Presidential Schools, and SAT preparation for high-school students.",
        tags: ["Presidential Schools", "SAT"],
      },
      science: {
        name: "Chemistry & Biology",
        text: "Certificate preparation and admission to medical universities.",
        tags: ["Certificate", "Medical school"],
      },
      languages: {
        name: "Russian & Turkish",
        text: "Certificate preparation, admission to top universities (for example in Moscow) and confident conversation.",
        tags: ["Certificate", "Speaking"],
      },
      history: {
        name: "History & Law",
        text: "Certificate preparation and university admission.",
        tags: ["Certificate", "Applicants"],
      },
    },
  },
  gallery: {
    title: "Moments from our life",
    subtitle: "Our students, lessons and events.",
    more: "More on Instagram",
    captions: [
      "Our students",
      "IELTS Marathon — Bukhara",
      "Modern classrooms",
      "At the Youth Initiatives Marathon",
      "Presenting our development plan",
      "Officials visiting the center",
    ],
  },
  results: {
    title: "A foreign language + IT = open doors",
    subtitle:
      "A language certificate and an IT profession take a student about 1.5 years. We set the goal up front and guide every student to it step by step.",
    outcomes: [
      { title: "IELTS & CEFR certificate", text: "The key to studying abroad, scholarships and good jobs." },
      { title: "University admission", text: "Solid preparation for medical and top universities and Presidential Schools." },
      { title: "Confident speaking", text: "Speaking English, Russian and Turkish with confidence." },
      { title: "A career in IT", text: "Web design, frontend, backend and AI — with real projects." },
    ],
    wall: "Our pride",
    channel: {
      title: "Our students' results are on our Telegram channel",
      text: "Follow certificates, exam scores and achievements.",
      action: "Open channel",
    },
  },
  contact: {
    title: "Get in touch",
    subtitle: "Call or message us to learn about courses, prices and the schedule.",
    telegram: { title: "Telegram", action: "Message" },
    instagram: { title: "Instagram", action: "Follow" },
    phone: "Phone",
    call: "Call",
    address: "Address",
    map: "Open map",
    hours: "Opening hours",
    hoursValue: "Mon–Sat 9:00–19:00 · Sun 9:00–14:00",
  },
  footer: {
    tagline: "Master the profession of the future.",
    rights: "All rights reserved.",
    staff: "Staff sign-in",
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { uz, ru, en };
