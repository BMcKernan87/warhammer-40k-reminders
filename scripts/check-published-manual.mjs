import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {JSDOM} from 'jsdom';
import {parse} from 'yaml';

const publisher = 'https://mfm.warhammer-community.com/en';
const snapshot = '6eed7b100ae508c1faa76a42bf7b55ecabb59107';

// The publisher added navigation links below the cards after the pinned
// parser was released. Leave any other new page content for its drift check.
export function removeKnownFooter(html) {
  return html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, footer =>
    JSDOM.fragment(footer).textContent.replace(/\s/g, '') ===
      'TermsofWebsiteUseCookieNoticeCookiesSettingsPrivacyNotice' ? '' : footer);
}

// The server-rendered manual places the attachment grant immediately after
// its upgrade. The extraction's browser DOM has a separate list for each
// upgrade. Preserve that boundary before passing either shape to the parser.
export function prepareFactionPage(html) {
  const dom = new JSDOM(removeKnownFooter(html));
  for (const list of dom.window.document.querySelectorAll('ul.leaders')) {
    if (![...list.children].some(row => row.matches('li.no-leaders'))) continue;
    if (![...list.children].some(row => /\d+\s*pts?\s*$/i.test(row.textContent))) continue;
    let group;
    for (const row of [...list.children]) {
      if (row.matches('li.no-leaders')) {
        if (!group || !/^(LEADER|SUPPORT):/.test(row.textContent.trim())) throw Error('Unexpected enhancement attachment grant');
      } else {
        if (!/\d+\s*pts?\s*$/i.test(row.textContent)) throw Error('Unexpected enhancement cost row');
        group = list.cloneNode(false);
        list.before(group);
      }
      group.append(row);
    }
    list.remove();
  }
  return dom.serialize();
}

const byName = (a, b) => a.name.localeCompare(b.name, 'en');
export function comparePublishedFaction(official, local) {
  if (official.slug !== local.slug || official.version !== local.version) {
    throw Error(official.slug + ' faction or manual version differs');
  }
  const units = local.units.filter(unit => !unit.legends);
  const legends = new Set(local.units.filter(unit => unit.legends).map(unit => unit.name));
  for (const unit of units) legends.delete(unit.name);
  const compareRow = row => {
    const result = {...row};
    for (const key of ['leaderTo', 'supportTo']) if (row[key]) {
      const targets = row[key].filter(name => !legends.has(name)).sort();
      if (targets.length) result[key] = targets;
      else delete result[key];
    }
    if (row.enhancements) result.enhancements = row.enhancements.map(compareRow).sort(byName);
    return result;
  };
  for (const [label, published, saved] of [
    ['unit', official.units, units],
    ['detachment', official.detachments, local.detachments],
  ]) {
    const id = row => [row.groupTitle ?? '', row.name].join('/');
    const index = rows => new Map(rows.map(row => [id(row), compareRow(row)]));
    const current = index(published), previous = index(saved);
    if ((label === 'unit' && !published.length) || current.size !== published.length ||
      previous.size !== saved.length) throw Error(official.slug + ' empty or duplicate ' + label + ' within its printed group');
    const differing = [...new Set([...current.keys(), ...previous.keys()])].filter(key => !isDeepStrictEqual(current.get(key), previous.get(key)));
    if (differing.length) throw Error(official.slug + ' ' + label + ' differs: ' + differing.join(', '));
  }
  return {
    units: official.units.length,
    costs: official.units.flatMap(unit => unit.pricing.flatMap(tier => tier.costs)).length,
    attachments: official.units.reduce((n, unit) => n + (unit.leaderTo?.length ?? 0) + (unit.supportTo?.length ?? 0), 0),
    detachments: official.detachments.length,
    enhancements: official.detachments.reduce((n, detachment) => n + detachment.enhancements.length, 0),
  };
}

async function fetchPage(url) {
  const response = await fetch(url, {signal: AbortSignal.timeout(30000)});
  if (!response.ok) throw Error(url + ' HTTP ' + response.status);
  return response.text();
}

export async function visitPublishedManual(directory, slugs, visit) {
  if (!directory) throw Error('Usage: node scripts/check-published-manual.mjs MFM_CHECKOUT [FACTION_SLUG ...]');
  const root = resolve(directory);
  const revision = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();
  if (revision !== snapshot) throw Error('Expected MFM extraction ' + snapshot);
  execFileSync('git', ['-C', root, 'diff', '--quiet', 'HEAD', '--', 'src/parse.ts', 'data']);
  const {parseIndex, parseFaction} = await import(pathToFileURL(join(root, 'src/parse.ts')).href);
  const {factions, version} = parseIndex(await fetchPage(publisher));
  const names = new Set(factions.map(f => f.name.toLowerCase()));
  if (slugs.some(slug => !factions.some(f => f.slug === slug))) throw Error('Unknown publisher faction');
  const failures = [];
  for (const {slug, name} of factions.filter(f => !slugs.length || slugs.includes(f.slug))) {
    try {
      const html = await fetchPage(publisher + '/' + slug);
      const official = parseFaction(prepareFactionPage(html), slug, name, names);
      if (official.version !== version) throw Error(slug + ' version differs from the publisher index');
      await visit(official, root);
    } catch (error) {
      failures.push(error.message);
    }
  }
  if (failures.length) throw Error(failures.join('\n'));
}

async function main(directory, slugs) {
  const totals = {units: 0, costs: 0, attachments: 0, detachments: 0, enhancements: 0};
  await visitPublishedManual(directory, slugs, async (official, root) => {
    const local = parse(await readFile(join(root, 'data', official.slug + '.yaml'), 'utf8'));
    const counts = comparePublishedFaction(official, local);
    console.log(official.slug, 'v' + official.version, counts);
    for (const key of Object.keys(totals)) totals[key] += counts[key];
  });
  console.log('Matched publisher records (includes units shared across faction pages):', totals);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv[2], process.argv.slice(3)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
