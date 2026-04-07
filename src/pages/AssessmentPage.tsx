import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/src/components/ui/Card';
import { QUESTIONS, AURA_COLORS, CAREER_MATCHES } from '@/src/constants/questions';
import { db, handleFirestoreError, OperationType } from '@/src/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { generateAuraReport } from '@/src/services/gemini';
import { useLanguage } from '@/src/context/LanguageContext';

export const AssessmentPage = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [step, setStep] = useState<'info' | 'test' | 'loading'>('info');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [studentInfo, setStudentInfo] = useState({ fullName: '', school: '', region: '', age: 16 });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [scores, setScores] = useState<Record<string, number>>({});

  const handleInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('test');
  };

  const handleAnswer = (optionText: string, optionScores: Record<string, number>) => {
    const newAnswers = { ...answers, [QUESTIONS[currentQuestion].id]: optionText };
    setAnswers(newAnswers);

    const newScores = { ...scores };
    Object.entries(optionScores).forEach(([key, val]) => {
      newScores[key] = (newScores[key] || 0) + val;
    });
    setScores(newScores);

    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      finishAssessment(newAnswers, newScores);
    }
  };

  const finishAssessment = async (finalAnswers: Record<string, string>, finalScores: Record<string, number>) => {
    setStep('loading');

    const colorScores: Record<string, number> = { blue: 0, purple: 0, yellow: 0, green: 0, red: 0 };
    if (finalScores.analytical) colorScores.blue += finalScores.analytical;
    if (finalScores.creative) colorScores.purple += finalScores.creative;
    if (finalScores.social) colorScores.yellow += finalScores.social;
    if (finalScores.empathetic) colorScores.green += finalScores.empathetic;
    if (finalScores.active) colorScores.red += finalScores.active;

    const auraColor = Object.entries(colorScores).reduce((a, b) => a[1] > b[1] ? a : b)[0];
    const personalityType = AURA_COLORS[auraColor].name[language];
    const careerMatches = CAREER_MATCHES[auraColor][language];

    try {
      const aiReport = await generateAuraReport(auraColor, personalityType, careerMatches, finalAnswers, language);

      const studentRef = await addDoc(collection(db, 'students'), {
        ...studentInfo,
        createdAt: serverTimestamp()
      });

      const resultRef = await addDoc(collection(db, 'results'), {
        studentId: studentRef.id,
        auraColor,
        personalityType,
        careerMatches,
        aiReport,
        answers: finalAnswers,
        createdAt: serverTimestamp(),
        language
      });

      navigate(`/result/${resultRef.id}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'results');
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10">
      <AnimatePresence mode="wait">
        {step === 'info' && (
          <motion.div
            key="info"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card>
              <CardHeader>
                <h2 className="text-2xl font-bold text-slate-900">{t.assessment.infoTitle}</h2>
                <p className="text-slate-500">{t.assessment.infoDesc}</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleInfoSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">{t.assessment.fullName}</label>
                    <input
                      required
                      type="text"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      placeholder="Alisher Navoiy"
                      value={studentInfo.fullName}
                      onChange={(e) => setStudentInfo({ ...studentInfo, fullName: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">{t.assessment.school}</label>
                      <input
                        required
                        type="text"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        placeholder="1-maktab"
                        value={studentInfo.school}
                        onChange={(e) => setStudentInfo({ ...studentInfo, school: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">{t.assessment.region}</label>
                      <select
                        required
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        value={studentInfo.region}
                        onChange={(e) => setStudentInfo({ ...studentInfo, region: e.target.value })}
                      >
                        <option value="">{language === 'uz' ? 'Tanlang' : 'Select'}</option>
                        <option value="Toshkent">Toshkent / Tashkent</option>
                        <option value="Samarqand">Samarqand / Samarkand</option>
                        <option value="Buxoro">Buxoro / Bukhara</option>
                        <option value="Andijon">Andijon / Andijan</option>
                        <option value="Farg'ona">Farg'ona / Fergana</option>
                        <option value="Xorazm">Xorazm / Khorezm</option>
                      </select>
                    </div>
                  </div>
                  <Button type="submit" className="w-full" size="lg">
                    {t.assessment.startBtn}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {step === 'test' && (
          <motion.div
            key="test"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between px-2">
              <span className="text-sm font-medium text-indigo-600">{t.assessment.question} {currentQuestion + 1} / {QUESTIONS.length}</span>
              <div className="w-48 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${((currentQuestion + 1) / QUESTIONS.length) * 100}%` }}
                />
              </div>
            </div>

            <Card>
              <CardContent className="pt-10 pb-10">
                <h3 className="text-2xl font-bold text-slate-900 mb-8 text-center">
                  {QUESTIONS[currentQuestion].text[language]}
                </h3>
                <div className="grid gap-4">
                  {QUESTIONS[currentQuestion].options.map((option, i) => (
                    <button
                      key={i}
                      onClick={() => handleAnswer(option.text[language], option.score)}
                      className="w-full p-4 text-left rounded-2xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group flex items-center justify-between"
                    >
                      <span className="font-medium text-slate-700 group-hover:text-indigo-700">{option.text[language]}</span>
                      <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Button 
              variant="ghost" 
              onClick={() => currentQuestion > 0 && setCurrentQuestion(currentQuestion - 1)}
              disabled={currentQuestion === 0}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.assessment.prevBtn}
            </Button>
          </motion.div>
        )}

        {step === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 gap-6 text-center"
          >
            <div className="relative">
              <div className="w-24 h-24 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
              <Sparkles className="w-8 h-8 text-indigo-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-900">{t.assessment.loadingTitle}</h2>
              <p className="text-slate-500">{t.assessment.loadingDesc}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
