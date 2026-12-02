// @vitest-environment node
import {describe,expect,it} from 'vitest';
import {JSDOM} from 'jsdom';
import {comparePublishedFaction,prepareFactionPage,removeKnownFooter} from '../scripts/check-published-manual.mjs';

const pricing=[{range:'[1,1]',costs:[{models:1,points:80}]},{range:'[2,)',costs:[{models:1,points:90}]}];
const leader={name:'Leader',leaderTo:['Squad'],pricing},squad={name:'Squad',pricing};
const units=[leader,squad],enhancements=[{name:'A',points:10},{name:'B',points:15,supportTo:['Squad']}];
const manual={slug:'sample',version:'1.6',units,detachments:[{name:'Host',dp:1,enhancements}]};

describe('live matched-play manual comparison',()=>{
 it('binds each printed enhancement permission only to the preceding purchase',()=>{
  const html='<ul class="leaders"><li>Alpha 10 pts</li><li>Bravo 15 pts</li><li class="no-leaders">SUPPORT: Squad</li><li>Charlie 20 pts</li><li class="no-leaders">LEADER: Knights</li></ul>';
  const doc=new JSDOM(prepareFactionPage(html)).window.document;
  expect([...doc.querySelectorAll('ul.leaders')].map(list=>[...list.children].map(row=>row.textContent))).toEqual([['Alpha 10 pts'],['Bravo 15 pts','SUPPORT: Squad'],['Charlie 20 pts','LEADER: Knights']]);
  expect(()=>prepareFactionPage(html.replace('SUPPORT:','UNKNOWN:'))).toThrow(/grant/);
 });
 it('removes only the known footer, preserving new publisher content for the parser drift check',()=>{
  expect(removeKnownFooter('<footer>Terms of Website Use Cookie Notice Cookies Settings Privacy Notice</footer>')).toBe('');
  expect(removeKnownFooter('<footer>New rules</footer>')).toContain('New rules');
 });
 it('separates grouped points, disregards ordering and excludes only identified Legends targets',()=>{
  const ally={...leader,groupTitle:'Allied',pricing:[{range:'[1,)',costs:[{models:1,points:120}]}]};
  const official={...manual,units:[...units,ally]};
  const local={...manual,units:[ally,{...squad}, {...leader,leaderTo:['Historical unit','Squad']},{name:'Historical unit',legends:true,pricing}],detachments:[{...manual.detachments[0],enhancements:[...enhancements].reverse()}]};
  expect(comparePublishedFaction(official,local)).toEqual({units:3,costs:5,attachments:2,detachments:1,enhancements:2});
  expect(()=>comparePublishedFaction(official,{...local,units:[...local.units,leader]})).toThrow(/duplicate/);
  expect(()=>comparePublishedFaction(official,{...local,units:local.units.filter(s=>s!==ally)})).toThrow(/Allied\/Leader/);
 });
 it('detects changed later-copy costs and permissions attached to the wrong upgrade',()=>{
  const changed={...leader,pricing:[pricing[0],{...pricing[1],costs:[{models:1,points:80}]}]};
  expect(()=>comparePublishedFaction(manual,{...manual,units:[changed,squad]})).toThrow(/Leader/);
  const misplaced=[{...enhancements[0],supportTo:['Squad']},{name:'B',points:15}];
  expect(()=>comparePublishedFaction(manual,{...manual,detachments:[{...manual.detachments[0],enhancements:misplaced}]})).toThrow(/Host/);
  const titan={...manual,detachments:[]};expect(comparePublishedFaction(titan,titan).detachments).toBe(0);
 });
});
