import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { aiService } from '../services/ai.service';

export default function AiAssistantWidget({ lang = 'ar' }) {
  const isAr = lang === 'ar';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: isAr
        ? 'اسألني عن العروض المخفضة في المخبوزات، العناية بالبشرة والتجميل، الشعر، الزهور، أو العصائر، أو لمتابعة حالة طلبك.'
        : 'Ask about discounted offers across Bakery, Skincare, Beauty, Haircare, Flowers, or Juices, or check your order status.',
      products: [],
    },
  ]);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener('zayda:open-ai', handleOpen);
    return () => window.removeEventListener('zayda:open-ai', handleOpen);
  }, []);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const quickPrompts = isAr
    ? [
        'عروض الكشري والأكل في المنصورة',
        'عروض إسكندرية',
        'عروض بأقل من 100 جنيه',
        'عروض العناية بالبشرة والتجميل',
        'عروض الزهور',
        'فين الأوردر بتاعي؟',
      ]
    : [
        'Koshary & food in Mansoura',
        'Alexandria deals',
        'Offers under 100 EGP',
        'Skincare & Beauty offers',
        'Flower offers',
        'Where is my order?',
      ];

  const sendMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const historyPayload = messages.slice(-8).map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, { role: 'user', text: trimmed, products: [] }]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiService.chat(trimmed, historyPayload);
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: res.data?.reply || 'No response returned.',
          products: Array.isArray(res.data?.products) ? res.data.products : [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text:
            err.message ||
            (isAr ? 'تعذر الاتصال بمساعد ZAYDA حالياً.' : 'Could not reach ZAYDA AI right now.'),
          products: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-widget">
      {open && (
        <div className="ai-panel" role="dialog" aria-label="ZAYDA AI Support Assistant">
          <div className="ai-panel-head">
            <div>
              <strong>{isAr ? 'مساعد ZAYDA' : 'ZAYDA Assistant'}</strong>
              <span className="ai-sub">
                {isAr ? 'استعلام مباشر من كتالوج المتاجر' : 'Live catalog assistant'}
              </span>
            </div>
            <button type="button" className="ai-close-btn" onClick={() => setOpen(false)}>
              ×
            </button>
          </div>

          <div className="ai-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`ai-bubble ai-bubble-${m.role}`}>
                <div>{m.text}</div>
                {m.products && m.products.length > 0 && (
                  <div className="ai-product-links">
                    {m.products.slice(0, 3).map((p) => {
                      const pid = p.id || p._id;
                      return (
                        <Link
                          key={pid}
                          to={`/products/${pid}`}
                          className="ai-product-chip"
                          onClick={() => setOpen(false)}
                        >
                          <span>{p.name}</span>
                          <strong>{p.discountedPrice} EGP</strong>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="ai-bubble ai-bubble-model">
                {isAr ? 'جاري البحث في العروض الحية...' : 'Checking live ZAYDA data...'}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="ai-quick-row">
            {quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                className="ai-chip"
                onClick={() => sendMessage(q)}
                disabled={loading}
              >
                {q}
              </button>
            ))}
          </div>

          <form
            className="ai-form"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              type="text"
              className="form-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isAr ? 'اسأل ZAYDA AI عن أي فئة أو منتج...' : 'Ask ZAYDA AI about any category...'}
            />
            <button type="submit" className="zayda-btn zayda-btn-primary" disabled={loading}>
              {isAr ? 'إرسال' : 'Send'}
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="ai-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle ZAYDA AI Support"
      >
        {open ? '×' : isAr ? 'دعم ZAYDA AI' : 'ZAYDA AI Support'}
      </button>
    </div>
  );
}
