import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const site = JSON.parse(await readFile(path.join(root, 'data/site.json'), 'utf8'));
const { profile, projects, research } = site;
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

if (!projects?.length || !research?.length) throw new Error('Project and research entries are required.');
const categories = [
  { id: 'plugins', label: '插件', items: [] },
  { id: 'products', label: '产品', items: [] },
  { id: 'reproductions', label: '复现', items: [] }
];
const seen = new Set();
for (const project of projects) {
  if (!project.name || !project.description || !project.tags?.length) {
    throw new Error('Every project needs a name, description and tags.');
  }
  if (!/^https:\/\/github\.com\/EthanHuangEbor\/[A-Za-z0-9_.-]+$/.test(project.repo)) {
    throw new Error(`Invalid project repository: ${project.repo}`);
  }
  if (seen.has(project.repo)) throw new Error(`Duplicate repository: ${project.repo}`);
  const group = categories.find(category => category.label === project.category);
  if (!group) throw new Error(`Unknown category for ${project.name}: ${project.category}`);
  group.items.push(project);
  seen.add(project.repo);
}
const groups = categories.filter(group => group.items.length);
const tags = items => `<ul class="tags" aria-label="技术与方向">${items.map(tag => `<li>${escape(tag)}</li>`).join('')}</ul>`;

const renderProject = project => `          <article class="project">
            <div class="project-title">
              <h4><a href="${escape(project.repo)}">${escape(project.name)}</a></h4>
              <p class="subtitle">${escape(project.subtitle)}</p>
            </div>
            <div class="project-body">
              <p>${escape(project.description)}</p>
              ${tags(project.tags)}
            </div>
            <a class="repo-link" href="${escape(project.repo)}" aria-label="在 GitHub 查看 ${escape(project.name)}">代码</a>
          </article>`;

const html = `<!doctype html>
<!-- Generated from data/site.json by scripts/build.mjs. -->
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(profile.name)} ${escape(profile.englishName)}，${escape(profile.affiliation)}。公开项目与科研经历，涵盖机器学习、机器人和开发工具。">
  <meta name="theme-color" content="#fafbfa">
  <meta property="og:type" content="website">
  <meta property="og:title" content="黄奕博 · Ethan Huang">
  <meta property="og:description" content="机器学习、机器人与工程。公开项目与科研经历。">
  <meta property="og:url" content="${escape(profile.url)}">
  <title>黄奕博 · Ethan Huang</title>
  <link rel="canonical" href="${escape(profile.url)}">
  <link rel="icon" href="assets/img/dog-avatar.png" type="image/png">
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body id="top">
  <a class="skip-link" href="#main">跳到主要内容</a>
  <div class="page">
    <header class="site-header">
      <a class="identity" href="#top" aria-label="Ethan Huang，回到顶部">
        <img src="assets/img/dog-avatar.png" alt="" width="32" height="32">
        <span>${escape(profile.englishName)}</span>
      </a>
      <nav aria-label="主导航">
        <a href="#projects">项目</a>
        <a href="#research">科研</a>
        <a href="/exam/">考试小插件</a>
        <a href="${escape(profile.github)}">GitHub</a>
      </nav>
    </header>

    <main id="main">
      <section class="intro" aria-labelledby="intro-title">
        <p class="eyebrow">Engineering, with curiosity.</p>
        <h1 id="intro-title">${escape(profile.name)}<span lang="en">${escape(profile.englishName)}</span></h1>
        <p class="affiliation">${escape(profile.affiliation)}</p>
        <p class="intro-copy">${escape(profile.intro)}</p>
        <ul class="focus" aria-label="关注方向">${profile.focus.map(item => `<li>${escape(item)}</li>`).join('')}</ul>
        <a class="contact-link" href="mailto:${escape(profile.email)}">${escape(profile.email)}</a>
      </section>

      <section class="work-section" id="projects" aria-labelledby="projects-title">
        <div class="section-heading projects-heading">
          <div><p class="eyebrow">Open source</p><h2 id="projects-title">公开项目</h2></div>
          <nav class="category-nav" aria-label="项目分类">
${groups.map(group => `            <a href="#${group.id}">${group.label}</a>`).join('\n')}
          </nav>
          <a class="quiet-link" href="${escape(profile.github)}?tab=repositories&amp;type=public">全部公开仓库</a>
        </div>
${groups.map(group => `        <section class="project-group" id="${group.id}" aria-labelledby="${group.id}-title">
          <h3 id="${group.id}-title">${group.label}</h3>
${group.items.map(renderProject).join('\n')}
        </section>`).join('\n')}
      </section>

      <section class="work-section research-section" id="research" aria-labelledby="research-title">
        <div class="section-heading">
          <div><p class="eyebrow">Research</p><h2 id="research-title">科研经历</h2></div>
          <p class="section-aside">从建模到实验验证</p>
        </div>
        <div class="research-list">
${research.map(item => `          <article class="research-item">
            <div class="research-title"><h3>${escape(item.name)}</h3>${item.period ? `<p class="period">${escape(item.period)}</p>` : ''}</div>
            <div class="research-body">
              <p>${escape(item.description)}</p>
              ${item.note ? `<p class="research-note">${escape(item.note)}</p>` : ''}
              ${tags(item.tags)}
            </div>
          </article>`).join('\n')}
        </div>
      </section>
    </main>

    <footer>
      <p>${escape(profile.englishName)} <span>·</span> Beijing</p>
      <div><a href="mailto:${escape(profile.email)}">Email</a><a href="${escape(profile.github)}">GitHub</a><a href="#top">回到顶部</a></div>
    </footer>
  </div>
</body>
</html>
`.replace(/^ +$/gm, '');

// Publish only the portfolio and selected exam pages. Keep all other notes outside dist.
const dist = path.join(root, 'dist');
await rm(dist, { recursive: true, force: true });
for (const page of ['control', 'exam', 'software']) {
  await mkdir(path.join(dist, page), { recursive: true });
  await copyFile(path.join(root, page, 'index.html'), path.join(dist, page, 'index.html'));
}
await mkdir(path.join(dist, 'assets/css'), { recursive: true });
await mkdir(path.join(dist, 'assets/img'), { recursive: true });
await writeFile(path.join(root, 'index.html'), html);
await writeFile(path.join(dist, 'index.html'), html);
await writeFile(path.join(dist, '.nojekyll'), '');
for (const asset of ['assets/css/style.css', 'assets/img/dog-avatar.png']) {
  await copyFile(path.join(root, asset), path.join(dist, asset));
}
console.log(`Built ${projects.length} public projects and ${research.length} research entries into dist/.`);
