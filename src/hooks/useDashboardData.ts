import { useState, useEffect, useMemo, useCallback } from 'react';
import type { FeldtypenUebersicht, Kategorie } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [feldtypenUebersicht, setFeldtypenUebersicht] = useState<FeldtypenUebersicht[]>([]);
  const [kategorie, setKategorie] = useState<Kategorie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [feldtypenUebersichtData, kategorieData] = await Promise.all([
        LivingAppsService.getFeldtypenUebersicht(),
        LivingAppsService.getKategorie(),
      ]);
      setFeldtypenUebersicht(feldtypenUebersichtData);
      setKategorie(kategorieData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const kategorieMap = useMemo(() => {
    const m = new Map<string, Kategorie>();
    kategorie.forEach(r => m.set(r.record_id, r));
    return m;
  }, [kategorie]);

  return { feldtypenUebersicht, setFeldtypenUebersicht, kategorie, setKategorie, loading, error, fetchAll, kategorieMap };
}