import type { FeldtypenUebersicht } from './app';

export type EnrichedFeldtypenUebersicht = FeldtypenUebersicht & {
  mehrfachkategorieauswahlName: string;
  kategorieauswahlName: string;
};
