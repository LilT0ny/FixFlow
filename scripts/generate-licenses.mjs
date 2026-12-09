// Genera public/licencias-terceros.txt con el aviso de licencia de cada
// dependencia de producción (MIT, ISC, Apache, BSD y OFL exigen incluir el
// aviso de copyright al redistribuir el código, aunque esté minificado).
//
// Uso: node scripts/generate-licenses.mjs [--check]
//   --check  solo lista las licencias y falla si aparece una no permitida.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ALLOWED = new Set([
  'MIT', 'ISC', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD',
  'OFL-1.1', 'BlueOak-1.0.0', 'CC0-1.0', 'Unlicense', 'Python-2.0',
  '(MIT OR Apache-2.0)', '(MIT OR GPL-3.0-or-later)', '(MIT AND Zlib)', 'MIT OR Apache-2.0',
  'MIT/X11', 'MIT AND ISC',
  // Copyleft débil por archivo: OK mientras no se modifique. Solo se usa al compilar.
  'MPL-2.0',
]);

// Excepciones revisadas a mano (documentadas en docs/cumplimiento.md).
const KNOWN_EXCEPTIONS = new Set([
  // Sin licencia declarada. Dependencia transitiva de exceljs (unzipper → binary).
  // NO se distribuye: el build de navegador de exceljs (dist/exceljs.min.js) no la
  // incluye — verificado en dist/assets. Solo existe en node_modules. Ver docs/cumplimiento.md.
  'buffers@0.1.1',
]);

const root = process.cwd();
const check = process.argv.includes('--check');

const tree = JSON.parse(
  execSync('npm ls --omit=dev --all --json --long', { cwd: root, maxBuffer: 64 * 1024 * 1024 }).toString(),
);

const pkgs = new Map();
(function walk(deps) {
  for (const dep of Object.values(deps ?? {})) {
    if (!dep.path || pkgs.has(dep.path)) continue;
    pkgs.set(dep.path, dep);
    walk(dep.dependencies);
  }
})(tree.dependencies);

const licenseOf = (pkg) => {
  const l = pkg.license ?? pkg.licenses;
  if (typeof l === 'string') return l;
  if (Array.isArray(l)) return l.map(x => x.type ?? x).join(' OR ');
  if (l?.type) return l.type;
  return 'UNKNOWN';
};

const entries = [...pkgs.values()]
  .map(dep => {
    const pkg = JSON.parse(readFileSync(join(dep.path, 'package.json'), 'utf8'));
    const file = existsSync(dep.path)
      ? readdirSync(dep.path).find(f => /^(licen[cs]e|copying|notice)(\.|$)/i.test(f))
      : undefined;
    return {
      name: pkg.name,
      version: pkg.version,
      license: licenseOf(pkg),
      text: file ? readFileSync(join(dep.path, file), 'utf8').trim() : null,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const unique = [...new Map(entries.map(e => [`${e.name}@${e.version}`, e])).values()];
const disallowed = unique.filter(e => !ALLOWED.has(e.license) && !KNOWN_EXCEPTIONS.has(`${e.name}@${e.version}`));

if (check) {
  const counts = {};
  unique.forEach(e => { counts[e.license] = (counts[e.license] ?? 0) + 1; });
  console.log(counts);
  disallowed.forEach(e => console.log(`NO PERMITIDA: ${e.license}\t${e.name}@${e.version}`));
  process.exit(disallowed.length ? 1 : 0);
}

if (disallowed.length) {
  console.warn('[licencias] Revisar manualmente:', disallowed.map(e => `${e.name} (${e.license})`).join(', '));
}

const out = [
  'FixFlow — Avisos de licencias de software de terceros',
  `Generado automáticamente el ${new Date().toISOString().slice(0, 10)}. ${unique.length} paquetes.`,
  '',
  ...unique.flatMap(e => [
    '='.repeat(72),
    `${e.name}@${e.version} — ${e.license}`,
    '='.repeat(72),
    e.text ?? `(El paquete no incluye archivo de licencia; licencia declarada: ${e.license})`,
    '',
  ]),
].join('\n');

writeFileSync(join(root, 'public', 'licencias-terceros.txt'), out);
console.log(`[licencias] public/licencias-terceros.txt: ${unique.length} paquetes`);
