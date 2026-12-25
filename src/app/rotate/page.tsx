
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { PDFDocument, degrees } from "pdf-lib";

export default function RotatePDFPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rotations, setRotations] = useState<number[]>([]);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load and render actual PDF page previews.
  useEffect(() => {
    if (!file) {
      setPreviewImages([]);
      return;
    }

    let cancelled = false;
    let loadingTask: any = null;

    async function renderPages() {
      setRendering(true);
      setPreviewImages([]);

      try {
        const pdfjs: any = await import(
          "pdfjs-dist/legacy/build/pdf.mjs"
        );

        pdfjs.GlobalWorkerOptions.workerSrc =
  `https://unpkg.com/pdfjs-dist@${pdfjs.version}/legacy/build/pdf.worker.mjs`;

        const bytes = await file!.arrayBuffer();

        loadingTask = pdfjs.getDocument({
          data: new Uint8Array(bytes),
        });

        const pdf = await loadingTask.promise;

        if (cancelled) return;

        for (let i = 1; i <= pdf.numPages; i++) {
          if (cancelled) return;

          const page = await pdf.getPage(i);

          const viewport = page.getViewport({
            scale: 0.65,
            rotation:
              (page.rotate + rotations[i - 1]) % 360,
          });

          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");

          if (!context) {
            throw new Error("Canvas is unavailable.");
          }

          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);

          await page.render({
            canvasContext: context,
            viewport,
          }).promise;

          if (cancelled) return;

          const image = canvas.toDataURL("image/jpeg", 0.88);

          setPreviewImages((previous) => [...previous, image]);

          canvas.width = 0;
          canvas.height = 0;
        }
      } catch (error) {
        if (!cancelled) {
          console.error(error);
          setMessage("Unable to generate page previews.");
        }
      } finally {
        if (!cancelled) {
          setRendering(false);
        }
      }
    }

    renderPages();

    return () => {
      cancelled = true;

      if (loadingTask) {
        loadingTask.destroy();
      }
    };
  }, [file, rotations]);

  async function uploadPDF(selected: File | null) {
    if (!selected) return;

    if (
      selected.type !== "application/pdf" &&
      !selected.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please select a valid PDF file.");
      return;
    }

    if (selected.size > 50 * 1024 * 1024) {
      setMessage("PDF size must be below 50 MB.");
      return;
    }

    setLoading(true);
    setMessage("Reading your PDF...");

    try {
      const bytes = await selected.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const count = pdf.getPageCount();

      if (count === 0) {
        throw new Error("Empty PDF");
      }

      setFile(selected);
      setPageCount(count);
      setRotations(Array(count).fill(0));
      setMessage(`${count} pages loaded successfully.`);
    } catch (error) {
      console.error(error);
      setMessage("Unable to read this PDF. Please try another file.");
    } finally {
      setLoading(false);
    }
  }

  function rotatePage(index: number, direction: number) {
    setRotations((previous) =>
      previous.map((rotation, i) =>
        i === index
          ? (rotation + direction + 360) % 360
          : rotation
      )
    );

    setMessage("");
  }

  function rotateAll(direction: number) {
    setRotations((previous) =>
      previous.map(
        (rotation) => (rotation + direction + 360) % 360
      )
    );

    setMessage("Rotation applied to all pages.");
  }

  function resetRotations() {
    setRotations(Array(pageCount).fill(0));
    setMessage("All rotations have been reset.");
  }

  function removePDF() {
    setFile(null);
    setPageCount(0);
    setRotations([]);
    setPreviewImages([]);
    setMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function downloadPDF() {
    if (!file) return;

    setLoading(true);
    setMessage("Applying rotations...");

    let url: string | null = null;

    try {
      const bytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const pages = pdf.getPages();

      pages.forEach((page, index) => {
        const originalAngle = page.getRotation().angle;
        const newAngle =
          ((originalAngle + rotations[index]) % 360 + 360) % 360;

        page.setRotation(degrees(newAngle));
      });

      const pdfBytes = await pdf.save();

      const blob = new Blob([pdfBytes as BlobPart], {
        type: "application/pdf",
      });

      url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "PDFLunaro-Rotated.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setMessage("Your rotated PDF has been downloaded successfully!");
    } catch (error) {
      console.error(error);
      setMessage("Rotation failed. Please try another PDF.");
    } finally {
      if (url) {
        setTimeout(() => URL.revokeObjectURL(url!), 1000);
      }

      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080617] text-white px-5 py-8">
      <div className="max-w-5xl mx-auto">
        <Link href="/" className="text-purple-300 hover:text-white">
          ← Back to PDFLunaro
        </Link>

        <div className="text-center mt-12 mb-10">
          <div className="text-5xl mb-5">🔄</div>

          <h1 className="text-4xl font-bold mb-4">
            Rotate PDF
          </h1>

          <p className="text-gray-400">
            Rotate individual pages or your entire PDF document.
          </p>
        </div>

        <div className="bg-[#15112b] border border-purple-900/60 rounded-2xl p-6 md:p-8">
          <label className="block font-medium mb-3">
            Upload PDF
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            disabled={loading}
            onChange={(e) =>
              uploadPDF(e.target.files?.[0] || null)
            }
            className="block w-full text-sm text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-purple-600 file:px-4 file:py-3 file:text-white"
          />

          {file && (
            <div className="mt-4 flex flex-wrap justify-between items-center gap-3 bg-[#0d0a1c] rounded-xl p-4">
              <div className="min-w-0">
                <p className="text-sm truncate">{file.name}</p>

                <p className="text-xs text-gray-500 mt-1">
                  {pageCount} pages · {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>

              <button
                onClick={removePDF}
                disabled={loading}
                className="text-red-400 text-sm disabled:opacity-40"
              >
                Remove PDF ✕
              </button>
            </div>
          )}

          {file && (
            <>
              <div className="mt-7">
                <h2 className="font-semibold mb-3">
                  Rotate all pages
                </h2>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => rotateAll(-90)}
                    disabled={loading || rendering}
                    className="bg-[#0d0a1c] border border-purple-900 rounded-xl py-3 hover:bg-purple-900/40 disabled:opacity-40"
                  >
                    ↶ Left
                  </button>

                  <button
                    onClick={() => rotateAll(90)}
                    disabled={loading || rendering}
                    className="bg-[#0d0a1c] border border-purple-900 rounded-xl py-3 hover:bg-purple-900/40 disabled:opacity-40"
                  >
                    ↷ Right
                  </button>

                  <button
                    onClick={resetRotations}
                    disabled={loading || rendering}
                    className="bg-[#0d0a1c] border border-purple-900 rounded-xl py-3 hover:bg-purple-900/40 disabled:opacity-40"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="mt-8">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-semibold">
                    PDF page previews ({pageCount})
                  </h2>

                  {rendering && (
                    <span className="text-xs text-purple-300">
                      Updating previews...
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {Array.from({ length: pageCount }).map((_, index) => (
                    <div
                      key={index}
                      className="bg-[#0d0a1c] border border-purple-900/50 rounded-xl p-3"
                    >
                      <div className="aspect-[3/4] bg-black/30 rounded-lg flex items-center justify-center overflow-hidden">
                        {previewImages[index] ? (
                          <img
                            src={previewImages[index]}
                            alt={`PDF page ${index + 1}`}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <p className="text-gray-500 text-sm">
                            Rendering page...
                          </p>
                        )}
                      </div>

                      <p className="text-center text-sm mt-3">
                        Page {index + 1}
                      </p>

                      <p className="text-center text-xs text-purple-300 mt-1">
                        Rotation: {rotations[index]}°
                      </p>

                      <div className="flex justify-between gap-3 mt-3">
                        <button
                          onClick={() => rotatePage(index, -90)}
                          disabled={loading || rendering}
                          className="flex-1 bg-purple-600 rounded-lg py-2 hover:bg-purple-700 disabled:opacity-40"
                          aria-label={`Rotate page ${index + 1} left`}
                        >
                          ↶ Left
                        </button>

                        <button
                          onClick={() => rotatePage(index, 90)}
                          disabled={loading || rendering}
                          className="flex-1 bg-purple-600 rounded-lg py-2 hover:bg-purple-700 disabled:opacity-40"
                          aria-label={`Rotate page ${index + 1} right`}
                        >
                          ↷ Right
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={downloadPDF}
                disabled={loading || rendering}
                className="w-full mt-8 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 py-4 font-semibold"
              >
                {loading ? "Processing PDF..." : "Download Rotated PDF"}
              </button>
            </>
          )}

          {message && (
            <p className="mt-5 text-center text-sm text-purple-200">
              {message}
            </p>
          )}
        </div>

        <p className="text-center text-xs text-gray-500 mt-7">
          Original PDF text and content are preserved. Only page
          orientation is changed.
        </p>
      </div>
    </main>
  );
}
