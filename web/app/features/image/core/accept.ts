const acceptedTypes = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export function isAcceptedImage(file: {
  readonly type: string;
  readonly name: string;
}): boolean {
  if (acceptedTypes.has(file.type)) return true;
  return /\.(jpe?g|png|webp)$/i.test(file.name);
}
