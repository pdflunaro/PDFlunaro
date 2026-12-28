
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { savePDF } from "@/lib/pdf-library";

type PDFPage =
  | {
      id: string;
      type: "image";
      file: File;
      preview: string;
    }
  | {
      id: string;
      type: "text";
      content: string;
    };

export default function CreatePDF() {
  const [pages, setPages] = useState<PDFPage[]>([]);
  const [textInput, setTextInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const uploadRef = useRef<HTMLInputElement>(null);
  const previewUrls = useRef(new Set<string>());

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current.clear();
    };
  }, []);

  const addImages = (files: FileList | null) => {
    if (!files) return;

    const validFiles = Array.from(files).filter(
      (file) =>
        file.type === "image/jpeg" || file.type === "image/png"
    );

    if (validFiles.length === 0) {
      setMessage("Please select JPG or PNG images.");
      return;
    }

    const newPages: PDFPage[] = validFiles.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrls.current.add(preview);

      return {
        id: crypto.randomUUID(),
        type: "image",
        file,
        preview,
      };
    });

    setPages((current) => [...current, ...newPages]);
    setMessage("");
  };

  const addTextPage = () => {
    if (!textInput.trim()) {
      setMessage("Please enter some text first.");
      return;
    }

    setPages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        type: "text",
        content: textInput.trim(),
      },
    ]);

    setTextInput("");
    setMessage("");
  };

  const removePage = (id: string) => {
    setPages((current) => {
      const page = current.find((item) => item.id === id);

      if (page?.type === "image") {
        URL.revokeObjectURL(page.preview);
        previewUrls.current.delete(page.preview);
      }

      return current.filter((item) => item.id !== id);
    });
  };

  const createPDF = async () => {
    if (pages.length === 0) {
      setMessage("Add at least one image or text page.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);

      const pageWidth = 595.28;
      const pageHeight = 841.89;
      const margin = 48;

      for (const item of pages) {
        if (item.type === "image") {
          const imageBytes = await item.file.arrayBuffer();

          const image =
            item.file.type === "image/png"
              ? await pdf.embedPng(imageBytes)
              : await pdf.embedJpg(imageBytes);

          const page = pdf.addPage([pageWidth, pageHeight]);

          const availableWidth = pageWidth - margin * 2;
          const availableHeight = pageHeight - margin * 2;

          const scale = Math.min(
            availableWidth / image.width,
            availableHeight / image.height
          );

          const width = image.width * scale;
          const height = image.height * scale;

          page.drawImage(image, {
            x: (pageWidth - width) / 2,
            y: (pageHeight - height) / 2,
            width,
            height,
          });
        } else {
          const lines: string[] = [];
          const paragraphs = item.content.split(/\r?\n/);
          const fontSize = 12;
          const lineHeight = 18;
          const maxWidth = pageWidth - margin * 2;

          for (const paragraph of paragraphs) {
            if (!paragraph.trim()) {
              lines.push("");
              continue;
            }

            const words = paragraph.split(/\s+/);
            let currentLine = "";

            for (const word of words) {
              const safeWord = word.replace(/[^\x20-\xFF]/g, "?");
              const testLine = currentLine
                ? `${currentLine} ${safeWord}`
                : safeWord;

              if (
                font.widthOfTextAtSize(testLine, fontSize) > maxWidth &&
                currentLine
              ) {
                lines.push(currentLine);
                currentLine = safeWord;
              } else {
                currentLine = testLine;
              }
            }

            if (currentLine) lines.push(currentLine);
          }

          let page = pdf.addPage([pageWidth, pageHeight]);
          let y = pageHeight - margin;

          page.drawText("PDFLunaro Document", {
            x: margin,
            y,
            size: 17,
            font: boldFont,
            color: rgb(0.35, 0.2, 0.75),
          });

          y -= 38;

          for (const line of lines) {
            if (y < margin) {
              page = pdf.addPage([pageWidth, pageHeight]);
              y = pageHeight - margin;
            }

            if (line) {
              page.drawText(line, {
                x: margin,
                y,
                size: fontSize,
                font,
                color: rgb(0.12, 0.12, 0.16),
              });
            }

            y -= lineHeight;
          }
        }
      }

      const pdfBytes = await pdf.save();

      const blob = new Blob([pdfBytes as BlobPart], {
        type: "application/pdf",
      });

      const fileName = "PDFLunaro-Created-Document.pdf";

      // Automatically save the PDF to My PDFs
      await savePDF(blob, fileName);

      // Download the PDF
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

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
          <div className="text-4xl">📄</div>
          <h1 className="mt-3 text-3xl font-bold">Create PDF</h1>
          <p className="mt-2 text-sm leading-6 text-gray-400">
            Create a PDF using your images or your own typed text.
          </p>
        </div>

        <section className="mt-8 grid grid-cols-2 gap-3">
          <button
            onClick={() => uploadRef.current?.click()}
            className="rounded-2xl border border-violet-400/30 bg-violet-600/20 p-5 text-left transition hover:bg-violet-600/30 active:scale-95"
          >
            <div className="text-3xl">🖼️</div>
            <h2 className="mt-3 font-semibold">Add Images</h2>
            <p className="mt-1 text-xs text-gray-400">
              Select JPG or PNG
            </p>
          </button>

          <button
            onClick={() =>
              document.getElementById("text-editor")?.focus()
            }
            className="rounded-2xl border border-blue-400/30 bg-blue-600/20 p-5 text-left transition hover:bg-blue-600/30 active:scale-95"
          >
            <div className="text-3xl">✍️</div>
            <h2 className="mt-3 font-semibold">Add Text</h2>
            <p className="mt-1 text-xs text-gray-400">
              Type your document
            </p>
          </button>
        </section>

        <input
          ref={uploadRef}
          type="file"
          accept="image/jpeg,image/png"
          multiple
          className="hidden"
          onChange={(e) => {
            addImages(e.target.files);
            e.target.value = "";
          }}
        />

        <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <h2 className="font-semibold">Write your document</h2>

          <textarea
            id="text-editor"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Start typing your document here..."
            rows={7}
            className="mt-3 w-full resize-y rounded-xl border border-white/10 bg-black/20 p-3 text-sm leading-6 text-white outline-none placeholder:text-gray-500 focus:border-violet-400"
          />

          <button
            onClick={addTextPage}
            className="mt-3 w-full rounded-xl border border-violet-400/30 bg-violet-600/20 px-4 py-3 text-sm font-semibold transition hover:bg-violet-600/30"
          >
            + Add Text as PDF Page
          </button>
        </section>

        <section className="mt-9">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your PDF Pages</h2>
            <span className="text-xs text-gray-400">
              {pages.length} pages
            </span>
          </div>

          {pages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.03] px-5 py-12 text-center">
              <div className="text-4xl">📑</div>
              <p className="mt-3 font-medium">Your document is empty</p>
              <p className="mt-1 text-sm text-gray-500">
                Add images or type text to get started.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {pages.map((page, index) => (
                <div
                  key={page.id}
                  className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]"
                >
                  {page.type === "image" ? (
                    <img
                      src={page.preview}
                      alt={`PDF page ${index + 1}`}
                      className="h-48 w-full bg-white object-contain"
                    />
                  ) : (
                    <div className="min-h-40 bg-white p-4 text-gray-800">
                      <div className="mb-3 text-xs font-bold text-violet-700">
                        PDFLunaro Document
                      </div>
                      <p className="whitespace-pre-wrap break-words text-sm">
                        {page.content}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between p-3">
                    <span className="text-sm font-medium">
                      Page {index + 1} ·{" "}
                      {page.type === "image" ? "Image" : "Text"}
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
          Your images and text are processed in your browser. They are
          not uploaded to a PDFLunaro server. Standard PDF fonts may
          not support every special character.
        </p>
      </div>
    </main>
  );
}
