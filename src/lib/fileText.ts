import { strFromU8, unzipSync } from "fflate";

/**
 * The words inside an uploaded file. Word, Excel and PDF files aren't text, so reading them as if they
 * were sent the AI pages of gibberish. Throws, with something worth showing, when there's nothing to read.
 */
export async function fileToText(file: File): Promise<string> {
  const kind = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (kind === "doc" || kind === "ppt" || kind === "xls") throw new Error(`${file.name} is an older Office file. Save it as .${kind}x or PDF first.`);
  if (file.size > 20e6) throw new Error(`${file.name} is too big. The limit is 20 MB.`);
  let text: string;
  try {
    if (kind === "docx") text = wordText(new Uint8Array(await file.arrayBuffer()));
    else if (kind === "xlsx") text = excelText(new Uint8Array(await file.arrayBuffer()));
    else if (kind === "pdf") text = await pdfText(new Uint8Array(await file.arrayBuffer()));
    else if (kind === "html" || kind === "htm") text = htmlText(await file.text());
    else text = await file.text();
  } catch (err) {
    console.error(`Couldn't read ${file.name}:`, err);
    throw new Error(`Couldn't open ${file.name}. It may be damaged or password protected.`);
  }
  if (!text.trim()) {
    throw new Error(kind === "pdf" ? `${file.name} has no words to read. It might be a scan or photo.` : `${file.name} is empty.`);
  }
  return text.trim();
}

const parseXml = (xml: string) => new DOMParser().parseFromString(xml, "application/xml");

/** The parts of an Office file (they're zip files) that match, by name. */
function parts(data: Uint8Array, wanted: RegExp): Record<string, string> {
  const files = unzipSync(data, { filter: (f) => wanted.test(f.name) });
  return Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, strFromU8(bytes)]));
}

const children = (el: Element, name: string) => Array.from(el.children).filter((c) => c.localName === name);

function wordText(data: Uint8Array): string {
  const body = parseXml(parts(data, /^word\/document\.xml$/)["word/document.xml"]).getElementsByTagNameNS("*", "body")[0];

  const paragraph = (p: Element) =>
    Array.from(p.getElementsByTagNameNS("*", "*"))
      .map((n) => (n.localName === "t" ? n.textContent : n.localName === "tab" ? "\t" : n.localName === "br" ? "\n" : ""))
      .join("");

  const block = (el: Element): string[] => {
    if (el.localName === "p") return [paragraph(el)];
    if (el.localName === "tbl") {
      return children(el, "tr").map((tr) => children(tr, "tc").map((tc) => blocks(tc).join(" ").trim()).join(" | "));
    }
    if (el.localName === "sdt") return children(el, "sdtContent").flatMap(blocks);
    return [];
  };
  const blocks = (el: Element): string[] => Array.from(el.children).flatMap(block);

  return blocks(body).join("\n").replace(/\n{3,}/g, "\n\n");
}

function excelText(data: Uint8Array): string {
  const files = parts(data, /^xl\/(workbook\.xml|sharedStrings\.xml|_rels\/workbook\.xml\.rels|worksheets\/[^/]+\.xml)$/);
  const all = (xml: string | undefined, name: string) => (xml ? Array.from(parseXml(xml).getElementsByTagNameNS("*", name)) : []);
  const words = (el: Element) => Array.from(el.getElementsByTagNameNS("*", "t")).map((t) => t.textContent).join("");

  const shared = all(files["xl/sharedStrings.xml"], "si").map(words);
  const paths = new Map(
    all(files["xl/_rels/workbook.xml.rels"], "Relationship").map((r) => [
      r.getAttribute("Id"),
      `xl/${r.getAttribute("Target")?.replace(/^\/?(xl\/)?/, "")}`,
    ]),
  );
  const columnOf = (ref: string) => [...ref.replace(/\d/g, "")].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

  return all(files["xl/workbook.xml"], "sheet")
    .map((sheet) => {
      const id = Array.from(sheet.attributes).find((a) => a.localName === "id")?.value ?? null;
      const rows = all(files[paths.get(id) ?? ""], "row").map((row) => {
        const cells: string[] = [];
        children(row, "c").forEach((c, i) => {
          const raw = children(c, "v")[0]?.textContent ?? "";
          const type = c.getAttribute("t");
          const at = c.getAttribute("r") ? columnOf(c.getAttribute("r")!) : i;
          cells[at] = type === "s" ? shared[Number(raw)] ?? "" : type === "inlineStr" ? words(c) : type === "b" ? (raw === "1" ? "TRUE" : "FALSE") : raw;
        });
        return Array.from(cells, (v) => v ?? "").join(" | ");
      });
      return `Sheet: ${sheet.getAttribute("name")}\n${rows.filter((r) => /[^ |]/.test(r)).join("\n")}`;
    })
    .join("\n\n");
}

async function pdfText(data: Uint8Array): Promise<string> {
  // Big, so it's only fetched when someone actually adds a PDF
  const [pdfjs, { default: worker }] = await Promise.all([
    import("pdfjs-dist/legacy/build/pdf.mjs"),
    import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages: string[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const { items } = await (await pdf.getPage(n)).getTextContent();
    pages.push(items.map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : "") : "")).join(""));
  }
  await pdf.destroy();
  return pages.join("\n\n");
}

function htmlText(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script, style, noscript").forEach((el) => el.remove());
  return (doc.body.textContent ?? "").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n");
}
