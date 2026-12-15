// 빌드: dist/index.html 하나로 합쳐서 출력 (서버 없이 파일만 열어도 실행)
// 개발: npm run dev → http://localhost:5173 (저장하면 자동 재빌드)
import * as esbuild from 'esbuild';
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const serve = process.argv.includes('--serve');
// RQ_NO_CLOUD=1 npm run build → Firebase 설정을 비운 채로 빌드 (클라우드 저장 끔)
const noCloud = process.env.RQ_NO_CLOUD === '1';
const noCloudPlugin = {
  name: 'no-cloud',
  setup(b) {
    b.onResolve({ filter: /firebase-config\.js$/ }, () => ({ path: 'firebase-config', namespace: 'no-cloud' }));
    b.onLoad({ filter: /.*/, namespace: 'no-cloud' }, () => ({
      contents: "export const firebaseConfig = {}; export const cloudEnabled = () => false;", loader: 'js',
    }));
  },
};
const opts = {
  entryPoints: ['src/main.jsx'],
  bundle: true,
  outdir: serve ? 'dev' : 'build-tmp',
  jsx: 'automatic',
  loader: { '.js': 'jsx' },
  minify: !serve,
  sourcemap: serve,
  target: ['es2020', 'safari14'],
  define: { 'process.env.NODE_ENV': serve ? '"development"' : '"production"' },
  logLevel: 'info',
  plugins: noCloud ? [noCloudPlugin] : [],
};

const html = (head, body) => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="#fdf3e1" />
<title>REVELATION QUEST – 요한계시록 말씀 암기 RPG</title>
<meta name="claude:search" content="요한계시록 1장 말씀을 외우며 귀여운 캐릭터를 포획하고 키우는 2D 수집형 RPG 게임입니다. 맵을 탐험해 야생 캐릭터를 만나고, 객관식·빈칸·문장 배열·전체 입력 문제로 포획과 턴제 전투를 합니다. 일일 퀘스트, 연속 학습, 업적, 오답 노트, 도감이 있으며 진행 상황은 브라우저에 자동 저장됩니다. 포켓몬 같은 성경 암송 게임." />
${head}
</head>
<body>
<div id="root"></div>
${body}
</body>
</html>
`;

if (serve) {
  await mkdir('dev', { recursive: true });
  await writeFile('dev/index.html', html('<link rel="stylesheet" href="/main.css" />', '<script src="/main.js"></script>'));
  if (existsSync('public')) await cp('public', 'dev', { recursive: true });
  const ctx = await esbuild.context(opts);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: 'dev', port: 5173 });
  console.log(`\n▶ http://localhost:${port}`);
} else {
  await esbuild.build(opts);
  const js = await readFile('build-tmp/main.js', 'utf8');
  const css = await readFile('build-tmp/main.css', 'utf8');
  await mkdir('dist', { recursive: true });
  const safeJs = js.replace(/<\/script/gi, '<\\/script');
  await writeFile('dist/index.html', html(`<style>${css}</style>`, `<script>${safeJs}</script>`));
  if (existsSync('public')) await cp('public', 'dist', { recursive: true }); // privacy.html 등
  console.log('✔ dist/index.html', Math.round((js.length + css.length) / 1024), 'KB');
}
