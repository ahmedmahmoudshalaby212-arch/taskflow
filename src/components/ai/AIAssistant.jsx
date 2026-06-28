import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAIStore } from '../../stores/useAIStore';
import { AIBubble } from './AIBubble';
import { 
  Sparkles, X, Send, Settings, Trash2, Key, HelpCircle, 
  Calendar, CheckSquare, BarChart2, Lightbulb 
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AIAssistant = () => {
  const { 
    isOpen, setIsOpen, messages, apiKey, setApiKey, 
    isLoading, sendMessage, clearMessages 
  } = useAIStore();

  const [input, setInput] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);
  
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom of chat when messages change
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Sync temp key state with store key
  useEffect(() => {
    setTempKey(apiKey);
  }, [apiKey]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    const textToSend = input;
    setInput('');
    sendMessage(textToSend);
  };

  const handleQuickAction = (text) => {
    if (isLoading) return;
    sendMessage(text);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setApiKey(tempKey.trim());
    toast.success('تمت حفظ إعدادات الـ API بنجاح!');
    setShowSettings(false);
  };

  return (
    <>
      {/* Floating Action Button (FAB) */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="relative group w-14 h-14 rounded-full bg-gradient-to-tr from-primary-600 via-indigo-600 to-violet-500 text-white shadow-xl hover:shadow-primary-500/20 flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 active:scale-95"
        >
          {/* Glowing ring */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary-600 to-violet-500 blur-md opacity-50 group-hover:opacity-100 transition-opacity duration-300 -z-10 animate-pulse" />
          
          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <X size={24} />
              </motion.div>
            ) : (
              <motion.div
                key="open"
                className="flex items-center justify-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Sparkles size={24} className="group-hover:animate-spin-slow" />
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Slide-over Drawer & Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black z-40 cursor-pointer"
            />

            {/* AI Assistant Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 right-0 z-40 w-full sm:w-[420px] bg-white dark:bg-surface-900 border-l border-surface-200 dark:border-surface-800 shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="px-5 py-4 border-b border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-850 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-600 to-violet-500 flex items-center justify-center text-white shadow-md">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-surface-900 dark:text-white">مساعد TaskFlow الذكي</h3>
                    <p className="text-[10px] text-green-600 dark:text-green-400 font-medium">متصل ومستعد للمساعدة</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-1.5">
                  {/* Settings toggle */}
                  <button 
                    onClick={() => setShowSettings(!showSettings)}
                    className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                      showSettings 
                        ? 'bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 border-primary-200 dark:border-primary-900' 
                        : 'text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 border-transparent'
                    }`}
                    title="إعدادات المساعد الذكي"
                  >
                    <Settings size={18} />
                  </button>

                  {/* Close button */}
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-lg text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors border border-transparent cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Chat Viewport / Settings Panel */}
              <div className="flex-1 overflow-hidden relative">
                <AnimatePresence mode="wait">
                  {showSettings ? (
                    /* Settings Panel View */
                    <motion.div
                      key="settings"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute inset-0 p-5 overflow-y-auto bg-white dark:bg-surface-900 flex flex-col gap-5"
                    >
                      <div>
                        <h4 className="font-bold text-sm text-surface-900 dark:text-white flex items-center gap-1.5 mb-1">
                          <Key size={16} className="text-primary-500" />
                          مفتاح Gemini API الخاص بك
                        </h4>
                        <p className="text-xs text-surface-500 leading-relaxed">
                          أدخل مفتاح Google Gemini API لتنشيط ذكاء اصطناعي تفاعلي حقيقي ومتكامل. في حال تركه فارغاً، سيعمل المساعد بنظام خبير محلي مدعوم ببيانات مهامك الحالية.
                        </p>
                      </div>

                      <form onSubmit={handleSaveSettings} className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-surface-600 dark:text-surface-400">مفتاح الـ API Key:</label>
                          <input
                            type="password"
                            placeholder="AIzaSy..."
                            value={tempKey}
                            onChange={(e) => setTempKey(e.target.value)}
                            className="w-full text-sm p-2.5 rounded-lg border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950 focus:ring-2 focus:ring-primary-500 focus:outline-none dark:text-white"
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="flex-1 py-2 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow transition-colors cursor-pointer"
                          >
                            حفظ الإعدادات
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowSettings(false)}
                            className="flex-1 py-2 text-xs font-semibold text-surface-700 dark:text-surface-300 border border-surface-200 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800 rounded-lg transition-colors cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      </form>

                      <div className="border-t border-surface-200 dark:border-surface-800 pt-4 mt-2">
                        <h4 className="font-bold text-sm text-surface-900 dark:text-white flex items-center gap-1.5 mb-1.5">
                          <Trash2 size={16} className="text-red-500" />
                          إجراءات أخرى
                        </h4>
                        <p className="text-xs text-surface-500 mb-3">يمكنك مسح محادثاتك وسجل الدردشة لإعادة تعيين المساعد إلى الحالة الافتراضية.</p>
                        
                        <button
                          onClick={() => {
                            clearMessages();
                            toast.success('تم مسح سجل المحادثة!');
                            setShowSettings(false);
                          }}
                          className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                          مسح سجل الدردشة بالكامل
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    /* Main Chat View */
                    <div className="absolute inset-0 flex flex-col">
                      {/* Messages Area */}
                      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin flex flex-col gap-4">
                        {messages.map((message) => (
                          <AIBubble key={message.id} message={message} />
                        ))}

                        {/* Loading Typing Indicator */}
                        {isLoading && (
                          <div className="flex gap-3 max-w-[80%] self-start">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-600 to-violet-500 flex items-center justify-center text-white flex-shrink-0 shadow-md">
                              <Sparkles size={14} className="animate-spin-slow" />
                            </div>
                            <div className="bg-surface-50 dark:bg-surface-800/60 border border-surface-200 dark:border-surface-800/80 p-3 rounded-2xl rounded-tl-sm flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-surface-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                              <span className="w-1.5 h-1.5 bg-surface-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                              <span className="w-1.5 h-1.5 bg-surface-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                          </div>
                        )}

                        <div ref={chatEndRef} />
                      </div>

                      {/* Quick actions bar */}
                      <div className="px-4 py-2 bg-surface-50 dark:bg-surface-850 border-t border-surface-200 dark:border-surface-800 overflow-x-auto whitespace-nowrap flex gap-2 flex-shrink-0 scrollbar-none">
                        <button
                          onClick={() => handleQuickAction('جدولة المتراكم')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-full bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-300 border border-surface-200 dark:border-surface-800 hover:border-primary-500 dark:hover:border-primary-500 hover:text-primary-600 cursor-pointer shadow-sm transition-all"
                        >
                          <Calendar size={12} className="text-primary-500" />
                          جدولة المتراكم
                        </button>
                        <button
                          onClick={() => handleQuickAction('تفكيك مهمة')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-full bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-300 border border-surface-200 dark:border-surface-800 hover:border-primary-500 dark:hover:border-primary-500 hover:text-primary-600 cursor-pointer shadow-sm transition-all"
                        >
                          <CheckSquare size={12} className="text-violet-500" />
                          تفكيك مهمة
                        </button>
                        <button
                          onClick={() => handleQuickAction('مصفوفة الأولويات')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-full bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-300 border border-surface-200 dark:border-surface-800 hover:border-primary-500 dark:hover:border-primary-500 hover:text-primary-600 cursor-pointer shadow-sm transition-all"
                        >
                          <BarChart2 size={12} className="text-green-500" />
                          مصفوفة الأولويات
                        </button>
                        <button
                          onClick={() => handleQuickAction('نصيحة سريعة')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-full bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-300 border border-surface-200 dark:border-surface-800 hover:border-primary-500 dark:hover:border-primary-500 hover:text-primary-600 cursor-pointer shadow-sm transition-all"
                        >
                          <Lightbulb size={12} className="text-amber-500" />
                          نصيحة للإنتاجية
                        </button>
                      </div>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Message Input Area (Form) */}
              {!showSettings && (
                <form
                  onSubmit={handleSend}
                  className="p-4 border-t border-surface-200 dark:border-surface-800 flex items-center gap-2 flex-shrink-0 bg-white dark:bg-surface-900"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={isLoading}
                    placeholder={apiKey ? "اسأل المساعد الذكي (Gemini)..." : "اسأل المساعد الذكي..."}
                    className="flex-1 text-sm p-2.5 rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="w-10 h-10 rounded-xl bg-primary-600 text-white shadow-md hover:bg-primary-700 flex items-center justify-center cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <Send size={16} className="transform rotate-180" />
                  </button>
                </form>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
