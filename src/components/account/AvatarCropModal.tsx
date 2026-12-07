import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  FlipHorizontal2,
  Loader2,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ClayModal } from '../ui/ClayModal';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';

interface AvatarCropModalProps {
  open: boolean;
  imageSrc: string | null;
  onSelectNewFile: (file: File) => void;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
}

const STAGE_SIZE = 288;
const CROP_SIZE = 244;
const OUTPUT_SIZE = 512;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function AvatarCropModal({
  open,
  imageSrc,
  onSelectNewFile,
  onCancel,
  onConfirm,
}: AvatarCropModalProps) {
  const lang = useLanguageStore((state) => state.lang);
  const ps = getTranslations(lang).personalSpace;

  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(
    null
  );
  const [loadError, setLoadError] = useState(false);
  const [processing, setProcessing] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [flipX, setFlipX] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  // Active pointers for drag & 2-finger pinch zoom
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragOriginRef = useRef<{
    startX: number;
    startY: number;
    originOffsetX: number;
    originOffsetY: number;
  } | null>(null);
  const pinchOriginRef = useRef<{
    distance: number;
    startZoom: number;
  } | null>(null);

  // Reset editor state whenever a new image opens
  useEffect(() => {
    if (!open) return;
    setNaturalSize(null);
    setLoadError(false);
    setProcessing(false);
    setZoom(1);
    setRotation(0);
    setFlipX(false);
    setOffset({ x: 0, y: 0 });
    setDragging(false);
    pointersRef.current.clear();
    dragOriginRef.current = null;
    pinchOriginRef.current = null;
  }, [open, imageSrc]);

  const computeBaseScale = useCallback(
    (
      size: { w: number; h: number } | null,
      rot: 0 | 90 | 180 | 270
    ): number => {
      if (!size || size.w <= 0 || size.h <= 0) return 1;
      const rotW = rot % 180 === 0 ? size.w : size.h;
      const rotH = rot % 180 === 0 ? size.h : size.w;
      return Math.max(CROP_SIZE / rotW, CROP_SIZE / rotH);
    },
    []
  );

  const clampOffsetForState = useCallback(
    (
      nextX: number,
      nextY: number,
      nextZoom: number,
      nextRot: 0 | 90 | 180 | 270,
      size: { w: number; h: number } | null
    ) => {
      if (!size || size.w <= 0 || size.h <= 0) return { x: 0, y: 0 };
      const rotW = nextRot % 180 === 0 ? size.w : size.h;
      const rotH = nextRot % 180 === 0 ? size.h : size.w;
      const totalScale = computeBaseScale(size, nextRot) * nextZoom;
      const dispW = rotW * totalScale;
      const dispH = rotH * totalScale;
      const maxX = Math.max(0, (dispW - CROP_SIZE) / 2);
      const maxY = Math.max(0, (dispH - CROP_SIZE) / 2);
      return {
        x: clamp(nextX, -maxX, maxX),
        y: clamp(nextY, -maxY, maxY),
      };
    },
    [computeBaseScale]
  );

  const baseScale = useMemo(
    () => computeBaseScale(naturalSize, rotation),
    [computeBaseScale, naturalSize, rotation]
  );

  const totalScale = baseScale * zoom;

  const applyZoom = useCallback(
    (targetZoom: number) => {
      const clampedZoom = clamp(Number(targetZoom.toFixed(3)), MIN_ZOOM, MAX_ZOOM);
      setZoom(clampedZoom);
      setOffset((prev) =>
        clampOffsetForState(prev.x, prev.y, clampedZoom, rotation, naturalSize)
      );
    },
    [clampOffsetForState, naturalSize, rotation]
  );

  const handleRotate = () => {
    const nextRot = ((rotation + 90) % 360) as 0 | 90 | 180 | 270;
    setRotation(nextRot);
    setOffset((prev) =>
      clampOffsetForState(prev.x, prev.y, zoom, nextRot, naturalSize)
    );
  };

  const handleFlip = () => {
    setFlipX((prev) => !prev);
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setFlipX(false);
    setOffset({ x: 0, y: 0 });
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      onSelectNewFile(file);
    }
  };

  // Pointer drag & 2-finger pinch zoom
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!naturalSize || loadError || processing) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      setDragging(true);
      dragOriginRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        originOffsetX: offset.x,
        originOffsetY: offset.y,
      };
      pinchOriginRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchOriginRef.current = {
        distance: Math.max(dist, 1),
        startZoom: zoom,
      };
      dragOriginRef.current = null;
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchOriginRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const ratio = dist / pinchOriginRef.current.distance;
      applyZoom(pinchOriginRef.current.startZoom * ratio);
      return;
    }

    if (pointersRef.current.size === 1 && dragOriginRef.current) {
      const dx = e.clientX - dragOriginRef.current.startX;
      const dy = e.clientY - dragOriginRef.current.startY;
      setOffset(
        clampOffsetForState(
          dragOriginRef.current.originOffsetX + dx,
          dragOriginRef.current.originOffsetY + dy,
          zoom,
          rotation,
          naturalSize
        )
      );
    }
  };

  const handlePointerUpOrCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchOriginRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      dragOriginRef.current = null;
      setDragging(false);
    }
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (!naturalSize || loadError || processing) return;
    e.preventDefault();
    const delta = -e.deltaY * 0.0022;
    applyZoom(zoom + delta);
  };

  // Render exact circular crop area to 512x512 high-DPI File
  const handleConfirmCrop = async () => {
    const img = imgRef.current;
    if (!img || !naturalSize || loadError || processing) return;

    setProcessing(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('CANVAS_UNAVAILABLE');
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const outScale = OUTPUT_SIZE / CROP_SIZE;

      ctx.save();
      ctx.translate(OUTPUT_SIZE / 2, OUTPUT_SIZE / 2);
      ctx.translate(offset.x * outScale, offset.y * outScale);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipX ? -1 : 1, 1);

      const drawW = naturalSize.w * totalScale * outScale;
      const drawH = naturalSize.h * totalScale * outScale;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      const createBlob = (mime: string, quality?: number) =>
        new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), mime, quality)
        );

      // Prefer WebP for sharp, compact output; fall back to PNG
      let blob = await createBlob('image/webp', 0.92);
      let fileName = 'avatar.webp';
      let mimeType = 'image/webp';

      if (!blob || blob.type !== 'image/webp') {
        blob = await createBlob('image/png');
        fileName = 'avatar.png';
        mimeType = 'image/png';
      }

      if (!blob) {
        throw new Error('BLOB_FAILED');
      }

      const file = new File([blob], fileName, {
        type: mimeType,
        lastModified: Date.now(),
      });

      onConfirm(file);
    } catch {
      setLoadError(true);
      setProcessing(false);
    }
  };

  const hasAdjusted =
    zoom !== 1 || rotation !== 0 || flipX || offset.x !== 0 || offset.y !== 0;

  return (
    <ClayModal
      open={open}
      onClose={processing ? () => {} : onCancel}
      title={ps.avatar.cropTitle}
      maxWidthClass="max-w-[440px]"
    >
      <div className="space-y-5">
        {/* Interactive Circular Crop Stage */}
        <div className="flex flex-col items-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            onWheel={handleWheel}
            style={{ width: STAGE_SIZE, height: STAGE_SIZE }}
            className={`relative select-none overflow-hidden rounded-[22px] border border-[color:var(--line)] bg-[#0E101A] shadow-inner touch-none ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {imageSrc && !loadError && (
              <img
                ref={imgRef}
                src={imageSrc}
                alt="Crop preview"
                crossOrigin={
                  imageSrc.startsWith('blob:') || imageSrc.startsWith('data:')
                    ? undefined
                    : 'anonymous'
                }
                draggable={false}
                onLoad={(e) => {
                  const target = e.currentTarget;
                  if (target.naturalWidth > 0 && target.naturalHeight > 0) {
                    setNaturalSize({
                      w: target.naturalWidth,
                      h: target.naturalHeight,
                    });
                    setLoadError(false);
                  } else {
                    setLoadError(true);
                  }
                }}
                onError={() => setLoadError(true)}
                style={{
                  width: naturalSize ? naturalSize.w * totalScale : undefined,
                  height: naturalSize ? naturalSize.h * totalScale : undefined,
                  maxWidth: 'none',
                  maxHeight: 'none',
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) rotate(${rotation}deg) scaleX(${flipX ? -1 : 1})`,
                }}
                className="pointer-events-none absolute left-1/2 top-1/2 select-none"
              />
            )}

            {/* Loading spinner while image initializes */}
            {!naturalSize && !loadError && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2
                  className="h-5 w-5 animate-spin text-[#E9DFC8]"
                  aria-hidden="true"
                />
              </div>
            )}

            {/* Circular Mask & Metallic Hairline Ring */}
            {!loadError && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div
                  style={{
                    width: CROP_SIZE,
                    height: CROP_SIZE,
                    boxShadow: '0 0 0 999px rgba(8, 10, 18, 0.64)',
                  }}
                  className="relative rounded-full ring-2 ring-[#E9DFC8]/85"
                >
                  {/* Subtle rule-of-thirds alignment grid while dragging */}
                  <div
                    className={`absolute inset-0 overflow-hidden rounded-full transition-opacity duration-150 ${
                      dragging ? 'opacity-55' : 'opacity-0'
                    }`}
                  >
                    <div className="absolute inset-x-0 top-1/3 h-px bg-white/50" />
                    <div className="absolute inset-x-0 top-2/3 h-px bg-white/50" />
                    <div className="absolute inset-y-0 left-1/3 w-px bg-white/50" />
                    <div className="absolute inset-y-0 left-2/3 w-px bg-white/50" />
                  </div>
                </div>
              </div>
            )}

            {/* Load / CORS Error State */}
            {loadError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 p-6 text-center text-rose-200">
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
                <p className="text-xs leading-relaxed">{ps.avatar.cropLoadError}</p>
              </div>
            )}
          </div>

          {!loadError && (
            <p className="mt-2.5 text-[11px] text-[color:var(--mut)]">
              {ps.avatar.cropDragHint}
            </p>
          )}
        </div>

        {/* Zoom Slider + Transform Toolbar */}
        {!loadError && (
          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={processing || zoom <= MIN_ZOOM}
                onClick={() => applyZoom(zoom - 0.15)}
                aria-label={ps.avatar.cropZoomOut}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--tx)] transition hover:border-[color:var(--bronze)]/50 disabled:opacity-40 cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <input
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.01}
                value={zoom}
                disabled={processing || !naturalSize}
                onChange={(e) => applyZoom(parseFloat(e.target.value))}
                aria-label={ps.avatar.cropZoomIn}
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-[color:var(--line)] accent-[color:var(--bronze)]"
              />

              <button
                type="button"
                disabled={processing || zoom >= MAX_ZOOM}
                onClick={() => applyZoom(zoom + 0.15)}
                aria-label={ps.avatar.cropZoomIn}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--tx)] transition hover:border-[color:var(--bronze)]/50 disabled:opacity-40 cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <span className="w-10 text-right text-[11px] font-semibold tabular-nums text-[color:var(--mut)]">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={processing || !naturalSize}
                onClick={handleRotate}
                title={ps.avatar.cropRotate}
                className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] px-3 py-1.5 text-xs font-medium text-[color:var(--tx)] transition hover:border-[color:var(--bronze)]/50 hover:bg-[color:var(--surface)] disabled:opacity-45 cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ps.avatar.cropRotate}</span>
              </button>

              <button
                type="button"
                disabled={processing || !naturalSize}
                onClick={handleFlip}
                title={ps.avatar.cropFlip}
                className={`inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-medium transition disabled:opacity-45 cursor-pointer ${
                  flipX
                    ? 'border-[color:var(--bronze)]/55 bg-[color:var(--surface)] text-[color:var(--bronze)]'
                    : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--tx)] hover:border-[color:var(--bronze)]/50 hover:bg-[color:var(--surface)]'
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ps.avatar.cropFlip}</span>
              </button>

              {hasAdjusted && (
                <button
                  type="button"
                  disabled={processing}
                  onClick={handleReset}
                  title={ps.avatar.cropReset}
                  className="inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-medium text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] disabled:opacity-45 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{ps.avatar.cropReset}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[color:var(--line)] pt-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileInputChange}
            className="sr-only"
            aria-label={ps.avatar.cropChooseNew}
          />

          <button
            type="button"
            disabled={processing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-soft)] px-3.5 py-2 text-xs font-semibold text-[color:var(--tx)] transition hover:border-[color:var(--bronze)]/50 hover:bg-[color:var(--surface)] disabled:opacity-50 cursor-pointer"
          >
            <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{ps.avatar.cropChooseNew}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={processing}
              onClick={onCancel}
              className="inline-flex min-h-[38px] items-center whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] disabled:opacity-50 cursor-pointer"
            >
              {ps.dialogs.cancelBtn}
            </button>

            <button
              type="button"
              disabled={processing || !naturalSize || loadError}
              onClick={() => {
                void handleConfirmCrop();
              }}
              className="studio-btn-champagne inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {processing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {processing ? ps.avatar.cropApplying : ps.avatar.cropApply}
              </span>
            </button>
          </div>
        </div>
      </div>
    </ClayModal>
  );
}
