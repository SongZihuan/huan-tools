import { useEffect, useRef, useState } from 'react';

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

/** 打包状态。packKey 变化时清掉上一次失败提示。 */
export function usePackDownload(packKey: string): {
  packing: boolean;
  packError: string | null;
  pack: (
    run: () => void | Promise<void>,
    failedMessage: string,
  ) => Promise<void>;
} {
  const packingRef = useRef(false);
  const [packing, setPacking] = useState(false);
  const [packError, setPackError] = useState<string | null>(null);
  useEffect(() => {
    setPackError(null);
    void packKey;
  }, [packKey]);
  return {
    packing,
    packError,
    pack: (run, failedMessage) =>
      runPackDownload(packingRef, setPacking, setPackError, run, failedMessage),
  };
}
