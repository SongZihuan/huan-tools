import ToolRoute from './tool.tsx';

/** 文本主路径与功能 path 共用这一层，切换功能时不重挂工具，已输入内容得以保留。 */
export default function TextShell() {
  return <ToolRoute />;
}
