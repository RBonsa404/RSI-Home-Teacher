/** Rendu Markdown minimal des fiches et coloration du code Java, sans dépendance externe. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MOTS = new Set(['public', 'private', 'protected', 'class', 'interface', 'extends', 'implements', 'static', 'final', 'abstract',
  'void', 'int', 'double', 'float', 'long', 'short', 'byte', 'char', 'boolean', 'new', 'return', 'if', 'else', 'for', 'while', 'do',
  'switch', 'case', 'default', 'break', 'continue', 'try', 'catch', 'finally', 'throw', 'throws', 'this', 'super', 'null', 'true',
  'false', 'import', 'package', 'instanceof', 'enum', 'record', 'var']);

export function colorerJava(code: string): string {
  const re = /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|('(?:[^'\\\n]|\\.)')|(@[A-Za-z]+)|\b(\d+(?:\.\d+)?[fFLd]?)\b|\b([A-Za-z_][A-Za-z0-9_]*)\b/g;
  let out = '', i = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    out += esc(code.slice(i, m.index));
    const t = m[0];
    if (m[1]) out += `<span class="cm">${esc(t)}</span>`;
    else if (m[2] || m[3]) out += `<span class="s">${esc(t)}</span>`;
    else if (m[4]) out += `<span class="m">${esc(t)}</span>`;
    else if (m[5]) out += `<span class="n">${esc(t)}</span>`;
    else if (MOTS.has(t)) out += `<span class="k">${t}</span>`;
    else if (/^[A-Z]/.test(t)) out += `<span class="t">${t}</span>`;
    else if (code[re.lastIndex] === '(') out += `<span class="m">${t}</span>`;
    else out += t;
    i = re.lastIndex;
  }
  return out + esc(code.slice(i));
}

/** Configuration Cisco IOS : le prompt (S1(config-if)#) est mis en évidence. */
export function colorerCli(lignes: string[]): string {
  return lignes.map(brut => {
    const l = brut.replace(/\s+$/, '');
    const p = /^[\w-]+(?:\([\w-]+\))?[#>]/.exec(l)?.[0] ?? '';
    return (p ? `<span class="pr">${esc(p)}</span>` : '') + esc(l.slice(p.length));
  }).join('\n');
}

export function codeNumerote(code: string): string {
  return colorerJava(code).split('\n').map((l, n) => `<span class="ln">${n + 1}</span>${l}`).join('\n');
}

const enLigne = (s: string) => esc(s)
  .replace(/`([^`]+)`/g, (_, c) => `<span class="tag-code">${c}</span>`)
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

export function markdown(src: string): string {
  const lignes = (src ?? '').replace(/\r/g, '').split('\n');
  const out: string[] = [];
  let i = 0;
  while (i < lignes.length) {
    const l = lignes[i];
    if (l.startsWith('```')) {
      const cli = l.trim() === '```cli';
      const bloc: string[] = [];
      i++;
      while (i < lignes.length && !lignes[i].startsWith('```')) bloc.push(lignes[i++]);
      i++;
      out.push(cli ? `<div class="code cli">${colorerCli(bloc)}</div>` : `<div class="code">${colorerJava(bloc.join('\n'))}</div>`);
      continue;
    }
    if (/^###\s/.test(l)) { out.push(`<h3>${enLigne(l.slice(4))}</h3>`); i++; continue; }
    if (/^##\s/.test(l)) { out.push(`<h2>${enLigne(l.slice(3))}</h2>`); i++; continue; }
    if (l.startsWith('|')) {
      const rangs: string[][] = [];
      while (i < lignes.length && lignes[i].startsWith('|')) {
        const c = lignes[i].split('|').slice(1, -1).map(x => x.trim());
        if (!c.every(x => /^-+$/.test(x))) rangs.push(c);
        i++;
      }
      const [tete, ...corps] = rangs;
      out.push(`<div class="table-wrap"><table class="t"><tr>${tete.map(c => `<th>${enLigne(c)}</th>`).join('')}</tr>${corps.map(r => `<tr>${r.map(c => `<td>${enLigne(c)}</td>`).join('')}</tr>`).join('')}</table></div>`);
      continue;
    }
    if (l.startsWith('> ')) {
      const texte = l.slice(2);
      const piege = /^\*\*Piège/.test(texte);
      out.push(`<div class="callout${piege ? ' trap' : ''}">${enLigne(texte)}</div>`);
      i++;
      continue;
    }
    if (l.startsWith('$$')) { out.push(`<div class="formule">${esc(l.slice(2).trim())}</div>`); i++; continue; }
    if (/^\d+\. /.test(l)) {
      const items: string[] = [];
      while (i < lignes.length && /^\d+\. /.test(lignes[i])) items.push(`<li>${enLigne(lignes[i++].replace(/^\d+\. /, ''))}</li>`);
      out.push(`<ol>${items.join('')}</ol>`);
      continue;
    }
    if (/^- /.test(l)) {
      const items: string[] = [];
      while (i < lignes.length && /^- /.test(lignes[i])) items.push(`<li>${enLigne(lignes[i++].slice(2))}</li>`);
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }
    if (!l.trim()) { i++; continue; }
    const para: string[] = [];
    while (i < lignes.length && lignes[i].trim() && !/^(#|>|- |\||```|\$\$|\d+\. )/.test(lignes[i])) para.push(lignes[i++]);
    out.push(`<p>${enLigne(para.join(' '))}</p>`);
  }
  return out.join('\n');
}
