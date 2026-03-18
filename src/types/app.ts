// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface FeldtypenUebersicht {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    nachname?: string;
    email_adresse?: string;
    telefonnummer?: string;
    ja_nein?: boolean;
    datum?: string; // Format: YYYY-MM-DD oder ISO String
    datum_und_uhrzeit?: string; // Format: YYYY-MM-DD oder ISO String
    mehrzeiliger_text?: string;
    zahl?: number;
    datei_hochladen?: string;
    standort?: GeoLocation; // { lat, long, info }
    mehrfachkategorieauswahl?: string;
    vorname?: string;
    webseite?: string;
    kategorieauswahl?: string; // applookup -> URL zu 'Kategorie' Record
  };
}

export interface Kategorie {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kategorie_name?: string;
  };
}

export const APP_IDS = {
  FELDTYPEN_UEBERSICHT: '67e6c346a4e6d507251af46e',
  KATEGORIE: '67e6c342f87f6b37afa6884c',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'feldtypen_uebersicht': {
    'nachname': 'string/text',
    'email_adresse': 'string/email',
    'telefonnummer': 'string/tel',
    'ja_nein': 'bool',
    'datum': 'date/date',
    'datum_und_uhrzeit': 'date/datetimeminute',
    'mehrzeiliger_text': 'string/textarea',
    'zahl': 'number',
    'datei_hochladen': 'file',
    'standort': 'geo',
    'mehrfachkategorieauswahl': 'multipleapplookup/select',
    'vorname': 'string/text',
    'webseite': 'string/url',
    'kategorieauswahl': 'applookup/select',
  },
  'kategorie': {
    'kategorie_name': 'string/text',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateFeldtypenUebersicht = StripLookup<FeldtypenUebersicht['fields']>;
export type CreateKategorie = StripLookup<Kategorie['fields']>;