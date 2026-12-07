import { Activity, Camera, Check, Download, FileText, Folder, Search, Wallet } from 'lucide-react';
import { isUploadedAssetUrl } from '../../lib/softwareValidation';

interface AppScreenshotPreviewProps {
  screenshotId: string;
}

/**
 * Translucent macOS desktop & iOS/Android mobile application previews with crisp English + Khmer UI,
 * plus full support for uploaded software preview screenshots.
 */
export function AppScreenshotPreview({ screenshotId }: AppScreenshotPreviewProps) {
  if (isUploadedAssetUrl(screenshotId)) {
    return (
      <div className="w-full overflow-hidden rounded-[18px] border border-[color:var(--line)] bg-[color:var(--surface-soft)] shadow-md">
        <img
          src={screenshotId}
          alt="Application preview"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="aspect-video w-full object-cover"
        />
      </div>
    );
  }

  if (screenshotId === 'mobile-camera-studio') {
    return (
      <div className="w-full overflow-hidden rounded-[22px] border border-black/15 bg-[#151B2E]/92 backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/8 px-4 py-2">
          <span className="text-[11px] font-semibold tabular-nums text-white/75">9:41</span>
          <span className="h-3.5 w-16 rounded-full bg-black/80" />
          <Camera className="h-3.5 w-3.5 text-amber-300" />
        </div>
        <div className="p-4">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500/35 via-rose-500/30 to-indigo-900/60 p-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-white/90">
              <span>HDR · 48MP</span>
              <span className="tabular-nums">RAW</span>
            </div>
            <div className="my-5 flex items-center justify-center">
              <div className="grid h-16 w-16 place-items-center rounded-full border-2 border-amber-300/75 bg-white/10">
                <div className="h-3 w-3 rounded-full bg-amber-300" />
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-white/75">
              <span>Angkor Warm</span>
              <span className="tabular-nums">f/1.78 · 1/120s</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screenshotId === 'mobile-khmer-notes') {
    return (
      <div className="w-full overflow-hidden rounded-[22px] border border-black/15 bg-[#151B2E]/92 backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/8 px-4 py-2">
          <span className="text-[11px] font-semibold tabular-nums text-white/75">9:41</span>
          <span className="h-3.5 w-16 rounded-full bg-black/80" />
          <FileText className="h-3.5 w-3.5 text-sky-300" />
        </div>
        <div className="space-y-2.5 p-4 text-xs">
          <div className="rounded-xl border border-white/10 bg-white/8 p-3">
            <p className="font-bold text-white">កំណត់ត្រាប្រចាំថ្ងៃ · Daily Tasks</p>
            <p className="mt-1 text-[11px] text-white/65">
              រៀបចំផែនការការងារប្រចាំសប្ដាហ៍ និងកត់ត្រាដោយសំឡេង។
            </p>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-white/75">
            <span>Voice Memo #04</span>
            <span className="tabular-nums text-sky-300">01:24</span>
          </div>
        </div>
      </div>
    );
  }

  if (screenshotId === 'mobile-finance-dashboard') {
    return (
      <div className="w-full overflow-hidden rounded-[22px] border border-black/15 bg-[#151B2E]/92 backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/8 px-4 py-2">
          <span className="text-[11px] font-semibold tabular-nums text-white/75">9:41</span>
          <span className="h-3.5 w-16 rounded-full bg-black/80" />
          <Wallet className="h-3.5 w-3.5 text-emerald-300" />
        </div>
        <div className="space-y-3 p-4">
          <div className="rounded-xl bg-gradient-to-r from-emerald-500/25 to-teal-500/15 p-3">
            <p className="text-[11px] text-white/65">សមតុល្យខែនេះ (Monthly Balance)</p>
            <p className="mt-1 text-lg font-extrabold text-white tabular-nums">$1,240.00</p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg bg-white/6 p-2">
              <span className="text-white/60">ចំណូល</span>
              <b className="mt-0.5 block text-emerald-300 tabular-nums">+$1,850</b>
            </div>
            <div className="rounded-lg bg-white/6 p-2">
              <span className="text-white/60">ចំណាយ</span>
              <b className="mt-0.5 block text-rose-300 tabular-nums">-$610</b>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screenshotId === 'mobile-health-pulse') {
    return (
      <div className="w-full overflow-hidden rounded-[22px] border border-black/15 bg-[#151B2E]/92 backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/8 px-4 py-2">
          <span className="text-[11px] font-semibold tabular-nums text-white/75">9:41</span>
          <span className="h-3.5 w-16 rounded-full bg-black/80" />
          <Activity className="h-3.5 w-3.5 text-rose-300" />
        </div>
        <div className="grid grid-cols-2 gap-2.5 p-4 text-xs">
          <div className="rounded-xl border border-white/10 bg-white/6 p-3">
            <p className="text-[11px] text-white/60">ជំហានដើរ (Steps)</p>
            <p className="mt-1 text-base font-extrabold text-white tabular-nums">8,420</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/6 p-3">
            <p className="text-[11px] text-white/60">ចង្វាក់បេះដូង</p>
            <p className="mt-1 text-base font-extrabold text-rose-300 tabular-nums">72 BPM</p>
          </div>
        </div>
      </div>
    );
  }

  if (screenshotId === 'kh-office-main') {
    return (
      <div className="w-full overflow-hidden rounded-[18px] border border-black/15 bg-[#151B2E]/92 backdrop-blur-xl shadow-lg">
        {/* macOS Window Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-white/8 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </div>
          <span className="truncate px-2 text-xs font-medium text-white/75">
            KH Office Editor — របាយការណ៍ប្រចាំខែ.khdoc
          </span>
          <span className="text-[11px] font-medium text-emerald-300">Saved</span>
        </div>
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-white/4 px-4 py-2 text-xs text-white/75">
          <span className="rounded-md bg-emerald-400/20 px-2.5 py-0.5 font-semibold text-emerald-200">
            Noto Sans Khmer
          </span>
          <span className="rounded-md bg-white/10 px-2 py-0.5 font-medium">12 pt</span>
          <span className="font-bold">B</span>
          <span className="italic">I</span>
          <span className="underline">U</span>
          <span className="ml-auto text-[11px] text-white/55">Export PDF</span>
        </div>
        {/* Document Canvas */}
        <div className="p-4 sm:p-6">
          <div className="mx-auto max-w-md rounded-xl border border-white/12 bg-white/95 p-5 text-[#1E293B] shadow-md">
            <p className="text-sm font-bold text-[#0F172A] sm:text-base">
              សៀវភៅកំណត់ត្រាការងារ — Monthly Notes
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#475569]">
              កម្មវិធីសរសេរឯកសារស្រាល និងងាយស្រួលប្រើសម្រាប់ភាសាខ្មែរ និងអង់គ្លេស។ Clean Khmer Unicode shaping paired with balanced English spacing.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-lg bg-emerald-50 p-2.5">
                <p className="text-[11px] font-semibold text-emerald-700">Khmer Wrapping</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Smart line breaks</p>
              </div>
              <div className="rounded-lg bg-sky-50 p-2.5">
                <p className="text-[11px] font-semibold text-sky-700">Offline First</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Instant startup</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screenshotId === 'kh-office-export') {
    return (
      <div className="w-full overflow-hidden rounded-[18px] border border-black/15 bg-[#151B2E]/92 backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/8 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </div>
          <span className="text-xs font-medium text-white/75">Print &amp; PDF Export</span>
          <Download className="h-3.5 w-3.5 text-emerald-300" />
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
          <div className="flex flex-col justify-between rounded-xl border border-white/12 bg-white/8 p-4">
            <div className="space-y-2">
              <div className="h-2.5 w-24 rounded-full bg-emerald-400/70" />
              <div className="h-2 w-full rounded-full bg-white/20" />
              <div className="h-2 w-5/6 rounded-full bg-white/20" />
              <div className="h-2 w-4/6 rounded-full bg-white/20" />
            </div>
            <p className="mt-4 text-[11px] text-white/60">A4 · 300 DPI · Embedded Fonts</p>
          </div>
          <div className="flex flex-col justify-center gap-2.5 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-white/12 bg-white/6 px-3 py-2">
              <span className="text-white/60">Paper Size</span>
              <span className="font-semibold text-white">A4 Portrait</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/12 bg-white/6 px-3 py-2">
              <span className="text-white/60">Font Subsetting</span>
              <span className="font-semibold text-emerald-300">Enabled</span>
            </div>
            <div className="rounded-lg bg-[#2563EB] px-3 py-2 text-center font-semibold text-white">
              Export PDF Document
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screenshotId === 'rv-downloader-queue') {
    return (
      <div className="w-full overflow-hidden rounded-[18px] border border-black/15 bg-[#151B2E]/92 backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/8 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </div>
          <span className="text-xs font-medium text-white/75">RV PDF Downloader — Active Queue</span>
          <Download className="h-3.5 w-3.5 text-sky-300" />
        </div>
        <div className="space-y-2.5 p-4 sm:p-5">
          {[
            { name: 'Annual_Report_2026.pdf', size: '4.2 MB', pct: 100, done: true },
            { name: 'Design_Handbook_v3.pdf', size: '11.8 MB', pct: 74, done: false },
            { name: 'Course_Syllabus_KH.pdf', size: '2.1 MB', pct: 100, done: true },
          ].map((file) => (
            <div
              key={file.name}
              className="rounded-xl border border-white/12 bg-white/6 p-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-semibold text-white">
                  <FileText className="h-3.5 w-3.5 text-sky-300" />
                  {file.name}
                </span>
                <span className="tabular-nums text-white/60">{file.size}</span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500"
                    style={{ width: `${file.pct}%` }}
                  />
                </div>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-sky-200 tabular-nums">
                  {file.done ? <Check className="h-3 w-3 text-emerald-300" /> : null}
                  {file.pct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (screenshotId === 'rv-downloader-rules') {
    return (
      <div className="w-full overflow-hidden rounded-[18px] border border-black/15 bg-[#151B2E]/92 backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/8 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </div>
          <span className="text-xs font-medium text-white/75">Folder &amp; Naming Rules</span>
          <Folder className="h-3.5 w-3.5 text-sky-300" />
        </div>
        <div className="space-y-3 p-5 text-xs">
          <div className="rounded-xl border border-white/12 bg-white/6 p-3.5">
            <p className="font-semibold text-white">Output Folder</p>
            <p className="mt-1 font-mono text-[11px] text-white/65">
              ~/Documents/Library/PDFs/2026
            </p>
          </div>
          <div className="rounded-xl border border-white/12 bg-white/6 p-3.5">
            <p className="font-semibold text-white">Auto-Rename Pattern</p>
            <p className="mt-1 font-mono text-[11px] text-sky-300">
              {'{YYYY-MM-DD}_{clean_title}.pdf'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (screenshotId === 'rv-view-reader') {
    return (
      <div className="w-full overflow-hidden rounded-[18px] border border-black/15 bg-[#151B2E]/92 backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/8 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </div>
          <span className="text-xs font-medium text-white/75">RV PDF View — Reading Workspace</span>
          <Search className="h-3.5 w-3.5 text-rose-300" />
        </div>
        <div className="grid grid-cols-12">
          <div className="col-span-3 space-y-2 border-r border-white/10 bg-white/4 p-3">
            {[1, 2, 3].map((page) => (
              <div
                key={page}
                className={`rounded-lg border p-2 text-center text-[11px] font-semibold tabular-nums ${
                  page === 1
                    ? 'border-rose-400/60 bg-rose-500/20 text-white'
                    : 'border-white/10 bg-white/5 text-white/55'
                }`}
              >
                Page {page}
              </div>
            ))}
          </div>
          <div className="col-span-9 p-4 sm:p-5">
            <div className="rounded-xl border border-white/12 bg-white/95 p-4 text-[#1E293B]">
              <p className="text-sm font-bold text-[#0F172A]">Chapter 1 — Crisp PDF Rendering</p>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                Instant page turns, smooth retina zoom, and clean tabbed navigation engineered for daily PDF reading on macOS and Windows.
              </p>
              <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                <span>Zoom 125%</span>
                <span>Page 1 of 48</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-[18px] border border-black/15 bg-[#151B2E]/92 backdrop-blur-xl shadow-lg">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/8 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </div>
        <span className="text-xs font-medium text-white/75">Tabbed Reading Workspace</span>
        <span className="text-[11px] text-white/55">3 tabs</span>
      </div>
      <div className="flex gap-2 border-b border-white/10 bg-white/4 px-4 py-2 text-xs">
        <span className="rounded-lg bg-rose-500/25 px-3 py-1 font-semibold text-rose-100">
          Guide.pdf
        </span>
        <span className="rounded-lg bg-white/8 px-3 py-1 text-white/60">
          Invoice_04.pdf
        </span>
        <span className="rounded-lg bg-white/8 px-3 py-1 text-white/60">
          Notes.pdf
        </span>
      </div>
      <div className="p-5 text-xs text-white/75">
        Switch smoothly between multiple PDF documents without cluttering your desktop taskbar.
      </div>
    </div>
  );
}
