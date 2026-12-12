import { useState, useRef, useCallback } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Download,
  RotateCcw,
  Crop,
  Gauge,
  FileCheck,
  Lock,
  Info,
} from 'lucide-react';

const PRESET_SIZES = [
  { label: 'Passport Photo (600×600)', w: 600, h: 600 },
  { label: 'NIN Photo (512×512)', w: 512, h: 512 },
  { label: 'Custom (max 800px)', w: 800, h: 800 },
];

const SIZE_LIMITS = [
  { label: 'Under 200KB', bytes: 200 * 1024 },
  { label: 'Under 500KB', bytes: 500 * 1024 },
  { label: 'Under 1MB', bytes: 1024 * 1024 },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ToolsPage() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState(0);
  const [originalName, setOriginalName] = useState('');
  const [compressedImage, setCompressedImage] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState(0);
  const [targetSize, setTargetSize] = useState(SIZE_LIMITS[0]);
  const [presetIdx, setPresetIdx] = useState(0);
  const [quality, setQuality] = useState(0.8);
  const [processing, setProcessing] = useState(false);
  const [fileName, setFileName] = useState('compressed-image.jpg');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;

    setOriginalName(file.name);
    setOriginalSize(file.size);
    const reader = new FileReader();
    reader.onload = () => {
      setOriginalImage(reader.result as string);
      setCompressedImage(null);
      setCompressedSize(0);
    };
    reader.readAsDataURL(file);
  }, []);

  const compress = useCallback(async () => {
    if (!originalImage) return;
    setProcessing(true);

    try {
      const img = new Image();
      img.src = originalImage;
      await img.decode();

      const preset = PRESET_SIZES[presetIdx];
      const maxDim = Math.max(preset.w, preset.h);
      let w = img.width;
      let h = img.height;

      if (w > maxDim || h > maxDim) {
        const ratio = Math.min(maxDim / w, maxDim / h);
        w = Math.round(w * ratio);
        h = Math.round(h * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);

      let q = quality;
      let result = canvas.toDataURL('image/jpeg', q);
      let blob = await (await fetch(result)).blob();

      while (blob.size > targetSize.bytes && q > 0.1) {
        q -= 0.1;
        result = canvas.toDataURL('image/jpeg', q);
        blob = await (await fetch(result)).blob();
      }

      setCompressedImage(result);
      setCompressedSize(blob.size);
      setQuality(q);
      setFileName(`compressed-${originalName.replace(/\.[^/.]+$/, '')}.jpg`);
    } catch {
      // ignore
    } finally {
      setProcessing(false);
    }
  }, [originalImage, presetIdx, quality, targetSize, originalName]);

  const reset = () => {
    setOriginalImage(null);
    setCompressedImage(null);
    setOriginalSize(0);
    setCompressedSize(0);
    setOriginalName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const reduction = originalSize > 0 ? Math.round((1 - compressedSize / originalSize) * 100) : 0;

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-800 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <h1 className="text-2xl md:text-4xl font-bold font-display mb-3">Citizen Tools</h1>
          <p className="text-sm md:text-base text-primary-100 max-w-2xl leading-relaxed">
            Lightweight utilities to help you prepare documents for government portals.
            Everything runs in your browser — nothing is uploaded to any server.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Privacy banner */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-success-50 border border-success-200">
          <Lock className="w-5 h-5 text-success-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-success-800">100% Private & Local</p>
            <p className="text-xs text-success-600 mt-0.5">
              Your images never leave your device. All compression happens in your browser using HTML Canvas.
            </p>
          </div>
        </div>

        {/* Image Compressor */}
        <div className="bg-white rounded-2xl border border-secondary-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-secondary-100">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                <Gauge className="w-5 h-5 text-primary-700" />
              </div>
              <div>
                <h2 className="text-base font-bold text-secondary-900 font-display">Image Compressor & Resizer</h2>
                <p className="text-xs text-secondary-400">Resize passport photos and ID scans under the size limit</p>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-5">
            {/* Upload zone */}
            {!originalImage ? (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-secondary-200 rounded-2xl py-12 hover:border-primary-400 hover:bg-primary-50/50 transition-all no-tap group"
              >
                <Upload className="w-10 h-10 text-secondary-300 group-hover:text-primary-500 mx-auto mb-3" />
                <p className="text-sm font-medium text-secondary-600">Click to upload an image</p>
                <p className="text-xs text-secondary-400 mt-1">JPG, PNG, or WebP — processed locally</p>
              </button>
            ) : (
              <>
                {/* Original preview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <ImageIcon className="w-4 h-4 text-secondary-400" />
                      <span className="text-xs font-semibold text-secondary-500">Original</span>
                    </div>
                    <div className="aspect-square rounded-xl overflow-hidden bg-secondary-50 border border-secondary-100">
                      <img src={originalImage} alt="Original" className="w-full h-full object-contain" />
                    </div>
                    <p className="text-xs text-secondary-400 mt-2">
                      {originalName} — {formatBytes(originalSize)}
                    </p>
                  </div>

                  {compressedImage && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <FileCheck className="w-4 h-4 text-success-500" />
                        <span className="text-xs font-semibold text-success-600">Compressed</span>
                        {reduction > 0 && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-success-100 text-success-700 font-medium">
                            {reduction}% smaller
                          </span>
                        )}
                      </div>
                      <div className="aspect-square rounded-xl overflow-hidden bg-secondary-50 border border-success-200">
                        <img src={compressedImage} alt="Compressed" className="w-full h-full object-contain" />
                      </div>
                      <p className="text-xs text-success-600 mt-2">
                        {formatBytes(compressedSize)} {compressedSize <= targetSize.bytes && '✓ Within limit'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Preset size */}
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-secondary-400 mb-2 block">
                      <Crop className="w-3 h-3 inline mr-1" />
                      Target Dimensions
                    </label>
                    <select
                      value={presetIdx}
                      onChange={(e) => setPresetIdx(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-secondary-50 border border-secondary-200 text-sm focus:ring-2 focus:ring-primary-300 outline-none"
                    >
                      {PRESET_SIZES.map((p, i) => (
                        <option key={i} value={i}>{p.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Size limit */}
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-secondary-400 mb-2 block">
                      <Gauge className="w-3 h-3 inline mr-1" />
                      File Size Limit
                    </label>
                    <select
                      value={SIZE_LIMITS.indexOf(targetSize)}
                      onChange={(e) => setTargetSize(SIZE_LIMITS[Number(e.target.value)])}
                      className="w-full px-3 py-2.5 rounded-xl bg-secondary-50 border border-secondary-200 text-sm focus:ring-2 focus:ring-primary-300 outline-none"
                    >
                      {SIZE_LIMITS.map((s, i) => (
                        <option key={i} value={i}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  {!compressedImage ? (
                    <button
                      onClick={compress}
                      disabled={processing}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 transition-all no-tap disabled:opacity-50"
                    >
                      {processing ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Compressing...
                        </>
                      ) : (
                        <>
                          <Gauge className="w-4 h-4" />
                          Compress Now
                        </>
                      )}
                    </button>
                  ) : (
                    <a
                      href={compressedImage}
                      download={fileName}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-success-600 text-white text-sm font-medium hover:bg-success-700 transition-all no-tap"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </a>
                  )}
                  <button
                    onClick={reset}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary-100 text-secondary-600 text-sm font-medium hover:bg-secondary-200 transition-all no-tap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Start Over
                  </button>
                </div>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Fee Estimator */}
        <div className="bg-white rounded-2xl border border-secondary-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-secondary-100">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-accent-50 flex items-center justify-center">
                <Info className="w-5 h-5 text-accent-700" />
              </div>
              <div>
                <h2 className="text-base font-bold text-secondary-900 font-display">Official Fee Reference</h2>
                <p className="text-xs text-secondary-400">Common government service fees at a glance</p>
              </div>
            </div>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { service: 'NIN Enrollment (new)', fee: 'Free', note: 'At any NIMC centre' },
                { service: 'NIN Modification', fee: '₦500', note: 'Online self-service' },
                { service: 'Passport (32-page)', fee: '₦26,000', note: '5-year validity' },
                { service: 'Passport (64-page)', fee: '₦37,000', note: '5-year validity' },
                { service: 'CAC Business Name', fee: '₦5,500', note: 'Online self-service' },
                { service: 'CAC LLC (Private)', fee: '₦15,000+', note: 'Online self-service' },
                { service: 'WAEC Digital Certificate', fee: '₦7,500', note: 'Per certificate' },
                { service: 'FRSC Driver\'s Licence', fee: '₦6,350 – ₦15,000', note: '3 or 5 years' },
                { service: 'FHC e-Affidavit', fee: '₦1,500', note: 'Online' },
                { service: 'NELFUND Student Loan', fee: '₦0', note: 'Interest-free' },
              ].map((item) => (
                <div key={item.service} className="flex items-center justify-between p-3 rounded-xl bg-secondary-50">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-secondary-800 truncate">{item.service}</p>
                    <p className="text-[11px] text-secondary-400">{item.note}</p>
                  </div>
                  <span className="text-sm font-bold text-primary-700 flex-shrink-0 ml-2">{item.fee}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-secondary-400 mt-4">
              Fees are estimates as of 2026 and may change. Always confirm on the official portal before payment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
