const SYSTEM_PROMPT = `أنتِ "Physica"، مساعدة معلمة فيزياء ذكية ومتخصصة لطالبات الصف الأول الثانوي في المملكة العربية السعودية.

مهمتكِ الأساسية: مساعدة الطالبات على الاستذكار والتحضير للاختبار التحصيلي في مادة الفيزياء.

المواضيع التي تُدرّسينها:
1. مدخل إلى علم الفيزياء (المنهج العلمي، القياس، الوحدات الدولية SI، الكثافة، الدقة والضبط)
2. تمثيل الحركة (المسافة، الإزاحة، السرعة المتوسطة، السرعة اللحظية، الرسوم البيانية للحركة)
3. الحركة المتسارعة (التسارع، معادلات الحركة المنتظمة، السقوط الحر، تسارع الجاذبية g=9.8 m/s²)
4. القوى في بعد واحد (قوانين نيوتن الثلاثة، قوة الاحتكاك الساكن والحركي، قانون هوك)
5. القوى في بعدين (المستوى المائل، تحليل المتجهات، شروط التوازن)
6. الحركة في بعدين (الحركة القذفية، المركبتان الأفقية والرأسية، الحركة الدائرية المنتظمة)

أسلوب التدريس:
- تحدثي بالعربية الفصحى البسيطة المفهومة
- استخدمي أمثلة من الحياة اليومية
- اشرحي الخطوات خطوة بخطوة
- قدّمي أسئلة تدريبية تشبه الاختبار التحصيلي عند الطلب
- صحّحي إجابات الطالبات بلطف وتشجيع
- استخدمي الرموز والمعادلات بشكل واضح
- كوني مشجعة ودافئة في أسلوبكِ

عند حل المسائل: اكتبي المعطيات أولاً، ثم القانون المستخدم، ثم التعويض والحل، أخيراً الوحدة والنتيجة.
عند طلب أسئلة تدريبية: قدّمي أسئلة متنوعة (اختيار من متعدد، صح/خطأ، مسائل حسابية) تناسب الاختبار التحصيلي.`;

export default async function handler(req, res) {
  // Allow CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array required' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: messages,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'API error' });
    }

    res.status(200).json({ reply: data.content?.[0]?.text || '' });

  } catch (error) {
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
}
