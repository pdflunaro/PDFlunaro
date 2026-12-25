
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { PDFDocument } from "pdf-lib";

export default function JpgToPdfPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [selectedPreview, setSelectedPreview] = useState<number | null>(null);
  const [pageSize, setPageSize] = useState("a4");
  const [fit, setFit] = useState("contain");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  function addFiles(selected: FileList | null) {
    if (!selected || loading) return;

    const selectedImages = Array.from(selected).filter((file) => {
      return (
        file.type === "image/jpeg" ||
        /\.(jpg|jpeg)$/i.test(file.name)
      );
    });

    const rejected = selected.length - selectedImages.length;
    const remaining = 50 - files.length;
    const accepted = selectedImages.slice(0, remaining);

    if (accepted.length === 0) {
      setMessage(
        rejected > 0
          ? "Only JPG and JPEG images are supported."
          : "You can upload a maximum of 50 images."
      );
    } else {
      setFiles((previous) => [...previous, ...accepted]);

      if (rejected > 0) {
        setMessage("Some files were skipped. Only JPG and JPEG images are supported.");
      } else if (selectedImages.length > remaining) {
        setMessage("Only the first 50 images can be added.");
      } else {
        setMessage("");
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function removeFile(index: number) {
    setFiles((previous) => previous.filter((_, i) => i !== index));

    if (selectedPreview !== null) {
      if (selectedPreview === index) {
        setSelectedPreview(null);
      } else if (selectedPreview > index) {
        setSelectedPreview(selectedPreview - 1);
      }
    }

    setMessage("");
  }

  function clearAll() {
    setFiles([]);
    setSelectedPreview(null);
    setMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function moveFile(index: number, direction: number) {
    const updated = [...files];
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= updated.length) return;

    [updated[index], updated[newIndex]] = [
      updated[newIndex],
      updated[index],
    ];

    setFiles(updated);
    setMessage("");
  }

  async function convert() {
    if (files.length === 0) {
      setMessage("Please upload at least one JPG image.");
      return;
    }

    setLoading(true);
    setMessage("Preparing your PDF...");

    let url: string | null = null;

    try {
      const pdf = await PDFDocument.create();

      const A4 = { width: 595.28, height: 841.89 };
      const Letter = { width: 612, height: 792 };

      for (let i = 0; i < files.length; i++) {
        setMessage(`Adding image ${i + 1} of ${files.length}...`);

        const bytes = await files[i].arrayBuffer();
        const image = await pdf.embedJpg(bytes);

        let pageWidth = A4.width;
        let pageHeight = A4.height;

        if (pageSize === "letter") {
          pageWidth = Letter.width;
          pageHeight = Letter.height;
        }

        if (pageSize === "original") {
          pageWidth = image.width;
          pageHeight = image.height;
        }

        const page = pdf.addPage([pageWidth, pageHeight]);

        const margin = pageSize === "original" ? 0 : 25;
        const availableWidth = pageWidth - margin * 2;
        const availableHeight = pageHeight - margin * 2;

        const scaleX = availableWidth / image.width;
        const scaleY = availableHeight / image.height;

        const scale =
          fit === "cover"
            ? Math.max(scaleX, scaleY)
            : Math.min(scaleX, scaleY);

        const width = image.width * scale;
        const height = image.height * scale;

        page.drawImage(image, {
          x: (pageWidth - width) / 2,
          y: (pageHeight - height) / 2,
          width,
          height,
        });
      }

      setMessage("Finalizing your PDF...");

      const pdfBytes = await pdf.save();

      const blob = new Blob([pdfBytes as BlobPart], {
        type: "application/pdf",
      });

      url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "PDFLunaro-JPG-to-PDF.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setMessage("Your PDF has been created successfully!");
    } catch (error) {
      console.error(error);
      setMessage(
        "Conversion failed. Please check your JPG images and try again."
      );
    } finally {
      if (url) {
        setTimeout(() => URL.revokeObjectURL(url!), 1000);
      }

      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080617] text-white px-5 py-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="text-purple-300 hover:text-white">
          ← Back to PDFLunaro
        </Link>

        <div className="text-center mt-12 mb-10">
          <div className="text-5xl mb-5">📷</div>
          <h1 className="text-4xl font-bold mb-4">JPG to PDF</h1>
          <p className="text-gray-400">
            Convert multiple JPG images into one PDF document.
          </p>
        </div>

        <div className="bg-[#15112b] border border-purple-900/60 rounded-2xl p-6 md:p-8">
          <label className="block mb-3 font-medium">
            Upload JPG images
          </label>

          <input
            type="file"
            ref={fileInputRef}
            accept="image/jpeg,.jpg,.jpeg"
            multiple
            disabled={loading || files.length >= 50}
            onChange={(e) => addFiles(e.target.files)}
            className="block w-full text-sm text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-purple-600 file:px-4 file:py-3 file:text-white disabled:opacity-50"
          />

          <p className="text-xs text-gray-500 mt-2">
            Maximum 50 JPG images.
          </p>

          <div className="mt-7">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold">
                Image previews ({files.length})
              </h2>

              {files.length > 0 && (
                <button
                  onClick={clearAll}
                  disabled={loading}
                  className="text-red-400 text-sm hover:text-red-300 disabled:opacity-40"
                >
                  Clear All
                </button>
              )}
            </div>

            {files.length === 0 ? (
              <p className="text-gray-500 text-sm">
                Your uploaded image previews will appear here.
              </p>
            ) : (
              <>
                <p className="text-xs text-gray-500 mb-4">
                  Click any image to view it in full size.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {files.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="bg-[#0d0a1c] rounded-xl overflow-hidden border border-purple-900/50"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedPreview(index)}
                        disabled={loading}
                        className="aspect-square bg-black/30 w-full cursor-pointer"
                      >
                        {previews[index] && (
                          <img
                            src={previews[index]}
                            alt={file.name}
                            className="w-full h-full object-contain"
                          />
                        )}
                      </button>

                      <div className="p-3">
                        <p className="text-sm truncate" title={file.name}>
                          {file.name}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          Page {index + 1}
                        </p>

                        <div className="flex justify-between mt-3">
                          <div className="flex gap-3">
                            <button
                              onClick={() => moveFile(index, -1)}
                              disabled={index === 0 || loading}
                              className="text-purple-300 disabled:opacity-30"
                              aria-label="Move image up"
                            >
                              ↑
                            </button>

                            <button
                              onClick={() => moveFile(index, 1)}
                              disabled={index === files.length - 1 || loading}
                              className="text-purple-300 disabled:opacity-30"
                              aria-label="Move image down"
                            >
                              ↓
                            </button>
                          </div>

                          <button
                            onClick={() => removeFile(index)}
                            disabled={loading}
                            className="text-red-400 text-sm disabled:opacity-40"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="mt-7">
            <label className="block mb-3 font-medium">
              PDF page size
            </label>

            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value)}
              disabled={loading}
              className="w-full rounded-xl bg-[#0d0a1c] border border-purple-900 p-4 text-white disabled:opacity-50"
            >
              <option value="a4">A4</option>
              <option value="letter">Letter</option>
              <option value="original">Original image dimensions</option>
            </select>
          </div>

          <div className="mt-6">
            <label className="block mb-3 font-medium">
              Image fitting
            </label>

            <select
              value={fit}
              onChange={(e) => setFit(e.target.value)}
              disabled={loading}
              className="w-full rounded-xl bg-[#0d0a1c] border border-purple-900 p-4 text-white disabled:opacity-50"
            >
              <option value="contain">
                Fit entire image (no cropping)
              </option>
              <option value="cover">
                Fill page (may crop edges)
              </option>
            </select>
          </div>

          <button
            onClick={convert}
            disabled={loading || files.length === 0}
            className="w-full mt-7 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 py-4 font-semibold"
          >
            {loading ? "Creating PDF..." : "Convert JPG to PDF"}
          </button>

          {message && (
            <p className="mt-5 text-center text-sm text-purple-200">
              {message}
            </p>
          )}
        </div>

        <p className="text-center text-xs text-gray-500 mt-7">
          Original JPG image data is embedded without additional JPEG
          compression.
        </p>
      </div>

      {selectedPreview !== null && previews[selectedPreview] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedPreview(null)}
        >
          <div
            className="relative w-full max-w-5xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPreview(null)}
              className="self-end mb-3 rounded-lg bg-white/10 px-4 py-2 text-white hover:bg-white/20"
            >
              Close ✕
            </button>

            <img
              src={previews[selectedPreview]}
              alt={files[selectedPreview]?.name || "Image preview"}
              className="max-h-[75vh] max-w-full object-contain rounded-lg"
            />

            <p className="text-white text-sm mt-4 text-center">
              {files[selectedPreview]?.name} · Page {selectedPreview + 1} of {files.length}
            </p>

            <div className="flex gap-4 mt-5">
              <button
                onClick={() =>
                  setSelectedPreview((previous) =>
                    previous !== null
                      ? Math.max(0, previous - 1)
                      : 0
                  )
                }
                disabled={selectedPreview === 0}
                className="rounded-lg bg-purple-600 px-5 py-2 disabled:opacity-30"
              >
                ← Previous
              </button>

              <button
                onClick={() =>
                  setSelectedPreview((previous) =>
                    previous !== null
                      ? Math.min(files.length - 1, previous + 1)
                      : 0
                  )
                }
                disabled={selectedPreview === files.length - 1}
                className="rounded-lg bg-purple-600 px-5 py-2 disabled:opacity-30"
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
