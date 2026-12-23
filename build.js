// Turns src/ and the Excel files into the finished page in dist/: npm run build
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import esbuild from 'esbuild';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/samples', { recursive: true });
cpSync('src/index.html', 'dist/index.html');
cpSync('src/cleaning.html', 'dist/cleaning.html');
cpSync('src/fonts', 'dist/fonts', { recursive: true });

for (const key of ['cafe', 'flowers', 'clothes']) {
  const book = readFileSync(`samples/${key}-after.xlsx`);
  writeFileSync(
    `dist/samples/${key}.js`,
    `(window.shopSamples ??= {}).${key} = '${book.toString('base64')}';\n`,
  );
  for (const state of ['before', 'after'])
    cpSync(`samples/${key}-${state}.xlsx`, `dist/samples/${key}-${state}.xlsx`);
}
cpSync('samples/template.xlsx', 'dist/samples/template.xlsx');

await esbuild.build({
  entryPoints: [
    { in: 'src/main.js', out: 'dashboard' },
    { in: 'src/styles.css', out: 'styles' },
    { in: 'src/cleaning.js', out: 'cleaning' },
    { in: 'src/cleaning.css', out: 'cleaning' },
  ],
  outdir: 'dist',
  bundle: true,
  target: 'es2022',
  charset: 'utf8',
  external: ['*.woff2'],
  logLevel: 'warning',
});
