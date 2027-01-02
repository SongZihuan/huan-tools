import ToolRoute from './tool.tsx';

/** PDF 主路径与功能 path 共用这一层，切换功能时不重挂工具，已选文件得以保留。 */
export default function PdfShell() {
  return <ToolRoute />;
}
