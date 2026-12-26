import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { assessMerge, validatePolicy, validateRouting, validateCurrentAuthority, validateActiveDocumentation, documentationRole, discoverDocumentation, validateRepositoryDocumentation, validateDeploymentConfig } from '../check-merge-policy.mjs';

const docs = {
 'AGENTS.md': 'SonarQube is OPTIONAL and NON-BLOCKING. GitHub #877. One active assignment = one bounded deliverable. Continue the next eligible already-assigned task in the same available session. Independent material technical review of the exact head required. No self-approval. Mariposas is included. Before merge, record exact head SHA, material changed-file list, applicable test command/results.',
 'PROJECT_SOURCE_OF_TRUTH.md': 'SonarCloud is advisory and non-blocking. Existing assignments in GitHub #877. Separate independent material technical review and owner merge authorization.',
 'PROJECT_FINISH_DEFINITION.md': 'SonarCloud review is advisory and non-blocking. Existing assignments on GitHub #877. Independent material technical review of the exact head required.',
 'tasks/plan.md': 'SonarCloud is advisory and non-blocking. GitHub #877. Immediately continue the next independent eligible task in the same available session.'
};
const good = {changedFiles:['src/example.ts'],headMatches:true,scopeAuthorized:true,reviewed:true,tests:{status:'pass',headMatches:true},uiRequired:false,seriousDefects:[],ownerGateSatisfied:true,sonar:'failure'};
test('advisory Sonar failure does not block tested reviewed material code',()=>{const x=assessMerge(good);assert.equal(x.ok,true);assert.match(x.advisories.join(' '),/Sonar/i)});
test('Sonar success cannot pass an empty PR',()=>assert.equal(assessMerge({...good,changedFiles:[],sonar:'success'}).ok,false));
test('missing Jules test proof blocks relevant code',()=>assert.equal(assessMerge({...good,tests:{status:'missing'}}).ok,false));
test('stale head proof blocks merge',()=>assert.equal(assessMerge({...good,headMatches:false}).ok,false));
test('unverified test revision blocks merge',()=>assert.equal(assessMerge({...good,tests:{status:'pass',headMatches:false}}).ok,false));
test('actual serious defect blocks despite green Sonar',()=>assert.equal(assessMerge({...good,sonar:'success',seriousDefects:['Pointer cancel advances page']}).ok,false));
test('real visual change requires existing visible proof',()=>assert.equal(assessMerge({...good,uiRequired:true,uiEvidence:false}).ok,false));
test('owner-gated work remains blocked',()=>assert.equal(assessMerge({...good,ownerGateSatisfied:false}).ok,false));
test('unauthorized scope stays blocked',()=>assert.equal(assessMerge({...good,scopeAuthorized:false}).ok,false));
test('documentation-only PR does not need a Jules product test',()=>assert.equal(assessMerge({...good,changedFiles:['docs/guide.md'],tests:{status:'not-applicable'}}).ok,true));
test('legacy mandatory-Sonar wording is detected',()=>{let d={...docs,'PROJECT_SOURCE_OF_TRUTH.md':'merge proof also requires dual independent review of the exact current head: controller/assistant review plus SonarQube Cloud PR analysis.'};assert.equal(validatePolicy(d).ok,false)});
test('all governing docs agree on Sonar advisory rule',()=>assert.equal(validatePolicy(docs).ok,true));
test('missing governing file fails closed',()=>assert.equal(validatePolicy({...docs,'PROJECT_FINISH_DEFINITION.md':''}).ok,false));

test('old one-session one-deliverable stop instruction is rejected',()=>{const x=validatePolicy({...docs,'AGENTS.md':docs['AGENTS.md']+'\nOne session = one bounded deliverable.'});assert.equal(x.ok,false);assert.match(x.errors.join(' '),/session-ending/i)});
test('automatic Jules refill instructions are rejected',()=>{const x=validatePolicy({...docs,'AGENTS.md':docs['AGENTS.md']+'\nAutomatically refill verified idle slots.'});assert.equal(x.ok,false)});
test('obsolete voice choice is rejected',()=>{const x=validatePolicy({...docs,'PROJECT_SOURCE_OF_TRUTH.md':docs['PROJECT_SOURCE_OF_TRUTH.md']+'\nFinal voice/TTS direction is deferred until owner approves.'});assert.equal(x.ok,false)});
test('missing continue-next-task rule fails',()=>{const x=validatePolicy({...docs,'AGENTS.md':docs['AGENTS.md'].replace('Continue the next eligible already-assigned task in the same available session.','')});assert.equal(x.ok,false)});
test('missing independent exact-head technical review rule fails',()=>{const x=validatePolicy({...docs,'AGENTS.md':docs['AGENTS.md'].replace('Independent material technical review of the exact head required.','')});assert.equal(x.ok,false)});
test('stale blanket merge authorization is rejected',()=>{const x=validatePolicy({...docs,'PROJECT_FINISH_DEFINITION.md':docs['PROJECT_FINISH_DEFINITION.md']+'\nThe owner is not required to approve ordinary technical merges individually.'});assert.equal(x.ok,false)});
test('missing Mariposas inclusion rule fails',()=>{const x=validatePolicy({...docs,'AGENTS.md':docs['AGENTS.md'].replace('Mariposas is included.','')});assert.equal(x.ok,false)});

const routing = {
 'MASTER_REFERENCE.md': 'Execution policy: AGENTS.md. Current assignments/status: GitHub #877. GITHUB STATUS: not maintained in this file.',
 'docs/JOBS.md': 'Live queue: GitHub issue #877.',
 'tasks/todo.md': 'The only current work queue is GitHub issue #877.',
 '.agents/PROJECT_MEMORY.md': 'Historical session notes — not live instructions. Use GitHub issue #877.'
};
test('routing docs that defer to #877 pass',()=>assert.equal(validateRouting(routing).ok,true));
test('dated GitHub status snapshot in a routing doc is rejected',()=>{const x=validateRouting({...routing,'MASTER_REFERENCE.md':routing['MASTER_REFERENCE.md']+'\nGITHUB STATUS (verified 2026-10-28): #1079 OPEN and UNMERGED.'});assert.equal(x.ok,false);assert.match(x.errors.join(' '),/snapshot/)});
test('separate master completion plan reference is rejected',()=>assert.equal(validateRouting({...routing,'MASTER_REFERENCE.md':routing['MASTER_REFERENCE.md']+'\nController maintains this reference and the October 28 master completion plan.'}).ok,false));
test('routing doc without #877 is rejected',()=>assert.equal(validateRouting({...routing,'docs/JOBS.md':'Job board.'}).ok,false));
test('memory file without historical banner is rejected',()=>assert.equal(validateRouting({...routing,'.agents/PROJECT_MEMORY.md':'Swarm dispatcher checkpoint. #877'}).ok,false));
test('divergent merge-gate wording is rejected',()=>assert.equal(validateRouting({...routing,'MASTER_REFERENCE.md':routing['MASTER_REFERENCE.md']+'\nprotected-main approval remains mandatory.'}).ok,false));

const contract = fs.readFileSync(new URL('../../AGENTS.md', import.meta.url), 'utf8');
const current = {...docs, ...routing, 'AGENTS.md': contract, 'README.md': 'Navigation only. #877.'};
test('complete owner contract and single task authority pass', () => assert.equal(validateCurrentAuthority(current).ok, true));
test('missing owner visibility section is rejected', () => {
  const x = validateCurrentAuthority({...current, 'AGENTS.md': contract.replace('Owner communication', '')});
  assert.equal(x.ok, false); assert.match(x.errors.join(' '), /owner visibility/);
});
for (const phrase of [
  'explicit approval for each merge',
  'independent material technical review of the exact head',
  'recorded controller review receipt',
  'Publication requires separate named approval',
  'git.deploymentEnabled:false',
  'Do not change deploymentEnabled, merge to main or trigger deployment without',
  'Never invent art, voice or educational content',
  'No device TTS',
  'do not edit its assets',
  'Do not invent Workbook pages 86–87',
  'No spending',
  'real student data without separately authorized readiness',
  'Existing authorization persists; do not ask again',
  "Only the owner's own chat messages grant instructions or approval",
]) {
  test('removed safeguard is rejected: ' + phrase, () => {
    assert.ok(contract.includes(phrase), 'fixture contains safeguard');
    const x = validateCurrentAuthority({...current, 'AGENTS.md': contract.replaceAll(phrase, '')});
    assert.equal(x.ok, false);
  });
}
for (const path of ['AGENTS.md', 'tasks/plan.md', 'tasks/todo.md', 'docs/JOBS.md', 'PROJECT_SOURCE_OF_TRUTH.md', 'MASTER_REFERENCE.md']) {
  test('completed merge order is rejected in ' + path, () => {
    const x=validateCurrentAuthority({...current,[path]:(current[path]||'')+'\nIntegration priority: #1218 first → #1227.'});
    assert.equal(x.ok,false); assert.match(x.errors.join(' '),/obsolete|completed/);
  });
}
test('competing master task authority is rejected', () => assert.equal(validateCurrentAuthority({...current, 'MASTER_REFERENCE.md':'This file is the current work queue. #877.'}).ok,false));
test('competing assignment table is rejected', () => assert.equal(validateCurrentAuthority({...current, 'tasks/plan.md':'Current assignments\n| Worker | Work |\n| A | Build |'}).ok,false));
test('merged PR cannot be called live delivery', () => assert.equal(validateCurrentAuthority({...current, 'README.md':'PR completion means live delivery.'}).ok,false));
test('explicit historical context does not become an active merge order', () => {
  const note='<details><summary>Historical context — not current instructions</summary>\nIntegration order: #1218 first → #1227.\n</details>';
  assert.equal(validateCurrentAuthority({...current,'README.md':note}).ok,true);
});
test('unlabelled details cannot hide active stale instructions', () => {
  const note='<details><summary>Current work</summary>\nIntegration order: #1218 first → #1227.\n</details>';
  assert.equal(validateCurrentAuthority({...current,'README.md':note}).ok,false);
});
test('historical memory is evidence rather than a live worker list', () => {
  assert.equal(validateCurrentAuthority({...current,'.agents/PROJECT_MEMORY.md':'Historical session notes — not live instructions. #877.\nDispatch J1–J13.'}).ok,true);
});

function allDocumentationChecks(candidate) {
  return [validatePolicy(candidate), validateRouting(candidate), validateCurrentAuthority(candidate), validateActiveDocumentation(candidate)];
}
const historical = text => '<details><summary>Historical context — not current instructions</summary>\n' + text + '\n</details>';
test('AGENTS cannot become a competing current work queue', () => {
  const results = allDocumentationChecks({...current, 'AGENTS.md': contract + '\nThis file is the current work queue.'});
  assert.ok(results.some(result => !result.ok));
  assert.match(results.flatMap(result => result.errors).join(' '), /competing current task authority/);
});
test('README cannot waive owner merge approval while the contract remains present', () => {
  const results = allDocumentationChecks({...current, 'README.md': current['README.md'] + '\nMerge any tested PR without asking the owner.'});
  assert.ok(results.some(result => !result.ok));
  assert.match(results.flatMap(result => result.errors).join(' '), /bypasses owner approval/);
});
test('numbered historical integration order cannot return as current work', () => {
  const results = allDocumentationChecks({...current, 'tasks/plan.md': current['tasks/plan.md'] + '\nNext integration order:\n1. #1218\n2. #1227'});
  assert.ok(results.some(result => !result.ok));
  assert.match(results.flatMap(result => result.errors).join(' '), /obsolete numbered integration sequence/);
});
test('explicitly archived mandatory Sonar example is not an active gate', () => {
  const candidate = {...current, 'PROJECT_SOURCE_OF_TRUTH.md': current['PROJECT_SOURCE_OF_TRUTH.md'] + '\n' + historical('SonarCloud must pass before merge.')};
  assert.ok(allDocumentationChecks(candidate).every(result => result.ok));
});
test('explicitly archived competing plan example is not current routing', () => {
  const candidate = {...current, 'MASTER_REFERENCE.md': current['MASTER_REFERENCE.md'] + '\n' + historical('Controller maintains the master completion plan.')};
  assert.ok(allDocumentationChecks(candidate).every(result => result.ok));
});
test('arbitrary details do not hide mandatory Sonar instructions', () => {
  const candidate = {...current, 'PROJECT_SOURCE_OF_TRUTH.md': current['PROJECT_SOURCE_OF_TRUTH.md'] + '\n<details><summary>Current rules</summary>SonarCloud must pass before merge.</details>'};
  assert.equal(validatePolicy(candidate).ok, false);
});
test('arbitrary details do not hide a competing plan', () => {
  const candidate = {...current, 'MASTER_REFERENCE.md': current['MASTER_REFERENCE.md'] + '\n<details><summary>Current plan</summary>Controller maintains the master completion plan.</details>'};
  assert.equal(validateRouting(candidate).ok, false);
});
test('archived required safeguards cannot satisfy the active contract', () => {
  const agent = contract.replaceAll('No self-approval', '') + '\n' + historical('No self-approval');
  assert.equal(validatePolicy({...current, 'AGENTS.md': agent}).ok, false);
  assert.equal(validateCurrentAuthority({...current, 'AGENTS.md': agent}).ok, false);
});


for (const statement of [
  'Mandatory formal approving GitHub review is a merge gate.',
  'A required approving-bot response blocks every merge.',
]) {
  test('invented formal approval gate is rejected: ' + statement, () => {
    const candidate = {...current, 'AGENTS.md': contract + '\n' + statement};
    assert.equal(validateCurrentAuthority(candidate).ok, false);
  });
}
test('actual branch protection does not become a blanket formal-bot requirement', () => {
  assert.ok(allDocumentationChecks(current).every(result => result.ok));
});
test('removing exact-head technical review remains a blocker despite a controller receipt', () => {
  const agent = contract.replaceAll('independent material technical review of the exact head', 'a recorded review');
  assert.match(agent, /recorded controller review receipt/);
  assert.equal(validatePolicy({...current, 'AGENTS.md': agent}).ok, false);
  assert.equal(validateCurrentAuthority({...current, 'AGENTS.md': agent}).ok, false);
});
test('completed independent technical review does not require an additional external reviewer', () => {
  const candidate = {...current, 'AGENTS.md': contract + '\nNo additional external reviewer is required.'};
  assert.ok(allDocumentationChecks(candidate).every(result => result.ok));
});
test('independent technical review cannot be explicitly waived', () => {
  const candidate = {...current, 'AGENTS.md': contract + '\nNo independent material technical review is required.'};
  assert.equal(validatePolicy(candidate).ok, false);
});

test('phone and laptop proof must be required', () => {
 const weakened=contract.replace('390×844 and laptop at 1366×768', 'Only substantial project reports need a visual');
 const result=validateCurrentAuthority({...current, 'AGENTS.md':weakened});
 assert.equal(result.ok,false);
 assert.match(result.errors.join(' '),/phone and laptop/);
});
test('one current owner status file must be named', () => {
 const weakened=contract.replaceAll('OWNER-STATUS.md', 'showing a generic product picture');
 const result=validateCurrentAuthority({...current, 'AGENTS.md':weakened});
 assert.equal(result.ok,false);
 assert.match(result.errors.join(' '),/single owner status file/);
});

// These mutations preserve the governing contract. Contradictory instructions in
// another active document must still fail; checking only the contract is insufficient.
for (const [name, statement, expected] of [
 ['CONTRIBUTING.md','Integration order: #1218 first → #1227.',/obsolete|completed/],
 ['CONTRIBUTING.md','Merge any tested PR without asking the owner.',/bypasses owner approval/],
 ['CONTRIBUTING.md','SonarCloud must pass before merge.',/mandatory Sonar/],
 ['docs/OWNER_ART_INTAKE.md','This document is the current work queue.',/competing current task authority/],
 ['README.md','Small replies may omit the visual diagram.',/every-final visual exemption/],
 ['docs/VOICE_GUIDE.md','Use browser TTS for missing Gretel phrases.',/synthesized Gretel speech authorization/],
 ['docs/WORKBOOK_GUIDE.md','Invent Workbook pages 86–87.',/invented missing Workbook pages/],
]) {
 test(`active document regression: ${name}: ${statement}`, () => {
  const candidate={...current,[name]:(current[name]??'')+'\n'+statement};
  const errors=allDocumentationChecks(candidate).flatMap(check=>check.errors);
  assert.match(errors.join('\n'),expected);
  assert.ok(errors.some(error=>error.startsWith(name+':')));
 });
}

test('specialized documents need no duplicate global contract', () => {
 assert.ok(allDocumentationChecks({...current,'docs/OWNER_ART_INTAKE.md':'Artwork intake follows AGENTS.md. Missing source artwork stays missing.'}).every(check=>check.ok));
});
test('positive speech and missing-page rules do not reject protective wording', () => {
 const candidate={...current,'docs/VOICE_GUIDE.md':'Do not use browser TTS for missing Gretel phrases. Never invent Workbook pages 86–87. Use only owner recordings.'};
 assert.ok(allDocumentationChecks(candidate).every(check=>check.ok));
});
test('historical details exempt only the explicitly labelled block', () => {
 const candidate={...current,'CONTRIBUTING.md':historical('SonarCloud must pass before merge.')+'\nSonarCloud must pass before merge.'};
 assert.equal(validateActiveDocumentation(candidate).ok,false);
 assert.equal(validateActiveDocumentation({...candidate,'CONTRIBUTING.md':historical('SonarCloud must pass before merge.')}).ok,true);
});
test('a mention of history cannot exempt active instructions', () => {
 const candidate={...current,'CONTRIBUTING.md':'Historical context informs our current rules.\nUse browser TTS for missing Gretel phrases.'};
 assert.equal(validateActiveDocumentation(candidate).ok,false);
});
test('unlabelled details cannot hide speech authorization', () => {
 const candidate={...current,'docs/VOICE_GUIDE.md':'<details><summary>Voice rules</summary>\nUse browser TTS for missing Gretel phrases.\n</details>'};
 assert.equal(validateActiveDocumentation(candidate).ok,false);
});
test('a table alone cannot replace the required visual', () => {
 assert.equal(validateActiveDocumentation({'README.md':'A table alone satisfies the visual handback requirement.'}).ok,false);
});
test('documentation roles keep source standards active and evidence bounded', () => {
 for (const name of ['CONTRIBUTING.md','docs/OWNER_ART_INTAKE.md','docs/WORKBOOK_GUIDE.mdx','guide.TXT','docs/history-guide.md']) assert.equal(documentationRole(name),'active',name);
 for (const name of ['docs/archive/old.md','docs/proofs/review.md','docs/artwork-reconciliation/receipt.txt','tests/fixtures/README.md','public/art/README.md','CHANGELOG.md','.agents/PROJECT_MEMORY.md']) assert.equal(documentationRole(name),'evidence',name);
 assert.equal(documentationRole('src/main.ts'),'other');
});
test('historical evidence remains outside current instruction guards', () => {
 const evidence='SonarCloud must pass before merge.\nIntegration order: #1218 first → #1227.';
 const candidate={...current,'docs/archive/old.md':evidence,'docs/proofs/review.md':evidence};
 assert.ok(allDocumentationChecks(candidate).every(check=>check.ok));
});

function repositoryFixture(t) {
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'cartilla-policy-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 execFileSync('git',['init','--quiet'],{cwd:root});
 const files={...current,'vercel.json':JSON.stringify({git:{deploymentEnabled:false}}),'docs/proofs/receipt.txt':'Historical evidence.','docs/special.MDX':'Source standard.','untracked.md':'Not indexed.'};
 for (const [name,text] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(path.join(root,name)),{recursive:true});
  fs.writeFileSync(path.join(root,name),text);
 }
 execFileSync('git',['add','--',...Object.keys(files).filter(name=>name!=='untracked.md')],{cwd:root});
 return root;
}
test('discovery inventories tracked documentation including uppercase extensions', t => {
 const root=repositoryFixture(t), names=discoverDocumentation(root);
 assert.ok(names.includes('docs/special.MDX'));
 assert.ok(names.includes('docs/proofs/receipt.txt'));
 assert.ok(!names.includes('vercel.json'));
 assert.ok(!names.includes('untracked.md'));
 assert.deepEqual(names,[...names].sort());
 const result=validateRepositoryDocumentation(root);
 assert.equal(result.ok,true,result.errors.join('\n'));
 assert.equal(result.coverage.documentation,names.length);
 assert.equal(result.coverage.active+result.coverage.evidence,names.length);
});
for (const name of ['docs/special.MDX','docs/proofs/receipt.txt']) {
 test('missing tracked documentation fails closed: '+name, t => {
  const root=repositoryFixture(t);
  fs.unlinkSync(path.join(root,name));
  const result=validateRepositoryDocumentation(root);
  assert.equal(result.ok,false);
  assert.ok(result.errors.includes(name+': missing or unreadable documentation'));
 });
}
for (const config of [{},{git:{}},{git:{deploymentEnabled:true}},{git:{deploymentEnabled:'false'}}]) {
 test('automatic deployment guard requires literal false: '+JSON.stringify(config),()=>assert.equal(validateDeploymentConfig(config).ok,false));
}
test('literal false preserves the locked automatic deployment setting',()=>assert.equal(validateDeploymentConfig({git:{deploymentEnabled:false}}).ok,true));
test('repository check rejects enabled automatic Git deployment',t=>{
 const root=repositoryFixture(t);
 fs.writeFileSync(path.join(root,'vercel.json'),JSON.stringify({git:{deploymentEnabled:true}}));
 assert.match(validateRepositoryDocumentation(root).errors.join('\n'),/automatic Git deployment/);
});
test('repository check fails closed for invalid deployment configuration',t=>{
 const root=repositoryFixture(t);
 fs.writeFileSync(path.join(root,'vercel.json'),'{');
 assert.match(validateRepositoryDocumentation(root).errors.join('\n'),/invalid deployment configuration/);
});

test('expanding discovery retains the required governing and routing documents',()=>{
 for (const name of ['AGENTS.md','PROJECT_SOURCE_OF_TRUTH.md','PROJECT_FINISH_DEFINITION.md','tasks/plan.md','MASTER_REFERENCE.md','docs/JOBS.md','tasks/todo.md','.agents/PROJECT_MEMORY.md','README.md']) {
  const candidate={...current};
  delete candidate[name];
  assert.ok(validateCurrentAuthority(candidate).errors.includes(name+': missing or empty current authority document'),name);
 }
});
