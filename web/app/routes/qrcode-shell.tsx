import ToolRoute from './tool.tsx';

/** 二维码主路径与功能 path 共用这一层，切换功能时不重挂工具，已填内容得以保留。 */
export default function QrcodeShell() {
  return <ToolRoute />;
}
