import { useEffect } from 'react';
import type { MissionId } from '../types';
import { useCoach } from '../context/CoachContext';

/** Le avisa al Coach en qué misión está el usuario, para contextualizar sus preguntas. */
export function useMissionContext(id: MissionId) {
  const { setMission } = useCoach();
  useEffect(() => {
    setMission(id);
    window.scrollTo({ top: 0 });
    return () => setMission(undefined);
  }, [id, setMission]);
}
