export interface Question {
  id: string;
  text: { uz: string; en: string };
  category: 'personality' | 'interest' | 'skill';
  options: { text: { uz: string; en: string }; score: Record<string, number> }[];
}

export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    text: { uz: "Siz yangi odamlar bilan muloqot qilishni yoqtirasizmi?", en: "Do you enjoy communicating with new people?" },
    category: 'personality',
    options: [
      { text: { uz: "Ha, juda ham", en: "Yes, very much" }, score: { social: 2, active: 1 } },
      { text: { uz: "Ba'zida", en: "Sometimes" }, score: { social: 1 } },
      { text: { uz: "Yo'q, yolg'izlikni afzal ko'raman", en: "No, I prefer solitude" }, score: { analytical: 2 } }
    ]
  },
  {
    id: 'q2',
    text: { uz: "Muammolarni qanday hal qilishni afzal ko'rasiz?", en: "How do you prefer to solve problems?" },
    category: 'skill',
    options: [
      { text: { uz: "Mantiqiy tahlil orqali", en: "Through logical analysis" }, score: { analytical: 2 } },
      { text: { uz: "Intuitiv va ijodiy yondashuv bilan", en: "With an intuitive and creative approach" }, score: { creative: 2 } },
      { text: { uz: "Boshqalardan maslahat so'rab", en: "By asking others for advice" }, score: { social: 2, empathetic: 1 } }
    ]
  },
  {
    id: 'q3',
    text: { uz: "Bo'sh vaqtingizda nima bilan shug'ullanishni yoqtirasiz?", en: "What do you like to do in your free time?" },
    category: 'interest',
    options: [
      { text: { uz: "Kitob o'qish yoki film ko'rish", en: "Reading books or watching movies" }, score: { analytical: 1 } },
      { text: { uz: "Sport yoki faol o'yinlar", en: "Sports or active games" }, score: { active: 2 } },
      { text: { uz: "Rasm chizish yoki musiqa", en: "Drawing or music" }, score: { creative: 2 } }
    ]
  },
  {
    id: 'q4',
    text: { uz: "Sizga qaysi ish muhiti ko'proq yoqadi?", en: "Which work environment do you like more?" },
    category: 'personality',
    options: [
      { text: { uz: "Tinch va osoyishta", en: "Quiet and peaceful" }, score: { analytical: 1, empathetic: 1 } },
      { text: { uz: "Shovqinli va quvnoq", en: "Noisy and cheerful" }, score: { social: 2 } },
      { text: { uz: "Tabiat qo'ynida", en: "In nature" }, score: { empathetic: 2 } }
    ]
  },
  {
    id: 'q5',
    text: { uz: "Siz uchun eng muhimi nima?", en: "What is most important to you?" },
    category: 'personality',
    options: [
      { text: { uz: "Bilim va mantiq", en: "Knowledge and logic" }, score: { analytical: 2 } },
      { text: { uz: "Mehr va yordam", en: "Love and help" }, score: { empathetic: 2 } },
      { text: { uz: "Muvaffaqiyat va natija", en: "Success and result" }, score: { active: 2 } }
    ]
  }
];

export const AURA_COLORS: Record<string, any> = {
  blue: { 
    name: { uz: "Moviy Aura", en: "Blue Aura" }, 
    description: { uz: "Siz tinchliksevar, ishonchli va mantiqiy fikrlovchi insonsiz.", en: "You are a peaceful, reliable, and logical thinker." }, 
    color: "bg-blue-500" 
  },
  purple: { 
    name: { uz: "Binafsha Aura", en: "Purple Aura" }, 
    description: { uz: "Siz ijodkor, intuitiv va chuqur his-tuyg'ularga ega insonsiz.", en: "You are a creative, intuitive, and deeply emotional person." }, 
    color: "bg-purple-500" 
  },
  yellow: { 
    name: { uz: "Sariq Aura", en: "Yellow Aura" }, 
    description: { uz: "Siz quvnoq, optimistik va muloqotga kirishuvchan insonsiz.", en: "You are a cheerful, optimistic, and communicative person." }, 
    color: "bg-yellow-500" 
  },
  green: { 
    name: { uz: "Yashil Aura", en: "Green Aura" }, 
    description: { uz: "Siz tabiatni sevuvchi, g'amxo'r va barqaror insonsiz.", en: "You are a nature lover, caring, and stable person." }, 
    color: "bg-green-500" 
  },
  red: { 
    name: { uz: "Qizil Aura", en: "Red Aura" }, 
    description: { uz: "Siz g'ayratli, yetakchi va harakatchan insonsiz.", en: "You are an energetic, leading, and active person." }, 
    color: "bg-red-500" 
  }
};

export const CAREER_MATCHES: Record<string, any> = {
  blue: {
    uz: ["Dasturchi", "Muhandis", "Iqtisodchi", "Olim"],
    en: ["Programmer", "Engineer", "Economist", "Scientist"]
  },
  purple: {
    uz: ["Rassom", "Psixolog", "Yozuvchi", "Dizayner"],
    en: ["Artist", "Psychologist", "Writer", "Designer"]
  },
  yellow: {
    uz: ["Jurnalist", "O'qituvchi", "Marketing mutaxassisi", "Tadbirkor"],
    en: ["Journalist", "Teacher", "Marketing Specialist", "Entrepreneur"]
  },
  green: {
    uz: ["Shifokor", "Ekolog", "Arxitektor", "Fermer"],
    en: ["Doctor", "Ecologist", "Architect", "Farmer"]
  },
  red: {
    uz: ["Menejer", "Huquqshunos", "Sportchi", "Harbiy"],
    en: ["Manager", "Lawyer", "Athlete", "Military"]
  }
};
