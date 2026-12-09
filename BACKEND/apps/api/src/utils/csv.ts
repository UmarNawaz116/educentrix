import { Request } from 'express';
import { CsvBodySchema } from '@educentrix/shared';

export interface ParsedCsv {
  headers: string[];
  rows: Array<{ rowNumber: number; values: Record<string, string> }>;
}

/**
 * Split a single CSV line respecting double-quoted fields and escaped quotes ("").
 */
function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

/**
 * Parse a CSV string into normalized lowercased headers and 1-based data row objects.
 * Row 1 is the header row; data rows start at rowNumber = 2.
 */
export function parseCsv(raw: string): ParsedCsv {
  const lines = raw
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const rows: ParsedCsv['rows'] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const values: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      values[headers[j]] = cols[j] ?? '';
    }
    rows.push({ rowNumber: i + 1, values });
  }

  return { headers, rows };
}

/**
 * Extract CSV text from either a raw text/csv body or `{ csv: string }` JSON body.
 */
export function extractCsvText(req: Request): string | null {
  if (typeof req.body === 'string' && req.body.trim().length > 0) {
    return req.body;
  }
  const parsed = CsvBodySchema.safeParse(req.body);
  if (parsed.success) {
    return parsed.data.csv;
  }
  return null;
}

