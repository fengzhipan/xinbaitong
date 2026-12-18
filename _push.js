/* =====================================================================
 * 新佰通报价站 · 一键发布脚本（Node 18+，无需安装依赖）
 * 用法：node _push.js [相对路径...]
 *   不带参数时，默认推送 data/quotes.js
 * 作用：用 GitHub Contents API 把本地文件写到 fengzhipan/xinbaitong 的 main 分支，
 *       Cloudflare Pages 会自动重新部署（约 30-60 秒）。
 * ===================================================================== */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const REPO = 'fengzhipan/xinbaitong';
const BRANCH = 'main';
const TOKEN_FILE = 'C:\\Users\\Administrator\\.xinbaitong\\gh_token.txt';

const files = (process.argv.slice(2).length ? process.argv.slice(2) : ['data/quotes.js']).slice();
/* 报价数据要同时发布 JS 版（网站用）和 JSON 版（小程序启动时拉取用） */
if (files.indexOf('data/quotes.js') >= 0 && files.indexOf('data/quotes.json') < 0) {
  files.push('data/quotes.json');
}
const token = fs.readFileSync(TOKEN_FILE, 'utf8').trim();
const headers = {
  Authorization: 'Bearer ' + token,
  'User-Agent': 'xinbaitong-site/1.0',
  Accept: 'application/vnd.github+json',
};

async function putOne(rel) {
  const local = path.join(ROOT, rel.split('/').join(path.sep));
  if (!fs.existsSync(local)) throw new Error('本地文件不存在 ' + rel);
  const content = fs.readFileSync(local).toString('base64');
  const api = `https://api.github.com/repos/${REPO}/contents/${rel}`;

  let sha;
  const getRes = await fetch(`${api}?ref=${BRANCH}`, { headers });
  if (getRes.ok) {
    const cur = await getRes.json();
    sha = cur.sha;
  } else if (getRes.status !== 404) {
    throw new Error('读取远端失败 ' + getRes.status);
  }

  const payload = { message: 'auto update quotes 12:00', content, branch: BRANCH };
  if (sha) payload.sha = sha;
  const putRes = await fetch(api, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    duplex: 'half',
  });
  if (!putRes.ok) {
    const txt = await putRes.text();
    throw new Error('写入失败 ' + putRes.status + ' ' + txt.slice(0, 200));
  }
  const out = await putRes.json();
  console.log('PUSHED ' + rel + ' ' + out.commit.sha.slice(0, 7));
}

(async () => {
  for (const f of files) {
    try {
      await putOne(f);
    } catch (e) {
      console.error('FAIL ' + f + ' -> ' + e.message);
      process.exitCode = 1;
    }
  }
})();
