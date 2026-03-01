import { useState, useEffect } from 'react';
import { useApiKeys } from '@/contexts/ApiKeysContext';
import { callOpenRouter } from '@/lib/api';
import { getAllSkills, saveSkill, updateSkill, deleteSkill, initDefaultSkills, type Skill } from '@/lib/memory';
import { Button } from '@/components/ui/button';
import { Sparkles, Plus, Edit3, Trash2, Power, Loader2, Send, X, BookOpen } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { toast } from 'sonner';

const CATEGORIES = [
  { value: 'analysis', label: 'Análise', color: 'text-primary' },
  { value: 'trading', label: 'Trading', color: 'text-neon-green' },
  { value: 'research', label: 'Pesquisa', color: 'text-neon-yellow' },
  { value: 'custom', label: 'Personalizado', color: 'text-neon-cyan' },
];

export default function SkillsManager() {
  const { keys, hasOpenRouter } = useApiKeys();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [editing, setEditing] = useState<Partial<Skill> | null>(null);
  const [activeSkill, setActiveSkill] = useState<Skill | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatResult, setChatResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');

  const loadSkills = async () => {
    await initDefaultSkills();
    const all = await getAllSkills();
    setSkills(all);
  };

  useEffect(() => { loadSkills(); }, []);

  const handleSave = async () => {
    if (!editing?.name || !editing?.systemPrompt) {
      toast.error('Preencha nome e prompt do sistema');
      return;
    }

    if (editing.id) {
      await updateSkill(editing as Skill);
      toast.success('Skill atualizada!');
    } else {
      await saveSkill({
        name: editing.name,
        description: editing.description || '',
        systemPrompt: editing.systemPrompt,
        category: (editing.category as Skill['category']) || 'custom',
        icon: editing.icon || '🤖',
        enabled: true,
      });
      toast.success('Skill criada!');
    }
    setEditing(null);
    loadSkills();
  };

  const handleToggle = async (skill: Skill) => {
    skill.enabled = !skill.enabled;
    await updateSkill(skill);
    loadSkills();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Remover esta skill?')) {
      await deleteSkill(id);
      toast.success('Skill removida');
      loadSkills();
    }
  };

  const handleUseSkill = async () => {
    if (!hasOpenRouter || !activeSkill || !chatInput.trim()) return;

    setLoading(true);
    setChatResult('');

    try {
      await callOpenRouter(keys.openRouter, [
        { role: 'system', content: activeSkill.systemPrompt },
        { role: 'user', content: chatInput },
      ], {
        online: true,
        model: 'google/gemini-2.0-flash-001',
        stream: true,
        onChunk: (text) => setChatResult(text),
      });
    } catch (err: any) {
      toast.error(err.message || 'Erro ao usar skill');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSkill = async () => {
    if (!hasOpenRouter) {
      toast.error('Configure o OpenRouter primeiro!');
      return;
    }

    setLoading(true);
    try {
      const result = await callOpenRouter(keys.openRouter, [
        { role: 'system', content: 'Você cria skills especializadas para um assistente de análise de Bitcoin. Responda APENAS com um JSON válido, sem markdown, sem código, apenas o JSON puro.' },
        { role: 'user', content: `Crie uma nova skill especializada para análise de Bitcoin que seja diferente das existentes. Retorne APENAS um JSON com esta estrutura exata:
{"name": "Nome da Skill", "description": "Descrição curta", "systemPrompt": "Prompt completo do sistema em português do Brasil", "category": "analysis|trading|research|custom", "icon": "emoji"}` },
      ], { model: 'google/gemini-2.0-flash-001' });

      const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);
      setEditing({
        name: parsed.name,
        description: parsed.description,
        systemPrompt: parsed.systemPrompt,
        category: parsed.category || 'custom',
        icon: parsed.icon || '🤖',
      });
      toast.success('Skill gerada pela IA! Revise e salve.');
    } catch (err: any) {
      toast.error('Erro ao gerar skill: ' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  };

  const filteredSkills = skills.filter(s => filterCat === 'all' || s.category === filterCat);

  return (
    <div className="terminal-card p-5 space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-neon-cyan/15 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-neon-cyan" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Skills da IA</h3>
            <p className="text-xs text-muted-foreground">{skills.filter(s => s.enabled).length} skills ativas de {skills.length}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleGenerateSkill} disabled={loading || !hasOpenRouter} variant="outline" size="sm" className="text-xs border-neon-cyan/30 text-neon-cyan hover:bg-neon-cyan/10">
            <Sparkles className="w-3 h-3 mr-1" /> IA Gerar
          </Button>
          <Button onClick={() => setEditing({ category: 'custom', icon: '🤖', enabled: true })} variant="outline" size="sm" className="text-xs">
            <Plus className="w-3 h-3 mr-1" /> Nova
          </Button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        <button onClick={() => setFilterCat('all')} className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${filterCat === 'all' ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary/30 text-muted-foreground border border-border/50'}`}>
          Todas
        </button>
        {CATEGORIES.map(c => (
          <button key={c.value} onClick={() => setFilterCat(c.value)} className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${filterCat === c.value ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary/30 text-muted-foreground border border-border/50'}`}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Edit Form */}
      {editing && (
        <div className="p-4 rounded-md bg-terminal-bg border border-primary/30 space-y-3 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-primary">{editing.id ? 'Editar Skill' : 'Nova Skill'}</h4>
            <button onClick={() => setEditing(null)} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <input value={editing.icon || ''} onChange={e => setEditing({ ...editing, icon: e.target.value })} className="cyber-input w-14 text-center text-lg" placeholder="🤖" />
            <input value={editing.name || ''} onChange={e => setEditing({ ...editing, name: e.target.value })} className="cyber-input" placeholder="Nome da skill" />
          </div>
          <input value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} className="cyber-input w-full" placeholder="Descrição curta" />
          <select value={editing.category || 'custom'} onChange={e => setEditing({ ...editing, category: e.target.value as Skill['category'] })} className="cyber-input w-full">
            {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <textarea value={editing.systemPrompt || ''} onChange={e => setEditing({ ...editing, systemPrompt: e.target.value })} className="cyber-input w-full resize-none" rows={4} placeholder="Prompt do sistema (instruções para a IA)..." />
          <Button onClick={handleSave} className="w-full bg-primary/90 hover:bg-primary text-primary-foreground text-sm">
            {editing.id ? 'Atualizar Skill' : 'Criar Skill'}
          </Button>
        </div>
      )}

      {/* Skills Grid */}
      <div className="grid gap-2 sm:grid-cols-2 max-h-[350px] overflow-y-auto scrollbar-thin pr-1">
        {filteredSkills.map(skill => (
          <div
            key={skill.id}
            className={`p-3 rounded-md border transition-all cursor-pointer ${
              activeSkill?.id === skill.id
                ? 'bg-primary/15 border-primary/40 glow-cyan'
                : skill.enabled
                ? 'bg-secondary/20 border-border/50 hover:bg-secondary/40'
                : 'bg-secondary/10 border-border/30 opacity-50'
            }`}
            onClick={() => skill.enabled && setActiveSkill(activeSkill?.id === skill.id ? null : skill)}
          >
            <div className="flex items-start gap-2">
              <span className="text-xl">{skill.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{skill.name}</p>
                <p className="text-[10px] text-muted-foreground line-clamp-2 mt-0.5">{skill.description}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={e => { e.stopPropagation(); handleToggle(skill); }} className={`p-1 rounded ${skill.enabled ? 'text-neon-green' : 'text-muted-foreground/40'}`}>
                  <Power className="w-3 h-3" />
                </button>
                <button onClick={e => { e.stopPropagation(); setEditing(skill); }} className="p-1 rounded text-muted-foreground/40 hover:text-foreground">
                  <Edit3 className="w-3 h-3" />
                </button>
                <button onClick={e => { e.stopPropagation(); handleDelete(skill.id); }} className="p-1 rounded text-muted-foreground/40 hover:text-destructive">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Active Skill Chat */}
      {activeSkill && (
        <div className="space-y-3 pt-3 border-t border-border/30 animate-fade-in-up">
          <div className="flex items-center gap-2">
            <span className="text-lg">{activeSkill.icon}</span>
            <p className="text-sm font-medium text-primary">{activeSkill.name}</p>
            <span className="text-[10px] text-muted-foreground/60 ml-auto">Skill ativa</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder={`Pergunte ao ${activeSkill.name}...`}
              className="cyber-input flex-1"
              onKeyDown={e => e.key === 'Enter' && handleUseSkill()}
              disabled={loading}
            />
            <Button onClick={handleUseSkill} disabled={loading || !hasOpenRouter || !chatInput.trim()} className="bg-primary hover:bg-primary/90 text-primary-foreground px-4">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
          {chatResult && (
            <div className="p-4 rounded-md bg-terminal-bg border border-border overflow-auto max-h-[400px] scrollbar-thin">
              <div className="prose prose-invert prose-sm max-w-none [&_code]:font-mono [&_code]:text-primary [&_strong]:text-neon-green [&_h2]:text-primary [&_h3]:text-primary [&_a]:text-primary">
                <Streamdown>{chatResult}</Streamdown>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
