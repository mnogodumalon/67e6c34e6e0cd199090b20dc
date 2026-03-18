import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichFeldtypenUebersicht } from '@/lib/enrich';
import type { EnrichedFeldtypenUebersicht } from '@/types/enriched';
import type { Kategorie } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { APP_IDS } from '@/types/app';
import { formatDate } from '@/lib/formatters';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Plus, Pencil, Trash2, Globe, Mail, Phone, MapPin, Calendar, CalendarClock, Hash, FileText, Tag, CheckSquare, Search, X, Users, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { FeldtypenUebersichtDialog } from '@/components/dialogs/FeldtypenUebersichtDialog';
import { KategorieDialog } from '@/components/dialogs/KategorieDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { StatCard } from '@/components/StatCard';

export default function DashboardOverview() {
  const {
    feldtypenUebersicht, kategorie,
    kategorieMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const enrichedFeldtypenUebersicht = enrichFeldtypenUebersicht(feldtypenUebersicht, { kategorieMap });

  const [search, setSearch] = useState('');
  const [selectedKategorieId, setSelectedKategorieId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<EnrichedFeldtypenUebersicht | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<EnrichedFeldtypenUebersicht | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EnrichedFeldtypenUebersicht | null>(null);
  const [kategorieDialogOpen, setKategorieDialogOpen] = useState(false);

  const filteredRecords = useMemo(() => {
    let records = enrichedFeldtypenUebersicht;
    if (selectedKategorieId) {
      records = records.filter(r => {
        const singleId = extractRecordId(r.fields.kategorieauswahl);
        const multiIds = Array.isArray(r.fields.mehrfachkategorieauswahl)
          ? r.fields.mehrfachkategorieauswahl.map((u: unknown) => extractRecordId(u))
          : [];
        return singleId === selectedKategorieId || multiIds.includes(selectedKategorieId);
      });
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      records = records.filter(r => {
        const f = r.fields;
        return (
          (f.vorname ?? '').toLowerCase().includes(q) ||
          (f.nachname ?? '').toLowerCase().includes(q) ||
          (f.email_adresse ?? '').toLowerCase().includes(q) ||
          (f.telefonnummer ?? '').toLowerCase().includes(q) ||
          (f.webseite ?? '').toLowerCase().includes(q) ||
          (f.mehrzeiliger_text ?? '').toLowerCase().includes(q) ||
          r.kategorieauswahlName.toLowerCase().includes(q)
        );
      });
    }
    return records;
  }, [enrichedFeldtypenUebersicht, search, selectedKategorieId]);

  const withEmail = useMemo(() => feldtypenUebersicht.filter(r => r.fields.email_adresse).length, [feldtypenUebersicht]);
  const withLocation = useMemo(() => feldtypenUebersicht.filter(r => r.fields.standort).length, [feldtypenUebersicht]);
  const withFile = useMemo(() => feldtypenUebersicht.filter(r => r.fields.datei_hochladen).length, [feldtypenUebersicht]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Kontakte &amp; Einträge</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{feldtypenUebersicht.length} Einträge · {kategorie.length} Kategorien</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => setKategorieDialogOpen(true)}>
            <Tag size={15} className="shrink-0 mr-1.5" />
            <span className="hidden sm:inline">Kategorie hinzufügen</span>
            <span className="sm:hidden">Kategorie</span>
          </Button>
          <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
            <Plus size={15} className="shrink-0 mr-1.5" />
            Neuer Eintrag
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Einträge"
          value={String(feldtypenUebersicht.length)}
          description="Gesamt"
          icon={<Users size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Kategorien"
          value={String(kategorie.length)}
          description="Verfügbar"
          icon={<Layers size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Mit E-Mail"
          value={String(withEmail)}
          description="Einträge"
          icon={<Mail size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Mit Standort"
          value={String(withLocation)}
          description="Einträge"
          icon={<MapPin size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9 h-9 text-sm"
            placeholder="Name, E-Mail, Kategorie suchen…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setSearch('')}>
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setSelectedKategorieId(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              selectedKategorieId === null
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Alle
          </button>
          {kategorie.map(k => (
            <button
              key={k.record_id}
              onClick={() => setSelectedKategorieId(prev => prev === k.record_id ? null : k.record_id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedKategorieId === k.record_id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {k.fields.kategorie_name ?? '—'}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      {filteredRecords.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
            <Users size={28} className="text-muted-foreground" />
          </div>
          <div className="text-center">
            <p className="font-medium text-foreground">Keine Einträge gefunden</p>
            <p className="text-sm text-muted-foreground mt-1">Erstelle einen neuen Eintrag oder passe die Filter an.</p>
          </div>
          <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
            <Plus size={15} className="mr-1.5" /> Neuer Eintrag
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRecords.map(record => (
            <RecordCard
              key={record.record_id}
              record={record}
              kategorieMap={kategorieMap}
              isSelected={selectedRecord?.record_id === record.record_id}
              onClick={() => setSelectedRecord(prev => prev?.record_id === record.record_id ? null : record)}
              onEdit={() => { setEditRecord(record); setSelectedRecord(null); }}
              onDelete={() => setDeleteTarget(record)}
            />
          ))}
        </div>
      )}

      {/* Detail Panel */}
      {selectedRecord && (
        <DetailPanel
          record={selectedRecord}
          kategorieMap={kategorieMap}
          onClose={() => setSelectedRecord(null)}
          onEdit={() => { setEditRecord(selectedRecord); setSelectedRecord(null); }}
          onDelete={() => { setDeleteTarget(selectedRecord); setSelectedRecord(null); }}
        />
      )}

      {/* Dialogs */}
      <FeldtypenUebersichtDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onSubmit={async (fields) => { await LivingAppsService.createFeldtypenUebersichtEntry(fields); fetchAll(); }}
        kategorieList={kategorie}
        enablePhotoScan={AI_PHOTO_SCAN['FeldtypenUebersicht']}
        enablePhotoLocation={AI_PHOTO_LOCATION['FeldtypenUebersicht']}
      />

      {editRecord && (
        <FeldtypenUebersichtDialog
          open={!!editRecord}
          onClose={() => setEditRecord(null)}
          onSubmit={async (fields) => { await LivingAppsService.updateFeldtypenUebersichtEntry(editRecord.record_id, fields); fetchAll(); }}
          defaultValues={editRecord.fields}
          kategorieList={kategorie}
          enablePhotoScan={AI_PHOTO_SCAN['FeldtypenUebersicht']}
          enablePhotoLocation={AI_PHOTO_LOCATION['FeldtypenUebersicht']}
        />
      )}

      <KategorieDialog
        open={kategorieDialogOpen}
        onClose={() => setKategorieDialogOpen(false)}
        onSubmit={async (fields) => { await LivingAppsService.createKategorieEntry(fields); fetchAll(); }}
        enablePhotoScan={AI_PHOTO_SCAN['Kategorie']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Kategorie']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eintrag löschen"
        description={`"${deleteTarget?.fields.vorname ?? ''} ${deleteTarget?.fields.nachname ?? ''}".trim() || 'Dieser Eintrag'} wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await LivingAppsService.deleteFeldtypenUebersichtEntry(deleteTarget.record_id);
          fetchAll();
          setDeleteTarget(null);
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function RecordCard({
  record,
  kategorieMap,
  isSelected,
  onClick,
  onEdit,
  onDelete,
}: {
  record: EnrichedFeldtypenUebersicht;
  kategorieMap: Map<string, Kategorie>;
  isSelected: boolean;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const f = record.fields;
  const fullName = [f.vorname, f.nachname].filter(Boolean).join(' ') || '(Kein Name)';
  const initials = [f.vorname?.[0], f.nachname?.[0]].filter(Boolean).join('').toUpperCase() || '?';

  // Resolve multi-kategorie names
  const multiKatNames: string[] = [];
  if (Array.isArray(f.mehrfachkategorieauswahl)) {
    for (const url of f.mehrfachkategorieauswahl) {
      const id = extractRecordId(url);
      if (id) {
        const k = kategorieMap.get(id);
        if (k?.fields.kategorie_name) multiKatNames.push(k.fields.kategorie_name);
      }
    }
  }

  return (
    <div
      onClick={onClick}
      className={`group relative rounded-2xl border bg-card overflow-hidden cursor-pointer transition-all hover:shadow-md ${
        isSelected ? 'ring-2 ring-primary shadow-md' : 'hover:border-primary/30'
      }`}
    >
      {/* Avatar strip */}
      <div className="flex items-start gap-3 p-4 pb-3">
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          {f.datei_hochladen ? (
            <img src={f.datei_hochladen} alt={fullName} className="w-full h-full object-cover rounded-xl" onError={e => { (e.target as HTMLImageElement).style.display='none'; }} />
          ) : (
            <span className="text-sm font-bold text-primary">{initials}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground truncate">{fullName}</p>
          {f.email_adresse && (
            <p className="text-xs text-muted-foreground truncate mt-0.5">{f.email_adresse}</p>
          )}
          {!f.email_adresse && f.telefonnummer && (
            <p className="text-xs text-muted-foreground truncate mt-0.5">{f.telefonnummer}</p>
          )}
        </div>
        {/* Actions */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" onClick={e => e.stopPropagation()}>
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <Pencil size={13} className="text-muted-foreground" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
          >
            <Trash2 size={13} className="text-destructive/70" />
          </button>
        </div>
      </div>

      {/* Fields preview */}
      <div className="px-4 pb-4 space-y-1.5">
        {f.telefonnummer && f.email_adresse && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Phone size={11} className="shrink-0" />
            <span className="truncate">{f.telefonnummer}</span>
          </div>
        )}
        {f.webseite && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Globe size={11} className="shrink-0" />
            <span className="truncate">{f.webseite.replace(/^https?:\/\//, '')}</span>
          </div>
        )}
        {f.standort?.info && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin size={11} className="shrink-0" />
            <span className="truncate">{f.standort.info}</span>
          </div>
        )}
        {f.datum && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar size={11} className="shrink-0" />
            <span>{formatDate(f.datum)}</span>
          </div>
        )}
        {f.zahl != null && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Hash size={11} className="shrink-0" />
            <span>{f.zahl}</span>
          </div>
        )}
        {f.ja_nein != null && (
          <div className="flex items-center gap-1.5 text-xs">
            <CheckSquare size={11} className={`shrink-0 ${f.ja_nein ? 'text-primary' : 'text-muted-foreground'}`} />
            <span className={f.ja_nein ? 'text-primary font-medium' : 'text-muted-foreground'}>
              Ja/Nein: {f.ja_nein ? 'Ja' : 'Nein'}
            </span>
          </div>
        )}
        {f.mehrzeiliger_text && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{f.mehrzeiliger_text}</p>
        )}

        {/* Category tags */}
        {(record.kategorieauswahlName || multiKatNames.length > 0) && (
          <div className="flex flex-wrap gap-1 pt-1">
            {record.kategorieauswahlName && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                <Tag size={9} />
                {record.kategorieauswahlName}
              </span>
            )}
            {multiKatNames.map((name, i) => (
              <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-xs font-medium">
                <Tag size={9} />
                {name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DetailPanel({
  record,
  kategorieMap,
  onClose,
  onEdit,
  onDelete,
}: {
  record: EnrichedFeldtypenUebersicht;
  kategorieMap: Map<string, Kategorie>;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const f = record.fields;
  const fullName = [f.vorname, f.nachname].filter(Boolean).join(' ') || '(Kein Name)';
  const initials = [f.vorname?.[0], f.nachname?.[0]].filter(Boolean).join('').toUpperCase() || '?';

  const multiKatNames: string[] = [];
  if (Array.isArray(f.mehrfachkategorieauswahl)) {
    for (const url of f.mehrfachkategorieauswahl) {
      const id = extractRecordId(url);
      if (id) {
        const k = kategorieMap.get(id);
        if (k?.fields.kategorie_name) multiKatNames.push(k.fields.kategorie_name);
      }
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 sm:static sm:inset-auto sm:z-auto">
      <div className="rounded-t-3xl sm:rounded-2xl border bg-card shadow-2xl sm:shadow-md p-6 max-h-[70vh] sm:max-h-none overflow-y-auto">
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
              {f.datei_hochladen ? (
                <img src={f.datei_hochladen} alt={fullName} className="w-full h-full object-cover rounded-2xl" onError={e => { (e.target as HTMLImageElement).style.display='none'; }} />
              ) : (
                <span className="text-lg font-bold text-primary">{initials}</span>
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">{fullName}</h2>
              {f.email_adresse && <p className="text-sm text-muted-foreground">{f.email_adresse}</p>}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onEdit}><Pencil size={14} className="mr-1.5" />Bearbeiten</Button>
            <Button variant="ghost" size="icon" onClick={onClose}><X size={16} /></Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {f.telefonnummer && (
            <DetailField icon={<Phone size={14} />} label="Telefon" value={f.telefonnummer} />
          )}
          {f.webseite && (
            <DetailField icon={<Globe size={14} />} label="Webseite" value={
              <a href={f.webseite} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate">{f.webseite}</a>
            } />
          )}
          {f.datum && (
            <DetailField icon={<Calendar size={14} />} label="Datum" value={formatDate(f.datum)} />
          )}
          {f.datum_und_uhrzeit && (
            <DetailField icon={<CalendarClock size={14} />} label="Datum & Uhrzeit" value={formatDate(f.datum_und_uhrzeit)} />
          )}
          {f.zahl != null && (
            <DetailField icon={<Hash size={14} />} label="Zahl" value={String(f.zahl)} />
          )}
          {f.ja_nein != null && (
            <DetailField icon={<CheckSquare size={14} />} label="Ja/Nein" value={f.ja_nein ? 'Ja' : 'Nein'} />
          )}
          {f.standort && (
            <DetailField icon={<MapPin size={14} />} label="Standort" value={f.standort.info ?? `${f.standort.lat?.toFixed(4)}, ${f.standort.long?.toFixed(4)}`} />
          )}
          {f.mehrzeiliger_text && (
            <div className="sm:col-span-2">
              <DetailField icon={<FileText size={14} />} label="Mehrzeiliger Text" value={<p className="whitespace-pre-wrap text-sm">{f.mehrzeiliger_text}</p>} />
            </div>
          )}
          {(record.kategorieauswahlName || multiKatNames.length > 0) && (
            <div className="sm:col-span-2">
              <DetailField icon={<Tag size={14} />} label="Kategorien" value={
                <div className="flex flex-wrap gap-1.5">
                  {record.kategorieauswahlName && (
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">{record.kategorieauswahlName}</span>
                  )}
                  {multiKatNames.map((n, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-xs font-medium">{n}</span>
                  ))}
                </div>
              } />
            </div>
          )}
          {f.datei_hochladen && (
            <div className="sm:col-span-2">
              <DetailField icon={<FileText size={14} />} label="Datei" value={
                <a href={f.datei_hochladen} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm">Datei öffnen</a>
              } />
            </div>
          )}
        </div>

        <div className="mt-5 pt-4 border-t flex justify-end">
          <Button variant="destructive" size="sm" onClick={onDelete}>
            <Trash2 size={14} className="mr-1.5" />Löschen
          </Button>
        </div>
      </div>
    </div>
  );
}

function DetailField({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2.5 p-3 rounded-xl bg-muted/40">
      <div className="text-muted-foreground mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground font-medium mb-0.5">{label}</p>
        <div className="text-sm text-foreground">{value}</div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
