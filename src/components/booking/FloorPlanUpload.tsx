import { useRef, useState, type DragEvent } from "react";
import { FileText, ImageIcon, RotateCcw, Trash2, UploadCloud, X } from "lucide-react";
import { api, uploadDocument, type BookingSummary } from "../../lib/booking/api";
import { ACCEPT_ATTR, MAX_UPLOAD_MB, formatBytes, validateFile } from "../../lib/booking/validation";

type Props = {
  reference: string;
  token: string;
  required: boolean;
  documents: BookingSummary["documents"];
  onChange: (b: BookingSummary) => void;
  onBusyChange: (busy: boolean) => void;
  /** General consultations name their own document (e.g. "Floor plan or property document"). Default: floor plan. */
  label?: string;
};

export function FloorPlanUpload({ reference, token, required, documents, onChange, onBusyChange, label }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const abort = useRef<AbortController | null>(null);
  const [progress, setProgress] = useState<{ name: string; size: number; fraction: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const current = documents[0];

  const start = async (file: File) => {
    setError(null);
    const invalid = validateFile(file);
    if (invalid) {
      setError(invalid);
      return;
    }
    abort.current = new AbortController();
    setProgress({ name: file.name, size: file.size, fraction: 0 });
    onBusyChange(true);
    try {
      const b = await uploadDocument(reference, token, file, (fraction) => setProgress((p) => p && { ...p, fraction }), abort.current.signal);
      onChange(b);
    } catch (e) {
      const err = e as Error & { code?: string };
      if (err.code !== "ABORTED") setError(err.message);
    } finally {
      setProgress(null);
      onBusyChange(false);
      if (input.current) input.current.value = "";
    }
  };

  const remove = async () => {
    if (!current) return;
    setError(null);
    onBusyChange(true);
    try {
      onChange(await api.removeDocument(reference, token, current.id));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      onBusyChange(false);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files?.[0];
    if (f) void start(f);
  };

  const Icon = current?.mimeType === "application/pdf" ? FileText : ImageIcon;

  return (
    <div>
      <input
        ref={input}
        id="floor-plan"
        type="file"
        accept={ACCEPT_ATTR}
        className="sr-only"
        aria-describedby="floor-plan-help floor-plan-err"
        onChange={(e) => e.target.files?.[0] && start(e.target.files[0])}
        disabled={!!progress}
      />

      {progress ? (
        <div className="border border-charcoal/15 bg-cream/60 p-6" role="status" aria-live="polite">
          <div className="flex items-center justify-between gap-4">
            <p className="min-w-0 truncate font-semibold">{progress.name}</p>
            <button type="button" onClick={() => abort.current?.abort()} className="t-label flex items-center gap-1 text-ink-muted hover:text-burgundy">
              <X aria-hidden className="size-3.5" /> Cancel
            </button>
          </div>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-charcoal/10">
            <div
              className="h-full rounded-full bg-saffron transition-[width] duration-200"
              style={{ width: `${Math.round(progress.fraction * 100)}%` }}
              role="progressbar"
              aria-label="Upload progress"
              aria-valuenow={Math.round(progress.fraction * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
          <p className="t-label mt-3 text-ink-muted">
            {progress.fraction < 1 ? `Uploading · ${Math.round(progress.fraction * 100)}% of ${formatBytes(progress.size)}` : "Checking file…"}
          </p>
        </div>
      ) : current ? (
        <div className="flex flex-wrap items-center gap-5 border border-saffron/60 bg-butter/50 p-6">
          <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ivory text-burgundy">
            <Icon className="size-5" strokeWidth={1.4} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{current.filename}</p>
            <p className="t-label mt-1 text-ink-muted">Uploaded securely · {formatBytes(current.sizeBytes)}</p>
          </div>
          <div className="flex gap-2">
            <label htmlFor="floor-plan" className="btn btn-ghost min-h-11 cursor-pointer px-4 text-ink">
              <RotateCcw aria-hidden className="size-4" strokeWidth={1.5} />
              <span>Replace</span>
            </label>
            <button type="button" onClick={remove} className="btn btn-ghost min-h-11 px-4 text-burgundy">
              <Trash2 aria-hidden className="size-4" strokeWidth={1.5} />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor="floor-plan"
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          className={`group flex cursor-pointer flex-col items-center justify-center gap-4 border border-dashed px-6 py-14 text-center transition-colors duration-500 ${
            drag ? "border-saffron bg-butter/60" : error ? "border-error/60 bg-ivory" : "border-charcoal/30 bg-cream/40 hover:border-saffron hover:bg-butter/40"
          }`}
        >
          <span aria-hidden className="flex size-14 items-center justify-center rounded-full border border-charcoal/15 bg-ivory text-terracotta transition-transform duration-500 group-hover:-translate-y-1">
            <UploadCloud className="size-6" strokeWidth={1.3} />
          </span>
          <span className="font-serif text-[1.6rem] leading-tight">
            Drop your {label ? label.toLowerCase() : "floor plan"} here, or <span className="link-u text-burgundy">browse</span>
          </span>
          <span className="t-label text-ink-muted">
            PDF · JPG · PNG · up to {MAX_UPLOAD_MB} MB {required ? "· required" : "· optional"}
          </span>
        </label>
      )}

      <p id="floor-plan-help" className="t-small mt-4 text-ink-muted">
        {label ? "Your file is" : "Your plan is"} stored privately and is only seen by the Vaastava team working on your consultation.
      </p>
      {error && (
        <p id="floor-plan-err" role="alert" className="mt-3 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
