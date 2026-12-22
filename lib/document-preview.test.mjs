import { getDocumentPreviewUrl } from "./document-preview.ts";
import assert from "node:assert/strict";
import test from "node:test";

test("previews PDFs from the original file", () => {
  assert.equal(
    getDocumentPreviewUrl({
      format: "pdf",
      fileUrl: "https://files.example.com/contract.pdf",
      fallbackUrl: "https://files.example.com/text-only-preview.html",
    }),
    "https://files.example.com/contract.pdf"
  );
});

test("uses the generated Office preview without an external viewer", () => {
  assert.equal(
    getDocumentPreviewUrl({
      format: "docx",
      fileUrl: "https://files.example.com/My Contract.docx",
      fallbackUrl: "https://files.example.com/text-only-preview.html",
    }),
    "https://files.example.com/text-only-preview.html"
  );
});

test("uses the browser copy of spreadsheets", () => {
  assert.equal(
    getDocumentPreviewUrl({
      format: "xlsx",
      fileUrl: "http://localhost:8000/report.xlsx",
      fallbackUrl: "http://localhost:8000/report-preview.html",
    }),
    "http://localhost:8000/report-preview.html"
  );
});
