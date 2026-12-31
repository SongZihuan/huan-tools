/** 打包下载进行中时忽略重复触发；失败时把错误文案交给界面。 */
export async function runPackDownload(
  packing: { current: boolean },
  setPacking: (packing: boolean) => void,
  setError: (error: string | null) => void,
  run: () => void | Promise<void>,
  failedMessage: string,
): Promise<void> {
  if (packing.current) return;
  packing.current = true;
  setPacking(true);
  setError(null);
  try {
    await run();
  } catch {
    setError(failedMessage);
  } finally {
    packing.current = false;
    setPacking(false);
  }
}
