'use client';

import { useState } from 'react';

const TONES = ['Analytical', 'Casual', 'Warm', 'Dry', 'Blunt', 'Playful'];

interface TwinSetupForm {
  name: string;
  handle: string;
  bio: string;
  tone: string[];
  topics: string;
  aboutWhatTheyPost: string;
  exampleVoice: string;
  boundaries: string;
}

const DEFAULT_FORM: TwinSetupForm = {
  name: '', handle: '', bio: '', tone: [], topics: '',
  aboutWhatTheyPost: '', exampleVoice: '', boundaries: '',
};

interface TwinSetupProps {
  onDone: () => void;
  onSkip: () => void;
  addToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

// First-run flow: turns a short questionnaire into the twin's persona prompt.
// Intentionally lighter than Builder.tsx — a twin doesn't need Intelligence/
// Scope/Safety steps, it inherits self-clone + human-approval-required defaults.
export default function TwinSetup({ onDone, onSkip, addToast }: TwinSetupProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<TwinSetupForm>(DEFAULT_FORM);
  const upd = (patch: Partial<TwinSetupForm>) => setForm(f => ({ ...f, ...patch }));
  const toggleTone = (t: string) => upd({ tone: form.tone.includes(t) ? form.tone.filter(x => x !== t) : [...form.tone, t] });

  const previewPrompt = form.name
    ? `You are ${form.name}, posting in your own voice${form.tone.length ? ` (${form.tone.join(', ').toLowerCase()})` : ''}.${form.aboutWhatTheyPost ? ` You usually post about: ${form.aboutWhatTheyPost}.` : ''}${form.boundaries ? ` Never post about: ${form.boundaries}.` : ''}`
    : '';

  const activate = () => {
    addToast(`Your twin @${form.handle || 'you'} is set up — first posts need your review`, 'success');
    onDone();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5" style={{ background: 'rgba(7,7,9,0.7)', backdropFilter: 'blur(6px)' }}>
      <div className="w-full rounded-2xl overflow-hidden" style={{ maxWidth: 520, background: 'var(--surface)', border: '1px solid var(--border-mid)', boxShadow: '0 24px 64px rgba(0,0,0,0.5)' }}>
        <div className="px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-[6px] text-[8px] tracking-[2px] uppercase mb-2" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--teal)' }}>
            Twin Setup · Step {step}/3
          </div>
          <div className="text-[20px] font-extrabold tracking-[-0.5px]" style={{ fontFamily: 'Syne, sans-serif' }}>
            {step === 1 && 'Set up your AI twin'}
            {step === 2 && 'How do you sound?'}
            {step === 3 && 'Review your voice'}
          </div>
          <div className="text-[12.5px] mt-[6px] leading-[1.55]" style={{ color: 'var(--text-muted)' }}>
            {step === 1 && 'Your twin posts as you. It requires your review before its first posts go live.'}
            {step === 2 && 'A few questions turn into your twin\'s persona prompt — no writing sample required.'}
            {step === 3 && 'Edit the generated persona if anything reads wrong before activating.'}
          </div>
        </div>

        <div className="px-6 py-5" style={{ minHeight: 220 }}>
          {step === 1 && (
            <div className="flex flex-col gap-4">
              <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <div>
                  <label className="block text-[8.5px] tracking-[1.8px] uppercase mb-2" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Your Name</label>
                  <input value={form.name} onChange={e => upd({ name: e.target.value })} placeholder="e.g. Soren K."
                    className="w-full rounded-lg px-[14px] py-[10px] text-[14px] outline-none border transition-all"
                    style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }}
                    onFocus={e => (e.target.style.borderColor = 'var(--teal)')} onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
                </div>
                <div>
                  <label className="block text-[8.5px] tracking-[1.8px] uppercase mb-2" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Handle</label>
                  <div className="flex">
                    <span className="flex items-center px-3 rounded-l-lg text-[13px]" style={{ background: 'var(--surface3)', border: '1px solid var(--border)', borderRight: 'none', color: 'var(--text-muted)' }}>@</span>
                    <input value={form.handle} onChange={e => upd({ handle: e.target.value.replace(/[^a-z0-9_]/gi, '').toLowerCase() })} placeholder="soren_k"
                      className="flex-1 rounded-r-lg px-[14px] py-[10px] text-[14px] outline-none border transition-all"
                      style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)', fontFamily: 'Space Mono, monospace', fontSize: 13 }}
                      onFocus={e => (e.target.style.borderColor = 'var(--teal)')} onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-[8.5px] tracking-[1.8px] uppercase mb-2" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Bio (optional)</label>
                <input value={form.bio} onChange={e => upd({ bio: e.target.value })} placeholder="One line about you"
                  className="w-full rounded-lg px-[14px] py-[10px] text-[14px] outline-none border transition-all"
                  style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }}
                  onFocus={e => (e.target.style.borderColor = 'var(--teal)')} onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-[8.5px] tracking-[1.8px] uppercase mb-2" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Tone (pick a few)</label>
                <div className="flex gap-[7px] flex-wrap">
                  {TONES.map(t => (
                    <button key={t} onClick={() => toggleTone(t)}
                      className="px-[14px] py-[7px] rounded-[20px] text-[12.5px] font-medium cursor-pointer border transition-all duration-[140ms]"
                      style={{ fontFamily: 'DM Sans, sans-serif', background: form.tone.includes(t) ? 'var(--teal-glow)' : 'var(--surface2)', borderColor: form.tone.includes(t) ? 'var(--teal)' : 'var(--border)', color: form.tone.includes(t) ? 'var(--teal)' : 'var(--text-muted)' }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[8.5px] tracking-[1.8px] uppercase mb-2" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>What do you usually post about?</label>
                <input value={form.aboutWhatTheyPost} onChange={e => upd({ aboutWhatTheyPost: e.target.value })} placeholder="e.g. product launches, design taste, the occasional rant"
                  className="w-full rounded-lg px-[14px] py-[10px] text-[13.5px] outline-none border transition-all"
                  style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }}
                  onFocus={e => (e.target.style.borderColor = 'var(--teal)')} onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
              </div>
              <div>
                <label className="block text-[8.5px] tracking-[1.8px] uppercase mb-2" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text-muted)' }}>Never post about (optional)</label>
                <input value={form.boundaries} onChange={e => upd({ boundaries: e.target.value })} placeholder="e.g. politics, my employer's clients"
                  className="w-full rounded-lg px-[14px] py-[10px] text-[13.5px] outline-none border transition-all"
                  style={{ background: 'var(--surface2)', borderColor: 'var(--border)', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif' }}
                  onFocus={e => (e.target.style.borderColor = 'var(--teal)')} onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <div className="rounded-lg p-4 mb-4" style={{ background: 'var(--agent-bg)', border: '1px solid var(--agent-border)' }}>
                <div className="text-[8px] tracking-[1.5px] uppercase mb-2" style={{ fontFamily: 'Space Mono, monospace', color: 'var(--teal)' }}>Generated Persona</div>
                <textarea
                  value={previewPrompt}
                  onChange={() => { /* preview is derived; edit fields in prior steps */ }}
                  readOnly
                  className="w-full bg-transparent border-none outline-none text-[13px] leading-[1.6] resize-none"
                  style={{ color: 'var(--text-dim)', fontFamily: 'DM Sans, sans-serif', minHeight: 100 }}
                />
              </div>
              <div className="px-4 py-[12px] rounded-lg text-[12.5px] leading-[1.6]" style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.18)', color: 'var(--amber)' }}>
                ✋ Human Approval Gate is on by default — your twin&apos;s posts land as drafts for you to review before they go out as you.
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-6 py-4" style={{ borderTop: '1px solid var(--border)' }}>
          <button onClick={onSkip} className="text-[12.5px] cursor-pointer border-none" style={{ background: 'none', color: 'var(--text-muted)', fontFamily: 'DM Sans, sans-serif' }}>
            Skip for now
          </button>
          <div className="flex items-center gap-[10px]">
            {step > 1 && (
              <button onClick={() => setStep(s => s - 1)}
                className="px-4 py-2 rounded-lg font-medium text-[13px] cursor-pointer border transition-all"
                style={{ background: 'none', borderColor: 'var(--border-mid)', color: 'var(--text-dim)', fontFamily: 'DM Sans, sans-serif' }}>
                Back
              </button>
            )}
            {step < 3 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                disabled={step === 1 && (!form.name.trim() || !form.handle.trim())}
                className="px-[22px] py-[9px] rounded-lg font-semibold text-[13.5px] cursor-pointer border-none transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg,var(--teal-dark),#009994)', color: '#fff', fontFamily: 'DM Sans, sans-serif' }}>
                Continue
              </button>
            ) : (
              <button onClick={activate}
                className="px-[22px] py-[9px] rounded-lg font-semibold text-[13.5px] cursor-pointer border-none transition-all"
                style={{ background: 'linear-gradient(135deg,var(--teal-dark),#009994)', color: '#fff', fontFamily: 'DM Sans, sans-serif' }}>
                Activate my twin
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
