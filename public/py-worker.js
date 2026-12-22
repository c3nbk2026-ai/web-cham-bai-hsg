/*
 * LUỒNG CHẠY PYTHON RIÊNG (Web Worker)
 * Code học sinh chạy ở đây, tách khỏi trang web. Nếu code lặp vô hạn hoặc quá giờ,
 * trang chỉ cần dừng luồng này (terminate) và tạo luồng mới: trang không bị treo, không mất bài.
 */
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/';
importScripts(PYODIDE_URL + 'pyodide.js');

let pyReady = null;
let linterReady = false;
function getPy() {
  if (!pyReady) pyReady = loadPyodide({ indexURL: PYODIDE_URL });
  return pyReady;
}

const PY_LINTER_CODE = `
import ast, builtins, difflib, json, warnings

_BUILTINS = set(dir(builtins)) | {'__name__', '__file__', '__doc__', '__package__', '__spec__', '__builtins__'}

def _collect_target_names(node, out):
    if isinstance(node, ast.Name):
        out.add(node.id)
    elif isinstance(node, (ast.Tuple, ast.List)):
        for elt in node.elts:
            _collect_target_names(elt, out)
    elif isinstance(node, ast.Starred):
        _collect_target_names(node.value, out)

def _collect_pattern_names(pattern, out):
    if pattern is None:
        return
    if hasattr(ast, 'MatchAs') and isinstance(pattern, ast.MatchAs):
        if pattern.name:
            out.add(pattern.name)
        if pattern.pattern:
            _collect_pattern_names(pattern.pattern, out)
    elif hasattr(ast, 'MatchStar') and isinstance(pattern, ast.MatchStar):
        if pattern.name:
            out.add(pattern.name)
    elif hasattr(ast, 'MatchSequence') and isinstance(pattern, ast.MatchSequence):
        for p in pattern.patterns:
            _collect_pattern_names(p, out)
    elif hasattr(ast, 'MatchMapping') and isinstance(pattern, ast.MatchMapping):
        if pattern.rest:
            out.add(pattern.rest)
        for p in pattern.patterns:
            _collect_pattern_names(p, out)
    elif hasattr(ast, 'MatchClass') and isinstance(pattern, ast.MatchClass):
        for p in pattern.patterns:
            _collect_pattern_names(p, out)
        for p in pattern.kwd_patterns:
            _collect_pattern_names(p, out)
    elif hasattr(ast, 'MatchOr') and isinstance(pattern, ast.MatchOr):
        for p in pattern.patterns:
            _collect_pattern_names(p, out)

def _precollect_scope_defs(stmts):
    defs = set()
    has_star = False
    globals_or_nonlocals = set()
    for stmt in stmts:
        if isinstance(stmt, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            defs.add(stmt.name)
        elif isinstance(stmt, ast.Import):
            for alias in stmt.names:
                defs.add(alias.asname or alias.name.split('.')[0])
        elif isinstance(stmt, ast.ImportFrom):
            for alias in stmt.names:
                if alias.name == '*':
                    has_star = True
                else:
                    defs.add(alias.asname or alias.name)
        elif isinstance(stmt, ast.Assign):
            for t in stmt.targets:
                _collect_target_names(t, defs)
        elif isinstance(stmt, ast.AnnAssign):
            _collect_target_names(stmt.target, defs)
        elif isinstance(stmt, ast.AugAssign):
            _collect_target_names(stmt.target, defs)
        elif isinstance(stmt, (ast.For, ast.AsyncFor)):
            _collect_target_names(stmt.target, defs)
            d1, s1, g1 = _precollect_scope_defs(stmt.body)
            d2, s2, g2 = _precollect_scope_defs(stmt.orelse)
            defs |= d1 | d2
            has_star = has_star or s1 or s2
            globals_or_nonlocals |= g1 | g2
        elif isinstance(stmt, ast.While):
            d1, s1, g1 = _precollect_scope_defs(stmt.body)
            d2, s2, g2 = _precollect_scope_defs(stmt.orelse)
            defs |= d1 | d2
            has_star = has_star or s1 or s2
            globals_or_nonlocals |= g1 | g2
        elif isinstance(stmt, ast.If):
            d1, s1, g1 = _precollect_scope_defs(stmt.body)
            d2, s2, g2 = _precollect_scope_defs(stmt.orelse)
            defs |= d1 | d2
            has_star = has_star or s1 or s2
            globals_or_nonlocals |= g1 | g2
        elif isinstance(stmt, (ast.With, ast.AsyncWith)):
            for item in stmt.items:
                if item.optional_vars:
                    _collect_target_names(item.optional_vars, defs)
            d1, s1, g1 = _precollect_scope_defs(stmt.body)
            defs |= d1
            has_star = has_star or s1
            globals_or_nonlocals |= g1
        elif isinstance(stmt, ast.Try):
            d1, s1, g1 = _precollect_scope_defs(stmt.body)
            d2, s2, g2 = _precollect_scope_defs(stmt.orelse)
            d3, s3, g3 = _precollect_scope_defs(stmt.finalbody)
            defs |= d1 | d2 | d3
            has_star = has_star or s1 or s2 or s3
            globals_or_nonlocals |= g1 | g2 | g3
            for h in stmt.handlers:
                if h.name:
                    defs.add(h.name)
                dh, sh, gh = _precollect_scope_defs(h.body)
                defs |= dh
                has_star = has_star or sh
                globals_or_nonlocals |= gh
        elif hasattr(ast, 'Match') and isinstance(stmt, ast.Match):
            for case in stmt.cases:
                _collect_pattern_names(case.pattern, defs)
                dc, sc, gc = _precollect_scope_defs(case.body)
                defs |= dc
                has_star = has_star or sc
                globals_or_nonlocals |= gc
        elif isinstance(stmt, (ast.Global, ast.Nonlocal)):
            for n in stmt.names:
                globals_or_nonlocals.add(n)
    return defs, has_star, globals_or_nonlocals

class _ScopeChecker(ast.NodeVisitor):
    def __init__(self, source_lines):
        self.source_lines = source_lines
        self.diagnostics = []
        self.scopes = []  # list of dict: { 'names': set, 'has_star': bool }
        self.reported = set()

    def _is_defined(self, name):
        if name in _BUILTINS:
            return True
        for sc in reversed(self.scopes):
            if sc['has_star'] or name in sc['names']:
                return True
        return False

    def _all_known_names(self):
        names = set(_BUILTINS)
        for sc in self.scopes:
            names |= sc['names']
        return names

    def _add_undefined(self, node):
        key = (node.lineno, node.col_offset, node.id)
        if key in self.reported:
            return
        self.reported.add(key)
        col = (node.col_offset or 0) + 1
        end_line = getattr(node, 'end_lineno', None) or node.lineno
        end_col = (getattr(node, 'end_col_offset', None) or (node.col_offset + len(node.id))) + 1
        matches = difflib.get_close_matches(node.id, list(self._all_known_names()), n=1, cutoff=0.75)
        msg = f"Undefined name '{node.id}'"
        if matches:
            msg += f". Did you mean '{matches[0]}'?"
        self.diagnostics.append({
            'line': node.lineno,
            'col': col,
            'endLine': end_line,
            'endCol': end_col,
            'severity': 'warning',
            'code': 'NameError',
            'message': msg,
            'sourceLine': self.source_lines[node.lineno - 1] if 0 < node.lineno <= len(self.source_lines) else ''
        })

    def visit_Module(self, node):
        defs, has_star, _ = _precollect_scope_defs(node.body)
        self.scopes.append({'names': defs, 'has_star': has_star})
        for stmt in node.body:
            self.visit(stmt)
        self.scopes.pop()

    def _visit_func(self, node):
        # Visit decorators, defaults, annotations in enclosing scope
        for dec in node.decorator_list:
            self.visit(dec)
        for d in node.args.defaults:
            self.visit(d)
        for d in node.args.kw_defaults:
            if d is not None:
                self.visit(d)
        all_args = list(node.args.posonlyargs) + list(node.args.args) + list(node.args.kwonlyargs)
        if node.args.vararg:
            all_args.append(node.args.vararg)
        if node.args.kwarg:
            all_args.append(node.args.kwarg)
        for a in all_args:
            if a.annotation:
                self.visit(a.annotation)
        if node.returns:
            self.visit(node.returns)

        param_names = {a.arg for a in all_args}
        defs, has_star, gn = _precollect_scope_defs(node.body)
        self.scopes.append({'names': param_names | defs | gn, 'has_star': has_star})
        for stmt in node.body:
            self.visit(stmt)
        self.scopes.pop()

    def visit_FunctionDef(self, node):
        self._visit_func(node)

    def visit_AsyncFunctionDef(self, node):
        self._visit_func(node)

    def visit_ClassDef(self, node):
        for dec in node.decorator_list:
            self.visit(dec)
        for base in node.bases:
            self.visit(base)
        for kw in node.keywords:
            self.visit(kw.value)
        defs, has_star, gn = _precollect_scope_defs(node.body)
        self.scopes.append({'names': defs | gn, 'has_star': has_star})
        for stmt in node.body:
            self.visit(stmt)
        self.scopes.pop()

    def visit_Lambda(self, node):
        for d in node.args.defaults:
            self.visit(d)
        for d in node.args.kw_defaults:
            if d is not None:
                self.visit(d)
        all_args = list(node.args.posonlyargs) + list(node.args.args) + list(node.args.kwonlyargs)
        if node.args.vararg:
            all_args.append(node.args.vararg)
        if node.args.kwarg:
            all_args.append(node.args.kwarg)
        self.scopes.append({'names': {a.arg for a in all_args}, 'has_star': False})
        self.visit(node.body)
        self.scopes.pop()

    def _visit_comp(self, generators, elts):
        comp_names = set()
        self.scopes.append({'names': comp_names, 'has_star': False})
        for gen in generators:
            self.visit(gen.iter)
            _collect_target_names(gen.target, comp_names)
            for cond in gen.ifs:
                self.visit(cond)
        for e in elts:
            self.visit(e)
        self.scopes.pop()

    def visit_ListComp(self, node):
        self._visit_comp(node.generators, [node.elt])

    def visit_SetComp(self, node):
        self._visit_comp(node.generators, [node.elt])

    def visit_GeneratorExp(self, node):
        self._visit_comp(node.generators, [node.elt])

    def visit_DictComp(self, node):
        self._visit_comp(node.generators, [node.key, node.value])

    def visit_NamedExpr(self, node):
        self.visit(node.value)
        if self.scopes:
            _collect_target_names(node.target, self.scopes[-1]['names'])

    def visit_Name(self, node):
        if isinstance(node.ctx, ast.Load):
            if not self._is_defined(node.id):
                self._add_undefined(node)

def _nbk_lint_python(code_str):
    source_lines = code_str.splitlines()
    diags = []
    if not code_str or not code_str.strip():
        return json.dumps(diags)

    # 1. Compile để bắt chính xác SyntaxError, IndentationError, TabError và SyntaxWarning
    try:
        with warnings.catch_warnings(record=True) as caught:
            warnings.simplefilter('always', SyntaxWarning)
            compile(code_str, 'bai_lam.py', 'exec')
            for w in caught:
                if issubclass(w.category, SyntaxWarning):
                    ln = int(w.lineno or 1)
                    src = source_lines[ln - 1] if 0 < ln <= len(source_lines) else ''
                    diags.append({
                        'line': ln,
                        'col': 1,
                        'endLine': ln,
                        'endCol': max(2, len(src) + 1),
                        'severity': 'warning',
                        'code': 'SyntaxWarning',
                        'message': str(w.message),
                        'sourceLine': src
                    })
    except SyntaxError as e:
        ln = int(e.lineno or 1)
        col = int(e.offset or 1)
        end_ln = int(getattr(e, 'end_lineno', None) or ln)
        end_col = int(getattr(e, 'end_offset', None) or (col + 1))
        if end_ln == ln and end_col <= col:
            end_col = col + 1
        src = source_lines[ln - 1] if 0 < ln <= len(source_lines) else (e.text or '').rstrip('\\n')
        diags.append({
            'line': ln,
            'col': max(1, col),
            'endLine': max(ln, end_ln),
            'endCol': max(2, end_col),
            'severity': 'error',
            'code': type(e).__name__,
            'message': e.msg or str(e),
            'sourceLine': src
        })
        return json.dumps(diags)

    # 2. Phân tích AST kiểm tra biến/hàm chưa định nghĩa (giống VS Code / Thonny)
    try:
        tree = ast.parse(code_str, filename='bai_lam.py')
        checker = _ScopeChecker(source_lines)
        checker.visit(tree)
        diags.extend(checker.diagnostics)
    except Exception:
        pass

    return json.dumps(diags[:30])
`;

async function ensureLinter(py) {
  if (linterReady) return;
  await py.runPythonAsync(PY_LINTER_CODE);
  linterReady = true;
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
    try {
      const py = await getPy();
      await ensureLinter(py);
      self.postMessage({ id, type: 'ready' });
    }
    catch (err) { self.postMessage({ id, type: 'load-error', err: String(err && err.message || err) }); }
    return;
  }
  if (msg.type === 'lint') {
    let py;
    try {
      py = await getPy();
      await ensureLinter(py);
      py.globals.set('_nbk_lint_src', String(msg.code || ''));
      const raw = await py.runPythonAsync('_nbk_lint_python(_nbk_lint_src)');
      const diagnostics = JSON.parse(String(raw || '[]'));
      self.postMessage({ id, type: 'lint-result', diagnostics });
    } catch (err) {
      self.postMessage({ id, type: 'lint-result', diagnostics: [], err: String(err && err.message || err) });
    }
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
