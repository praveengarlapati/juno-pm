const notes = [
  {id:'FB-1024',account:'Northwind Labs',persona:'Contact center supervisor',date:'12 Nov 2026',tag:'Transfers',signals:['context'],text:'When the same caller returns, my agents repeat the transfer notes because the queue context does not appear in the handoff.'},
  {id:'FB-1041',account:'Harbor & Co.',persona:'Operations lead',date:'14 Nov 2026',tag:'Queue visibility',signals:['visibility'],text:'We need a clearer way to see why calls bounce between queues. Today we review several records after the fact.'},
  {id:'FB-1058',account:'Pine Street Health',persona:'Contact center supervisor',date:'16 Nov 2026',tag:'Transfers',signals:['context'],text:'Agents ask the caller to repeat their issue after a transfer. It makes the handoff feel slow and inconsistent.'},
  {id:'FB-1070',account:'Cedar Finance',persona:'Support operations manager',date:'18 Nov 2026',tag:'Queue visibility',signals:['visibility'],text:'Our managers cannot tell whether a transfer was needed or whether the first queue was incorrect.'},
  {id:'FB-1092',account:'Morrow Retail',persona:'Team lead',date:'20 Nov 2026',tag:'Conversation summary',signals:['context'],text:'A summary of the caller’s last conversation would help agents pick up the next step after a queue transfer.'}
];

const selected = new Set(notes.map(note => note.id));
const decisions = new Map();
const edits = new Map();
const sourceList = document.querySelector('#sourceList');
const sectionHost = document.querySelector('#briefSections');
const toast = document.querySelector('#toast');
const selectAllButton = document.querySelector('#selectAll');
const exportButton = document.querySelector('#exportBtn');
const chosen = () => notes.filter(note => selected.has(note.id));
const refs = items => items.map(item => item.id).join(', ') || 'No selected sources';
function message(text) { toast.textContent = text; toast.classList.add('show'); clearTimeout(message.timer); message.timer = setTimeout(() => toast.classList.remove('show'), 2600); }
function item(key,title,label,source,body,level='evidence') { return {key,title,label,source,body,level}; }

function resetReview() {
  decisions.clear();
  edits.clear();
}

function buildBrief(items) {
  if (!items.length) return [
    item('problem','Customer problem','Low confidence','No selected sources','No evidence brief is available. Select at least one synthetic note before Juno can summarize it.','low'),
    item('persona','Primary persona','Not established','No selected sources','No persona can be established without a selected note.','low'),
    item('signals','Repeated signals','Low confidence','No selected sources','A repeated signal requires at least two selected notes.','low'),
    item('sources','Source references','Evidence','0 selected synthetic notes','No source references are included.'),
    item('confidence','Confidence','Low confidence','No selected sources','Low confidence — there is no selected evidence to assess.','low'),
    item('missing','Missing information','Low confidence','Not present in selected notes','<ul><li>Any customer problem evidence.</li><li>Frequency, impact, and current workflow information.</li></ul>','low'),
    item('duplicates','Possible duplicate requests','Assumption','No selected sources','No comparison is available without selected notes. This is not a duplicate assessment.','assumption'),
    item('next','Recommended next action','Assumption','Derived from the evidence gap','Select at least one synthetic feedback note before deciding on a discovery step.','assumption')
  ];
  const context = items.filter(note => note.signals.includes('context'));
  const visibility = items.filter(note => note.signals.includes('visibility'));
  const personas = [...new Set(items.map(note => note.persona))];
  const repeated = context.length >= 2 || visibility.length >= 2;
  const confidence = repeated ? 'Medium' : 'Low';
  const signals = [
    context.length && `<li><strong>${context.length} note${context.length === 1 ? '' : 's'}:</strong> caller context is missing, repeated, or needed after a queue transfer.</li>`,
    visibility.length && `<li><strong>${visibility.length} note${visibility.length === 1 ? '' : 's'}:</strong> a reviewer needs clearer visibility into transfer reasons or the queue path.</li>`
  ].filter(Boolean).join('');
  const problem = context.length && visibility.length
    ? 'Selected notes describe two related concerns: preserving caller context after a queue transfer and reviewing why transfers occur. The selected notes do not establish whether these concerns have one cause.'
    : context.length ? 'Selected notes describe callers or agents needing context after a queue transfer. The notes do not quantify how often this occurs or its impact.'
    : 'Selected notes describe a need to review why calls move between queues. The notes do not establish a root cause or impact.';
  const next = context.length && visibility.length
    ? 'Run discovery with teams represented by the selected notes. Separate the transfer-context problem from the transfer-review problem, then validate the workflow and a measurable outcome before creating a product request.'
    : context.length ? 'Run discovery with teams represented by the selected notes. Validate the transfer moment, the minimum context needed, and a measurable outcome before creating a product request.'
    : 'Run discovery with teams represented by the selected notes. Validate the transfer-review workflow, the decision a reviewer must make, and a measurable outcome before creating a product request.';
  return [
    item('problem','Customer problem','Evidence',refs(items),problem),
    item('persona','Primary persona',personas.length === 1 ? 'Evidence' : 'Not established',refs(items),personas.length === 1 ? `${personas[0]} is the only named persona in the selected note${items.length === 1 ? '' : 's'}.` : `The selected notes name ${personas.length} personas: ${personas.join(', ')}. A single primary persona is not established.`,personas.length === 1 ? 'evidence' : 'low'),
    item('signals','Repeated signals',repeated ? 'Evidence' : 'Low confidence',refs(items),`<ul>${signals}</ul>${repeated ? '' : '<p>Fewer than two selected notes support any one theme, so a repeated signal is not established.</p>'}`,repeated ? 'evidence' : 'low'),
    item('sources','Source references','Evidence',`${items.length} selected synthetic note${items.length === 1 ? '' : 's'}`,`<ul>${items.map(note => `<li>${note.id} · ${note.account} · ${note.date}</li>`).join('')}</ul>`),
    item('confidence','Confidence',`${confidence} confidence`,refs(items),`${confidence} confidence — ${repeated ? 'at least one theme appears in two or more selected synthetic notes. Frequency, impact, and workflow data are still absent.' : 'no theme appears in two or more selected notes, so a repeated pattern is not established.'}`,repeated ? 'assumption' : 'low'),
    item('missing','Missing information','Low confidence','Not present in selected notes','<ul><li>How often the described workflow occurs.</li><li>Which queues or transfer types create the most rework.</li><li>Time, customer-experience, or business impact.</li><li>Whether existing tooling already exposes relevant context or transfer data.</li></ul>','low'),
    item('duplicates','Possible duplicate requests','Assumption',context.length ? refs(context) : refs(items),context.length >= 2 ? `${refs(context)} may describe the same underlying request: preserve useful caller context across queue transfers. This is a hypothesis, not a confirmed duplicate; the selected notes contain no request IDs or account history.` : 'No likely duplicate group is established from the current selection. This is not a comparison against a request system.','assumption'),
    item('next','Recommended next action','Assumption','Derived from selected evidence and gaps',next,'assumption')
  ];
}

function renderSources() {
  document.querySelector('.panel-header p').textContent = `${notes.length} synthetic notes · ${selected.size} included`;
  selectAllButton.textContent = selected.size ? 'Clear all' : 'Select all';
  sourceList.innerHTML = notes.map(note => `<label class="source-card ${selected.has(note.id) ? 'selected' : ''}"><div class="source-top"><div><div class="source-title">${note.id} <span class="tag evidence">${note.tag}</span></div><div class="source-meta">${note.account} · ${note.persona} · ${note.date}</div></div><input class="checkbox" type="checkbox" data-id="${note.id}" ${selected.has(note.id) ? 'checked' : ''} aria-label="Select ${note.id}"></div><p class="source-text">“${note.text}”</p></label>`).join('');
  document.querySelectorAll('.checkbox').forEach(box => box.addEventListener('change', event => {
    event.target.checked ? selected.add(event.target.dataset.id) : selected.delete(event.target.dataset.id);
    resetReview();
    renderSources(); renderBrief(); message(`Brief updated from ${selected.size} selected note${selected.size === 1 ? '' : 's'}`);
  }));
}

function status(value) { return value === 'accepted' ? 'Accepted' : value === 'rejected' ? 'Rejected' : 'Needs review'; }
function renderBrief() {
  const items = chosen(), brief = buildBrief(items), contextCount = items.filter(note => note.signals.includes('context')).length;
  document.querySelector('#brief-title').textContent = items.length ? (contextCount ? 'Queue-transfer feedback brief' : 'Queue-transfer review brief') : 'Evidence brief needs sources';
  document.querySelector('.chip.neutral').textContent = `${items.length} selected source${items.length === 1 ? '' : 's'}`;
  exportButton.disabled = items.length === 0;
  document.querySelector('.chip.warning').textContent = `Pattern confidence: ${brief.find(entry => entry.key === 'confidence').label.split(' ')[0]}`;
  sectionHost.innerHTML = brief.map(entry => { const decision = decisions.get(entry.key) || ''; return `<article class="section ${decision}" data-key="${entry.key}"><div class="section-top"><div><div class="section-title-row"><h3 class="section-title">${entry.title}</h3><span class="decision-status ${decision}">${status(decision)}</span></div><div class="section-body">${entry.body}</div><div class="evidence-row"><span class="tag ${entry.level}">${entry.label}</span><span class="refs">${entry.source}</span></div></div><div class="section-actions"><button class="action accept" type="button">Accept</button><button class="action edit" type="button">Edit</button><button class="action reject" type="button">Reject</button></div></div></article>`; }).join('');
  document.querySelectorAll('.section').forEach(article => {
    const key = article.dataset.key;
    if (edits.has(key)) {
      const body = article.querySelector('.section-body');
      body.textContent = edits.get(key);
      body.classList.add('pm-edit');
      const label = article.querySelector('.evidence-row .tag');
      label.textContent = 'PM edit';
      label.className = 'tag assumption';
    }
    article.querySelector('.accept').onclick = () => { decisions.set(key,'accepted'); renderBrief(); message('Section accepted'); };
    article.querySelector('.reject').onclick = () => { decisions.set(key,'rejected'); renderBrief(); message('Section rejected'); };
    article.querySelector('.edit').onclick = () => edit(article,key);
  });
}
function edit(article, key) {
  const body = article.querySelector('.section-body');
  const text = body.innerText;
  body.classList.remove('pm-edit');
  body.innerHTML = '<textarea class="edit-area" aria-label="Edit section"></textarea><div class="edit-actions"><button class="action save" type="button">Save edit</button><button class="action cancel" type="button">Cancel</button></div>';
  const editor = body.querySelector('textarea');
  editor.value = text;
  editor.focus();
  body.querySelector('.save').onclick = () => {
    const value = editor.value.trim();
    if (!value) return message('Keep text in the section before saving');
    edits.set(key, value);
    decisions.set(key, 'accepted');
    renderBrief();
    message('Edit saved and accepted');
  };
  body.querySelector('.cancel').onclick = renderBrief;
}

function markdownText(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\[/g, '&#91;')
    .replace(/\x60/g, '&#96;');
}

function exportBrief() {
  const items = chosen();
  const approved = buildBrief(items).filter(entry => decisions.get(entry.key) === 'accepted');
  if (items.length === 0 || approved.length === 0) {
    return message('Accept at least one section before exporting');
  }
  const markdown = ['# Juno Evidence Brief', '', '_Synthetic data. Contains only PM-approved sections._', ''];
  approved.forEach(entry => {
    const edited = edits.has(entry.key);
    const body = edited
      ? markdownText(edits.get(entry.key))
      : entry.body.replace(/<li>/g, '\n- ').replace(/<[^>]*>/g, '');
    const sourceLabel = edited ? 'Original draft references' : 'Sources';
    markdown.push(`## ${entry.title}`, body, `${sourceLabel}: ${entry.source}`, edited ? 'Status: PM edit' : 'Status: Accepted', '');
  });
  const file = new Blob([markdown.join('\n')],{type:'text/markdown'}), url = URL.createObjectURL(file), link = document.createElement('a');
  link.href = url; link.download = 'juno-evidence-brief.md'; link.click(); URL.revokeObjectURL(url); message('Synthetic evidence brief exported');
}
selectAllButton.onclick = () => { selected.size ? selected.clear() : notes.forEach(note => selected.add(note.id)); resetReview(); renderSources(); renderBrief(); message('Selection updated'); };
document.querySelector('#regenerate').onclick = () => { resetReview(); renderBrief(); message(selected.size ? `Brief regenerated from ${selected.size} selected note${selected.size === 1 ? '' : 's'}` : 'Select at least one note to create a brief'); };
exportButton.onclick = exportBrief;
renderSources(); renderBrief();
