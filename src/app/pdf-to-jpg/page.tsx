
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import JSZip from "jszip";

export default function PdfToJpgPage() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState("1.5");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [previewImages, setPreviewImages] = useState<
    { name: string; url: string }[]
  >([]);

  const [zipUrl, setZipUrl] = useState("");
  const [selectedPreview, setSelectedPreview] = useState<number | null>(null);

  const previewUrlsRef = useRef<string[]>([]);
  const zipUrlRef = useRef("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  function clearGeneratedFiles() {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current = [];

    if (zipUrlRef.current) {
      URL.revokeObjectURL(zipUrlRef.current);
      zipUrlRef.current = "";
    }

    setPreviewImages([]);
    setZipUrl("");
    setSelectedPreview(null);
  }

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) =>
        URL.revokeObjectURL(url)
      );

      if (zipUrlRef.current) {
        URL.revokeObjectURL(zipUrlRef.current);
      }
    };
  }, []);

  function removePDF() {
    clearGeneratedFiles();
    setFile(null);
    setMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function convertPDF() {
    if (!file) {
      setMessage("Please select a PDF first.");
      return;
    }

    setLoading(true);
    setMessage("");
    clearGeneratedFiles();

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

      pdfjs.GlobalWorkerOptions.workerSrc =
        `https://unpkg.com/pdfjs-dist@${pdfjs.version}/legacy/build/pdf.worker.min.mjs`;

      const bytes = new Uint8Array(await file.arrayBuffer());
      const pdf = await pdfjs.getDocument({ data: bytes }).promise;

      if (pdf.numPages > 100) {
        throw new Error("Maximum 100 pages allowed per conversion.");
      }

      const zip = new JSZip();
      const generatedPreviews: { name: string; url: string }[] = [];

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        setMessage(
          `Converting page ${pageNumber} of ${pdf.numPages}...`
        );

        const page = await pdf.getPage(pageNumber);
        const dpi = Number(quality) * 100;

        const viewport = page.getViewport({
          scale: dpi / 72,
        });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Could not create image.");
        }

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        await page.render({
          canvas,
          canvasContext: context,
          viewport,
        }).promise;

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (result) => {
              if (result) resolve(result);
              else reject(new Error("Image conversion failed."));
            },
            "image/jpeg",
            0.92
          );
        });

        const imageName = `PDFLunaro-Page-${pageNumber}.jpg`;

        zip.file(imageName, blob);

        const imageUrl = URL.createObjectURL(blob);
        previewUrlsRef.current.push(imageUrl);

        generatedPreviews.push({
          name: imageName,
          url: imageUrl,
        });

        canvas.width = 0;
        canvas.height = 0;
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const generatedZipUrl = URL.createObjectURL(zipBlob);

      zipUrlRef.current = generatedZipUrl;

      setPreviewImages(generatedPreviews);
      setZipUrl(generatedZipUrl);

      setMessage("Conversion completed! Preview your images below.");
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Conversion failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080617] text-white px-5 py-8">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="text-purple-300 hover:text-white">
          ← Back to PDFLunaro
        </Link>

        <div className="text-center mt-12 mb-10">
          <div className="text-5xl mb-5">🖼️</div>
          <h1 className="text-4xl font-bold mb-4">PDF to JPG</h1>
          <p className="text-gray-400">
            Convert every PDF page into a high-quality JPG image.
          </p>
        </div>

        <div className="bg-[#15112b] border border-purple-900/60 rounded-2xl p-6 md:p-8">
          <label className="block mb-3 font-medium">
            Select PDF file
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => {
              clearGeneratedFiles();
              setFile(e.target.files?.[0] || null);
              setMessage("");
            }}
            className="block w-full text-sm text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-purple-600 file:px-4 file:py-3 file:text-white"
          />

          {file && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-gray-300 break-all">
                Selected: {file.name}
              </p>

              <button
                type="button"
                onClick={removePDF}
                disabled={loading}
                className="rounded-lg border border-red-500/50 text-red-400 hover:bg-red-500/10 px-4 py-2 text-sm disabled:opacity-40"
              >
                Remove PDF ✕
              </button>
            </div>
          )}

          <div className="mt-7">
            <label className="block mb-3 font-medium">
              Image resolution
            </label>

            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
              className="w-full rounded-xl bg-[#0d0a1c] border border-purple-900 p-4 text-white"
            >
              <option value="1.5">Standard — 150 DPI</option>
              <option value="2">High — 200 DPI</option>
              <option value="3">Very High — 300 DPI</option>
              <option value="4">Maximum — 400 DPI</option>
            </select>
          </div>

          <button
            onClick={convertPDF}
            disabled={loading || !file}
            className="w-full mt-7 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 py-4 font-semibold"
          >
            {loading ? "Converting..." : "Convert PDF to JPG"}
          </button>

          {message && (
            <p className="mt-5 text-center text-sm text-purple-200">
              {message}
            </p>
          )}

          {previewImages.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-2">
                Converted JPG Previews ({previewImages.length})
              </h2>

              <p className="text-sm text-gray-400 mb-4">
                Click any image to view it in full size.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {previewImages.map((image, index) => (
                  <button
                    type="button"
                    key={image.name}
                    onClick={() => setSelectedPreview(index)}
                    className="text-left bg-[#0d0a1c] rounded-xl overflow-hidden border border-purple-900/50 hover:border-purple-400 transition"
                  >
                    <div className="aspect-square bg-black/30">
                      <img
                        src={image.url}
                        alt={image.name}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <p className="p-3 text-sm truncate">
                      {image.name}
                    </p>

                    <p className="px-3 pb-3 text-xs text-purple-300">
                      Click to enlarge ↗
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {previewImages.length > 0 && zipUrl && (
            <a
              href={zipUrl}
              download="PDFLunaro-JPG-Images.zip"
              className="block w-full mt-6 rounded-xl bg-purple-600 hover:bg-purple-700 py-4 font-semibold text-center"
            >
              Download JPG Images (ZIP)
            </a>
          )}
        </div>

        <p className="text-center text-xs text-gray-500 mt-7">
          Each PDF page is converted into a separate JPG image.
          Images are packaged into a ZIP file.
        </p>
      </div>

      {selectedPreview !== null && previewImages[selectedPreview] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedPreview(null)}
        >
          <div
            className="relative w-full max-w-5xl bg-[#15112b] border border-purple-800 rounded-2xl p-4 md:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-semibold text-lg">
                  {previewImages[selectedPreview].name}
                </h2>
                <p className="text-sm text-gray-400">
                  Image {selectedPreview + 1} of {previewImages.length}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPreview(null)}
                className="text-white bg-red-600 hover:bg-red-700 rounded-lg px-4 py-2"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex items-center justify-center bg-black/40 rounded-xl min-h-[250px] max-h-[70vh] overflow-auto">
              <img
                src={previewImages[selectedPreview].url}
                alt={previewImages[selectedPreview].name}
                className="max-w-full max-h-[70vh] object-contain"
              />
            </div>

            <div className="flex justify-between gap-4 mt-5">
              <button
                type="button"
                disabled={selectedPreview === 0}
                onClick={() =>
                  setSelectedPreview((current) =>
                    current === null ? 0 : current - 1
                  )
                }
                className="rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-30 px-5 py-3"
              >
                ← Previous
              </button>

              <button
                type="button"
                disabled={selectedPreview === previewImages.length - 1}
                onClick={() =>
                  setSelectedPreview((current) =>
                    current === null ? 0 : current + 1
                  )
                }
                className="rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-30 px-5 py-3"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
