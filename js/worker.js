/* Ejecuta los programas fuera del hilo principal: un bucle infinito nunca congela la página. */
importScripts('java.js');
self.onmessage = (ev) => {
  const { id, code, runs, interactive, seed } = ev.data;
  const compiled = JavaMini.compile(code);
  const results = (runs || [{ input: [] }]).map(r => {
    const res = JavaMini.execute(compiled, { input: r.input || [], interactive: !!interactive, seed: seed || 12345, limit: 2e7 });
    return { status: res.status, out: res.out, errors: res.errors, warnings: res.warnings, exception: res.exception, why: res.why };
  });
  self.postMessage({ id, results });
};
