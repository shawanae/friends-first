import {
  boundaryQuestions,
  boundaryRelevant,
} from '@/lib/friends-first-boundaries';

export type PdfSection = {
  title: string;
  rows: Array<{ label: string; value: string }>;
};

type PdfAnswerValue = string | string[] | Record<string, number>;

type PdfAnswers = Record<string, PdfAnswerValue>;

function isPdfText(value: PdfAnswerValue | undefined): value is string {
  return typeof value === 'string';
}

export function shouldIncludeFriendsFirstPdfResponse(
  key: string,
  answers: PdfAnswers,
) {
  const hasText = (value: PdfAnswerValue | undefined) =>
    isPdfText(value) && value.trim().length > 0;

  const includes = (value: PdfAnswerValue | undefined, option: string) =>
    Array.isArray(value) && value.includes(option);

  if (key === 'genderOther')
    return answers.gender === 'Prefer to Self-describe';

  if (key === 'religionOther') return answers.religion === 'Other';

  if (key === 'nicotineTypes')
    return hasText(answers.nicotine) && answers.nicotine !== 'No';

  if (key === 'cannabisTypes')
    return hasText(answers.cannabis) && answers.cannabis !== 'No';

  if (key === 'petTypes') return answers.pets === 'Yes';

  if (key === 'petOther')
    return answers.pets === 'Yes' && includes(answers.petTypes, 'Other');

  if (key === 'dateGenderOther') return includes(answers.dateGender, 'Other');

  if (key === 'datePoliticsOther')
    return includes(answers.datePolitics, 'Other');

  if (key === 'flexibleAgeRange')
    return (
      boundaryRelevant('ageRange', answers) &&
      (answers.boundaryAge === 'Maybe' || answers.boundaryAge === 'Yes') &&
      hasText(answers.flexMinAge) &&
      hasText(answers.flexMaxAge)
    );

  const boundary = boundaryQuestions.find((question) => question.key === key);

  if (boundary) return boundaryRelevant(boundary.screenId, answers);

  return true;
}

type PdfLine = {
  text: string;
  font: 'regular' | 'bold';
  size: number;
  gapAfter: number;
  align?: 'left' | 'center';
  role?: 'brand';
  keepWithNext?: boolean;
};

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 54;
const START_Y = 738;
const BOTTOM_Y = 54;
const PDF_LINEN = '0.9765 0.9216 0.8784';
const PDF_ENVIRONMENT = '0.1686 0.0706 0.1255';
const PDF_ACTION = '0.8118 0.4078 0.2627';

function escapePdfText(value: string) {
  return value.replace(/([\\()])/g, '\\$1');
}

function wrapText(value: string, fontSize: number, bold = false) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  if (!context) throw new Error('Unable to measure PDF text.');

  context.font = `${bold ? 'bold ' : ''}${fontSize}px Arial, sans-serif`;
  const maxWidth = PAGE_WIDTH - 2 * MARGIN - 12;
  const words = value.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean);

  if (words.length === 0) return [''];

  const lines: string[] = [];
  let current = '';
  const fits = (text: string) => context.measureText(text).width <= maxWidth;

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;

    if (fits(candidate)) {
      current = candidate;

      continue;
    }

    if (current) lines.push(current);

    current = '';

    if (fits(word)) {
      current = word;

      continue;
    }

    for (const { segment } of new Intl.Segmenter(undefined, {
      granularity: 'grapheme',
    }).segment(word)) {
      if (current && !fits(current + segment)) {
        lines.push(current);
        current = '';
      }

      current += segment;
    }
  }

  if (current) lines.push(current);

  return lines;
}

function makeLines(sections: PdfSection[]) {
  const lines: PdfLine[] = [
    {
      text: 'Friends First',
      font: 'bold',
      size: 22,
      gapAfter: 6,
      align: 'center',
      role: 'brand',
    },
    {
      text: `Private response summary - ${new Date().toLocaleDateString('en-US')}`,
      font: 'regular',
      size: 10,
      gapAfter: 18,
      align: 'center',
    },
  ];

  for (const section of sections) {
    lines.push({
      text: section.title,
      font: 'bold',
      size: 15,
      gapAfter: 7,
      keepWithNext: true,
    });

    for (const row of section.rows) {
      const wrappedLabels = wrapText(row.label, 9, true);

      for (const [index, wrapped] of wrappedLabels.entries()) {
        lines.push({
          text: wrapped,
          font: 'bold',
          size: 9,
          gapAfter: index < wrappedLabels.length - 1 ? 1 : 2,
          keepWithNext: true,
        });
      }

      const wrappedLines = wrapText(row.value, 10);

      for (const [index, wrapped] of wrappedLines.entries()) {
        lines.push({
          text: wrapped,
          font: 'regular',
          size: 10,
          gapAfter: 1,
          keepWithNext: index < wrappedLines.length - 1,
        });
      }

      lines.push({ text: '', font: 'regular', size: 5, gapAfter: 5 });
    }

    lines.push({ text: '', font: 'regular', size: 5, gapAfter: 8 });
  }

  return lines;
}

function paginate(lines: PdfLine[]) {
  const pages: PdfLine[][] = [];
  let current: PdfLine[] = [];
  let y = START_Y;

  for (const [index, line] of lines.entries()) {
    const lineHeight = line.size * 1.25 + line.gapAfter;

    // Spacing alone must not create a new page.
    if (!line.text && (current.length === 0 || y - lineHeight < BOTTOM_Y))
      continue;

    let keptBlockHeight = lineHeight;
    let nextIndex = index;

    while (lines[nextIndex]?.keepWithNext && lines[nextIndex + 1]) {
      nextIndex += 1;
      keptBlockHeight +=
        lines[nextIndex].size * 1.25 + lines[nextIndex].gapAfter;
    }

    if (current.length > 0 && y - keptBlockHeight < BOTTOM_Y) {
      pages.push(current);
      current = [];
      y = START_Y;
    }

    current.push(line);
    y -= lineHeight;
  }

  if (current.length > 0) pages.push(current);

  return pages;
}

type PdfImage = {
  name: string;
  width: number;
  height: number;
  bytes: Uint8Array;
};

function imageForLine(line: PdfLine, name: string): PdfImage {
  const scale = 3;
  const width = PAGE_WIDTH - 2 * MARGIN;
  const height = line.size * 1.4;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const context = canvas.getContext('2d');

  if (!context) throw new Error('Unable to render PDF text.');
  context.scale(scale, scale);
  context.fillStyle = '#f9ebe0';
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#2b1220';
  context.font = `${line.font === 'bold' ? 'bold ' : ''}${line.size}px Arial, sans-serif`;
  context.fillText(line.text, 0, line.size);
  const encoded = canvas.toDataURL('image/jpeg', 0.95).split(',')[1];
  const binary = atob(encoded);

  return {
    name,
    width: canvas.width,
    height: canvas.height,
    bytes: Uint8Array.from(binary, (character) => character.charCodeAt(0)),
  };
}

function pageStream(lines: PdfLine[], pageNumber: number, pageCount: number) {
  let y = START_Y;

  const commands: string[] = [
    `${PDF_LINEN} rg 0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT} re f`,
    `${PDF_ACTION} rg ${MARGIN} 758 ${PAGE_WIDTH - 2 * MARGIN} 5 re f`,
    `${PDF_ENVIRONMENT} rg`,
  ];

  const images: PdfImage[] = [];

  for (const line of lines) {
    if (line.text) {
      if (line.role === 'brand') {
        const friendsText = 'Friends';
        const firstText = ' First';
        const friendsWidth = friendsText.length * line.size * 0.5;
        const firstWidth = firstText.length * line.size * 0.48;
        const textWidth = friendsWidth + firstWidth;
        const logoScale = line.size / 104;
        const archWidth = 84 * logoScale;
        const archHeight = 125 * logoScale;
        const archOffset = 17 * logoScale;
        const archMargin = 17 * logoScale;
        const archLift = 3 * logoScale;
        const groupWidth = archWidth - archMargin + textWidth;
        const groupX = (PAGE_WIDTH - groupWidth) / 2;
        const brandBaseline = y - 6;
        const archX = groupX + archOffset;
        const archBottom = brandBaseline - 4 + archLift;
        const archTop = archBottom + archHeight;
        const radius = archWidth / 2;
        const curve = radius * 0.5523;
        const archShoulder = archTop - radius;
        const wordmarkX = groupX + archWidth - archMargin;
        commands.push(
          `${PDF_ACTION} rg ${archX.toFixed(2)} ${archBottom.toFixed(2)} m ${archX.toFixed(2)} ${archShoulder.toFixed(2)} l ${archX.toFixed(2)} ${(archShoulder + curve).toFixed(2)} ${(archX + radius - curve).toFixed(2)} ${archTop.toFixed(2)} ${(archX + radius).toFixed(2)} ${archTop.toFixed(2)} c ${(archX + radius + curve).toFixed(2)} ${archTop.toFixed(2)} ${(archX + archWidth).toFixed(2)} ${(archShoulder + curve).toFixed(2)} ${(archX + archWidth).toFixed(2)} ${archShoulder.toFixed(2)} c ${(archX + archWidth).toFixed(2)} ${archBottom.toFixed(2)} l h f`,
          `${PDF_ENVIRONMENT} rg BT /F2 ${line.size} Tf 1 0 0 1 ${wordmarkX.toFixed(2)} ${brandBaseline.toFixed(2)} Tm (${friendsText}) Tj ET`,
          `${PDF_ENVIRONMENT} rg BT /F1 ${line.size} Tf 1 0 0 1 ${(wordmarkX + friendsWidth).toFixed(2)} ${brandBaseline.toFixed(2)} Tm (${firstText}) Tj ET`,
        );
      } else if (/[^\x20-\x7E]/.test(line.text)) {
        const image = imageForLine(line, `Im${images.length + 1}`);
        images.push(image);

        const actualText = `FEFF${Array.from(
          { length: line.text.length },
          (_, index) =>
            line.text.charCodeAt(index).toString(16).padStart(4, '0'),
        ).join('')}`;

        commands.push(
          `/Span << /ActualText <${actualText}> >> BDC q ${PAGE_WIDTH - 2 * MARGIN} 0 0 ${(line.size * 1.4).toFixed(2)} ${MARGIN} ${(y - line.size * 0.4).toFixed(2)} cm /${image.name} Do Q EMC`,
        );
      } else {
        const fontName = line.font === 'bold' ? 'F2' : 'F1';

        const estimatedWidth =
          line.text.length * line.size * (line.font === 'bold' ? 0.5 : 0.48);

        const x =
          line.align === 'center'
            ? Math.max(MARGIN, (PAGE_WIDTH - estimatedWidth) / 2)
            : MARGIN;

        commands.push(
          `BT /${fontName} ${line.size} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdfText(line.text)}) Tj ET`,
        );
      }
    }

    y -= line.size * 1.25 + line.gapAfter;
  }

  commands.push(
    `${PDF_ACTION} rg ${MARGIN} 43 ${PAGE_WIDTH - 2 * MARGIN} 1 re f`,
    `${PDF_ENVIRONMENT} rg BT /F1 8 Tf 1 0 0 1 ${PAGE_WIDTH - 96} 30 Tm (Page ${pageNumber} of ${pageCount}) Tj ET`,
  );

  return { stream: commands.join('\n'), images };
}

export function buildFriendsFirstPdf(sections: PdfSection[]) {
  const pages = paginate(makeLines(sections));
  const encoder = new TextEncoder();
  const objects: Uint8Array[] = [];
  const encoded = (value: string) => encoder.encode(value);

  const join = (parts: Uint8Array[]) => {
    const result = new Uint8Array(
      parts.reduce((size, part) => size + part.length, 0),
    );

    let offset = 0;

    for (const part of parts) {
      result.set(part, offset);
      offset += part.length;
    }

    return result;
  };

  const pageNumbers: number[] = [];
  objects[1] = encoded('<< /Type /Catalog /Pages 2 0 R >>');
  objects[3] = encoded(
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  );
  objects[4] = encoded(
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  );
  pages.forEach((page, index) => {
    const pageNumber = objects.length;
    pageNumbers.push(pageNumber);
    const { stream, images } = pageStream(page, index + 1, pages.length);
    const contentNumber = pageNumber + 1;

    const imageNumbers = images.map(
      (_, imageIndex) => contentNumber + 1 + imageIndex,
    );

    const imageResources = images
      .map(
        (image, imageIndex) => `/${image.name} ${imageNumbers[imageIndex]} 0 R`,
      )
      .join(' ');

    objects[pageNumber] = encoded(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${imageResources} >> >> /Contents ${contentNumber} 0 R >>`,
    );
    const streamBytes = encoded(stream);
    objects[contentNumber] = join([
      encoded(`<< /Length ${streamBytes.length} >>\nstream\n`),
      streamBytes,
      encoded('\nendstream'),
    ]);
    images.forEach((image, imageIndex) => {
      objects[imageNumbers[imageIndex]] = join([
        encoded(
          `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length} >>\nstream\n`,
        ),
        image.bytes,
        encoded('\nendstream'),
      ]);
    });
  });
  objects[2] = encoded(
    `<< /Type /Pages /Kids [${pageNumbers.map((number) => `${number} 0 R`).join(' ')}] /Count ${pages.length} >>`,
  );

  const documentParts: Uint8Array[] = [encoded('%PDF-1.4\n')];
  const offsets = [0];

  for (let index = 1; index < objects.length; index += 1) {
    offsets[index] = documentParts.reduce(
      (size, part) => size + part.length,
      0,
    );
    documentParts.push(
      encoded(`${index} 0 obj\n`),
      objects[index],
      encoded('\nendobj\n'),
    );
  }

  const xrefOffset = documentParts.reduce(
    (size, part) => size + part.length,
    0,
  );

  let trailer = `xref\n0 ${objects.length}\n0000000000 65535 f \n`;

  for (let index = 1; index < objects.length; index += 1) {
    trailer += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  }

  trailer +=
    `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\n` +
    `startxref\n${xrefOffset}\n%%EOF\n`;
  documentParts.push(encoded(trailer));

  return join(documentParts);
}
