/*
 * LUỒNG CHẠY PYTHON RIÊNG (Web Worker)
 * Code học sinh chạy ở đây, tách khỏi trang web. Nếu code lặp vô hạn hoặc quá giờ,
 * trang chỉ cần dừng luồng này (terminate) và tạo luồng mới: trang không bị treo, không mất bài.
 */
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/';
importScripts(PYODIDE_URL + 'pyodide.js');

let pyReady = null;
function getPy() {
  if (!pyReady) pyReady = loadPyodide({ indexURL: PYODIDE_URL });
  return pyReady;
}

function cleanWorkspaceFiles(py, pName) {
  const candidates = [pName + '.INP', pName + '.inp', pName + '.OUT', pName + '.out'];
  try {
    for (const entry of py.FS.readdir('.')) {
      if (/\.(inp|out)$/i.test(entry)) candidates.push(entry);
    }
  } catch (e) {}
  for (const name of new Set(candidates)) {
    try { py.FS.unlink(name); } catch (e) {}
  }
}

function readFileIfAny(py, names) {
  for (const n of names) {
    try {
      const s = py.FS.readFile(n, { encoding: 'utf8' });
      if (s && s.trim()) return s;
    } catch (e) {}
  }
  return '';
}

self.onmessage = async (e) => {
  const msg = e.data || {};
  const id = msg.id;
  if (msg.type === 'warmup') {
    try { await getPy(); self.postMessage({ id, type: 'ready' }); }
    catch (err) { self.postMessage({ id, type: 'load-error', err: String(err && err.message || err) }); }
    return;
  }
  if (msg.type !== 'run') return;

  let py;
  try { py = await getPy(); }
  catch (err) { self.postMessage({ id, type: 'load-error', err: String(err && err.message || err) }); return; }

  const pName = String(msg.pName || 'BAI');
  const input = String(msg.input || '');
  const strictFileIO = Boolean(msg.strictFileIO);

  // Dọn tệp rác từ lần chạy trước để các test hoàn toàn độc lập
  cleanWorkspaceFiles(py, pName);

  if (strictFileIO) {
    // Chế độ Đội tuyển / Luyện Đề (chuẩn Themis): chỉ tạo TENBAI.INP viết HOA, không tạo sẵn .OUT
    const upperName = pName.toUpperCase();
    try { py.FS.writeFile(upperName + '.INP', input); } catch (e) {}
  } else {
    // Chế độ Lớp Cơ bản: chuẩn bị cả .INP/.inp và .OUT/.out
    for (const n of [pName + '.INP', pName + '.inp']) { try { py.FS.writeFile(n, input); } catch (e) {} }
    for (const n of [pName + '.OUT', pName + '.out']) { try { py.FS.writeFile(n, ''); } catch (e) {} }
  }

  py.globals.set('test_input_data', strictFileIO ? '' : input);
  py.globals.set('student_code', String(msg.code || ''));
  const stdinInit = strictFileIO ? "sys.stdin = io.StringIO('')" : "sys.stdin = io.StringIO(test_input_data)";
  await py.runPythonAsync('import sys, io\nsys.setrecursionlimit(1000)\n' + stdinInit + '\nsys.stdout = io.StringIO()');

  let err = null;
  const t0 = performance.now();
  try {
    // Mỗi lần chạy dùng một không gian tên mới, biến của test trước không lẫn sang test sau
    await py.runPythonAsync("exec(compile(student_code, 'bai_lam.py', 'exec'), {'__name__': '__main__'})");
  } catch (ex) {
    err = String(ex && ex.message || ex);
  }
  const ms = performance.now() - t0;

  // Đẩy bộ đệm ra tệp nếu học sinh chuyển hướng sys.stdout = open(...)
  try {
    await py.runPythonAsync([
      'import sys, io, gc',
      'for _f in (sys.stdout, sys.stderr):',
      '    if not isinstance(_f, io.StringIO):',
      '        try:',
      '            _f.flush()',
      '        except Exception:',
      '            pass',
      'gc.collect()',
    ].join('\n'));
  } catch (e) {}

  let out = '';
  if (strictFileIO) {
    const upperName = pName.toUpperCase();
    try {
      out = py.FS.readFile(upperName + '.OUT', { encoding: 'utf8' });
    } catch (ex) {
      if (!err) {
        err = 'Không tìm thấy tệp kết quả ' + upperName + '.OUT. Chế độ HSG (chuẩn Themis) bắt buộc đọc từ ' + upperName + '.INP và ghi ra đúng tên tệp ' + upperName + '.OUT (viết HOA), không dùng input()/print() trực tiếp.';
      }
    }
  } else {
    out = readFileIfAny(py, [pName + '.OUT', pName + '.out']);
    if (!out) {
      try { out = py.runPython('sys.stdout.getvalue()'); } catch (e) { out = ''; }
    }
  }
  self.postMessage({ id, type: 'result', ok: !err, out: String(out || '').trim(), err, ms });
};
