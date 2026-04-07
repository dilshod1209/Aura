import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateAuraReport(
  auraColor: string, 
  personalityType: string, 
  careerMatches: string[], 
  answers: Record<string, string>,
  language: 'uz' | 'en' = 'uz'
) {
  const prompt = language === 'uz' 
    ? `Siz "Aura Guide" loyihasining psixologik maslahatchisisiz. 
       O'quvchining test natijalari quyidagicha:
       - Aura rangi: ${auraColor}
       - Shaxsiyat tipi: ${personalityType}
       - Tavsiya etilgan kasblar: ${careerMatches.join(", ")}
       
       Ushbu ma'lumotlar asosida o'quvchi uchun batafsil, motivatsion va ilmiy asoslangan hisobot tayyorlang (o'zbek tilida). 
       Hisobotda quyidagilar bo'lsin:
       1. Shaxsiyatning kuchli tomonlari.
       2. Rivojlanish uchun tavsiyalar.
       3. Tanlangan kasblarda muvaffaqiyatga erishish sirlari.
       
       Markdown formatidan foydalaning.`
    : `You are the psychological counselor of the "Aura Guide" project.
       The student's test results are as follows:
       - Aura color: ${auraColor}
       - Personality type: ${personalityType}
       - Recommended careers: ${careerMatches.join(", ")}
       
       Based on this information, prepare a detailed, motivational, and scientifically based report for the student (in English).
       The report should include:
       1. Personality strengths.
       2. Recommendations for development.
       3. Secrets of success in the chosen careers.
       
       Use Markdown format.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || (language === 'uz' ? "Hisobot generatsiya qilishda xatolik yuz berdi." : "An error occurred while generating the report.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    return language === 'uz' 
      ? "Hisobot generatsiya qilishda xatolik yuz berdi. Iltimos, keyinroq urinib ko'ring."
      : "An error occurred while generating the report. Please try again later.";
  }
}
