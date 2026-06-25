import { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Sparkles, Trash2, LogIn, ShoppingBag, Tag, Package, ShieldCheck } from 'lucide-react';
import { sendChatMessage } from '../api/ai';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const DEFAULT_WELCOME = {
  role: 'model',
  message:
    'Hello! I am **Livi AI**, your personal shopping assistant. How can I assist you with your shopping experience today?\n\nYou can ask me to:\n- 🏷️ **Recommend products** ("What gadgets do you have?")\n- 🛒 **Check your cart** ("What is in my cart?")\n- 📦 **Track order status** ("Where is my last order?")'
};

export default function AiAssistant() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Never restore previous chat history — always fresh per session login
  const [messages, setMessages] = useState([DEFAULT_WELCOME]);

  const messagesEndRef = useRef(null);
  const loggedIn = isLoggedIn();

  // Auto scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isOpen]);

  // Reset chat when user logs in or out to avoid showing stale history
  useEffect(() => {
    setMessages([DEFAULT_WELCOME]);
  }, [loggedIn]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim() || isLoading) return;
    if (!textToSend) setInput('');

    const userMsg = { role: 'user', message: text };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const historyToSend = messages
        .slice(-10)
        .map((m) => ({ role: m.role, message: m.message }));

      const res = await sendChatMessage(text, historyToSend);
      const aiText = res.data?.data?.response || 'Sorry, I did not catch that. Please try again.';
      setMessages((prev) => [...prev, { role: 'model', message: aiText }]);
    } catch (err) {
      console.error('Error in chat:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          message:
            '⚠️ Sorry, I had trouble connecting to my brain. Please check your internet connection or try again shortly.'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  const clearHistory = () => {
    setMessages([DEFAULT_WELCOME]);
  };

  // Light-weight markdown renderer
  const renderMarkdown = (text) => {
    if (!text) return '';
    let html = text;
    html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    html = html.replace(/^### (.*?)$/gm, '<h4 class="chat-h4">$1</h4>');
    html = html.replace(/^## (.*?)$/gm, '<h3 class="chat-h3">$1</h3>');
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/`(.*?)`/g, '<code class="chat-code">$1</code>');
    html = html.replace(/^&gt; (.*?)$/gm, '<blockquote class="chat-quote">$1</blockquote>');
    html = html.replace(/^\s*[-*]\s+(.*?)$/gm, '<li class="chat-li">$1</li>');
    html = html.replace(/\n/g, '<br/>');
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  };

  const quickReplies = [
    { label: '🏷️ Browse Products', prompt: 'What products do you have?' },
    { label: '🛒 View My Cart', prompt: 'What is in my cart?' },
    { label: '📦 Track Orders', prompt: 'Where is my order?' }
  ];

  // Features to show on the login-required screen
  const features = [
    { icon: <ShoppingBag size={20} />, title: 'Smart Product Discovery', desc: 'Find products by category, price, or style in seconds.' },
    { icon: <Tag size={20} />, title: 'Personalized Deals', desc: 'Get exclusive offers tailored to your preferences.' },
    { icon: <Package size={20} />, title: 'Order Tracking', desc: 'Ask about your latest orders and delivery status.' },
    { icon: <ShieldCheck size={20} />, title: 'Secure & Private', desc: 'Your data is safe — chat is private to your account.' }
  ];

  return (
    <>
      {/* Floating Action Button */}
      <button
        className={`livi-fab ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Livi AI Shopping Assistant"
        id="livi-fab-btn"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
        {!isOpen && (
          <span className="livi-fab-glow">
            <Sparkles size={12} className="livi-sparkle-icon" />
          </span>
        )}
      </button>

      {/* Chat Window */}
      <div className={`livi-chat-window ${isOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="livi-chat-header">
          <div className="livi-chat-header-left">
            <div className="livi-avatar-container">
              <Sparkles size={16} className="livi-avatar-glow" />
            </div>
            <div>
              <h3 className="livi-title">Livi Assistant</h3>
              <div className="livi-status">
                <span className="livi-status-dot"></span>
                <span>{loggedIn ? 'Online & Ready' : 'Login Required'}</span>
              </div>
            </div>
          </div>
          <div className="livi-chat-header-actions">
            {loggedIn && (
              <button className="livi-clear-btn" onClick={clearHistory} title="Clear Chat History" id="livi-clear-btn">
                <Trash2 size={16} />
              </button>
            )}
            <button className="livi-close-btn" onClick={() => setIsOpen(false)} title="Close Chat" id="livi-close-btn">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ======= NOT LOGGED IN: Login Prompt Panel ======= */}
        {!loggedIn ? (
          <div className="livi-login-panel">
            <div className="livi-login-hero">
              <div className="livi-login-icon-wrap">
                <Sparkles size={32} />
              </div>
              <h2 className="livi-login-title">Meet Livi AI</h2>
              <p className="livi-login-subtitle">
                Your intelligent shopping companion for <strong>LiviStore</strong> — discover products, track orders, and get personalized deals instantly.
              </p>
            </div>

            <div className="livi-features-grid">
              {features.map((f, i) => (
                <div className="livi-feature-card" key={i}>
                  <span className="livi-feature-icon">{f.icon}</span>
                  <div>
                    <p className="livi-feature-title">{f.title}</p>
                    <p className="livi-feature-desc">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="livi-login-cta">
              <p className="livi-login-cta-text">
                🔐 Please log in to start chatting with Livi AI
              </p>
              <button
                className="livi-login-btn"
                onClick={() => { setIsOpen(false); navigate('/login'); }}
                id="livi-goto-login-btn"
              >
                <LogIn size={16} />
                Login to Continue
              </button>
              <button
                className="livi-register-link"
                onClick={() => { setIsOpen(false); navigate('/register'); }}
                id="livi-goto-register-btn"
              >
                Don't have an account? <strong>Register</strong>
              </button>
            </div>
          </div>
        ) : (
          /* ======= LOGGED IN: Normal Chat Area ======= */
          <>
            <div className="livi-chat-body">
              {messages.map((msg, idx) => (
                <div key={idx} className={`livi-msg-row ${msg.role === 'user' ? 'user-row' : 'model-row'}`}>
                  {msg.role === 'model' && (
                    <div className="livi-chat-bubble-avatar">
                      <span>🤖</span>
                    </div>
                  )}
                  <div className={`livi-chat-bubble ${msg.role === 'user' ? 'user-bubble' : 'model-bubble'}`}>
                    {renderMarkdown(msg.message)}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="livi-msg-row model-row">
                  <div className="livi-chat-bubble-avatar">
                    <span>🤖</span>
                  </div>
                  <div className="livi-chat-bubble model-bubble loading-bubble">
                    <div className="livi-typing-dots">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies */}
            {messages.length === 1 && !isLoading && (
              <div className="livi-quick-replies">
                {quickReplies.map((qr, idx) => (
                  <button
                    key={idx}
                    className="livi-qr-chip"
                    onClick={() => handleSend(qr.prompt)}
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input Footer */}
            <div className="livi-chat-footer">
              <input
                type="text"
                className="livi-chat-input"
                placeholder="Ask Livi about products, orders, cart..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                disabled={isLoading}
                id="livi-chat-input"
              />
              <button
                className="livi-chat-send-btn"
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                id="livi-send-btn"
              >
                <Send size={16} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Encapsulated Styles — White & Sky Blue Theme */}
      <style>{`
        /* ===== FAB ===== */
        .livi-fab {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: var(--accent-gradient);
          color: white;
          border: none;
          box-shadow: var(--shadow-accent);
          cursor: pointer;
          z-index: 999;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.3s ease;
        }
        .livi-fab:hover {
          transform: scale(1.08) translateY(-2px);
          box-shadow: 0 8px 30px rgba(14, 165, 233, 0.45);
        }
        .livi-fab:active { transform: scale(0.95); }
        .livi-fab.active {
          background: #ffffff;
          border: 1px solid var(--border-color);
          color: var(--accent-primary);
          box-shadow: var(--shadow-md);
        }
        .livi-fab-glow {
          position: absolute;
          top: -2px; right: -2px;
          background: #f97316;
          width: 18px; height: 18px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          animation: livi-pulse 2s infinite;
        }
        .livi-sparkle-icon {
          color: white;
          animation: livi-spin-sparkle 4s infinite linear;
        }
        @keyframes livi-pulse {
          0%   { box-shadow: 0 0 0 0 rgba(249, 115, 22, 0.7); }
          70%  { box-shadow: 0 0 0 8px rgba(249, 115, 22, 0); }
          100% { box-shadow: 0 0 0 0 rgba(249, 115, 22, 0); }
        }
        @keyframes livi-spin-sparkle { 100% { transform: rotate(360deg); } }

        /* ===== Chat Window ===== */
        .livi-chat-window {
          position: fixed;
          bottom: 96px;
          right: 24px;
          width: 390px;
          max-height: 580px;
          border-radius: 20px;
          background: #ffffff;
          border: 1px solid rgba(14, 165, 233, 0.18);
          box-shadow: 0 12px 50px rgba(14, 165, 233, 0.18), 0 4px 20px rgba(0,0,0,0.08);
          z-index: 998;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          opacity: 0;
          transform: translateY(20px) scale(0.95);
          pointer-events: none;
          transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .livi-chat-window.open {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: all;
        }

        /* ===== Header ===== */
        .livi-chat-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 16px;
          background: linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%);
          border-bottom: 1px solid rgba(14, 165, 233, 0.15);
        }
        .livi-chat-header-left {
          display: flex; align-items: center; gap: 12px;
        }
        .livi-avatar-container {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: rgba(255,255,255,0.25);
          display: flex; align-items: center; justify-content: center;
          color: white;
          box-shadow: 0 0 10px rgba(255,255,255,0.2);
        }
        .livi-avatar-glow {
          animation: livi-pulse-avatar 2s infinite ease-in-out;
        }
        @keyframes livi-pulse-avatar {
          0%, 100% { transform: scale(1); opacity: 0.85; }
          50%       { transform: scale(1.15); opacity: 1; }
        }
        .livi-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: #ffffff;
          line-height: 1.2;
        }
        .livi-status {
          display: flex; align-items: center; gap: 5px;
          font-size: 0.72rem;
          color: rgba(255,255,255,0.85);
          margin-top: 2px;
        }
        .livi-status-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #4ade80;
          box-shadow: 0 0 6px #4ade80;
        }
        .livi-chat-header-actions {
          display: flex; align-items: center; gap: 6px;
        }
        .livi-clear-btn, .livi-close-btn {
          background: rgba(255,255,255,0.15);
          border: none;
          color: white;
          cursor: pointer;
          padding: 5px;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s ease;
        }
        .livi-clear-btn:hover { background: rgba(239,68,68,0.3); }
        .livi-close-btn:hover { background: rgba(255,255,255,0.3); }

        /* ===== Login Panel ===== */
        .livi-login-panel {
          flex: 1;
          overflow-y: auto;
          padding: 24px 20px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          background: #f0f8ff;
        }
        .livi-login-panel::-webkit-scrollbar { width: 4px; }
        .livi-login-panel::-webkit-scrollbar-thumb { background: rgba(14,165,233,0.3); border-radius: 2px; }

        .livi-login-hero {
          text-align: center;
        }
        .livi-login-icon-wrap {
          width: 60px; height: 60px;
          margin: 0 auto 14px;
          border-radius: 50%;
          background: linear-gradient(135deg, #0ea5e9, #38bdf8);
          display: flex; align-items: center; justify-content: center;
          color: white;
          box-shadow: 0 6px 20px rgba(14,165,233,0.35);
          animation: livi-pulse-avatar 2.5s infinite ease-in-out;
        }
        .livi-login-title {
          font-size: 1.3rem;
          font-weight: 800;
          color: #0c1a2e;
          margin-bottom: 8px;
          line-height: 1.2;
        }
        .livi-login-subtitle {
          font-size: 0.83rem;
          color: #4a7090;
          line-height: 1.6;
        }
        .livi-login-subtitle strong {
          color: #0ea5e9;
        }

        .livi-features-grid {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .livi-feature-card {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          background: #ffffff;
          border: 1px solid rgba(14,165,233,0.15);
          border-radius: 12px;
          padding: 12px 14px;
          box-shadow: 0 2px 8px rgba(14,165,233,0.07);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .livi-feature-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(14,165,233,0.14);
        }
        .livi-feature-icon {
          color: #0ea5e9;
          margin-top: 2px;
          flex-shrink: 0;
        }
        .livi-feature-title {
          font-size: 0.83rem;
          font-weight: 700;
          color: #0c1a2e;
          margin-bottom: 2px;
        }
        .livi-feature-desc {
          font-size: 0.76rem;
          color: #4a7090;
          line-height: 1.5;
        }

        .livi-login-cta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding-top: 4px;
        }
        .livi-login-cta-text {
          font-size: 0.8rem;
          color: #4a7090;
          text-align: center;
          background: rgba(14,165,233,0.07);
          border: 1px dashed rgba(14,165,233,0.3);
          border-radius: 8px;
          padding: 8px 14px;
          width: 100%;
        }
        .livi-login-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 11px;
          border-radius: 12px;
          background: linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%);
          color: white;
          border: none;
          font-size: 0.9rem;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 16px rgba(14,165,233,0.35);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .livi-login-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(14,165,233,0.45);
        }
        .livi-register-link {
          background: none;
          border: none;
          color: #4a7090;
          font-size: 0.78rem;
          cursor: pointer;
          text-align: center;
        }
        .livi-register-link:hover { color: #0ea5e9; }
        .livi-register-link strong { color: #0ea5e9; }

        /* ===== Chat Body ===== */
        .livi-chat-body {
          flex: 1;
          padding: 16px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 14px;
          background: #f0f8ff;
        }
        .livi-chat-body::-webkit-scrollbar { width: 4px; }
        .livi-chat-body::-webkit-scrollbar-track { background: transparent; }
        .livi-chat-body::-webkit-scrollbar-thumb { background: rgba(14,165,233,0.25); border-radius: 2px; }

        /* ===== Message Rows & Bubbles ===== */
        .livi-msg-row {
          display: flex;
          align-items: flex-end;
          gap: 8px;
          max-width: 85%;
        }
        .livi-msg-row.user-row {
          align-self: flex-end;
          justify-content: flex-end;
          max-width: 80%;
        }
        .livi-msg-row.model-row { align-self: flex-start; }

        .livi-chat-bubble-avatar {
          width: 28px; height: 28px;
          border-radius: 50%;
          background: #ffffff;
          border: 1px solid rgba(14,165,233,0.2);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.8rem;
          flex-shrink: 0;
          margin-bottom: 2px;
          box-shadow: 0 2px 6px rgba(14,165,233,0.1);
        }
        .livi-chat-bubble {
          padding: 10px 14px;
          font-size: 0.85rem;
          line-height: 1.5;
          word-break: break-word;
          border-radius: 16px;
        }
        .user-bubble {
          background: linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%);
          color: white;
          border-radius: 16px 16px 4px 16px;
          box-shadow: 0 3px 12px rgba(14,165,233,0.25);
        }
        .model-bubble {
          background: #ffffff;
          color: #0c1a2e;
          border: 1px solid rgba(14,165,233,0.15);
          border-radius: 16px 16px 16px 4px;
          box-shadow: 0 2px 8px rgba(14,165,233,0.08);
        }
        .loading-bubble { padding: 8px 12px; }

        /* ===== Markdown Elements ===== */
        .chat-h4 { margin: 8px 0 4px 0; color: #0ea5e9; font-weight: 600; font-size: 0.9rem; }
        .chat-h3 { margin: 10px 0 4px 0; color: #0c1a2e; font-weight: 700; font-size: 0.95rem; }
        .chat-code {
          background: rgba(14,165,233,0.1);
          padding: 2px 5px;
          border-radius: 4px;
          font-family: monospace;
          font-size: 0.8em;
          color: #0ea5e9;
        }
        .chat-quote {
          border-left: 2px solid #0ea5e9;
          padding: 4px 10px;
          margin: 6px 0;
          color: #4a7090;
          font-style: italic;
          background: rgba(14,165,233,0.05);
          border-radius: 0 6px 6px 0;
        }
        .chat-li { margin-left: 14px; list-style-type: disc; margin-bottom: 2px; }

        /* ===== Quick Replies ===== */
        .livi-quick-replies {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding: 6px 16px 12px;
          background: #f0f8ff;
        }
        .livi-qr-chip {
          background: #ffffff;
          border: 1px solid rgba(14,165,233,0.25);
          color: #0ea5e9;
          padding: 6px 14px;
          border-radius: 9999px;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 2px 6px rgba(14,165,233,0.1);
        }
        .livi-qr-chip:hover {
          background: linear-gradient(135deg, #0ea5e9, #38bdf8);
          border-color: transparent;
          color: white;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(14,165,233,0.3);
        }

        /* ===== Footer & Input ===== */
        .livi-chat-footer {
          display: flex;
          align-items: center;
          padding: 12px 14px;
          background: #ffffff;
          border-top: 1px solid rgba(14,165,233,0.12);
          gap: 10px;
        }
        .livi-chat-input {
          flex: 1;
          background: #f0f8ff;
          border: 1px solid rgba(14,165,233,0.2);
          border-radius: 10px;
          color: #0c1a2e;
          padding: 9px 13px;
          font-size: 0.83rem;
          outline: none;
          transition: all 0.2s ease;
        }
        .livi-chat-input::placeholder { color: #8ab0c8; }
        .livi-chat-input:focus {
          border-color: #0ea5e9;
          box-shadow: 0 0 0 3px rgba(14,165,233,0.12);
          background: #ffffff;
        }
        .livi-chat-input:disabled { opacity: 0.55; cursor: not-allowed; }

        .livi-chat-send-btn {
          width: 36px; height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0ea5e9, #38bdf8);
          color: white;
          border: none;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
          box-shadow: 0 3px 10px rgba(14,165,233,0.3);
        }
        .livi-chat-send-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(14,165,233,0.4);
        }
        .livi-chat-send-btn:disabled { opacity: 0.45; cursor: not-allowed; }

        /* ===== Typing Dots ===== */
        .livi-typing-dots { display: flex; gap: 4px; align-items: center; padding: 4px 6px; }
        .livi-typing-dots span {
          width: 7px; height: 7px;
          background: #0ea5e9;
          border-radius: 50%;
          animation: livi-bounce 1.4s infinite ease-in-out both;
          opacity: 0.7;
        }
        .livi-typing-dots span:nth-child(1) { animation-delay: -0.32s; }
        .livi-typing-dots span:nth-child(2) { animation-delay: -0.16s; }
        @keyframes livi-bounce {
          0%, 80%, 100% { transform: scale(0.3); opacity: 0.3; }
          40%            { transform: scale(1); opacity: 1; }
        }

        /* ===== Responsive ===== */
        @media (max-width: 480px) {
          .livi-chat-window {
            bottom: 80px;
            right: 12px;
            left: 12px;
            width: auto;
            max-height: calc(100% - 100px);
          }
          .livi-fab { bottom: 16px; right: 16px; }
        }
      `}</style>
    </>
  );
}
