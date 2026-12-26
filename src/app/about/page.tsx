
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about PDFLunaro, a collection of simple and free online PDF tools.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="mb-6 text-4xl font-bold">About PDFLunaro</h1>

      <p className="mb-6 text-lg leading-8">
        PDFLunaro is a simple online platform designed to make working
        with PDF files easier. Our goal is to provide useful PDF tools
        in one convenient place.
      </p>

      <h2 className="mb-3 mt-10 text-2xl font-semibold">
        What We Offer
      </h2>

      <p className="mb-6 leading-7">
        You can merge, split, compress, rotate and convert PDF files
        using our collection of online tools.
      </p>

      <h2 className="mb-3 mt-10 text-2xl font-semibold">
        Our Mission
      </h2>

      <p className="mb-6 leading-7">
        We aim to make everyday PDF tasks simple and accessible through
        an easy-to-use experience.
      </p>

      <h2 className="mb-3 mt-10 text-2xl font-semibold">
        Contact Us
      </h2>

      <p className="leading-7">
        Have a question or suggestion? Contact us at{" "}
        <a
          href="mailto:pdflunaro@gmail.com"
          className="text-blue-600 underline"
        >
          pdflunaro@gmail.com
        </a>
        .
      </p>
    </main>
  );
}
