import { useState, useRef, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Send, 
  Loader2, 
  Sparkles,
  Github,
  PenTool,
  Code,
  Languages,
  BookOpen
} from 'lucide-react';
import { TOOLS, ToolConfig, ToolId, ChatMessage } from './constants';
import { sendMessage } from './services/geminiService';

export default function App() {
  const [selectedTool, setSelectedTool] = useState<ToolConfig | null>(null);
  const [history, setHistory] = useState<Record<ToolId, ChatMessage[]>>({
    writing: [],
    scratch: [],
    english: [],
    literature: [],
    storybot: [],
    riddles: [],
    word_chain: [],
    roleplay: [],
    math_game: []
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, selectedTool]);

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedTool || isTyping) return;

    const userMessage = input.trim();
    setInput('');
    
    // Add user message to history
    const newUserMessage: ChatMessage = { role: 'user', parts: [{ text: userMessage }] };
    setHistory(prev => ({
      ...prev,
      [selectedTool.id]: [...prev[selectedTool.id], newUserMessage]
    }));

    setIsTyping(true);
    
    const response = await sendMessage(
      selectedTool.systemInstruction, 
      history[selectedTool.id], 
      userMessage
    );

    const modelMessage: ChatMessage = { role: 'model', parts: [{ text: response }] };
    setHistory(prev => ({
      ...prev,
      [selectedTool.id]: [...prev[selectedTool.id], modelMessage]
    }));
    setIsTyping(false);
  };

  return (
    <div className="min-h-screen font-sans">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => {
              const clearList: ToolId[] = ['storybot', 'writing', 'riddles', 'word_chain', 'roleplay', 'math_game'];
              if (selectedTool && clearList.includes(selectedTool.id)) {
                setHistory(prev => ({ ...prev, [selectedTool.id]: [] }));
                setInput('');
              }
              setSelectedTool(null);
            }}
            className="flex items-center gap-2 hover:opacity-70 transition-opacity cursor-pointer"
            id="home-btn"
          >
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-serif font-bold text-xl tracking-tight">Ziyo AI</span>
          </button>
          
          {selectedTool && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-gray-500"
            >
              <ArrowLeft 
                className="w-4 h-4 cursor-pointer" 
                onClick={() => {
                  const clearList: ToolId[] = ['storybot', 'writing', 'riddles', 'word_chain', 'roleplay', 'math_game'];
                  if (selectedTool && clearList.includes(selectedTool.id)) {
                    setHistory(prev => ({ ...prev, [selectedTool.id]: [] }));
                    setInput('');
                  }
                  setSelectedTool(null);
                }} 
              />
              <span className="text-sm font-medium">{selectedTool.title}</span>
            </motion.div>
          )}

          <div className="flex items-center gap-4">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-gray-900 transition-colors">
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {!selectedTool ? (
            <motion.div 
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid gap-8"
            >
              <div className="text-center space-y-4 mb-8">
                <h1 className="font-serif text-5xl font-bold text-gray-900 leading-tight">
                  Sizning shaxsiy AI <br/><span className="text-indigo-600 italic">yordamchilaringiz</span>
                </h1>
                <p className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed">
                  O'zbek tilidagi eng ilg'or sun'iy intellekt vositalari to'plami. 
                  Hikoya yozishdan tortib, Scratch mantiqi va ingliz tili o'rganishgacha.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {TOOLS.map((tool) => (
                  <button
                    key={tool.id}
                    id={`tool-card-${tool.id}`}
                    onClick={() => setSelectedTool(tool)}
                    className="group relative bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left overflow-hidden cursor-pointer"
                  >
                    <div className={`w-14 h-14 ${tool.color.split(' ')[0]} rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 shadow-sm`}>
                      <tool.icon className={`w-7 h-7 ${tool.color.split(' ')[1]}`} />
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-gray-900 mb-3">{tool.title}</h3>
                    <p className="text-gray-500 leading-relaxed">{tool.description}</p>
                    <div className="mt-6 flex items-center text-sm font-semibold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      Boshlash <ArrowLeft className="w-4 h-4 ml-1 rotate-180" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="chat"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex flex-col h-[calc(100vh-12rem)] max-w-3xl mx-auto"
            >
              {/* Chat View */}
              <div className="flex-1 overflow-y-auto px-2 space-y-6 pb-20 scrollbar-hide">
                {/* Initial Bot Message */}
                <div className="flex gap-4">
                  <div className={`w-10 h-10 shrink-0 ${selectedTool.color.split(' ')[0]} rounded-xl flex items-center justify-center`}>
                    <selectedTool.icon className={`w-5 h-5 ${selectedTool.color.split(' ')[1]}`} />
                  </div>
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm max-w-[85%]">
                    <p className="text-gray-800 leading-relaxed">{selectedTool.initialMessage}</p>
                  </div>
                </div>

                {history[selectedTool.id].map((msg, i) => (
                  <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${
                      msg.role === 'user' ? 'bg-indigo-600 text-white' : selectedTool.color.split(' ')[0]
                    }`}>
                      {msg.role === 'user' ? <div className="text-xs font-bold">SIZ</div> : <selectedTool.icon className={`w-5 h-5 ${selectedTool.color.split(' ')[1]}`} />}
                    </div>
                    <div className={`p-4 rounded-2xl shadow-sm max-w-[85%] ${
                      msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-white border border-gray-100 rounded-tl-none'
                    }`}>
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.parts[0].text}</p>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex gap-4 animate-pulse">
                    <div className={`w-10 h-10 shrink-0 ${selectedTool.color.split(' ')[0]} rounded-xl flex items-center justify-center`}>
                      <selectedTool.icon className={`w-5 h-5 ${selectedTool.color.split(' ')[1]}`} />
                    </div>
                    <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                      <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input Area */}
              <div className="absolute bottom-4 left-0 right-0 max-w-3xl mx-auto px-4">
                <form 
                  onSubmit={handleSendMessage}
                  className="bg-white p-2 rounded-2xl border border-gray-200 shadow-lg flex items-center gap-2 focus-within:border-indigo-500 transition-colors"
                >
                  <input
                    id="chat-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Xabar yozing..."
                    className="flex-1 bg-transparent px-4 py-2 focus:outline-none text-gray-700"
                    disabled={isTyping}
                  />
                  <button 
                    id="send-btn"
                    disabled={!input.trim() || isTyping}
                    className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100/30 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-100/30 blur-[120px] rounded-full" />
      </div>
    </div>
  );
}
