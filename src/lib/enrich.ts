import type { EnrichedFeldtypenUebersicht } from '@/types/enriched';
import type { FeldtypenUebersicht, Kategorie } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface FeldtypenUebersichtMaps {
  kategorieMap: Map<string, Kategorie>;
}

export function enrichFeldtypenUebersicht(
  feldtypenUebersicht: FeldtypenUebersicht[],
  maps: FeldtypenUebersichtMaps
): EnrichedFeldtypenUebersicht[] {
  return feldtypenUebersicht.map(r => ({
    ...r,
    mehrfachkategorieauswahlName: resolveDisplay(r.fields.mehrfachkategorieauswahl, maps.kategorieMap, 'kategorie_name'),
    kategorieauswahlName: resolveDisplay(r.fields.kategorieauswahl, maps.kategorieMap, 'kategorie_name'),
  }));
}
