import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import official from '../data/aeldari-december-2026-overrides.json' with {type:'json'};

const text=readFileSync(process.argv[2],'utf8').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'');
for(const phrase of [
 'aeldarifactionpackversion15','legalformatchedplayfrom9thdecember2026','strategiccommander','tacticalleader',
 'starengines','lethalintent','partingtheveil','relentlessfusillade','heavywraithcannon','suncannon','titanicghostglaive',
 'harassmentfire','warlockconclave','ynnariincubi','heraldofynnead'
])assert.ok(text.includes(phrase),phrase+' missing from official Aeldari pack');
assert.equal(official.version,'1.5');assert.equal(official.legalFrom,'2026-12-09');
assert.equal(Object.values(official.weapons).reduce((n,profiles)=>n+Object.keys(profiles).length,0),8);
console.log('Official Aeldari Faction Pack v1.5 supplies the December army, detachment, datasheet, transport and eight weapon-profile replacements.');
