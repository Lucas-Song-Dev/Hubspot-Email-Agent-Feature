import React, { useState, useRef, useEffect } from 'react';
import { sendChatRequest } from '../api/chat';

export function ChatSidebar({ emailState, applyToolCalls, onClose, open }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollToBottom(); }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    setError(null);
    const userMessage = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);
    try {
      const { message, toolCalls } = await sendChatRequest(
        [...messages, userMessage].map((m) => ({ role: m.role, content: m.content })),
        emailState
      );
      if (Array.isArray(toolCalls) && toolCalls.length > 0) {
        applyToolCalls(toolCalls);
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: message || (toolCalls?.length ? 'I’ve updated the email.' : '') },
      ]);
    } catch (e) {
      setError(e.message || 'Request failed');
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="w-96 flex-shrink-0 border-l border-gray-200 bg-white flex flex-col shadow-lg">
      <div className="p-3 border-b border-gray-200 flex items-center justify-between">
        <button type="button" className="text-gray-600 hover:text-gray-800" aria-label="Back">
          ← Back
        </button>
        <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700 text-xl" aria-label="Close">
          ×
        </button>
      </div>
      <div className="flex-1 overflow-auto p-3 space-y-3">
        {messages.length === 0 && (
          <p className="text-sm text-gray-500">Ask me to edit the email. I can add blocks, change text, or rewrite the whole email.</p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                m.role === 'user'
                  ? 'bg-[var(--hubspot-orange)] text-white'
                  : 'bg-gray-100 text-[var(--hubspot-charcoal)]'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg px-3 py-2 text-sm text-gray-500">Thinking…</div>
          </div>
        )}
        {error && (
          <div className="text-sm text-red-600">{error}</div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-3 border-t border-gray-200">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
          placeholder="Ask me anything. Type @ to mention a record, like a contact or deal."
          className="w-full border border-gray-200 rounded-lg p-2 text-sm resize-none min-h-[80px]"
          rows={3}
          disabled={loading}
        />
        <div className="flex items-center justify-between mt-2">
          <div className="flex gap-1 text-gray-400">
            <button type="button" className="p-1 hover:text-gray-600" title="Apps">%</button>
            <button type="button" className="p-1 hover:text-gray-600" title="Attach">📎</button>
            <button type="button" className="p-1 hover:text-gray-600" title="Mention">@</button>
          </div>
          <button
            type="button"
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="bg-[var(--hubspot-orange)] hover:bg-[var(--hubspot-orange-hover)] disabled:opacity-50 text-white rounded-full p-2"
            aria-label="Send"
          >
            ➤
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1">AI-generated content may be inaccurate.</p>
      </div>
    </div>
  );
}
