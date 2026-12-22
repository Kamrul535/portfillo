import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  MessageCircle,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface EmailStatusPayload {
  sent: boolean;
  needsSmtpSetup?: boolean;
  error?: string;
  recipient: string;
  mailtoUrl: string;
  summary: {
    emailType: string;
    subject: string;
    senderName: string;
    senderEmail: string;
    message: string;
  };
}

export interface WhatsAppStatusPayload {
  sent: boolean;
  needsWhatsAppApiSetup?: boolean;
  error?: string;
  recipient: string;
  whatsappUrl: string;
  summary: {
    topic: string;
    senderName: string;
    senderContact: string;
    message: string;
  };
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source: 'chat' | 'voice';
  emailStatus?: EmailStatusPayload;
  whatsappStatus?: WhatsAppStatusPayload;
}

interface VoiceAgentDrawerProps {
  isOpen: boolean;
  initialMode: 'voice' | 'chat';
  initialPrompt?: string | null;
  onClose: () => void;
  onClearInitialPrompt: () => void;
}

const STARTER_PROMPTS = [
  'Tell me about Kamrul’s Python & Next.js work',
  'কামরুলের Softdro অভিজ্ঞতা ও প্রজেক্ট সম্পর্কে বলো',
  'I want to send an email to Kamrul',
  'আমি কামরুলকে WhatsApp মেসেজ পাঠাতে চাই',
];

type AgentLanguage = 'auto' | 'en' | 'bn';

function resampleTo16k(input: Float32Array, sourceRate: number): Float32Array {
  if (sourceRate === 16000) return input;
  const ratio = sourceRate / 16000;
  const newLength = Math.max(1, Math.round(input.length / ratio));
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = input[idx] ?? 0;
    const s1 = input[Math.min(idx + 1, input.length - 1)] ?? s0;
    result[i] = s0 + (s1 - s0) * frac;
  }
  return result;
}

function floatTo16BitPCMBase64(float32Array: Float32Array, sourceRate = 16000): string {
  const samples = resampleTo16k(float32Array, sourceRate);
  const buffer = new ArrayBuffer(samples.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64PCM16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const dataView = new DataView(bytes.buffer);
  const numSamples = Math.floor(bytes.byteLength / 2);
  const float32 = new Float32Array(numSamples);
  for (let i = 0; i < numSamples; i++) {
    float32[i] = dataView.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

export const VoiceAgentDrawer: React.FC<VoiceAgentDrawerProps> = ({
  isOpen,
  initialMode,
  initialPrompt,
  onClose,
  onClearInitialPrompt,
}) => {
  const [mode, setMode] = useState<'voice' | 'chat'>(initialMode);
  const [language, setLanguage] = useState<AgentLanguage>('auto');
  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      source: 'chat',
      text: "Hi! I'm Kamrul Hasan's portfolio assistant. You can speak or chat with me in English or বাংলা (Bangla) about his Softdro experience, Python & Next.js projects, cybersecurity skills, or education.",
    },
  ]);

  // Text chat states
  const [inputText, setInputText] = useState('');
  const [isStreamingChat, setIsStreamingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [loadingTtsId, setLoadingTtsId] = useState<string | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);

  // Real-time Voice states (Gemini Live API over WebSocket)
  const [voiceStatus, setVoiceStatus] = useState<
    'idle' | 'connecting' | 'live' | 'error'
  >('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [liveUserTranscript, setLiveUserTranscript] = useState('');
  const [liveAiTranscript, setLiveAiTranscript] = useState('');
  const [audioLevels, setAudioLevels] = useState<number[]>(new Array(16).fill(0.08));
  const [voiceInputText, setVoiceInputText] = useState('');

  // Refs for WebSocket & WebAudio (avoid stale closures in onaudioprocess)
  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const isMutedRef = useRef(false);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const pendingUserTranscriptRef = useRef('');
  const pendingAiTranscriptRef = useRef('');
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, liveUserTranscript, liveAiTranscript, mode]);

  const stopTtsPlayback = useCallback(() => {
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current.src = '';
      ttsAudioRef.current = null;
    }
    setSpeakingMessageId(null);
  }, []);

  const clearScheduledAudio = useCallback(() => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // ignore already stopped sources
      }
    });
    activeSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  }, []);

  const flushPendingVoiceTranscripts = useCallback(() => {
    const userTxt = pendingUserTranscriptRef.current.trim();
    const aiTxt = pendingAiTranscriptRef.current.trim();
    if (userTxt || aiTxt) {
      setMessages((prev) => {
        const next = [...prev];
        if (userTxt) {
          next.push({
            id: `v-u-${Date.now()}-${Math.random()}`,
            role: 'user',
            source: 'voice',
            text: userTxt,
          });
        }
        if (aiTxt) {
          next.push({
            id: `v-a-${Date.now()}-${Math.random()}`,
            role: 'assistant',
            source: 'voice',
            text: aiTxt,
          });
        }
        return next;
      });
    }
    pendingUserTranscriptRef.current = '';
    pendingAiTranscriptRef.current = '';
    setLiveUserTranscript('');
    setLiveAiTranscript('');
  }, []);

  const stopVoiceSession = useCallback(() => {
    flushPendingVoiceTranscripts();

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    clearScheduledAudio();

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    analyserRef.current = null;

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }

    setAudioLevels(new Array(16).fill(0.08));
    setVoiceStatus('idle');
    setIsMuted(false);
  }, [clearScheduledAudio, flushPendingVoiceTranscripts]);

  useEffect(() => {
    if (!isOpen) {
      stopVoiceSession();
      stopTtsPlayback();
    }
  }, [isOpen, stopVoiceSession, stopTtsPlayback]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const schedulePlaybackChunk = useCallback((base64Pcm: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    const floatSamples = base64PCM16ToFloat32(base64Pcm);
    if (floatSamples.length === 0) return;

    const audioBuffer = ctx.createBuffer(1, floatSamples.length, 24000);
    audioBuffer.getChannelData(0).set(floatSamples);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startTime = Math.max(now + 0.02, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + audioBuffer.duration;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };
  }, []);

  const startVoiceSession = useCallback(async () => {
    if (voiceStatus === 'connecting' || voiceStatus === 'live') return;

    setVoiceError(null);
    setVoiceStatus('connecting');
    stopTtsPlayback();

    try {
      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      streamRef.current = micStream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      if (inputCtx.state === 'suspended') await inputCtx.resume();
      if (outputCtx.state === 'suspended') await outputCtx.resume();

      const sourceNode = inputCtx.createMediaStreamSource(micStream);
      const analyser = inputCtx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      sourceNode.connect(analyser);
      analyser.connect(processor);
      processor.connect(inputCtx.destination);

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/live?lang=${language}`);
      wsRef.current = ws;

      ws.onopen = () => {
        // Wait for server { connected: true }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data as string) as {
            connected?: boolean;
            audio?: string;
            inputTranscript?: string;
            outputTranscript?: string;
            emailStatus?: EmailStatusPayload;
            whatsappStatus?: WhatsAppStatusPayload;
            interrupted?: boolean;
            turnComplete?: boolean;
            error?: string;
            closed?: boolean;
          };

          if (data.connected) {
            setVoiceStatus('live');
          }
          if (data.error) {
            setVoiceError(data.error);
            setVoiceStatus('error');
          }
          if (data.emailStatus) {
            const emailStatus = data.emailStatus;
            setMessages((prev) => [
              ...prev,
              {
                id: `v-email-${Date.now()}`,
                role: 'assistant',
                source: 'voice',
                text: emailStatus.sent
                  ? `Email sent to ${emailStatus.recipient}`
                  : `Email draft prepared for ${emailStatus.recipient}`,
                emailStatus,
              },
            ]);
          }
          if (data.whatsappStatus) {
            const whatsappStatus = data.whatsappStatus;
            setMessages((prev) => [
              ...prev,
              {
                id: `v-wa-${Date.now()}`,
                role: 'assistant',
                source: 'voice',
                text: whatsappStatus.sent
                  ? `WhatsApp message sent to ${whatsappStatus.recipient}`
                  : `WhatsApp message ready for ${whatsappStatus.recipient}`,
                whatsappStatus,
              },
            ]);
          }
          if (data.interrupted) {
            clearScheduledAudio();
            if (pendingAiTranscriptRef.current.trim()) {
              flushPendingVoiceTranscripts();
            }
          }
          if (data.inputTranscript) {
            pendingUserTranscriptRef.current += data.inputTranscript;
            setLiveUserTranscript(pendingUserTranscriptRef.current);
          }
          if (data.outputTranscript) {
            pendingAiTranscriptRef.current += data.outputTranscript;
            setLiveAiTranscript(pendingAiTranscriptRef.current);
          }
          if (data.audio) {
            schedulePlaybackChunk(data.audio);
          }
          if (data.turnComplete) {
            flushPendingVoiceTranscripts();
          }
          if (data.closed) {
            stopVoiceSession();
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onerror = () => {
        setVoiceError('Real-time voice WebSocket connection failed.');
        setVoiceStatus('error');
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          setVoiceStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
        }
      };

      processor.onaudioprocess = (e) => {
        if (isMutedRef.current) return;
        const activeWs = wsRef.current;
        if (!activeWs || activeWs.readyState !== WebSocket.OPEN) return;
        const floatData = e.inputBuffer.getChannelData(0);
        const base64 = floatTo16BitPCMBase64(floatData, inputCtx.sampleRate);
        activeWs.send(JSON.stringify({ audio: base64 }));
      };

      // Live visualizer loop driven by microphone analyser energy
      const bins = new Uint8Array(analyser.frequencyBinCount);
      const updateLevels = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(bins);
        const nextBars: number[] = [];
        for (let i = 0; i < 16; i++) {
          const val = isMutedRef.current ? 0 : (bins[i % bins.length] ?? 0) / 255;
          nextBars.push(Math.max(0.08, Math.min(1, val * 1.35)));
        }
        setAudioLevels(nextBars);
        rafRef.current = requestAnimationFrame(updateLevels);
      };
      rafRef.current = requestAnimationFrame(updateLevels);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Microphone access is required for real-time voice.';
      setVoiceError(msg);
      setVoiceStatus('error');
      stopVoiceSession();
      setVoiceStatus('error');
      setVoiceError(msg);
    }
  }, [
    clearScheduledAudio,
    flushPendingVoiceTranscripts,
    language,
    schedulePlaybackChunk,
    stopTtsPlayback,
    stopVoiceSession,
    voiceStatus,
  ]);

  const handleLanguageChange = (nextLang: AgentLanguage) => {
    setLanguage(nextLang);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ language: nextLang }));
    }
  };

  const sendLiveTextTurn = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = voiceInputText.trim();
    if (!trimmed || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    wsRef.current.send(JSON.stringify({ text: trimmed }));
    setMessages((prev) => [
      ...prev,
      { id: `v-txt-${Date.now()}`, role: 'user', source: 'voice', text: trimmed },
    ]);
    setVoiceInputText('');
  };

  const sendChatMessage = useCallback(
    async (promptText: string) => {
      const trimmed = promptText.trim();
      if (!trimmed || isStreamingChat) return;

      setChatError(null);
      setMode('chat');

      const userMsg: AgentMessage = {
        id: `c-u-${Date.now()}`,
        role: 'user',
        source: 'chat',
        text: trimmed,
      };
      const assistantMsgId = `c-a-${Date.now()}`;
      const historySnapshot = messages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, text: m.text }));

      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: assistantMsgId, role: 'assistant', source: 'chat', text: '' },
      ]);
      setInputText('');
      setIsStreamingChat(true);

      try {
        const res = await fetch('/api/agent/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            history: historySnapshot,
            language,
          }),
        });

        if (!res.ok) {
          const errData = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(errData.error || `Server error (${res.status})`);
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error('Readable stream unavailable.');

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n\n');
          buffer = lines.pop() ?? '';

          for (const block of lines) {
            const dataLine = block.split('\n').find((l) => l.startsWith('data: '));
            if (!dataLine) continue;
            const payload = JSON.parse(dataLine.slice(6)) as {
              delta?: string;
              emailStatus?: EmailStatusPayload;
              whatsappStatus?: WhatsAppStatusPayload;
              error?: string;
              done?: boolean;
            };
            if (payload.error) {
              throw new Error(payload.error);
            }
            if (payload.emailStatus) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, emailStatus: payload.emailStatus } : m
                )
              );
            }
            if (payload.whatsappStatus) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, whatsappStatus: payload.whatsappStatus } : m
                )
              );
            }
            if (payload.delta) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: m.text + payload.delta } : m
                )
              );
            }
          }
        }
      } catch (err) {
        const errText =
          err instanceof Error ? err.message : 'Unable to reach AI assistant.';
        setChatError(errText);
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId || m.text.length > 0));
      } finally {
        setIsStreamingChat(false);
      }
    },
    [isStreamingChat, language, messages]
  );

  // Trigger initialPrompt when launched from a project card
  useEffect(() => {
    if (isOpen && initialPrompt) {
      sendChatMessage(initialPrompt);
      onClearInitialPrompt();
    }
  }, [isOpen, initialPrompt, sendChatMessage, onClearInitialPrompt]);

  const handlePlayTts = async (msg: AgentMessage) => {
    if (speakingMessageId === msg.id) {
      stopTtsPlayback();
      return;
    }

    stopTtsPlayback();
    setLoadingTtsId(msg.id);
    setChatError(null);

    try {
      const res = await fetch('/api/agent/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: msg.text }),
      });
      const data = (await res.json()) as { audio?: string; mimeType?: string; error?: string };
      if (!res.ok || !data.audio) {
        throw new Error(data.error || 'Voice playback unavailable.');
      }

      const audioEl = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audio}`);
      ttsAudioRef.current = audioEl;
      setSpeakingMessageId(msg.id);
      audioEl.onended = () => setSpeakingMessageId(null);
      audioEl.onerror = () => setSpeakingMessageId(null);
      await audioEl.play();
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Could not play voice response.');
    } finally {
      setLoadingTtsId(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Kamrul Hasan AI Portfolio Agent"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col border-l border-white/10 bg-[#0B0D12] shadow-2xl"
          >
            {/* Header */}
            <div className="border-b border-white/[0.08] px-6 py-4 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#F2F4F8]">
                    Kamrul’s AI Assistant
                  </h2>
                  <p className="text-xs text-[#9CA3AF]">
                    English &amp; বাংলা (Bangla) · Grounded in verified CV
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Segmented Mode Switch */}
                  <div className="flex items-center gap-1 rounded-lg bg-[#141821] p-1 border border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => setMode('voice')}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        mode === 'voice'
                          ? 'bg-[#E5A93C] text-[#08090C]'
                          : 'text-[#9CA3AF] hover:text-[#F2F4F8]'
                      }`}
                    >
                      Real-Time Voice
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (voiceStatus === 'live' || voiceStatus === 'connecting') {
                          stopVoiceSession();
                        }
                        setMode('chat');
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        mode === 'chat'
                          ? 'bg-[#E5A93C] text-[#08090C]'
                          : 'text-[#9CA3AF] hover:text-[#F2F4F8]'
                      }`}
                    >
                      Text Chat
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close AI Agent"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#9CA3AF] transition-colors hover:bg-white/5 hover:text-[#F2F4F8] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Language selector */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium text-[#9CA3AF]">
                  Conversation Language
                </span>
                <div className="flex items-center gap-1 rounded-lg bg-[#141821] p-0.5 border border-white/[0.06]">
                  {(
                    [
                      { id: 'auto', label: 'Auto (EN / বাংলা)' },
                      { id: 'en', label: 'English' },
                      { id: 'bn', label: 'বাংলা' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleLanguageChange(opt.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        language === opt.id
                          ? 'bg-white/12 text-[#F2F4F8]'
                          : 'text-[#9CA3AF] hover:text-[#F2F4F8]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Real-Time Voice Stage */}
            {mode === 'voice' && (
              <div className="border-b border-white/[0.08] bg-[#10131A] px-6 py-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        voiceStatus === 'live'
                          ? 'bg-emerald-400 animate-pulse'
                          : voiceStatus === 'connecting'
                            ? 'bg-[#E5A93C] animate-pulse'
                            : voiceStatus === 'error'
                              ? 'bg-rose-400'
                              : 'bg-[#4B5563]'
                      }`}
                    />
                    <div>
                      <p className="text-sm font-medium text-[#F2F4F8]">
                        {voiceStatus === 'live'
                          ? isMuted
                            ? 'Microphone muted — listening paused'
                            : 'Live voice session active'
                          : voiceStatus === 'connecting'
                            ? 'Connecting real-time audio...'
                            : voiceStatus === 'error'
                              ? 'Voice connection issue'
                              : 'Ready for real-time voice'}
                      </p>
                      <p className="text-xs text-[#9CA3AF]">
                        {language === 'bn'
                          ? 'বাংলা ও ইংরেজি — দুই ভাষাতেই রিয়েল-টাইম ভয়েস কথা বলা যাবে'
                          : 'Real-time English & বাংলা voice with instant interruption'}
                      </p>
                    </div>
                  </div>

                  {voiceStatus === 'idle' || voiceStatus === 'error' ? (
                    <button
                      type="button"
                      onClick={startVoiceSession}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#08090C] transition-colors hover:bg-[#F2BA52] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Start Voice</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsMuted((m) => !m)}
                        aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#161B26] text-[#F2F4F8] transition-colors hover:border-[#E5A93C]/50 cursor-pointer"
                      >
                        {isMuted ? <MicOff className="h-4 w-4 text-rose-400" /> : <Mic className="h-4 w-4 text-[#E5A93C]" />}
                      </button>
                      <button
                        type="button"
                        onClick={stopVoiceSession}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <PhoneOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>End</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Live Audio Waveform Bars */}
                <div
                  aria-hidden="true"
                  className="mt-5 flex h-12 items-center justify-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#08090C] px-4"
                >
                  {audioLevels.map((lvl, idx) => (
                    <span
                      key={idx}
                      style={{
                        transform: `scaleY(${voiceStatus === 'live' ? lvl : 0.14})`,
                      }}
                      className={`h-8 w-1.5 origin-center rounded-full transition-transform duration-75 ${
                        voiceStatus === 'live' ? 'bg-[#E5A93C]' : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>

                {voiceError && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{voiceError}</span>
                  </div>
                )}

                {/* Live Transcripts while active */}
                {(liveUserTranscript || liveAiTranscript) && (
                  <div className="mt-4 space-y-2 rounded-xl border border-white/[0.08] bg-[#08090C]/70 p-3 text-xs">
                    {liveUserTranscript && (
                      <p className="text-[#CBD5E1]">
                        <span className="font-mono text-[#9CA3AF]">You: </span>
                        {liveUserTranscript}
                      </p>
                    )}
                    {liveAiTranscript && (
                      <p className="text-[#F8DDA4]">
                        <span className="font-mono text-[#E5A93C]">Assistant: </span>
                        {liveAiTranscript}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Shared Conversation Transcript */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isSpeaking = speakingMessageId === msg.id;
                const isLoadingTts = loadingTtsId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? 'bg-[#E5A93C] text-[#08090C] font-medium'
                          : 'border border-white/[0.08] bg-[#131720] text-[#E2E8F0]'
                      }`}
                    >
                      {msg.text ? (
                        <div className="whitespace-pre-wrap">{msg.text}</div>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-xs text-[#9CA3AF]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Thinking...</span>
                        </span>
                      )}

                      {msg.emailStatus && (
                        <div className="mt-3 rounded-xl border border-white/10 bg-[#0B0D12] p-3.5 text-xs space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#F2F4F8]">
                              {msg.emailStatus.sent ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <Mail className="h-3.5 w-3.5 text-[#E5A93C]" />
                              )}
                              <span>
                                {msg.emailStatus.sent
                                  ? 'Email Delivered'
                                  : 'Email Draft Ready'}
                              </span>
                            </span>
                            <span className="font-mono text-[11px] text-[#9CA3AF]">
                              {msg.emailStatus.summary.emailType}
                            </span>
                          </div>

                          <div className="space-y-1 text-[#CBD5E1]">
                            <p>
                              <span className="text-[#9CA3AF]">To: </span>
                              {msg.emailStatus.recipient}
                            </p>
                            <p>
                              <span className="text-[#9CA3AF]">From: </span>
                              {msg.emailStatus.summary.senderName} ({msg.emailStatus.summary.senderEmail})
                            </p>
                            <p>
                              <span className="text-[#9CA3AF]">Subject: </span>
                              {msg.emailStatus.summary.subject}
                            </p>
                          </div>

                          {!msg.emailStatus.sent && (
                            <div className="pt-1 space-y-2">
                              {msg.emailStatus.error && (
                                <p className="text-[11px] text-amber-300/90">
                                  {msg.emailStatus.error}
                                </p>
                              )}
                              <a
                                href={msg.emailStatus.mailtoUrl}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93C] px-3 py-1.5 text-xs font-semibold text-[#08090C] transition-colors hover:bg-[#F2BA52]"
                              >
                                <ExternalLink className="h-3 w-3" />
                                <span>Send via Email App</span>
                              </a>
                            </div>
                          )}
                        </div>
                      )}

                      {msg.whatsappStatus && (
                        <div className="mt-3 rounded-xl border border-white/10 bg-[#0B0D12] p-3.5 text-xs space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#F2F4F8]">
                              {msg.whatsappStatus.sent ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                              )}
                              <span>
                                {msg.whatsappStatus.sent
                                  ? 'WhatsApp Message Sent'
                                  : 'WhatsApp Message Ready'}
                              </span>
                            </span>
                            <span className="font-mono text-[11px] text-[#9CA3AF]">
                              {msg.whatsappStatus.summary.topic}
                            </span>
                          </div>

                          <div className="space-y-1 text-[#CBD5E1]">
                            <p>
                              <span className="text-[#9CA3AF]">To: </span>
                              {msg.whatsappStatus.recipient}
                            </p>
                            <p>
                              <span className="text-[#9CA3AF]">From: </span>
                              {msg.whatsappStatus.summary.senderName} ({msg.whatsappStatus.summary.senderContact})
                            </p>
                            <p className="line-clamp-3">
                              <span className="text-[#9CA3AF]">Message: </span>
                              {msg.whatsappStatus.summary.message}
                            </p>
                          </div>

                          {!msg.whatsappStatus.sent && (
                            <div className="pt-1">
                              <a
                                href={msg.whatsappStatus.whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-[#08090C] transition-colors hover:bg-emerald-400"
                              >
                                <ExternalLink className="h-3 w-3" />
                                <span>Open WhatsApp &amp; Send</span>
                              </a>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {!isUser && msg.text && (
                      <div className="mt-1.5 flex items-center gap-3 px-1 text-[11px] text-[#9CA3AF]">
                        <span>{msg.source === 'voice' ? 'Voice reply' : 'Text reply'}</span>
                        {mode === 'chat' && (
                          <button
                            type="button"
                            onClick={() => handlePlayTts(msg)}
                            disabled={isLoadingTts}
                            className="inline-flex items-center gap-1 font-medium text-[#CBD5E1] transition-colors hover:text-[#E5A93C] cursor-pointer disabled:opacity-50"
                          >
                            {isLoadingTts ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : isSpeaking ? (
                              <Square className="h-3 w-3 text-[#E5A93C]" />
                            ) : (
                              <Volume2 className="h-3 w-3" />
                            )}
                            <span>{isSpeaking ? 'Stop Audio' : 'Listen'}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Quick Starter Prompts */}
              {messages.length <= 2 && (
                <div className="pt-3">
                  <p className="mb-2.5 text-xs font-medium text-[#9CA3AF]">
                    Suggested questions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STARTER_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          if (mode === 'voice' && voiceStatus === 'live' && wsRef.current?.readyState === WebSocket.OPEN) {
                            wsRef.current.send(JSON.stringify({ text: q }));
                            setMessages((prev) => [
                              ...prev,
                              { id: `v-q-${Date.now()}`, role: 'user', source: 'voice', text: q },
                            ]);
                          } else {
                            sendChatMessage(q);
                          }
                        }}
                        className="rounded-lg border border-white/10 bg-[#12161F] px-3 py-2 text-left text-xs text-[#CBD5E1] transition-colors hover:border-[#E5A93C]/50 hover:text-[#F2F4F8] cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {chatError && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{chatError}</span>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Bottom Input Composer */}
            <div className="border-t border-white/[0.08] bg-[#0B0D12] p-4">
              {mode === 'voice' ? (
                <form onSubmit={sendLiveTextTurn} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={voiceInputText}
                    onChange={(e) => setVoiceInputText(e.target.value)}
                    disabled={voiceStatus !== 'live'}
                    placeholder={
                      voiceStatus === 'live'
                        ? 'Or type a prompt into the live voice session...'
                        : 'Press Start Voice above to begin speaking...'
                    }
                    className="flex-1 rounded-lg border border-white/10 bg-[#12161F] px-3.5 py-2.5 text-sm text-[#F2F4F8] placeholder:text-[#6B7280] focus:border-[#E5A93C] focus:outline-none disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={voiceStatus !== 'live' || !voiceInputText.trim()}
                    aria-label="Send prompt to live voice session"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#E5A93C] text-[#08090C] transition-colors hover:bg-[#F2BA52] disabled:opacity-40 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendChatMessage(inputText);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Ask in English or বাংলা about Kamrul’s experience..."
                    className="flex-1 rounded-lg border border-white/10 bg-[#12161F] px-3.5 py-2.5 text-sm text-[#F2F4F8] placeholder:text-[#6B7280] focus:border-[#E5A93C] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isStreamingChat || !inputText.trim()}
                    aria-label="Send question"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#E5A93C] text-[#08090C] transition-colors hover:bg-[#F2BA52] disabled:opacity-40 cursor-pointer"
                  >
                    {isStreamingChat ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
