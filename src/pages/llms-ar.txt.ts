import type { APIRoute } from 'astro';
import { SITE, CATEGORIES, SKILL_KINDS, pick } from '../consts';
import { localizedPath } from '../i18n/utils';
import { getAllTools, getSelfMade } from '../lib/tools';
import { getAllSkills } from '../lib/skills';
import { getAllCollectionPages } from '../lib/collections';

// GEO: Arabic catalog index for Arabic AI search & answer engines.
export const GET: APIRoute = async () => {
  const tools = await getAllTools();
  const selfMade = await getSelfMade();
  const skills = await getAllSkills();
  const collections = await getAllCollectionPages();
  const abs = (p: string) => new URL(p, SITE.url).href;

  let md = `# To Be Free (tobefree.app) — دليل البرامج المجانية ومهارات MCP باللغة العربية\n\n`;
  md += `> ${tools.length} أداة مجانية حقًا بدون إعلانات أو تتبع، و${skills.length} من خوادم MCP ومهارات الوكلاء مفتوحة المصدر، و${collections.length} مجموعة مقارنة منتقاة.\n`;
  md += `> الفهرس المختصر: ${abs('llms.txt')} | الفهرس الإنجليزي: ${abs('llms-en.txt')} | الفهرس الصيني: ${abs('llms-zh.txt')} | النسخة الكاملة: ${abs('llms-full.txt')}\n\n`;

  md += `## المجموعات المنتقاة (${collections.length})\n\n`;
  for (const col of collections) {
    const count = col.data.tools.length + col.data.skills.length;
    md += `- [${pick(col.data.title, 'ar')}](${abs(localizedPath('ar', `collections/${col.id}`))}) (${count} عنصر): ${pick(col.data.description, 'ar')}\n`;
  }
  md += `\n`;

  for (const cat of CATEGORIES) {
    const inCat = tools.filter((t) => t.data.category === cat.id && !t.data.selfMade);
    if (!inCat.length) continue;
    md += `## ${pick(cat.label, 'ar')} (${abs(localizedPath('ar', `category/${cat.id}`))})\n\n`;
    for (const t of inCat) {
      const d = t.data;
      md += `- [${d.name}](${abs(localizedPath('ar', `tools/${t.id}`))}): ${pick(d.tagline, 'ar')} — ${d.license || 'Freeware'} (${d.price}); المنصات: ${d.platforms.join(', ') || 'cross-platform'}; الموقع الرسمي: ${d.website}\n`;
    }
    md += `\n`;
  }

  if (selfMade.length) {
    md += `## من تطوير To Be Free (${selfMade.length})\n\n`;
    for (const t of selfMade) {
      md += `- [${t.data.name}](${abs(localizedPath('ar', `tools/${t.id}`))}): ${pick(t.data.tagline, 'ar')} — الموقع الرسمي: ${t.data.website}\n`;
    }
    md += `\n`;
  }

  md += `## خوادم MCP ومهارات الوكلاء (${skills.length})\n\n`;
  for (const k of SKILL_KINDS) {
    const inK = skills.filter((s) => s.data.kind === k.id);
    if (!inK.length) continue;
    md += `### ${pick(k.label, 'ar')}\n\n`;
    for (const s of inK) {
      const d = s.data;
      md += `- [${d.name}](${abs(localizedPath('ar', `skills/${s.id}`))}): ${pick(d.tagline, 'ar')} — ${d.license || 'Open Source'}${d.install ? `; التثبيت: \`${d.install}\`` : ''}; المصدر: ${d.repo || d.website}\n`;
    }
    md += `\n`;
  }

  return new Response(md, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
