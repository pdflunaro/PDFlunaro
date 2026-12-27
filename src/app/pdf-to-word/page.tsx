
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  PageBreak,
} from "docx";

type ExtractedTextItem = {
  str: string;
  transform: number[];
};

function groupTextIntoLines(items: ExtractedTextItem[]) {
  const sorted = [...items].sort((a, b) => {
    const yDifference = b.transform[5] - a.transform[5];

    if (Math.abs(yDifference) > 3) return yDifference;

    return a.transform[4] - b.transform[4];
  });

  const lines: { y: number; items: ExtractedTextItem[] }[] = [];

  for (const item of sorted) {
    const y = item.transform[5];

    const existingLine = lines.find(
      (line) => Math.abs(line.y - y) <= 3
    );

    if (existingLine) {
      existingLine.items.push(item);
    } else {
      lines.push({ y, items: [item] });
    }
  }

  return lines
    .sort((a, b) => b.y - a.y)
    .map((line) =>
      line.items
        .sort((a, b) => a.transform[4] - b.transform[4])
        .map((item) => item.str)
        .join(" ")
        .trim()
    )
    .filter(Boolean);
}

export default function PDFToWord() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function selectFile(selected?: File) {
    if (!selected) return;

    if (
      selected.type !== "application/pdf" &&
      !selected.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please select a PDF file.");
      return;
    }

    if (selected.size > 30 * 1024 * 1024) {
      setMessage("Please select a PDF smaller than 30 MB.");
      return;
    }

    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setMessage("");
    setSuccess("");
    setProgress("");
  }

  function removeFile() {
    setFile(null);
    setPreviewUrl("");
    setMessage("");
    setSuccess("");
    setProgress("");
  }

  async function convertPDF() {
    if (!file) {
      setMessage("Please upload a PDF first.");
      return;
    }

    setLoading(true);
    setMessage("");
    setSuccess("");
    setProgress("Preparing your PDF...");

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

      pdfjs.GlobalWorkerOptions.workerSrc =
        `https://unpkg.com/pdfjs-dist@${pdfjs.version}/legacy/build/pdf.worker.min.mjs`;

      const buffer = await file.arrayBuffer();

      const pdf = await pdfjs.getDocument({
        data: new Uint8Array(buffer),
      }).promise;

      const paragraphs: Paragraph[] = [];
      let extractedCharacters = 0;

      for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
      ) {
        setProgress(
          `Extracting text from page ${pageNumber} of ${pdf.numPages}...`
        );

        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        const items = content.items.filter(
          (item: any) =>
            typeof item.str === "string" &&
            Array.isArray(item.transform)
        ) as ExtractedTextItem[];

        const lines = groupTextIntoLines(items);

        if (pageNumber > 1) {
          paragraphs.push(
            new Paragraph({
              children: [new PageBreak()],
            })
          );
        }

        for (const line of lines) {
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: line,
                  size: 22,
                }),
              ],
              spacing: {
                after: 120,
              },
            })
          );

          extractedCharacters += line.length;
        }
      }

      if (extractedCharacters === 0) {
        throw new Error(
          "No readable text found. This PDF may be scanned or image-based."
        );
      }

      setProgress("Creating your Word document...");

      const wordDocument = new Document({
        sections: [
          {
            properties: {},
            children: paragraphs,
          },
        ],
      });

      const blob = await Packer.toBlob(wordDocument);
      const downloadUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${file.name.replace(/\.pdf$/i, "")}.docx`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(downloadUrl);

      setSuccess(
        "Your Word document has been created and downloaded successfully!"
      );

      setProgress("");
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? `Conversion failed: ${error.message}`
          : "Something went wrong while converting your PDF."
      );

      setProgress("");
    } finally {
      setLoading(false);
    }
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
            📝
          </div>

          <h1 className="mt-6 text-4xl font-bold">
            PDF to Word
          </h1>

          <p className="mt-4 text-gray-400">
            Convert your PDF files into editable Word documents.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-6 md:p-8">

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-violet-400/40 bg-violet-500/[0.05] px-5 py-12 text-center hover:bg-violet-500/10">

            <span className="text-5xl">📂</span>

            <span className="mt-5 text-lg font-semibold">
              Choose your PDF
            </span>

            <span className="mt-2 text-sm text-gray-400">
              Upload a PDF up to 30 MB
            </span>

            <span className="mt-5 rounded-lg bg-violet-600 px-6 py-3 font-medium">
              Select PDF
            </span>

            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              disabled={loading}
              onChange={(e) => {
                selectFile(e.target.files?.[0]);
                e.currentTarget.value = "";
              }}
            />

          </label>

          {file && (
            <>
              <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4">

                <div className="flex items-center justify-between gap-3">

                  <div className="min-w-0">
                    <p className="break-all font-medium">
                      📄 {file.name}
                    </p>

                    <p className="mt-2 text-sm text-gray-400">
                      File size: {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={removeFile}
                    className="shrink-0 text-sm text-red-400 hover:text-red-300 disabled:opacity-40"
                  >
                    Remove
                  </button>

                </div>

              </div>

              {/* PDF PREVIEW */}

              <div className="mt-7">

                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">
                    PDF Preview
                  </h2>

                  <span className="text-xs text-gray-400">
                    Original document
                  </span>
                </div>

                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#171526]">

                  <iframe
                    key={previewUrl}
                    src={`${previewUrl}#toolbar=1&navpanes=0`}
                    title="PDF document preview"
                    className="h-[550px] w-full bg-white"
                  />

                </div>

                <p className="mt-2 text-xs text-gray-500">
                  Preview availability depends on your browser's built-in PDF viewer.
                </p>

              </div>

            </>
          )}

          <button
            type="button"
            onClick={convertPDF}
            disabled={loading || !file}
            className="mt-8 w-full rounded-xl bg-violet-600 px-6 py-4 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? "Converting PDF..." : "Convert PDF to Word"}
          </button>

          {progress && (
            <p className="mt-4 text-center text-sm text-violet-300">
              {progress}
            </p>
          )}

          {message && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center text-sm text-gray-300"
            >
              {message}
            </p>
          )}

          {success && (
            <div className="mt-6 rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-5 text-center">

              <h2 className="font-semibold text-violet-300">
                Conversion Complete!
              </h2>

              <p className="mt-3 text-sm text-gray-300">
                {success}
              </p>

            </div>
          )}

        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          Your PDF is processed in your browser. This version extracts
          selectable text. Scanned PDFs, images, tables and complex
          formatting may not be preserved.
        </p>

      </div>
    </main>
  );
}
