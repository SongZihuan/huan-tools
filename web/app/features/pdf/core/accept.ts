export const MAX_FILE_BYTES = 40 * 1024 * 1024;

export function isAcceptedPdf(file: {
  readonly type: string;
  readonly name: string;
}): boolean {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
}

export function pdfFileError(file: {
  readonly type: string;
  readonly name: string;
  readonly size: number;
}): 'unsupported' | 'too-large' | null {
  if (!isAcceptedPdf(file)) return 'unsupported';
  if (file.size > MAX_FILE_BYTES) return 'too-large';
  return null;
}
