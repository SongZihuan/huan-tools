export type AnalyticsGateInput = {
  readonly hostname: string;
  readonly productionHost: string;
  readonly publicId: string | undefined;
};

/** 正式域名且公开标识非空时才返回该标识。预览域名和缺失标识都跳过。 */
export function analyticsPublicId(
  input: AnalyticsGateInput,
): string | undefined {
  const id = input.publicId?.trim();
  if (!id) return undefined;
  if (input.hostname !== input.productionHost) return undefined;
  return id;
}
