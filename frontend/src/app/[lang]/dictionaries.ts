import type { Locale } from "@/lib/i18n";
import type { CourseKey } from "./site";

type Item = { title: string; text: string };

export type Dictionary = {
  meta: { title: string; description: string };
  langName: string;
  nav: { courses: string; gallery: string; results: string; contact: string; cta: string; menu: string };
  hero: {
    badge: string;
    title: [before: string, highlight: string, after: string];
    subtitle: string;
    primary: string;
    secondary: string;
    stats: { value: string; label: string }[];
    orbit: string[];
  };
  courses: {
    eyebrow: string;
    title: string;
    subtitle: string;
    price: (amount: string) => string;
    askPrice: string;
    more: string;
    items: Record<CourseKey, { name: string; text: string; tags: string[] }>;
  };
  gallery: { eyebrow: string; title: string; subtitle: string; more: string; captions: string[] };
  results: {
    eyebrow: string;
    title: string;
    subtitle: string;
    outcomes: Item[];
    wall: string;
    channel: Item & { action: string };
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    telegram: Item & { action: string };
    instagram: Item & { action: string };
    phone: string;
    address: string;
  };
  footer: { tagline: string; rights: string; staff: string };
};

const uz: Dictionary = {
  meta: {
    title: "NASA Academy — o'quv markazi",
    description:
      "Ingliz tili, IELTS va CEFR, matematika, IT, kimyo, biologiya, rus tili, tarix va huquq kurslari. Tajribali ustozlar bilan o'qing.",
  },
  langName: "O'zbekcha",
  nav: {
    courses: "Kurslar",
    gallery: "Galereya",
    results: "Natijalar",
    contact: "Aloqa",
    cta: "Kursga yozilish",
    menu: "Menyu",
  },
  hero: {
    badge: "Yangi o'quvchilarni kutamiz",
    title: ["Bilim — kelajakka ", "parvoz", " uchun yoqilg'i"],
    subtitle:
      "Ingliz tili, IELTS, matematika, IT va boshqa fanlarni tajribali ustozlar bilan o'rganing. Farzandingiz uchun aniq maqsad, puxta bilim va ishonchli natija.",
    primary: "Kursga yozilish",
    secondary: "Kurslarni ko'rish",
    stats: [
      { value: "8", label: "yo'nalish" },
      { value: "7", label: "tajribali ustoz" },
      { value: "3–5", label: "dars haftasiga" },
    ],
    orbit: ["Ingliz tili", "IELTS", "Matematika", "IT", "Kimyo", "Biologiya", "Rus tili", "Tarix"],
  },
  courses: {
    eyebrow: "Kurslar",
    title: "O'zingizga mos yo'nalishni tanlang",
    subtitle: "Boshlang'ich darajadan imtihonga tayyorgarlikkacha — har bir yo'nalishda bosqichma-bosqich dastur.",
    price: (amount) => `${amount} so'mdan / oy`,
    askPrice: "Narxini so'rang",
    more: "Batafsil",
    items: {
      english: {
        name: "Ingliz tili",
        text: "Grammatika, so'z boyligi va erkin so'zlashuv — Beginner darajasidan boshlab.",
        tags: ["Beginner", "Elementary", "Maktab o'quvchilari"],
      },
      ielts: {
        name: "IELTS va CEFR",
        text: "Imtihon formatidagi mashg'ulotlar, mock testlar va ballni oshirish strategiyalari.",
        tags: ["IELTS", "CEFR", "Mock test"],
      },
      math: {
        name: "Matematika",
        text: "Mustahkam asos va mantiqiy fikrlash — boshlang'ich sinflardan boshlab.",
        tags: ["Boshlang'ich", "Mantiq"],
      },
      it: {
        name: "IT",
        text: "Kompyuter savodxonligi va dasturlash asoslari — amaliy loyihalar orqali.",
        tags: ["Dasturlash", "Loyihalar"],
      },
      chemistry: {
        name: "Kimyo",
        text: "Nazariya va masala yechish — maktab dasturi va imtihonlarga tayyorgarlik.",
        tags: ["Maktab", "Abituriyent"],
      },
      biology: {
        name: "Biologiya",
        text: "Tirik tabiat sirlari — tushunib o'rganish va imtihonga puxta tayyorgarlik.",
        tags: ["Maktab", "Abituriyent"],
      },
      russian: {
        name: "Rus tili",
        text: "So'zlashuv, grammatika va savodxonlik — kundalik muloqot va o'qish uchun.",
        tags: ["So'zlashuv", "Grammatika"],
      },
      history: {
        name: "Tarix va huquq",
        text: "Oliy ta'limga kirish imtihonlariga chuqurlashtirilgan tayyorgarlik.",
        tags: ["Abituriyent", "Test"],
      },
    },
  },
  gallery: {
    eyebrow: "Galereya",
    title: "Markazimizdagi hayot",
    subtitle: "Darslar, tadbirlar va yutuqlarimizdan lavhalar.",
    more: "Instagramda ko'proq",
    captions: ["Dars jarayoni", "IELTS mock test", "IT xonasi", "Guruh mashg'uloti", "Sertifikatlar", "Tadbirlar"],
  },
  results: {
    eyebrow: "Natijalar",
    title: "Maqsad — aniq natija",
    subtitle:
      "Har bir yo'nalishda o'quvchi nimaga erishishini oldindan belgilaymiz va unga bosqichma-bosqich olib boramiz.",
    outcomes: [
      { title: "IELTS va CEFR sertifikati", text: "Mock testlar bilan real imtihonga tayyorlanish va maqsadli ballga erishish." },
      { title: "Oliy ta'limga kirish", text: "Tarix, huquq, kimyo, biologiya va matematikadan abituriyentlar uchun puxta tayyorgarlik." },
      { title: "Erkin muloqot", text: "Ingliz va rus tillarida ishonch bilan gapirish — darsdan tashqarida ham." },
      { title: "Kelajak kasblari", text: "IT asoslari va amaliy loyihalar orqali zamonaviy ko'nikmalar." },
    ],
    wall: "Faxrlarimiz",
    channel: {
      title: "O'quvchilarimiz natijalari — Telegram kanalimizda",
      text: "Sertifikatlar, imtihon ballari va yutuqlarni kuzatib boring.",
      action: "Kanalga o'tish",
    },
  },
  contact: {
    eyebrow: "Aloqa",
    title: "Savollaringiz bormi? Bog'laning!",
    subtitle: "Kurslar, narxlar va dars jadvali haqida ma'lumot olish uchun bizga yozing.",
    telegram: { title: "Telegram", text: "Yangiliklar, e'lonlar va natijalar", action: "Obuna bo'lish" },
    instagram: { title: "Instagram", text: "Darslardan lavhalar va tadbirlar", action: "Kuzatish" },
    phone: "Telefon",
    address: "Manzil",
  },
  footer: {
    tagline: "Bilim bilan kelajak sari.",
    rights: "Barcha huquqlar himoyalangan.",
    staff: "Xodimlar uchun",
  },
};

const ru: Dictionary = {
  meta: {
    title: "NASA Academy — учебный центр",
    description:
      "Курсы английского, IELTS и CEFR, математики, IT, химии, биологии, русского языка, истории и права. Учитесь у опытных преподавателей.",
  },
  langName: "Русский",
  nav: {
    courses: "Курсы",
    gallery: "Галерея",
    results: "Результаты",
    contact: "Контакты",
    cta: "Записаться",
    menu: "Меню",
  },
  hero: {
    badge: "Ждём новых учеников",
    title: ["Знания — топливо для ", "взлёта", " в будущее"],
    subtitle:
      "Английский, IELTS, математика, IT и другие предметы с опытными преподавателями. Чёткая цель, крепкие знания и уверенный результат для вашего ребёнка.",
    primary: "Записаться на курс",
    secondary: "Смотреть курсы",
    stats: [
      { value: "8", label: "направлений" },
      { value: "7", label: "опытных преподавателей" },
      { value: "3–5", label: "занятий в неделю" },
    ],
    orbit: ["Английский", "IELTS", "Математика", "IT", "Химия", "Биология", "Русский", "История"],
  },
  courses: {
    eyebrow: "Курсы",
    title: "Выберите своё направление",
    subtitle: "От начального уровня до подготовки к экзаменам — пошаговая программа по каждому направлению.",
    price: (amount) => `от ${amount} сум / мес`,
    askPrice: "Цена по запросу",
    more: "Подробнее",
    items: {
      english: {
        name: "Английский язык",
        text: "Грамматика, словарный запас и свободная речь — с уровня Beginner.",
        tags: ["Beginner", "Elementary", "Школьникам"],
      },
      ielts: {
        name: "IELTS и CEFR",
        text: "Занятия в формате экзамена, пробные тесты и стратегии повышения балла.",
        tags: ["IELTS", "CEFR", "Mock test"],
      },
      math: {
        name: "Математика",
        text: "Крепкая база и логическое мышление — начиная с младших классов.",
        tags: ["Начальный", "Логика"],
      },
      it: {
        name: "IT",
        text: "Компьютерная грамотность и основы программирования на практических проектах.",
        tags: ["Программирование", "Проекты"],
      },
      chemistry: {
        name: "Химия",
        text: "Теория и решение задач — школьная программа и подготовка к экзаменам.",
        tags: ["Школа", "Абитуриентам"],
      },
      biology: {
        name: "Биология",
        text: "Тайны живой природы — понимание предмета и надёжная подготовка к экзаменам.",
        tags: ["Школа", "Абитуриентам"],
      },
      russian: {
        name: "Русский язык",
        text: "Разговорная речь, грамматика и грамотность — для общения и учёбы.",
        tags: ["Разговорный", "Грамматика"],
      },
      history: {
        name: "История и право",
        text: "Углублённая подготовка к вступительным экзаменам в вузы.",
        tags: ["Абитуриентам", "Тесты"],
      },
    },
  },
  gallery: {
    eyebrow: "Галерея",
    title: "Жизнь нашего центра",
    subtitle: "Моменты с уроков, мероприятий и наших достижений.",
    more: "Больше в Instagram",
    captions: ["На уроке", "Пробный IELTS", "IT-класс", "Групповое занятие", "Сертификаты", "Мероприятия"],
  },
  results: {
    eyebrow: "Результаты",
    title: "Цель — конкретный результат",
    subtitle: "По каждому направлению мы заранее ставим цель и шаг за шагом ведём ученика к ней.",
    outcomes: [
      { title: "Сертификат IELTS и CEFR", text: "Подготовка к реальному экзамену через пробные тесты и выход на целевой балл." },
      { title: "Поступление в вуз", text: "Надёжная подготовка абитуриентов по истории, праву, химии, биологии и математике." },
      { title: "Свободное общение", text: "Уверенная речь на английском и русском — и за пределами класса." },
      { title: "Профессии будущего", text: "Современные навыки через основы IT и практические проекты." },
    ],
    wall: "Наша гордость",
    channel: {
      title: "Результаты наших учеников — в Telegram-канале",
      text: "Следите за сертификатами, баллами экзаменов и достижениями.",
      action: "Перейти в канал",
    },
  },
  contact: {
    eyebrow: "Контакты",
    title: "Остались вопросы? Свяжитесь с нами!",
    subtitle: "Напишите нам, чтобы узнать о курсах, ценах и расписании.",
    telegram: { title: "Telegram", text: "Новости, объявления и результаты", action: "Подписаться" },
    instagram: { title: "Instagram", text: "Моменты с уроков и мероприятий", action: "Подписаться" },
    phone: "Телефон",
    address: "Адрес",
  },
  footer: {
    tagline: "Со знаниями — в будущее.",
    rights: "Все права защищены.",
    staff: "Для сотрудников",
  },
};

const en: Dictionary = {
  meta: {
    title: "NASA Academy — learning center",
    description:
      "English, IELTS and CEFR, maths, IT, chemistry, biology, Russian, history and law courses. Learn with experienced teachers.",
  },
  langName: "English",
  nav: {
    courses: "Courses",
    gallery: "Gallery",
    results: "Results",
    contact: "Contact",
    cta: "Enroll",
    menu: "Menu",
  },
  hero: {
    badge: "New students welcome",
    title: ["Knowledge is the fuel for your ", "launch", " into the future"],
    subtitle:
      "English, IELTS, maths, IT and more with experienced teachers. A clear goal, solid knowledge and real results for your child.",
    primary: "Enroll in a course",
    secondary: "See courses",
    stats: [
      { value: "8", label: "subjects" },
      { value: "7", label: "experienced teachers" },
      { value: "3–5", label: "lessons a week" },
    ],
    orbit: ["English", "IELTS", "Maths", "IT", "Chemistry", "Biology", "Russian", "History"],
  },
  courses: {
    eyebrow: "Courses",
    title: "Choose the right path",
    subtitle: "From first steps to exam preparation — a step-by-step program in every subject.",
    price: (amount) => `from ${amount} UZS / mo`,
    askPrice: "Ask for price",
    more: "Learn more",
    items: {
      english: {
        name: "English",
        text: "Grammar, vocabulary and confident speaking — starting from Beginner.",
        tags: ["Beginner", "Elementary", "School students"],
      },
      ielts: {
        name: "IELTS & CEFR",
        text: "Exam-format lessons, mock tests and strategies to raise your score.",
        tags: ["IELTS", "CEFR", "Mock test"],
      },
      math: {
        name: "Maths",
        text: "A strong foundation and logical thinking — from primary school up.",
        tags: ["Primary", "Logic"],
      },
      it: {
        name: "IT",
        text: "Computer literacy and programming basics through hands-on projects.",
        tags: ["Programming", "Projects"],
      },
      chemistry: {
        name: "Chemistry",
        text: "Theory and problem solving — school curriculum and exam preparation.",
        tags: ["School", "Applicants"],
      },
      biology: {
        name: "Biology",
        text: "The secrets of living nature — real understanding and solid exam prep.",
        tags: ["School", "Applicants"],
      },
      russian: {
        name: "Russian",
        text: "Speaking, grammar and literacy — for everyday life and study.",
        tags: ["Speaking", "Grammar"],
      },
      history: {
        name: "History & Law",
        text: "In-depth preparation for university entrance exams.",
        tags: ["Applicants", "Tests"],
      },
    },
  },
  gallery: {
    eyebrow: "Gallery",
    title: "Life at our center",
    subtitle: "Moments from lessons, events and achievements.",
    more: "More on Instagram",
    captions: ["In class", "IELTS mock test", "IT room", "Group lesson", "Certificates", "Events"],
  },
  results: {
    eyebrow: "Results",
    title: "The goal is a real result",
    subtitle: "In every subject we set the goal up front and guide each student to it step by step.",
    outcomes: [
      { title: "IELTS & CEFR certificate", text: "Mock tests that prepare for the real exam and the target score." },
      { title: "University admission", text: "Solid preparation in history, law, chemistry, biology and maths." },
      { title: "Confident speaking", text: "Speaking English and Russian with confidence — outside the classroom too." },
      { title: "Future careers", text: "Modern skills through IT basics and hands-on projects." },
    ],
    wall: "Our pride",
    channel: {
      title: "Our students' results are on our Telegram channel",
      text: "Follow certificates, exam scores and achievements.",
      action: "Open channel",
    },
  },
  contact: {
    eyebrow: "Contact",
    title: "Have questions? Get in touch!",
    subtitle: "Message us to learn about courses, prices and the schedule.",
    telegram: { title: "Telegram", text: "News, announcements and results", action: "Subscribe" },
    instagram: { title: "Instagram", text: "Moments from lessons and events", action: "Follow" },
    phone: "Phone",
    address: "Address",
  },
  footer: {
    tagline: "Towards the future with knowledge.",
    rights: "All rights reserved.",
    staff: "Staff sign-in",
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { uz, ru, en };
