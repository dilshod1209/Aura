import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Download, Share2, Sparkles, CheckCircle2, ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/src/components/ui/Card';
import { db, handleFirestoreError, OperationType } from '@/src/firebase';
import { doc, getDoc } from 'firebase/firestore';
import ReactMarkdown from 'react-markdown';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useLanguage } from '@/src/context/LanguageContext';

export const ResultPage = () => {
  const { id } = useParams();
  const { t } = useLanguage();
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchResult = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'results', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setResult(docSnap.data());
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `results/${id}`);
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  const downloadPDF = async () => {
    if (!reportRef.current) return;
    const canvas = await html2canvas(reportRef.current);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Aura_Guide_Report_${id}.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 space-y-6">
        <h2 className="text-3xl font-bold text-slate-900">{t.result.notFound}</h2>
        <p className="text-slate-500">{t.result.notFoundDesc}</p>
        <Link to="/assessment">
          <Button>{t.assessment.startBtn}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-10 space-y-10">
      <div className="flex items-center justify-between">
        <Link to="/">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            {t.result.backBtn}
          </Button>
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={downloadPDF}>
            <Download className="w-4 h-4" />
            {t.result.downloadPdf}
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="w-4 h-4" />
            {t.result.share}
          </Button>
        </div>
      </div>

      <div ref={reportRef} className="space-y-10 bg-white p-8 rounded-[40px] shadow-2xl border border-slate-100">
        <section className="text-center space-y-6">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`w-32 h-32 mx-auto rounded-full shadow-2xl flex items-center justify-center border-8 border-white bg-gradient-to-br ${
              result.auraColor === 'blue' ? 'from-blue-400 to-blue-600' :
              result.auraColor === 'purple' ? 'from-purple-400 to-purple-600' :
              result.auraColor === 'yellow' ? 'from-yellow-400 to-yellow-600' :
              result.auraColor === 'green' ? 'from-green-400 to-green-600' :
              'from-red-400 to-red-600'
            }`}
          >
            <Sparkles className="w-12 h-12 text-white" />
          </motion.div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-900">{result.personalityType}</h1>
            <p className="text-xl text-slate-500 font-medium italic">{t.result.auraColor}: {result.auraColor.toUpperCase()}</p>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="bg-indigo-50/50 border-indigo-100">
            <CardHeader>
              <h3 className="text-xl font-bold text-indigo-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                {t.result.careerMatches}
              </h3>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {result.careerMatches.map((career: string, i: number) => (
                  <li key={i} className="flex items-center gap-3 text-indigo-800 font-medium">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full" />
                    {career}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-purple-50/50 border-purple-100">
            <CardHeader>
              <h3 className="text-xl font-bold text-purple-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                {t.result.auraDesc}
              </h3>
            </CardHeader>
            <CardContent>
              <p className="text-purple-800 leading-relaxed">
                {result.auraColor === 'blue' ? (t.language === 'uz' ? "Siz tinchliksevar, ishonchli va mantiqiy fikrlovchi insonsiz." : "You are a peaceful, reliable, and logical thinker.") :
                 result.auraColor === 'purple' ? (t.language === 'uz' ? "Siz ijodkor, intuitiv va chuqur his-tuyg'ularga ega insonsiz." : "You are a creative, intuitive, and deeply emotional person.") :
                 result.auraColor === 'yellow' ? (t.language === 'uz' ? "Siz quvnoq, optimistik va muloqotga kirishuvchan insonsiz." : "You are a cheerful, optimistic, and communicative person.") :
                 result.auraColor === 'green' ? (t.language === 'uz' ? "Siz tabiatni sevuvchi, g'amxo'r va barqaror insonsiz." : "You are a nature lover, caring, and stable person.") :
                 (t.language === 'uz' ? "Siz g'ayratli, yetakchi va harakatchan insonsiz." : "You are an energetic, leading, and active person.")}
              </p>
            </CardContent>
          </Card>
        </div>

        <section className="prose prose-indigo max-w-none">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 border-b pb-4">{t.result.aiReport}</h2>
          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200">
            <ReactMarkdown>{result.aiReport}</ReactMarkdown>
          </div>
        </section>

        <footer className="text-center pt-10 border-t border-slate-100">
          <p className="text-slate-400 text-sm">{t.result.footer}</p>
        </footer>
      </div>
    </div>
  );
};
