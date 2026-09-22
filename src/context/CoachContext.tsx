import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { CoachMessage, MissionId } from '../types';
import { coach, fallbackCoach } from '../services/coach';
import { useProgress } from './ProgressContext';
import { missionById } from '../data/progression';

interface CoachApi {
  open: boolean;
  setOpen: (v: boolean) => void;
  messages: CoachMessage[];
  thinking: boolean;
  send: (text: string) => Promise<void>;
  clear: () => void;
  missionId?: MissionId;
  setMission: (id?: MissionId) => void;
  providerName: string;
}

const Ctx = createContext<CoachApi | null>(null);

const WELCOME: CoachMessage = {
  role: 'coach',
  text: 'Soy tu Marketing Coach. No te voy a dar respuestas: te voy a hacer preguntas hasta que las encuentres vos. ¿En qué estás pensando?',
  at: 0,
};

export function CoachProvider({ children }: { children: ReactNode }) {
  const { business, recordCoachMessage } = useProgress();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<CoachMessage[]>([WELCOME]);
  const [thinking, setThinking] = useState(false);
  const [missionId, setMission] = useState<MissionId | undefined>();

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const history = [...messages, { role: 'user' as const, text: trimmed, at: Date.now() }];
    setMessages(history);
    setThinking(true);
    recordCoachMessage();
    const ctx = { business, missionId, missionTitle: missionId ? missionById(missionId)?.title : undefined };
    let reply: string;
    try {
      reply = await coach.reply(history, ctx);
    } catch {
      reply = await fallbackCoach.reply(history, ctx);
    }
    setMessages((m) => [...m, { role: 'coach', text: reply, at: Date.now() }]);
    setThinking(false);
  }, [messages, business, missionId, recordCoachMessage]);

  const clear = useCallback(() => setMessages([WELCOME]), []);

  const api = useMemo(
    () => ({ open, setOpen, messages, thinking, send, clear, missionId, setMission, providerName: coach.name }),
    [open, messages, thinking, send, clear, missionId],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useCoach() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCoach debe usarse dentro de <CoachProvider>');
  return c;
}
