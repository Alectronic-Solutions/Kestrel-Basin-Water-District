// Writes tagged PDFs that follow PDF/UA-1, the accessibility standard for PDF files: a real heading, list
// and form structure, a title and a language, embedded fonts, and form fields that can be typed into and
// that say their own names to a screen reader. No packages. Runs only while the site is being built.
import { deflateSync, inflateSync } from "node:zlib";
import { createHash } from "node:crypto";
import fonts from "./publicSans.json" with { type: "json" };

export interface PdfField {
  label: string;
  /** "area" is a taller box. A choice is a row of boxes to tick: one only, unless `multiple`. */
  type?: "text" | "area" | "choice";
  options?: string[];
  multiple?: boolean;
}

export type PdfBlock =
  | { kind: "heading"; text: string; /** Space to keep together with the heading, in points. */ keep?: number }
  | { kind: "text"; text: string }
  | { kind: "list"; items: string[]; numbered?: boolean }
  | { kind: "facts"; rows: [label: string, value: string][] }
  | { kind: "fields"; rows: PdfField[][] };

export interface PdfDocument {
  language: "en" | "es";
  title: string;
  subtitle?: string;
  /** Name on the letterhead, then one line for each string in `contact`. */
  organization: string;
  contact: string[];
  /** Small line at the foot of every page. */
  footer: string;
  /** "Page 1 of 2" in the language of the document. */
  pageLabel: (page: number, total: number) => string;
  /** Three hex colours: the bar and headings, the thin rule, and the fields. */
  colors: { heading: string; rule: string };
  blocks: PdfBlock[];
}

type Weight = "regular" | "bold";
type Ref = number;

const W = 612;
const H = 792;
const MARGIN = 54;
const INNER = W - MARGIN * 2;
const BOTTOM = 62;
const INK = "#2B3340";

/** Characters that Windows Latin text keeps outside the usual places. */
const SPECIAL: Record<string, number> = {
  "\u20ac": 0x80, "\u2026": 0x85, "\u2018": 0x91, "\u2019": 0x92, "\u201c": 0x93, "\u201d": 0x94, "\u2022": 0x95, "\u2013": 0x96, "\u2122": 0x99,
};

function encode(text: string): number[] {
  return [...text].map((char) => {
    const code = char.codePointAt(0) ?? 63;
    if (SPECIAL[char]) return SPECIAL[char];
    return (code >= 32 && code < 127) || (code >= 160 && code < 256) ? code : 63;
  });
}

const hex = (codes: number[]) => `<${codes.map((c) => c.toString(16).padStart(2, "0")).join("")}>`;
const shown = (text: string) => hex(encode(text));
/** Titles and field names are stored as UTF-16, so every accent survives. */
const utf16 = (text: string) => `<feff${[...Array(text.length).keys()].map((i) => text.charCodeAt(i).toString(16).padStart(4, "0")).join("")}>`;
const rgb = (color: string) => [1, 3, 5].map((i) => (parseInt(color.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");
const xml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const n = (value: number) => String(Math.round(value * 100) / 100);

function widthOf(text: string, size: number, weight: Weight): number {
  return (encode(text).reduce((sum, code) => sum + fonts[weight].widths[code - 32], 0) * size) / 1000;
}

function wrap(text: string, size: number, weight: Weight, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/ +/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && widthOf(next, size, weight) > max) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

interface Node {
  tag: string;
  kids: (Node | { page: number; mcid: number } | { widget: Ref; page: number })[];
  attributes?: string;
}

export function makePdf(doc: PdfDocument): Uint8Array<ArrayBuffer> {
  const objects: (string | Buffer)[] = [];
  const reserve = (): Ref => objects.push("") as Ref;
  const put = (ref: Ref, body: string | Buffer) => { objects[ref - 1] = body; };
  const add = (body: string | Buffer): Ref => objects.push(body) as Ref;
  const stream = (dict: string, data: string | Buffer): Buffer => {
    const packed = deflateSync(typeof data === "string" ? Buffer.from(data, "latin1") : data, { level: 9 });
    return Buffer.concat([Buffer.from(`<< ${dict} /Filter /FlateDecode /Length ${packed.length} >>\nstream\n`), packed, Buffer.from("\nendstream")]);
  };

  const catalog = reserve();
  const pagesRef = reserve();
  const treeRoot = reserve();
  const fontRefs = {} as Record<Weight, Ref>;
  for (const weight of ["regular", "bold"] as const) {
    const font = fonts[weight];
    const file = add(stream(`/Length1 ${font.length}`, inflateFont(font.data)));
    const descriptor = add(
      `<< /Type /FontDescriptor /FontName /${font.name} /Flags 32 /FontBBox [${font.bbox.join(" ")}] /ItalicAngle 0 /Ascent ${font.ascent} /Descent ${font.descent} /CapHeight ${font.capHeight} /StemV ${font.stemV} /FontFile2 ${file} 0 R >>`,
    );
    fontRefs[weight] = add(
      `<< /Type /Font /Subtype /TrueType /BaseFont /${font.name} /FirstChar 32 /LastChar 255 /Widths [${font.widths.join(" ")}] /Encoding /WinAnsiEncoding /FontDescriptor ${descriptor} 0 R >>`,
    );
  }
  const resources = `<< /Font << /R ${fontRefs.regular} 0 R /B ${fontRefs.bold} 0 R >> >>`;

  const root: Node = { tag: "Document", kids: [] };
  const pages: { ref: Ref; ops: string[]; marks: Node[]; widgets: Ref[] }[] = [];
  const fieldRefs: Ref[] = [];
  /** Form fields, in order, with the structure element each one belongs to. */
  const widgetNodes: { widget: Ref; node: Node }[] = [];
  let y = 0;

  const page = () => pages[pages.length - 1];
  const newPage = () => {
    pages.push({ ref: reserve(), ops: [], marks: [], widgets: [] });
    page().ops.push("/Artifact BMC", `${rgb(doc.colors.heading)} rg 0 ${H - 9} ${W} 9 re f`, "EMC");
    y = H - MARGIN;
  };
  const room = (height: number) => { if (y - height < BOTTOM) newPage(); };

  const write = (node: Node, text: string, x: number, baseline: number, size: number, weight: Weight, color: string) => {
    const mcid = page().marks.length;
    page().marks.push(node);
    node.kids.push({ page: pages.length - 1, mcid });
    page().ops.push(
      `/${node.tag} << /MCID ${mcid} >> BDC`,
      `BT ${rgb(color)} rg /${weight === "bold" ? "B" : "R"} ${size} Tf ${n(x)} ${n(baseline)} Td ${shown(text)} Tj ET`,
      "EMC",
    );
  };
  const decorate = (...ops: string[]) => page().ops.push("/Artifact BMC", ...ops, "EMC");

  /** Wrapped text that belongs to one structure element, even across a page break. */
  const flow = (node: Node, text: string, size: number, weight: Weight, color: string, leading: number, x = MARGIN, max = INNER) => {
    for (const line of wrap(text, size, weight, max)) {
      room(leading);
      y -= leading;
      // A space between lines keeps the last and first words apart when the text is read out.
      write(node, `${line} `, x, y, size, weight, color);
    }
  };
  const child = (parent: Node, tag: string, attributes?: string): Node => {
    const node: Node = { tag, kids: [], attributes };
    parent.kids.push(node);
    return node;
  };

  const box = (x: number, top: number, width: number, height: number) =>
    decorate(`0.75 w ${rgb("#6B7280")} RG ${n(x)} ${n(top - height)} ${n(width)} ${n(height)} re S`);

  const widget = (node: Node, rect: number[], body: string): Ref => {
    const ref = reserve();
    put(
      ref,
      `<< /Type /Annot /Subtype /Widget /F 4 /P ${page().ref} 0 R /Rect [${rect.map(n).join(" ")}] /StructParent @${widgetNodes.length}@ ${body} >>`,
    );
    page().widgets.push(ref);
    node.kids.push({ widget: ref, page: pages.length - 1 });
    widgetNodes.push({ widget: ref, node });
    return ref;
  };
  const drawing = (width: number, height: number, ops: string) =>
    add(stream(`/Type /XObject /Subtype /Form /BBox [0 0 ${n(width)} ${n(height)}] /Resources ${resources}`, ops));

  const names = new Set<string>();
  const nameFor = (label: string) => {
    const base = label.normalize("NFD").replace(/[^A-Za-z0-9 ]/g, "").trim().replace(/ +/g, "_").slice(0, 40) || "field";
    let name = base;
    for (let i = 2; names.has(name); i += 1) name = `${base}_${i}`;
    names.add(name);
    return name;
  };

  const LABEL = 9.5;
  const textField = (parent: Node, field: PdfField, x: number, width: number, top: number, labelHeight: number) => {
    const wrapper = child(parent, "Div");
    const label = child(wrapper, "P");
    wrap(field.label, LABEL, "bold", width).forEach((line, i) => write(label, `${line} `, x, top - 10 - i * 12, LABEL, "bold", INK));
    const height = field.type === "area" ? 62 : 21;
    const boxTop = top - labelHeight - 4;
    box(x, boxTop, width, height);
    const form = child(wrapper, "Form");
    const look = drawing(width, height, "/Tx BMC EMC");
    fieldRefs.push(
      widget(
        form,
        [x, boxTop - height, x + width, boxTop],
        `/FT /Tx /T ${utf16(nameFor(field.label))} /TU ${utf16(field.label)} /DA (/R ${field.type === "area" ? 10 : 11} Tf 0 g) ${field.type === "area" ? "/Ff 4096 " : ""}/AP << /N ${look} 0 R >>`,
      ),
    );
    return labelHeight + 4 + height;
  };

  const choiceField = (parent: Node, field: PdfField) => {
    const options = field.options ?? [];
    const wrapper = child(parent, "Div");
    flow(child(wrapper, "P"), field.label, LABEL, "bold", INK, 12);
    y -= 5;
    const name = nameFor(field.label);
    const group = field.multiple ? 0 : reserve();
    const kids: Ref[] = [];
    let x = MARGIN;
    options.forEach((option, i) => {
      const width = 19 + widthOf(option, 10.5, "regular") + 20;
      if (x > MARGIN && x + width > W - MARGIN) {
        x = MARGIN;
        y -= 20;
      }
      room(18);
      const top = y;
      const mark = `${rgb(INK)} RG 1.8 w 1 J 3 6.4 m 5.4 3.6 l 9.4 9 l S`;
      const on = drawing(12, 12, mark);
      const off = drawing(12, 12, "");
      decorate(`0.9 w ${rgb("#6B7280")} RG ${n(x)} ${n(top - 14)} 12 12 re S`);
      const item = child(wrapper, "P");
      const form = child(item, "Form");
      // Both names are read out: the question and the answer this box stands for.
      const said = utf16(`${field.label} ${option}`);
      const state = `/AS /Off /AP << /N << /Choice${i} ${on} 0 R /Off ${off} 0 R >> >>`;
      const ref = widget(
        form,
        [x, top - 14, x + 12, top - 2],
        field.multiple ? `/FT /Btn /T ${utf16(`${name}_${i + 1}`)} /TU ${said} /V /Off ${state}` : `/Parent ${group} 0 R /TU ${said} ${state}`,
      );
      if (field.multiple) fieldRefs.push(ref);
      else kids.push(ref);
      write(item, `${option} `, x + 19, top - 12, 10.5, "regular", INK);
      x += width;
    });
    if (!field.multiple) {
      put(group, `<< /FT /Btn /Ff 49152 /T ${utf16(name)} /TU ${utf16(field.label)} /V /Off /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] >>`);
      fieldRefs.push(group);
    }
    y -= 30;
  };

  // ---- the page itself ----
  newPage();
  const letterhead = child(root, "Div");
  flow(child(letterhead, "P"), doc.organization, 14, "bold", doc.colors.heading, 18);
  for (const line of doc.contact) flow(child(letterhead, "P"), line, 9.5, "regular", INK, 13);
  y -= 9;
  decorate(`1.5 w ${rgb(doc.colors.rule)} RG ${MARGIN} ${n(y)} m ${W - MARGIN} ${n(y)} l S`);
  y -= 12;
  flow(child(root, "H1"), doc.title, 20, "bold", doc.colors.heading, 25);
  if (doc.subtitle) {
    y -= 2;
    flow(child(root, "P"), doc.subtitle, 11.5, "regular", INK, 16);
  }
  y -= 8;

  let section = root;
  for (const block of doc.blocks) {
    if (block.kind === "heading") {
      room(block.keep ?? 64);
      y -= 10;
      section = child(root, "Sect");
      flow(child(section, "H2"), block.text, 13, "bold", doc.colors.heading, 18);
      y -= 4;
    } else if (block.kind === "text") {
      flow(child(section, "P"), block.text, 11, "regular", INK, 16);
      y -= 7;
    } else if (block.kind === "facts") {
      const column = Math.max(...block.rows.map(([label]) => widthOf(label, 11, "bold"))) + 16;
      for (const [label, value] of block.rows) {
        const row = child(section, "P");
        room(16);
        write(row, `${label} `, MARGIN, y - 16, 11, "bold", INK);
        flow(row, value, 11, "regular", INK, 16, MARGIN + column, INNER - column);
        y -= 2;
      }
      y -= 7;
    } else if (block.kind === "list") {
      const list = child(section, "L", `/O /List /ListNumbering /${block.numbered ? "Decimal" : "Disc"}`);
      block.items.forEach((text, i) => {
        const item = child(list, "LI");
        room(16);
        write(child(item, "Lbl"), block.numbered ? `${i + 1}.` : "\u2022", MARGIN + 4, y - 16, 11, block.numbered ? "bold" : "regular", INK);
        flow(child(item, "LBody"), text, 11, "regular", INK, 16, MARGIN + 26, INNER - 26);
        y -= 4;
      });
      y -= 5;
    } else {
      y -= 4;
      for (const row of block.rows) {
        if (row.length === 1 && row[0].type === "choice") {
          room(50);
          choiceField(section, row[0]);
          continue;
        }
        const gap = 16;
        const width = (INNER - gap * (row.length - 1)) / row.length;
        const labels = Math.max(...row.map((field) => wrap(field.label, LABEL, "bold", width).length)) * 12;
        room(labels + 4 + (row.some((field) => field.type === "area") ? 62 : 21));
        const top = y;
        const used = row.map((field, i) => textField(section, field, MARGIN + i * (width + gap), width, top, labels));
        y -= Math.max(...used) + 9;
      }
    }
  }

  // ---- foot of each page ----
  pages.forEach((current, i) => {
    const label = doc.pageLabel(i + 1, pages.length);
    current.ops.push(
      "/Artifact << /Type /Pagination /Subtype /Footer >> BDC",
      `0.5 w ${rgb("#9AA3AF")} RG ${MARGIN} 46 m ${W - MARGIN} 46 l S`,
      `BT ${rgb("#4B5563")} rg /R 8.5 Tf ${MARGIN} 32 Td ${shown(doc.footer)} Tj ET`,
      `BT ${rgb("#4B5563")} rg /R 8.5 Tf ${n(W - MARGIN - widthOf(label, 8.5, "regular"))} 32 Td ${shown(label)} Tj ET`,
      "EMC",
    );
  });

  // ---- structure tree ----
  const nodeRefs = new Map<Node, Ref>();
  const number = (node: Node) => {
    nodeRefs.set(node, reserve());
    for (const kid of node.kids) if ("tag" in kid) number(kid);
  };
  number(root);
  const describe = (node: Node, parent: Ref) => {
    const self = nodeRefs.get(node) as Ref;
    const kids = node.kids.map((kid) => {
      if ("tag" in kid) {
        describe(kid, self);
        return `${nodeRefs.get(kid)} 0 R`;
      }
      if ("widget" in kid) return `<< /Type /OBJR /Obj ${kid.widget} 0 R /Pg ${pages[kid.page].ref} 0 R >>`;
      return `<< /Type /MCR /Pg ${pages[kid.page].ref} 0 R /MCID ${kid.mcid} >>`;
    });
    put(self, `<< /Type /StructElem /S /${node.tag} /P ${parent} 0 R ${node.attributes ? `/A << ${node.attributes} >> ` : ""}/K [${kids.join(" ")}] >>`);
  };
  describe(root, treeRoot);

  const numbers = pages.map((current, i) => `${i} [${current.marks.map((node) => `${nodeRefs.get(node)} 0 R`).join(" ")}]`);
  widgetNodes.forEach(({ widget: ref, node }, i) => {
    numbers.push(`${pages.length + i} ${nodeRefs.get(node)} 0 R`);
    put(ref, String(objects[ref - 1]).replace(`@${i}@`, String(pages.length + i)));
  });
  put(treeRoot, `<< /Type /StructTreeRoot /K [${nodeRefs.get(root)} 0 R] /ParentTree << /Nums [${numbers.join(" ")}] >> /ParentTreeNextKey ${numbers.length} >>`);

  pages.forEach((current, i) => {
    const content = add(stream("", current.ops.join("\n")));
    put(
      current.ref,
      `<< /Type /Page /Parent ${pagesRef} 0 R /MediaBox [0 0 ${W} ${H}] /Resources ${resources} /Contents ${content} 0 R /StructParents ${i} /Tabs /S${current.widgets.length ? ` /Annots [${current.widgets.map((w) => `${w} 0 R`).join(" ")}]` : ""} >>`,
    );
  });
  put(pagesRef, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((p) => `${p.ref} 0 R`).join(" ")}] >>`);

  const metadata = Buffer.from(
    `<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xml(doc.title)}</rdf:li></rdf:Alt></dc:title><dc:creator><rdf:Seq><rdf:li>${xml(doc.organization)}</rdf:li></rdf:Seq></dc:creator><dc:language><rdf:Bag><rdf:li>${doc.language}</rdf:li></rdf:Bag></dc:language><pdfuaid:part>1</pdfuaid:part></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`,
    "utf8",
  );
  const metadataRef = add(
    Buffer.concat([Buffer.from(`<< /Type /Metadata /Subtype /XML /Length ${metadata.length} >>\nstream\n`), metadata, Buffer.from("\nendstream")]),
  );
  const acroForm = fieldRefs.length
    ? ` /AcroForm << /Fields [${fieldRefs.map((f) => `${f} 0 R`).join(" ")}] /DR ${resources} /DA (/R 11 Tf 0 g) >>`
    : "";
  put(
    catalog,
    `<< /Type /Catalog /Pages ${pagesRef} 0 R /Lang (${doc.language === "es" ? "es-US" : "en-US"}) /MarkInfo << /Marked true >> /StructTreeRoot ${treeRoot} 0 R /ViewerPreferences << /DisplayDocTitle true >> /Metadata ${metadataRef} 0 R${acroForm} >>`,
  );
  const info = add(`<< /Title ${utf16(doc.title)} /Author ${utf16(doc.organization)} >>`);

  // ---- the file ----
  const parts: Buffer[] = [Buffer.from("%PDF-1.7\n%\u00e2\u00e3\u00cf\u00d3\n", "latin1")];
  let length = parts[0].length;
  const offsets = objects.map((body, i) => {
    const offset = length;
    const part = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), typeof body === "string" ? Buffer.from(body, "latin1") : body, Buffer.from("\nendobj\n")]);
    parts.push(part);
    length += part.length;
    return offset;
  });
  const id = createHash("sha256").update(Buffer.concat(parts)).digest("hex").slice(0, 32);
  parts.push(
    Buffer.from(
      `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R /ID [<${id}> <${id}>] >>\nstartxref\n${length}\n%%EOF\n`,
    ),
  );
  return new Uint8Array(Buffer.concat(parts));
}

function inflateFont(data: string): Buffer {
  return inflateSync(Buffer.from(data, "base64"));
}
