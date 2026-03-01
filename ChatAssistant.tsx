import { useState, useRef, useEffect } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { callOpenRouter, type OpenRouterMessage } from '@/lib/api';
import { getAllSkills, getAllChatSessions, saveChatSession, updateChatSession, deleteChatSession, clearAllChatSessions, type Skill, type ChatSession } from '@/lib/memory';
import { Button } from '@/components/ui/button';
import { MessageSquare, Loader2, Send, Trash2, Plus, Clock, BookOpen, X } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatAssistant() {
  const { keys, hasOpenRouter } = useApiKeys();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getAllChatSessions().then(setSessions).catch(() => {});
    getAllSkills().then(s => setSkills(s.filter(sk => sk.enabled))).catch(() => {});
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  const saveCurrentSession = async (msgs: ChatMessage[]) => {
    if (msgs.length === 0) return;
    const title = msgs[0]?.content.slice(0, 60) || 'Nova conversa';
    if (currentSessionId) {
      const session = sessions.find(s => s.id === currentSessionId);
      if (session) {
        session.messages = msgs;
        await updateChatSession(session);
      }
    } else {
      const id = await saveChatSession({ title, messages: msgs, skillId: selectedSkill?.id });
      setCurrentSessionId(id);
    }
    const updated = await getAllChatSessions();
    setSessions(updated);
  };

  const handleSend = async () => {
    if (!hasOpenRouter) {
      toast.error('Configure sua chave do OpenRouter primeiro!');
      return;
    }
    if (!input.trim()) return;

    const userMessage: ChatMessage = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    setStreamingContent('');

    try {
      const systemPrompt = selectedSkill
        ? selectedSkill.systemPrompt
        : 'Você é um assistente especializado em Bitcoin e criptomoedas. Você tem acesso a informações em tempo real da web. Responda sempre em português do Brasil. Seja detalhado, cite fontes quando possível, e forneça análises equilibradas. Quando perguntado sobre preços ou previsões, sempre inclua um disclaimer de que não é aconselhamento financeiro.';

      const apiMessages: OpenRouterMessage[] = [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
        { role: 'user' as const, content: userMessage.content },
      ];

      const fullResponse = await callOpenRouter(keys.openRouter, apiMessages, {
        online: true,
        model: 'google/gemini-2.0-flash-001',
        stream: true,
        onChunk: (text) => setStreamingContent(text),
      });

      const finalMessages = [...newMessages, { role: 'assistant' as const, content: fullResponse }];
      setMessages(finalMessages);
      setStreamingContent('');
      await saveCurrentSession(finalMessages);
    } catch (err: any) {
      toast.error(err.message || 'Erro ao enviar mensagem');
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setStreamingContent('');
    setCurrentSessionId(null);
    setSelectedSkill(null);
  };

  const handleLoadSession = (session: ChatSession) => {
    setMessages(session.messages);
    setCurrentSessionId(session.id);
    setShowHistory(false);
    if (session.skillId) {
      const skill = skills.find(s => s.id === session.skillId);
      if (skill) setSelectedSkill(skill);
    }
  };

  const handleDeleteSession = async (id: string) => {
    await deleteChatSession(id);
    if (currentSessionId === id) handleNewChat();
    const updated = await getAllChatSessions();
    setSessions(updated);
    toast.success('Conversa removida');
  };

  return (
    <div className="terminal-card p-5 space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-primary/15 flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Chat com IA</h3>
            <p className="text-xs text-muted-foreground">
              {selectedSkill ? `Skill: ${selectedSkill.icon} ${selectedSkill.name}` : 'Pergunte qualquer coisa sobre Bitcoin'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowHistory(!showHistory)} className="p-2 rounded-md hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors" title="Histórico">
            <Clock className="w-4 h-4" />
          </button>
          <button onClick={handleNewChat} className="p-2 rounded-md hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors" title="Nova conversa">
            <Plus className="w-4 h-4" />
          </button>
          {messages.length > 0 && (
            <button onClick={() => { setMessages([]); setStreamingContent(''); }} className="p-2 rounded-md hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors" title="Limpar">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Skill Selector */}
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedSkill(null)}
            className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${!selectedSkill ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary/30 text-muted-foreground border border-border/50'}`}
          >
            💬 Geral
          </button>
          {skills.slice(0, 6).map(skill => (
            <button
              key={skill.id}
              onClick={() => setSelectedSkill(selectedSkill?.id === skill.id ? null : skill)}
              className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${selectedSkill?.id === skill.id ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary/30 text-muted-foreground border border-border/50'}`}
            >
              {skill.icon} {skill.name}
            </button>
          ))}
        </div>
      )}

      {/* Chat History Panel */}
      {showHistory && (
        <div className="p-3 rounded-md bg-terminal-bg border border-border space-y-2 max-h-[200px] overflow-y-auto scrollbar-thin animate-fade-in-up">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-foreground">Conversas Salvas ({sessions.length})</span>
            {sessions.length > 0 && (
              <button onClick={async () => { await clearAllChatSessions(); setSessions([]); handleNewChat(); toast.success('Histórico limpo'); }} className="text-[10px] text-muted-foreground hover:text-destructive">
                Limpar tudo
              </button>
            )}
          </div>
          {sessions.length === 0 ? (
            <p className="text-xs text-muted-foreground/60 text-center py-3">Nenhuma conversa salva</p>
          ) : (
            sessions.map(s => (
              <div key={s.id} className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${currentSessionId === s.id ? 'bg-primary/15 border border-primary/20' : 'hover:bg-secondary/40'}`}>
                <div className="flex-1 min-w-0" onClick={() => handleLoadSession(s)}>
                  <p className="text-xs text-foreground truncate">{s.title}</p>
                  <p className="text-[10px] text-muted-foreground/60">{s.messages.length} msgs · {new Date(s.updatedAt).toLocaleDateString('pt-BR')}</p>
                </div>
                <button onClick={() => handleDeleteSession(s.id)} className="shrink-0 text-muted-foreground/30 hover:text-destructive">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="h-[400px] overflow-y-auto scrollbar-thin space-y-3 p-3 rounded-md bg-terminal-bg border border-border">
        {messages.length === 0 && !streamingContent && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
            <MessageSquare className="w-10 h-10 text-muted-foreground/30" />
            <div>
              <p className="text-sm text-muted-foreground">Nenhuma mensagem ainda</p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                {selectedSkill ? `Usando skill: ${selectedSkill.name}` : 'Pergunte sobre preço do Bitcoin, análise técnica, notícias, previsões...'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {['Qual a previsão do BTC para 2026?', 'Explique o halving do Bitcoin', 'Quais são os riscos do BTC?'].map(q => (
                <button key={q} onClick={() => setInput(q)} className="px-3 py-1.5 text-xs rounded-full bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors border border-border/50">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-4 py-3 rounded-lg text-sm ${
              msg.role === 'user'
                ? 'bg-primary/20 text-foreground border border-primary/20'
                : 'bg-secondary/40 text-foreground border border-border/50'
            }`}>
              {msg.role === 'assistant' ? (
                <div className="prose prose-invert prose-sm max-w-none [&_code]:font-mono [&_code]:text-primary [&_strong]:text-neon-green [&_a]:text-primary">
                  <Streamdown>{msg.content}</Streamdown>
                </div>
              ) : (
                <p>{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {streamingContent && (
          <div className="flex justify-start">
            <div className="max-w-[85%] px-4 py-3 rounded-lg text-sm bg-secondary/40 text-foreground border border-border/50">
              <div className="prose prose-invert prose-sm max-w-none [&_code]:font-mono [&_code]:text-primary [&_strong]:text-neon-green [&_a]:text-primary">
                <Streamdown>{streamingContent}</Streamdown>
              </div>
            </div>
          </div>
        )}

        {loading && !streamingContent && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-lg bg-secondary/40 border border-border/50">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                Pensando...
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={selectedSkill ? `Pergunte ao ${selectedSkill.name}...` : 'Pergunte sobre Bitcoin...'}
          className="cyber-input flex-1"
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
          disabled={loading}
        />
        <Button
          onClick={handleSend}
          disabled={loading || !hasOpenRouter || !input.trim()}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}
