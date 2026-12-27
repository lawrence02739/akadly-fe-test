import { useState } from 'react';
import { Play, Video, Clock, X } from 'lucide-react';
import { useRecordingPlayback, useStudentRecordings } from './hooks';
import type { StudentRecordingItem } from './types';

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '—';
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
}

export function StudentRecordingsPage() {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<StudentRecordingItem | null>(null);
  const limit = 12;

  const { data, isLoading, isError } = useStudentRecordings(page, limit);
  const playback = useRecordingPlayback(selected?.id ?? null);

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Class Recordings
          </h1>
          <p className="text-sm text-slate-500">
            Watch recorded live sessions from your enrolled batches.
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to load recordings. Please try again.
        </div>
      )}

      {!isLoading && !isError && items.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 py-16 text-center">
          <Video className="mb-3 h-10 w-10 text-slate-400" />
          <p className="text-base font-medium text-slate-700">
            No recordings available yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Recordings will appear here once your live classes finish
            processing.
          </p>
        </div>
      )}

      {!isLoading && !isError && items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                    <span className="truncate font-medium text-emerald-700">
                      {rec.courseTitle || 'Course'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDuration(rec.durationSeconds)}
                    </span>
                  </div>
                  <h3 className="line-clamp-2 text-base font-semibold text-slate-900">
                    {rec.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {rec.instructorName ? `${rec.instructorName} · ` : ''}
                    {rec.batchName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelected(rec)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  <Play className="h-4 w-4" />
                  Watch Recording
                </button>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  {selected.title}
                </h2>
                <p className="text-xs text-slate-500">{selected.courseTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              {playback.isLoading && (
                <div className="flex h-full items-center justify-center text-sm text-white/80">
                  Loading player...
                </div>
              )}
              {playback.isError && (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-red-300">
                  <span>Failed to load playback URL.</span>
                  <button
                    type="button"
                    onClick={() => void playback.refetch()}
                    className="rounded bg-white/10 px-3 py-1 text-white"
                  >
                    Retry
                  </button>
                </div>
              )}
              {playback.data?.url && (
                <iframe
                  src={playback.data.url}
                  title={selected.title}
                  className="h-full w-full border-0"
                  allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
