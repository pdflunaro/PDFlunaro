
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PDFDocument } from "pdf-lib";
import { savePDF } from "@/lib/pdf-library";

type ScanPage = {
  id: string;
  file: File;
  preview: string;
};

export default function ScanPDF() {
  const [pages, setPages] = useState<ScanPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      pages.forEach((page) => URL.revokeObjectURL(page.preview));
    };
  }, [pages]);

  const addFiles = (files: FileList | null) => {
    if (!files) return;

    const validFiles = Array.from(files).filter(
      (file) =>
        file.type === "image/jpeg" || file.type === "image/png"
    );

    if (validFiles.length === 0) {
      setMessage("Please select JPG or PNG images.");
      return;
    }

    const newPages = validFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    }));

    setPages((current) => [...current, ...newPages]);
    setMessage("");
  };

  const removePage = (id: string) => {
    setPages((current) => {
      const page = current.find((item) => item.id === id);

      if (page) {
        URL.revokeObjectURL(page.preview);
      }

      return current.filter((item) => item.id !== id);
    });
  };

  const createPDF = async () => {
    if (pages.length === 0) {
      setMessage("Please capture or upload at least one page.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const pdf = await PDFDocument.create();

      for (const page of pages) {
        const imageBytes = await page.file.arrayBuffer();

        const image =
          page.file.type === "image/png"
            ? await pdf.embedPng(imageBytes)
            : await pdf.embedJpg(imageBytes);

        const pdfPage = pdf.addPage([
          image.width,
          image.height,
        ]);

        pdfPage.drawImage(image, {
          x: 0,
          y: 0,
          width: image.width,
          height: image.height,
        });
      }

      const pdfBytes = await pdf.save();

      const blob = new Blob([pdfBytes as BlobPart], {
        type: "application/pdf",
      });

      const fileName = "PDFLunaro-Scanned-Document.pdf";

      // Automatically save to My PDFs
      await savePDF(blob, fileName);

      // Download the PDF
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = fileName;
      link.click();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setMessage(
        "PDF created, downloaded and saved to My PDFs!"
      );
    } catch (error) {
      console.error(error);
      setMessage(
        "Unable to create or save PDF. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#090817] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="text-sm text-violet-400 hover:text-violet-300"
        >
          ← Back to PDFLunaro
        </Link>

        <div className="mt-8">
          <div className="text-4xl">📸</div>

          <h1 className="mt-3 text-3xl font-bold">
            Scan PDF
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-400">
            Capture document pages or upload images and combine
            them into one PDF.
          </p>
        </div>

        {/* CAMERA AND UPLOAD */}
        <div className="mt-8 grid grid-cols-2 gap-3">
          <button
            onClick={() => cameraRef.current?.click()}
            className="rounded-2xl border border-violet-400/30 bg-violet-600/20 p-5 text-left transition hover:bg-violet-600/30 active:scale-95"
          >
            <div className="text-3xl">📷</div>
            <h2 className="mt-3 font-semibold">Take Photo</h2>
            <p className="mt-1 text-xs text-gray-400">
              Open camera
            </p>
          </button>

          <button
            onClick={() => uploadRef.current?.click()}
            className="rounded-2xl border border-blue-400/30 bg-blue-600/20 p-5 text-left transition hover:bg-blue-600/30 active:scale-95"
          >
            <div className="text-3xl">📁</div>
            <h2 className="mt-3 font-semibold">Upload Images</h2>
            <p className="mt-1 text-xs text-gray-400">
              Select JPG or PNG
            </p>
          </button>
        </div>

        <input
          ref={cameraRef}
          type="file"
          accept="image/jpeg,image/png"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <input
          ref={uploadRef}
          type="file"
          accept="image/jpeg,image/png"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />

        {/* PAGE PREVIEW */}
        <section className="mt-9">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Scanned Pages
            </h2>

            <span className="text-xs text-gray-400">
              {pages.length} pages
            </span>
          </div>

          {pages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.03] px-5 py-12 text-center">
              <div className="text-4xl">📄</div>

              <p className="mt-3 font-medium">
                No pages added yet
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Take a photo or upload document images.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {pages.map((page, index) => (
                <div
                  key={page.id}
                  className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]"
                >
                  <img
                    src={page.preview}
                    alt={`Scanned page ${index + 1}`}
                    className="h-44 w-full bg-white object-contain"
                  />

                  <div className="flex items-center justify-between p-3">
                    <span className="text-sm font-medium">
                      Page {index + 1}
                    </span>

                    <button
                      onClick={() => removePage(page.id)}
                      className="text-xs font-semibold text-red-400 hover:text-red-300"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* CREATE PDF */}
        <button
          onClick={createPDF}
          disabled={pages.length === 0 || loading}
          className="mt-8 w-full rounded-xl bg-violet-600 px-5 py-4 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading
            ? "Creating and Saving PDF..."
            : "↓ Create & Download PDF"}
        </button>

        {message && (
          <p className="mt-4 rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-center text-sm text-violet-200">
            {message}
          </p>
        )}

        <p className="mt-5 text-center text-xs leading-5 text-gray-500">
          Your selected images are processed in your browser.
          They are not uploaded to a PDFLunaro server.
        </p>
      </div>
    </main>
  );
}
