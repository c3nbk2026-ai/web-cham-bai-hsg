export type DiagnosticSeverity = 'error' | 'warning';

export interface PyDiagnostic {
  line: number;
  col: number;
  endLine: number;
  endCol: number;
  severity: DiagnosticSeverity;
  code: string;       // e.g. 'SyntaxError', 'IndentationError', 'TabError', 'NameError', 'SyntaxWarning'
  message: string;    // Standard Python error/warning message
  sourceLine?: string;
}

/**
 * Trích xuất thông tin dòng lỗi từ traceback Python khi chạy code gặp lỗi runtime (RE).
 */
export function parseRuntimeTraceback(errText: string): PyDiagnostic | null {
  if (!errText) return null;
  const lines = errText.trim().split(/\r?\n/);
  let lineNum = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    const m = lines[i].match(/File\s+"bai_lam\.py",\s+line\s+(\d+)/);
    if (m) {
      lineNum = parseInt(m[1], 10);
      break;
    }
  }
  if (!lineNum) return null;

  const lastLine = lines[lines.length - 1] || '';
  const errMatch = lastLine.match(/^([A-Za-z_][A-Za-z0-9_]*(?:Error|Exception|Warning)):\s*(.*)$/);
  const code = errMatch ? errMatch[1] : 'RuntimeError';
  const message = errMatch ? errMatch[2] : lastLine;

  return {
    line: lineNum,
    col: 1,
    endLine: lineNum,
    endCol: 1000,
    severity: 'error',
    code,
    message,
  };
}
