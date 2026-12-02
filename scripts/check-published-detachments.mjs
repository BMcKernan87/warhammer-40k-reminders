import {createServer} from 'vite';
import {visitPublishedManual} from './check-published-manual.mjs';

const key = text => text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
// These faction packs explicitly retain a tag in their detachment rule.
// The October manual omits the tag on these eight individual cards.
const packTags = {
  aeldari: {'Fateful Performance': 'Acrobatic', 'Twilight Flickers': 'Acrobatic'},
  'death-guard': {'Flyblown Host': 'Flyblown', 'Contagion Engines': 'Engines'},
  drukhari: {'Exhibition of Slaughter': 'Wych Cult', 'Kabalite Agonysts': 'Kabal', 'Tools of Torment': 'Covens'},
  'genestealer-cults': {'Purestrain Broodswarm': 'Purestrain'},
};
const app = await createServer({logLevel:'silent',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try {
  const {DETACHMENTS_2026, detachmentBudget} = await app.ssrLoadModule('/src/edition-2026.ts');
  const factions = new Map(Object.keys(DETACHMENTS_2026).map(f => [key(f), f]));
  const covered = new Map();
  const slugs = process.argv.slice(3);
  let combinations = 0, cards = 0, pages = 0;
  await visitPublishedManual(process.argv[2], slugs, manual => {
    if (!manual.detachments.length && ['titan-legions','chaos-titan-legions'].includes(manual.slug)) return;
    const faction = manual.slug === 'deathwatch' ? 'Space Marines' : factions.get(key(manual.slug));
    if (!faction || !manual.detachments.length) throw Error('Missing detachment roster for '+manual.slug);
    const options = new Map(DETACHMENTS_2026[faction].map(d => [key(d.name), d]));
    const entries = manual.detachments.map(published => {
      const option = options.get(key(published.name));
      if (!option) throw Error('Missing '+manual.slug+' detachment '+published.name);
      const printed = packTags[manual.slug]?.[option.name];
      if (printed && published.unique && printed !== published.unique) throw Error('Review faction pack and manual tags on '+option.name);
      const tag = printed ?? published.unique;
      const dispositions = [option.disposition, ...(option.additionalDispositions ?? [])].map(key).sort();
      if (option.dp !== published.dp || option.tag !== tag || dispositions.join() !== published.objectives.map(key).sort().join())
        throw Error('Detachment cost, tag or Force Dispositions differ for '+manual.slug+' '+option.name);
      return {name:option.name, dp:published.dp, tag};
    });
    const seen = covered.get(faction) ?? new Set();
    entries.forEach(entry => seen.add(entry.name));
    covered.set(faction, seen);
    function check(group) {
      const dp = group.reduce((sum, option) => sum + option.dp, 0);
      const tags = group.map(option => option.tag).filter(Boolean);
      const names = group.map(option => option.name);
      for (const [size, limit] of [['Incursion',2], ['Strike Force',3]]) {
        const allowed = new Set(tags).size === tags.length && (dp <= limit || group.length === 1 && dp === 3);
        const result = detachmentBudget(faction,names,size);
        if (result.spent !== dp || result.valid !== allowed) throw Error(size+' '+names.join(' + ')+': '+(result.reason ?? 'unexpectedly allowed'));
        combinations++;
      }
    }
    for (const [i, first] of entries.entries()) {
      check([first]);
      for (let j=i+1; j<entries.length; j++) {
        check([first,entries[j]]);
        for (let k=j+1; k<entries.length; k++) check([first,entries[j],entries[k]]);
      }
    }
    cards += entries.length;
    pages++;
  });
  for (const [faction, seen] of covered) {
    // The Space Marines selector combines the native and Deathwatch manuals.
    if (faction === 'Space Marines' && slugs.length && !(slugs.includes('space-marines') && slugs.includes('deathwatch'))) continue;
    for (const option of DETACHMENTS_2026[faction]) if (!seen.has(option.name)) throw Error('Unpublished '+faction+' detachment '+option.name);
  }
  console.log(pages+' faction and supplement pages, '+cards+' published detachment entries and '+combinations+' battle-size selections matched the builder.');
} finally { await app.close(); }
