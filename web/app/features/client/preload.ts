const ASSET_EXTENSION =
  /\.(?:png|jpe?g|gif|webp|svg|ico|avif|woff2?|ttf|otf)$/i;

export function isFontOrImage(pathname: string): boolean {
  return ASSET_EXTENSION.test(pathname);
}

/** 模块预加载失败时，同一会话只自动刷新一次。图片和字体失败不刷新。 */
export function shouldReloadPreloadError(input: {
  readonly url: string;
  readonly alreadyRetried: boolean;
}): boolean {
  if (input.alreadyRetried) return false;
  let pathname = input.url;
  try {
    pathname = new URL(input.url, 'https://tools.song-zh.com').pathname;
  } catch {
    return false;
  }
  return !isFontOrImage(pathname);
}
