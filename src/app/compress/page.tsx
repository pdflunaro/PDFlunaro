
"use client";

import { useState } from "react";
import Link from "next/link";
import { PDFDocument } from "pdf-lib";

const MIN_QUALITY = 0.03;
const MAX_QUALITY = 0.95;
const MAX_ATTEMPTS = 10;
const ACCEPTABLE_GAP = 256;
const SCALES = [1.25, 1.15, 1.05, 1.00, 0.90];
type CompressionResult = {
  url: string;
  size: number;
  targetBytes: number;
};

function canvasToJpeg(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error("Could not create JPEG image."));
          return;
        }

        try {
          resolve(new Uint8Array(await blob.arrayBuffer()));
        } catch {
          reject(new Error("Could not read compressed image."));
        }
      },
      "image/jpeg",
      quality
    );
  });
}

export default function CompressPDF() {
  const [file, setFile] = useState<File | null>(null);
  const [target, setTarget] = useState("2");
  const [unit, setUnit] = useState("MB");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState("");
  const [result, setResult] =
    useState<CompressionResult | null>(null);

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024)
      return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function selectFile(selected?: File) {
    if (!selected) return;

    if (
      selected.type !== "application/pdf" &&
      !selected.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please select a PDF file.");
      return;
    }

    if (selected.size > 50 * 1024 * 1024) {
      setMessage("Please select a PDF smaller than 50 MB.");
      return;
    }

    if (result) URL.revokeObjectURL(result.url);

    setFile(selected);
    setResult(null);
    setMessage("");
    setProgress("");
  }

  async function createCompressedPDF(
    pdf: any,
    quality: number,
    scale: number
  ): Promise<Uint8Array> {
    const output = await PDFDocument.create();

    for (let i = 1; i <= pdf.numPages; i++) {
      setProgress(
        `Quality ${Math.round(quality * 100)}% — processing page ${i} of ${pdf.numPages}`
      );

      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas is unavailable.");
      }

      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);

      await page.render({
        canvas,
        canvasContext: context,
        viewport,
      }).promise;

      const jpegBytes = await canvasToJpeg(canvas, quality);
      const image = await output.embedJpg(jpegBytes);

      const pageWidth = viewport.width / scale;
      const pageHeight = viewport.height / scale;

      const outputPage = output.addPage([
        pageWidth,
        pageHeight,
      ]);

      outputPage.drawImage(image, {
        x: 0,
        y: 0,
        width: pageWidth,
        height: pageHeight,
      });

      canvas.width = 0;
      canvas.height = 0;
    }

    return await output.save({
      useObjectStreams: true,
    });
  }

  async function compressPDF() {
    if (!file) {
      setMessage("Please upload a PDF first.");
      return;
    }

    const number = Number(target);

    if (!Number.isFinite(number) || number <= 0) {
      setMessage("Enter a valid target size.");
      return;
    }

    const targetBytes =
      number * (unit === "MB" ? 1024 * 1024 : 1024);

    if (targetBytes >= file.size) {
      setMessage(
        "Choose a target smaller than your original PDF size."
      );
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setMessage("This tool supports PDFs up to 50 MB.");
      return;
    }

    setLoading(true);
    setMessage("");
    setProgress("");
    setResult(null);

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

      pdfjs.GlobalWorkerOptions.workerSrc =
        `https://unpkg.com/pdfjs-dist@${pdfjs.version}/legacy/build/pdf.worker.min.mjs`;

      const bytes = await file.arrayBuffer();

      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(bytes),
      });

      const pdf = await loadingTask.promise;

     let bestBytes: Uint8Array | null = null;

for (const scale of SCALES) {
  setProgress(
    `Testing resolution: ${scale.toFixed(2)}x`
  );

  const highResult = await createCompressedPDF(
    pdf,
    MAX_QUALITY,
    scale
  );

  if (highResult.length <= targetBytes) {
    bestBytes = highResult;

    if (targetBytes - bestBytes.length <= ACCEPTABLE_GAP) {
      break;
    }

    continue;
  }

  const lowResult = await createCompressedPDF(
    pdf,
    MIN_QUALITY,
    scale
  );

  if (lowResult.length > targetBytes) {
    continue;
  }

  if (!bestBytes || lowResult.length > bestBytes.length) {
    bestBytes = lowResult;
  }

  let low = MIN_QUALITY;
  let high = MAX_QUALITY;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const middle = (low + high) / 2;

    setProgress(
      `Resolution ${scale.toFixed(2)}x — attempt ${attempt}/${MAX_ATTEMPTS}`
    );

    const compressed = await createCompressedPDF(
      pdf,
      middle,
      scale
    );

    if (compressed.length <= targetBytes) {
      if (!bestBytes || compressed.length > bestBytes.length) {
        bestBytes = compressed;
      }

      low = middle;
    } else {
      high = middle;
    }

    if (
      bestBytes &&
      targetBytes - bestBytes.length <= ACCEPTABLE_GAP
    ) {
      break;
    }
  }

  if (
    bestBytes &&
    targetBytes - bestBytes.length <= ACCEPTABLE_GAP
  ) {
    break;
  }
}

if (!bestBytes) {
  throw new Error(
    "The requested target is too small. Try a larger target size."
  );
}

      const blob = new Blob([new Uint8Array(bestBytes).buffer], {
  type: "application/pdf",
});

      const url = URL.createObjectURL(blob);

      setResult({
        url,
        size: blob.size,
        targetBytes,
      });

      const difference = targetBytes - blob.size;

      if (difference === 0) {
        setMessage("Exact target size achieved!");
      } else if (difference <= ACCEPTABLE_GAP) {
        setMessage(
          `Excellent! Output is only ${formatSize(difference)} below your target.`
        );
      } else {
        setMessage(
          `The closest available result is ${formatSize(difference)} below your target.`
        );
      }

    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? `Compression failed: ${error.message}`
          : "Something went wrong while compressing."
      );
    } finally {
      setLoading(false);
      setProgress("");
    }
  }

  function downloadPDF() {
    if (!result) return;

    const link = document.createElement("a");
    link.href = result.url;
    link.download = "PDFLunaro-Compressed.pdf";

    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <main className="min-h-screen bg-[#090817] px-5 py-8 text-white">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="text-sm text-gray-400 hover:text-white"
        >
          ← Back to PDFLunaro
        </Link>

        <div className="mt-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/15 text-4xl">
            📦
          </div>

          <h1 className="mt-6 text-4xl font-bold">
            Compress PDF
          </h1>

          <p className="mt-4 text-gray-400">
            Choose the file size you want to aim for.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:p-8">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-violet-400/40 bg-violet-500/[0.05] px-5 py-12 text-center hover:bg-violet-500/10">
            <span className="text-5xl">📂</span>

            <span className="mt-5 text-lg font-semibold">
              Choose your PDF
            </span>

            <span className="mt-2 text-sm text-gray-400">
              Upload a PDF up to 50 MB
            </span>

            <span className="mt-5 rounded-lg bg-violet-600 px-6 py-3 font-medium">
              Select PDF
            </span>

            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                selectFile(e.target.files?.[0]);
                e.currentTarget.value = "";
              }}
            />
          </label>

          {file && (
            <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="break-all font-medium">
                {file.name}
              </p>

              <p className="mt-2 text-sm text-gray-400">
                Original size: {formatSize(file.size)}
              </p>
            </div>
          )}

          <div className="mt-8">
            <label className="mb-3 block font-semibold">
              Desired output size
            </label>

            <div className="flex gap-3">
              <input
                type="number"
                min="0.01"
                step="any"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Enter target size"
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-white outline-none focus:border-violet-400"
              />

              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#17152b] px-4 text-white outline-none"
              >
                <option value="MB">MB</option>
                <option value="KB">KB</option>
              </select>
            </div>

            <p className="mt-3 text-xs text-gray-500">
              The compressor searches for the closest output
              size without exceeding your target.
            </p>
          </div>

          <button
            type="button"
            onClick={compressPDF}
            disabled={loading || !file}
            className="mt-8 w-full rounded-xl bg-violet-600 px-6 py-4 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? "Compressing PDF..." : "Compress to target size"}
          </button>

          {progress && (
            <p className="mt-4 text-center text-sm text-violet-300">
              {progress}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center text-sm text-gray-300"
            >
              {message}
            </p>
          )}

          {result && (
            <div className="mt-6 rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-5">
              <h2 className="font-semibold">
                Compression results
              </h2>

              <div className="mt-4 flex justify-between gap-4 text-sm">
                <span className="text-gray-400">
                  Original size
                </span>
                <span>{formatSize(file!.size)}</span>
              </div>

              <div className="mt-3 flex justify-between gap-4 text-sm">
                <span className="text-gray-400">
                  Final size
                </span>
                <span>{formatSize(result.size)}</span>
              </div>

              <div className="mt-3 flex justify-between gap-4 text-sm">
                <span className="text-gray-400">
                  Target size
                </span>
                <span>{formatSize(result.targetBytes)}</span>
              </div>

              <div className="mt-3 flex justify-between gap-4 text-sm">
                <span className="text-gray-400">
                  Difference
                </span>
                <span>
                  {formatSize(result.targetBytes - result.size)}
                </span>
              </div>

              <button
                type="button"
                onClick={downloadPDF}
                className="mt-6 w-full rounded-xl bg-violet-600 px-5 py-3 font-semibold hover:bg-violet-500"
              >
                Download compressed PDF
              </button>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          Processing happens in your browser. Pages are converted
          into images, so text may not remain selectable.
        </p>
      </div>
    </main>
  );
}
