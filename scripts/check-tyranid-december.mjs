import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import official from '../data/tyranid-december-2026-overrides.json' with {type:'json'};

const text=readFileSync(process.argv[2],'utf8').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'');
for(const phrase of [
 'tyranidsfactionpackversion14','legalformatchedplayfrom9thdecember2026','strategiccommander','tacticalleaderonceperbattleroundperarmy',
 'subdermalcysts2cp','attacksthattargetyourunithave1d','enhancedsensesupgrade','thisunithas1bs',
 'untrammelledferocitystratagem','yourunithasmobile','oldoneeyesclawsandtalonsstrike','bioplasmiccannonblastheavy'
])assert.ok(text.includes(phrase),phrase+' missing from official Tyranid pack');
assert.equal(official.version,'1.4');assert.equal(official.legalFrom,'2026-12-09');
assert.equal(Object.values(official.weapons).reduce((n,profiles)=>n+Object.keys(profiles).length,0),16);
console.log('Official Tyranids Faction Pack v1.4 supplies Strategic Commander, Tactical Leader, Crusher replacements and 16 revised weapon profiles.');
