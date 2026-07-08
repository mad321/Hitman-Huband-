import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client to prevent crashing if GEMINI_API_KEY is missing
let aiInstance: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in environment variables.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

function getLocalBriefing(length: number, duration: number, currentDay: number, symptoms: string[], mood: string, mode: string) {
  const ovulationDay = Math.max(1, length - 14);
  const fertileStart = Math.max(1, ovulationDay - 5);
  const fertileEnd = Math.min(length, ovulationDay + 1);

  let phaseAssessment = "";
  let operationalPlan = "";
  let medicalRecommendations = "";

  if (currentDay <= duration) {
    phaseAssessment = `أنتما الآن في **فترة الطمث (اليوم ${currentDay} من أصل ${length})**. هذه هي مرحلة إعادة تذخير الرحم وتنظيفه بالكامل. احتمالية حدوث الإخصاب تكاد تكون منعدمة.`;
    operationalPlan = `ينصح بالراحة التامة وتفادي أي مجهود بدني شاق للزوجة. دورك كـ "عميل زوج" هو توفير الراحة النفسية والمشروبات الدافئة المغذية والمسكنات الطبيعية لتخفيف التقلصات الحالية.`;
    medicalRecommendations = `ننصح بالتركيز على الأطعمة الغنية بالحديد (مثل السبانخ واللحوم الحمراء) لتعويض المفقود، وتناول مشروب القرفة الدافئ لتهدئة عضلات الرحم.`;
  } else if (currentDay >= fertileStart && currentDay <= fertileEnd) {
    if (mode === "safety") {
      phaseAssessment = `**تنبيه حرج للغاية! أنتما الآن في نافذة الخصوبة والتبويض الفائقة (اليوم ${currentDay} من أصل ${length})**. الهدف في مرمى النيران المباشرة ومن السهل إصابته فوراً!`;
      operationalPlan = `إذا كنتما تطبقان **وضعية الأمان (تفادي الهدف)**، فيجب الامتناع تماماً عن ممارسة اللقاء الزوجي غير المحمي اليوم وطوال الـ 48 ساعة القادمة لضمان سلامة العملية الميدانية بنسبة 100%.`;
      medicalRecommendations = `استخدموا حواجز الوقاية التكتيكية بصرامة، وقوموا بمراقبة مؤشر حرارة الجسم الأساسية للتأكد من انقضاء فترة الخصوبة الحالية بسلام وأمان.`;
    } else {
      phaseAssessment = `**نافذة الإصابة مفتوحة بالكامل الآن (اليوم ${currentDay} من أصل ${length})!** البويضة ناضجة ومستعدة للالتقاء بالحيوانات المنوية. هذه هي الساعات الذهبية الأكثر حيوية في الشهر بأكمله!`;
      operationalPlan = `حان وقت الهجوم التكتيكي المباشر والمخطط له! ينصح بممارسة اللقاء الزوجي كل يومين أو يومياً خلال هذه النافذة لضمان أعلى فرصة ملامسة وإصابة للهدف بنجاح.`;
      medicalRecommendations = `ننصح الزوج بتجنب الحمامات الساخنة والملابس الضيقة لضمان حيوية وسرعة المقذوفات، وتناول الزوجة لمكملات حمض الفوليك والزنك لدعم انقسام الخلايا وبناء عائلة الغد المشرق.`;
    }
  } else {
    phaseAssessment = `أنتما الآن في **المنطقة الآمنة (اليوم ${currentDay} من أصل ${length})**. نافذة التبويض والخصوبة مغلقة بالكامل في هذا الطور من الدورة الحالية.`;
    operationalPlan = `فترة ممتازة للراحة والاستجمام بعيداً عن ضغوطات التوقيت الحرج. يمكن ممارسة اللقاء الزوجي بحرية تامة دون القلق من حدوث حمل مفاجئ أو ضغوطات توقيت تكتيكي.`;
    medicalRecommendations = `حافظوا على ممارسة الرياضة الخفيفة معاً لدعم الدورة الدموية، وتناول الأغذية الغنية بالبروتينات والدهون الصحية استعداداً وتأسيساً للدورة القادمة بنشاط وحيوية.`;
  }

  let symptomIntel = "";
  if (symptoms && symptoms.length > 0) {
    symptomIntel = `\n\n⚠️ **تحليل الأعراض اليومية المسجلة (${symptoms.join("، ")}):** نوصي بالراحة وتناول الأغذية المضادة للالتهابات للتخفيف من هذه الأعراض الميدانية المحسوسة.`;
  }

  return `🎯 **تقييم إحداثيات الهدف الحالي (تحليل الاستخبارات الاحتياطية)**
${phaseAssessment}${symptomIntel}

⚙️ **خطة العمليات الميدانية (التكتيك اليومي)**
${operationalPlan}

🔬 **توصيات خلية الاستخبارات الطبية**
${medicalRecommendations}

*(ملاحظة تكتيكية: تم تفعيل وحدة التحليل والتقدير الاحتياطية محلياً لتفادي انقطاع الاتصال بخوادم الاستخبارات المركزية)*`;
}

// Tactical Intelligence Briefing API endpoint
app.post("/api/briefing", async (req, res) => {
  const {
    cycleLength,
    periodDuration,
    daysSinceLastPeriod,
    symptoms,
    mood,
    mode, // "pregnancy" | "safety"
    partnerConnected,
  } = req.body;

  const length = Number(cycleLength) || 28;
  const duration = Number(periodDuration) || 5;
  const currentDay = Number(daysSinceLastPeriod) || 14;
  const targetMode = mode === "safety" ? "وضع الأمان (تفادي الهدف)" : "وضع التلقيح (إصابة الهدف)";

  try {
    const prompt = `
      قم بإعداد "تقرير استخباراتي تكتيكي طبي" رفيع المستوى بأسلوب العميل السري "Hitman Husband" لمساعدة الزوجين في اتخاذ القرار الصحيح وتحديد الأهداف بدقة باللغة العربية.

      بيانات الزوجة الحالية:
      - طول الدورة الشهرية: ${length} يومًا.
      - مدة الطمث: ${duration} أيام.
      - اليوم الحالي من الدورة: اليوم ${currentDay}.
      - الأعراض المسجلة: ${symptoms && symptoms.length > 0 ? symptoms.join("، ") : "لا توجد أعراض مسجلة حالياً"}.
      - الحالة المزاجية: ${mood || "طبيعية"}.
      - وضعية العملية المطلوبة: ${targetMode}.
      - حالة تشارك الزوجين: ${partnerConnected ? "نشط ومزامن مع حساب العميل الزوج" : "غير مزامن حالياً"}.

      التعليمات الخاصة بصياغة التقرير:
      1. اعتمد نبرة تدمج الحماس والجدية، مع استخدام استعارات تكتيكية وعسكرية لطيفة تليق باسم التطبيق "Hitman Husband" (مثل: نافذة الإصابة، رصد الهدف، التوقيت الحرج، وضع الأمان، تصويب دقيق، العميل الزوج، غرفة العمليات المشتركة).
      2. تأكد من أن النصائح الطبية دقيقة علميًا ومبنية على أيام الخصوبة المعتادة (عادةً أيام التبويض تقع بين اليوم 12 و 16 في دورة الـ 28 يومًا، ونافذة الخصوبة تمتد لـ 5 أيام قبل التبويض ويوم بعده).
      3. قم بتقسيم التقرير إلى 3 أقسام تكتيكية رئيسية واضحة باستخدام ترميز ماركداون (Markdown):
         - 🎯 **تقييم إحداثيات الهدف الحالي**: حلل بدقة موقع الزوجين الحالي في الدورة وما إذا كانوا في المنطقة الحمراء (طمث)، نافذة الإصابة (تبويض عالي الخصوبة)، أو المنطقة الآمنة (خصوبة منخفضة).
         - ⚙️ **خطة العمليات الميدانية (التكتيك اليومي)**: ما يجب على الزوج والزوجة فعله بالتفصيل اليوم وغداً بناءً على وضعيتهم المحددة (${targetMode}).
         - 🔬 **توصيات خلية الاستخبارات الطبية**: نصائح مخصصة بناءً على الأعراض (${symptoms?.join("، ") || "الهدوء"}) والمزاج لموازنة الهرمونات وتقوية الصحة البدنية للعملية.

      اجعل التقرير ممتعاً للغاية، ذكياً، وملهماً للزوجين، وتجنب التعقيد أو الكلمات الجافة.
    `;

    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.8,
      }
    });

    res.json({
      success: true,
      briefing: response.text || "فشل توليد التقرير التكتيكي. يرجى مراجعة إحداثيات الدورة.",
    });
  } catch (error: any) {
    console.warn("Gemini central intelligence busy, falling back to local analysis:", error.message || error);
    // Return local backup report as a direct success so UI doesn't crash or show error boxes
    const localReport = getLocalBriefing(length, duration, currentDay, symptoms || [], mood || "normal", mode || "pregnancy");
    res.json({
      success: true,
      briefing: localReport,
    });
  }
});

// Configure Vite or Static Assets based on environment
const isProd = process.env.NODE_ENV === "production";

async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Hitman Husband] Mission Control server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
