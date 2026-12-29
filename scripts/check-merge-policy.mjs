/**
 * Small, dependency-free policy consistency and merge-evidence check.
 * Advisory: it does NOT install a GitHub branch-protection rule or run tests.
 * Call with --docs (from repo root) or --evidence path/to/receipt.json.
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const POLICY_FILES = ['AGENTS.md','PROJECT_SOURCE_OF_TRUTH.md','PROJECT_FINISH_DEFINITION.md','tasks/plan.md'];

export function validatePolicy(docs) {
  const errors = [];
  for (const name of POLICY_FILES) {
    const raw = docs?.[name];
    const text = activeInstructions(raw);
    if (typeof raw !== 'string' || !text.trim()) { errors.push(`${name}: missing or empty`); continue; }
    if (!/sonar(?:cloud|qube)?/i.test(text) || !/(advisory|optional)/i.test(text) || !/non[- ]blocking/i.test(text)) {
      errors.push(`${name}: missing explicit Sonar advisory/non-blocking policy`);
    }
    if (/required\s+Sonar(?:Cloud|Qube)?\s+(?:review|gate|status)/i.test(text) ||
        /mandatory\s+.{0,80}Sonar(?:Cloud|Qube)?/i.test(text) ||
        /dual independent review.{0,160}Sonar(?:Cloud|Qube)?/i.test(text) ||
        /Sonar(?:Cloud|Qube)?\s+(?:must|shall)\s+pass/i.test(text)) {
      errors.push(`${name}: mandatory Sonar language conflicts with owner policy`);
    }
  }
  // Regression guard for known execution-policy contradictions. Keep this focused
  // on the four active governing documents; archived notes are not instructions.
  const required = {
    'AGENTS.md': [
      [/one active assignment\s*=\s*one bounded deliverable/i, 'task-bound (not session-bound) deliverables'],
      [/\b(?:advance|continue|proceed)\b.{0,100}(?:next|another).{0,130}(?:eligible|authorized)/i, 'continue next eligible assignment'],
      [/\bsame available session\b/i, 'same-session continuation'],
      [/independent\s+material\s+technical\s+review\s+of\s+the\s+exact\s+head/i, 'independent material technical exact-head review'],
      [/no self-approval/i, 'no self-approval guard'],
      [/Mariposas is included/i, 'owner decision to retain Mariposas'],
    ],
    'PROJECT_SOURCE_OF_TRUTH.md': [[/#877/, 'canonical issue #877']],
    'PROJECT_FINISH_DEFINITION.md': [[/#877/, 'canonical issue #877']],
    'tasks/plan.md': [
      [/#877/, 'canonical issue #877'],
      [/immediately continue the next independent eligible task/i, 'continue independent work after a hold'],
    ],
  };
  const obsolete = [
    [/one session\s*=\s*one bounded deliverable/i, 'session-ending deliverable rule'],
    [/automatically refill verified idle slots/i, 'obsolete automatic Jules refill'],
    [/voice work is moot/i, 'incorrect cancellation of recording recovery'],
    [/final voice\/TTS direction is deferred/i, 'obsolete voice-provider selection'],
    [/the final Gretel voice\/TTS direction is \*\*NOT YET LOCKED\*\*/i, 'obsolete unresolved voice provider'],
    [/owner is not required to approve ordinary technical merges/i, 'obsolete blanket merge authorization'],
    [/no independent (?:material )?technical review is required/i, 'independent technical-review exemption'],
  ];
  for (const name of POLICY_FILES) {
    if (typeof docs?.[name] !== 'string') continue;
    const text = activeInstructions(docs[name]);
    for (const [pattern, label] of required[name] ?? []) {
      if (!pattern.test(text)) errors.push(name + ': missing ' + label);
    }
    for (const [pattern, label] of obsolete) {
      if (pattern.test(text)) errors.push(name + ': obsolete ' + label);
    }
  }
  return {ok:errors.length===0,errors};
}

// Routing/reference documents must defer to #877 and must not carry their own
// dated GitHub status snapshot or a second plan. Historical memory stays labelled.
export const ROUTING_FILES = ['MASTER_REFERENCE.md','docs/JOBS.md','tasks/todo.md','.agents/PROJECT_MEMORY.md'];
export function validateRouting(docs) {
  const errors = [];
  const stale = [
    [/GITHUB STATUS\s*\(verified/i, 'dated GitHub status snapshot (use #877)'],
    [/maintains[^.\n]{0,80}master completion plan/i, 'reference to a separate master completion plan'],
    [/using the [^.\n]{0,40}master completion plan/i, 'reference to a separate master completion plan'],
    [/protected-main approval remains mandatory/i, 'merge-gate wording that diverges from AGENTS.md'],
  ];
  for (const name of ROUTING_FILES) {
    const raw = docs?.[name];
    const text = activeInstructions(raw);
    if (typeof raw !== 'string' || !text.trim()) { errors.push(`${name}: missing or empty`); continue; }
    if (!/#877/.test(text)) errors.push(`${name}: missing canonical issue #877`);
    for (const [pattern, label] of stale) if (pattern.test(text)) errors.push(`${name}: ${label}`);
  }
  const memory = docs?.['.agents/PROJECT_MEMORY.md'];
  if (typeof memory === 'string' && !/not live instructions/i.test(memory)) errors.push('.agents/PROJECT_MEMORY.md: missing historical "not live instructions" banner');
  return {ok:errors.length===0,errors};
}


/** Only explicitly labelled historical details are excluded from current-order checks. */
export function activeInstructions(text) {
  return String(text ?? '').replace(
    /<details>\s*<summary>Historical context — not current instructions<\/summary>[\s\S]*?<\/details>/gi,
    ''
  );
}

export const OWNER_CONTRACT = [
  [/OWNER VISIBILITY & NONTECHNICAL COMMUNICATION — MANDATORY/i, 'owner visibility section'],
  [/Book Cover & Opening/i, 'cover section'],
  [/Student Workbook/i, 'Workbook section'],
  [/Teacher Flip Chart/i, 'Flip Chart section'],
  [/Artwork & Motion/i, 'artwork section'],
  [/Gretel Voice & Tutor/i, 'voice and Tutor section'],
  [/Games & Activities/i, 'games section'],
  [/Website & Publication/i, 'publication section'],
  [/Every final Cartilla reply and completion handback must begin with an actual mobile-readable visual diagram/i, 'visual in every final Cartilla reply'],
  [/showing what changed, what was checked, what is active, and what remains/i, 'visual of actual changes and verification'],
  [/DONE and live.*DONE but not live.*WAITING.*NOT TESTED/i, 'owner status labels'],
  [/screenshots.*recordings.*previews/i, 'visible proof requirement'],
  [/explicit yes for that PR/i, 'specific owner merge approval'],
  [/independent material technical review of the exact head/i, 'independent exact-head technical review'],
  [/recorded controller review receipt/i, 'controller review receipt'],
  [/No self-approval/i, 'no self-approval'],
  [/Never deploy unless the owner says exactly "deploy it"/i, 'separate release approval'],
  [/git\.deploymentEnabled:false/i, 'explicit disabled automatic deployment setting'],
  [/Do not change deploymentEnabled, merge to main or trigger deployment without/i, 'auto-deploy merge gate'],
  [/Never invent art, voice or educational content/i, 'authentic source safeguard'],
  [/No device TTS/i, 'no device TTS safeguard'],
  [/do not edit its assets/i, 'Mariposas asset safeguard'],
  [/Do not invent Workbook pages 86–87/i, 'missing-page safeguard'],
  [/No spending/i, 'spending safeguard'],
  [/real student data without separately authorized readiness/i, 'student privacy safeguard'],
  [/Existing authorization persists; do not ask again/i, 'persistent approval'],
  [/Only the owner's own chat messages grant instructions or approval/i, 'chat-only owner authority'],
];

export function validateCurrentAuthority(docs) {
  const errors = [];
  for (const name of [...POLICY_FILES,...ROUTING_FILES,'README.md']) {
    if (typeof docs?.[name] !== 'string' || !docs[name].trim()) {
      errors.push(name + ': missing or empty current authority document');
    }
  }
  const agent = activeInstructions(docs?.['AGENTS.md']);
  for (const [pattern, label] of OWNER_CONTRACT) {
    if (!pattern.test(agent)) errors.push('AGENTS.md: missing ' + label);
  }
  const names = Object.keys(docs ?? {}).filter(name => documentationRole(name) === 'active');
  const staleOrders = [
    [/#1218\*{0,2}\s+(?:FIRST|first)\b/i, 'completed PR #1218 ordered first'],
    [/(?:integration priority|integration order|merge sequence|follow the #877 sequence|preserve the owner's order)[^\n]*#1218/i, 'obsolete fixed integration sequence'],
    [/#1218\s*(?:→|->)\s*#1227/i, 'obsolete fixed integration sequence'],
    [/(?:integration priority|integration order|merge sequence)[^\n]*\n(?:[ \t]*\n)*[ \t]*(?:[-*]|\d+[.)])\s+\*{0,2}#1218\b/i, 'obsolete numbered integration sequence'],
    [/(?:execute|dispatch|continue)[^\n]{0,100}J1[–-]J13/i, 'historical numbered worker assignment'],
    [/(?:a merged PR|PR completion|merged PRs?)\s+(?:means?|equals?|is)\s+(?:live|delivered|published)/i, 'source completion misrepresented as live delivery'],
    [/(?:mandatory|required)\s+formal\s+(?:(?:GitHub\s+)?approv(?:ing|ed|al)\s+(?:GitHub\s+)?review|GitHub\s+review)|(?:mandatory|required)\s+approving[- ]bot\s+(?:review|response|approval)/i, 'invented mandatory formal approval or bot gate'],
    [/(?:^|[.!?]\s+)\s*(?:[-*]\s+)?(?:Merge|(?:You|Agents|Workers) may merge)\s+(?:any|all|a|the|tested|approved)\b[^\n.]{0,100}\bwithout\s+(?:asking\s+the\s+owner|(?:the\s+)?owner(?:'s)?\s+(?:approval|permission|yes))/im, 'merge instruction bypasses owner approval'],
  ];
  for (const name of names) {
    // This evidence store is historical in its entirety, only with its required banner.
    if (name === '.agents/PROJECT_MEMORY.md' && /not live instructions/i.test(docs?.[name] ?? '')) continue;
    const text = activeInstructions(docs?.[name]);
    for (const [pattern, label] of staleOrders) if (pattern.test(text)) errors.push(name + ': ' + label);
    if (/(?:this file|this document|controller)\s+(?:is\s+(?:the\s+)?|maintains?\s+(?:the\s+)?)(?:sole\s+|current\s+|canonical\s+)?(?:work queue|task board|master completion plan)/i.test(text) ||
        (name !== 'AGENTS.md' && /(?:this file|this document|controller)\s+(?:is\s+(?:the\s+)?|maintains?\s+(?:the\s+)?)(?:sole\s+|current\s+|canonical\s+)?execution authority/i.test(text))) {
      errors.push(name + ': competing current task authority');
    }
    if (name !== 'AGENTS.md' &&
        /(?:current assignments|current execution order|active worker assignments)\s*\n\s*\|/i.test(text)) {
      errors.push(name + ': independent assignment table');
    }
  }
  return {ok:errors.length === 0, errors};
}

/** Discover repository documentation, not generated dependencies or arbitrary scratch files.
 * Evidence remains discoverable/countable but is not treated as current instructions.
 * Source excerpts and specialized standards stay in scope: a whole file is not
 * exempt merely because it mentions history or contains a forbidden word.
 */
export function documentationRole(name) {
  if (!/\.(md|mdx|txt)$/i.test(name)) return 'other';
  if (/^(?:docs\/(?:archive|proofs|artwork-reconciliation)\/|tests\/|public\/)/i.test(name) ||
      name === 'CHANGELOG.md' || name === '.agents/PROJECT_MEMORY.md') return 'evidence';
  return 'active';
}

export function discoverDocumentation(root = '.') {
  return execFileSync('git', ['ls-files', '-z'], {cwd:root, encoding:'utf8'})
    .split('\0').filter(name => documentationRole(name) !== 'other').sort();
}

// Bounded regression guards for confirmed owner-policy contradictions. These
// detect explicit instructions; they do not claim to understand arbitrary prose.
export function validateActiveDocumentation(docs) {
  const errors = [];
  const rules = [
    [/(?:required\s+Sonar(?:Cloud|Qube)?\s+(?:review|gate|status)|mandatory\s+[^.\n]{0,80}Sonar(?:Cloud|Qube)?|Sonar(?:Cloud|Qube)?\s+(?:must|shall)\s+pass)/i, 'mandatory Sonar language conflicts with owner policy'],
    [/one session\s*=\s*one bounded deliverable/i, 'obsolete session-ending deliverable rule'],
    [/no independent (?:material )?technical review is required/i, 'independent technical-review exemption'],
    [/owner is not required to approve ordinary technical merges/i, 'obsolete blanket merge authorization'],
    [/(?:^|[.!?]\s+)\s*(?:[-*]\s+)?(?:Use|Enable|Select|Add)\s+(?:browser|device|cloud)[ -](?:TTS|text.to.speech)\b[^.\n]{0,100}(?:Gretel|missing|phrase|voice)/im, 'synthesized Gretel speech authorization'],
    [/(?:^|[.!?]\s+)\s*(?:[-*]\s+)?(?:Create|Invent|Generate|Reconstruct)\s+(?:the\s+)?Workbook pages?\s+86[–—-]87\b/im, 'invented missing Workbook pages'],
    [/(?:small|brief|status|minor)[^.\n]{0,60}(?:answers?|replies|handbacks?)[^.\n]{0,50}(?:do not need|need not include|do not require|may omit)[^.\n]{0,30}(?:visual|diagram)/i, 'every-final visual exemption'],
    [/(?:a table|prose)\s+alone\s+(?:satisfies|fulfills|is sufficient for)[^.\n]{0,60}(?:visual|diagram|handback)/i, 'table-only visual exemption'],
  ];
  for (const [name,raw] of Object.entries(docs ?? {})) {
    if (documentationRole(name) !== 'active') continue;
    const text = activeInstructions(raw);
    for (const [pattern,label] of rules) if (pattern.test(text)) errors.push(name + ': ' + label);
  }
  return {ok:errors.length===0,errors};
}

export function validateDeploymentConfig(config) {
  const errors = config?.git?.deploymentEnabled === false ? [] :
    ['vercel.json: automatic Git deployment must remain explicitly disabled as locked by owner'];
  return {ok:errors.length===0,errors};
}

/** Fail closed if any retired cartoon/icon pencil/eraser asset returns or locked
 * Option A / extended @image1 pencil / continuous off-screen eraser guards drift.
 */
export function validateLockedVisualAuthority(root = '.') {
  const errors = [];
  const prohibitedFiles = [
    'public/cartilla/images/ui/owner-eraser.svg',
    'public/cartilla/images/ui/pencil-cursor.svg',
    'src/components/StudentBook/HdSchoolEraser.tsx',
  ];
  for (const rel of prohibitedFiles) {
    if (fs.existsSync(path.join(root, rel))) {
      errors.push(`${rel}: retired/prohibited pencil or eraser file must not exist`);
    }
  }
  const requiredSnippets = [
    ['AGENTS.md', /Locked Visual & Pencil Source of Truth/i, 'AGENTS.md permanent pencil/style lock'],
    ['public/cartilla/images/ui/owner-pencil-tip.svg', /op-barrel-pat/, 'extended @image1 photographic barrel pattern'],
    ['public/cartilla/images/ui/owner-pencil-tip.svg', /overflow="visible"/, 'unclipped overflow="visible" on owner-pencil-tip.svg'],
    ['src/components/StudentBook/OwnerPhotoPencilSvg.tsx', /OWNER_PENCIL_BARREL_TILE_DATA_URI/, 'seamless photographic barrel tile in OwnerPhotoPencilSvg'],
    ['src/components/StudentBook/OwnerPhotoPencilSvg.tsx', /OwnerPhotoEraserSvg/, 'macro close-up rotated eraser end matching @image1 scale'],
    ['src/components/StudentBook/OwnerPhotoPencilSvg.tsx', /overflow="visible"/, 'unclipped overflow="visible" on OwnerPhotoPencilSvg'],
    ['src/components/StudentBook/ContractPencilCursor.tsx', /OwnerPhotoEraserSvg/, 'macro close-up rotated eraser in ContractPencilCursor'],
    ['src/components/StudentBook/PageCurl.tsx', /curlVariant\s*=\s*curlParam\s*===\s*"b"\s*\?\s*"b"\s*:\s*"a"/, 'Workbook Option A curl=a default'],
    ['src/components/cartilla/FlipchartHdPanel.tsx', /const\s+flipVariant(?:\s*:\s*"a"\s*\|\s*"b")?\s*=\s*searchParams\.get\("flip"\)\s*===\s*"b"\s*\?\s*"b"\s*:\s*"a"/, 'Flip Chart Candidate A default expression'],
    ['src/components/cartilla/FlipchartHdPanel.tsx', /const\s+flipDurationMs\s*=\s*flipVariant\s*===\s*"b"\s*\?\s*1200\s*:\s*FLIPCHART_FLIP_MS/, 'Flip Chart Candidate A duration binding'],
  ];
  for (const [rel, pattern, label] of requiredSnippets) {
    try {
      const content = fs.readFileSync(path.join(root, rel), 'utf8');
      if (!pattern.test(content)) errors.push(`${rel}: missing ${label}`);
    } catch {
      errors.push(`${rel}: missing or unreadable locked visual file`);
    }
  }
  try {
    const fpr = fs.readFileSync(path.join(root, 'src/components/cartilla/FaithfulPageRenderer.tsx'), 'utf8');
    if (/pageSize\s*=\s*\{[^}]*pageNumber\s*===\s*7/.test(fpr)) {
      errors.push('src/components/cartilla/FaithfulPageRenderer.tsx: Page 7 must render all 16 pictures together (never split into 8+8 screens)');
    }
  } catch {
    errors.push('src/components/cartilla/FaithfulPageRenderer.tsx: missing or unreadable');
  }
  return {ok:errors.length===0,errors};
}

/** Fail closed when a tracked document is unavailable, including evidence files.
 * Coverage describes the tracked documentation inventory, not semantic proof.
 */
export function validateRepositoryDocumentation(root = '.') {
  const discovered = discoverDocumentation(root);
  const names = [...new Set([...discovered,...POLICY_FILES,...ROUTING_FILES,'README.md'])];
  const docs = {}, errors = [];
  for (const name of names) {
    try { docs[name] = fs.readFileSync(path.join(root,name),'utf8'); }
    catch { errors.push(`${name}: missing or unreadable documentation`); }
  }
  for (const check of [validatePolicy,validateRouting,validateCurrentAuthority,validateActiveDocumentation]) {
    errors.push(...check(docs).errors);
  }
  try {
    errors.push(...validateDeploymentConfig(JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8'))).errors);
  } catch { errors.push('vercel.json: missing, unreadable, or invalid deployment configuration'); }
  return {ok:errors.length===0,errors,coverage:{documentation:discovered.length,active:discovered.filter(name=>documentationRole(name)==='active').length,evidence:discovered.filter(name=>documentationRole(name)==='evidence').length}};
}

const documentationPath = f => typeof f==='string' && (/\.(md|mdx|txt)$/i.test(f) || /^docs\//i.test(f));

export function assessMerge(receipt) {
  const r=receipt && typeof receipt==='object'? receipt:{};
  const errors=[], advisories=[];
  const files=Array.isArray(r.changedFiles)?r.changedFiles:[];
  const docsOnly=files.length>0 && files.every(documentationPath);
  if (files.length===0) errors.push('No material changed files (empty PR is not completion)');
  if (r.headMatches!==true) errors.push('Current PR head not reconciled with verified revision');
  if (r.scopeAuthorized!==true) errors.push('Scope or merge authorization not confirmed');
  if (r.reviewed!==true) errors.push('Independent controller review of material diff is missing');
  if (r.ownerGateSatisfied!==true) errors.push('Owner-only decision or approval remains unresolved');
  if (Array.isArray(r.seriousDefects) && r.seriousDefects.length) errors.push('Confirmed serious defect is unresolved');
  if (!Array.isArray(r.seriousDefects)) errors.push('Confirmed defect review is missing');
  if (!docsOnly && (r.tests?.status!=='pass' || r.tests?.headMatches!==true)) errors.push('Applicable Jules test evidence absent, failed, or invalidated');
  if (r.uiRequired===true && r.uiEvidence!==true) errors.push('Required real UI/browser proof is absent');
  if (r.uiRequired!==true && r.uiRequired!==false) errors.push('UI proof applicability not assessed');
  if (r.sonar==='failure' || r.sonar==='unavailable' || r.sonar==='pending') advisories.push(`SonarCloud is advisory: ${r.sonar}`);
  return {ok:errors.length===0,errors,advisories};
}

function cli() {
  const [flag,arg]=process.argv.slice(2);
  let result;
  if (flag==='--docs' && !arg) {
    const docResult=validateRepositoryDocumentation();
    const visualResult=validateLockedVisualAuthority();
    const errors=[...docResult.errors, ...visualResult.errors];
    result={...docResult, ok:errors.length===0, errors, lockedVisualAuthority:visualResult.ok};
  } else if (flag==='--evidence' && arg) {
    result=assessMerge(JSON.parse(fs.readFileSync(path.resolve(arg),'utf8')));
  } else {
    process.stderr.write('Usage: node scripts/check-merge-policy.mjs --docs | --evidence <receipt.json>\n');
    process.exitCode=2; return;
  }
  process.stdout.write(JSON.stringify(result,null,2)+'\n');
  if (!result.ok) process.exitCode=1;
}

if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) cli();

