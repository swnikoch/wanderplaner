const tours = {
  ruegen: { label: 'Rügen', note: 'Routenentwurf ab Gingst · Distanzen und Gehzeiten sind Schätzwerte.', rows: [
    ['Gingst','Schaprode',21,'Trent'], ['Schaprode','Wiek',24,'Trent, Wittower Fähre'],
    ['Wiek','Dranske',15,'Bakenberg'], ['Dranske','Putgarten',23,'Nonnevitz, Kap Arkona'],
    ['Putgarten','Glowe',26,'Vitt, Juliusruh'], ['Glowe','Sassnitz',24,'Lohme, Königsstuhl'],
    ['Sassnitz','Binz',18,'Mukran, Prora'], ['Binz','Göhren',19,'Sellin, Baabe'],
    ['Göhren','Thiessow',14,'Lobbe'], ['Thiessow','Sellin',23,'Klein Zicker, Middelhagen'],
    ['Sellin','Putbus',23,'Seedorf, Lauterbach'], ['Putbus','Garz',22,'Wreechen, Groß Schoritz'],
    ['Garz','Altefähr',24,'Gustow'], ['Altefähr','Gingst',26,'Rambin, Samtens']
  ] },
  ummanz: { label: 'Ummanz', note: 'Separate Tagestour · Entwurf ab Waase mit geschätzter Distanz und Gehzeit.', rows: [
    ['Waase','Waase',18,'Wusse, Freesenort, Suhrendorf, Haide']
  ] },
  hiddensee: { label: 'Hiddensee', note: 'Separate Tagestour · Entwurf ab Vitte mit geschätzter Distanz und Gehzeit.', rows: [
    ['Vitte','Vitte',23,'Kloster, Dornbusch, Dünenheide, Neuendorf']
  ] }
};
const checklist = ['Wegverläufe in Komoot prüfen und offline speichern','Pausen und Übernachtungen festlegen','Fährverbindungen für den Wandertag prüfen','Wasser, Verpflegung und Wetterschutz einpacken'];
const makeId = () => crypto.randomUUID();
const initial = () => Object.fromEntries(Object.entries(tours).map(([key, tour]) => [key, {
  stages: tour.rows.map(([start,end,km,pause], i) => ({id: makeId(),start,end,km,pause,minutes: Math.round(km * 15),stay:'',status:'Geplant',notes: key === 'ruegen' && i === 1 ? 'Die Strecke über den Bodden enthält eine Fährpassage. Die Gehzeit enthält keine Wartezeit.' : ''})),
  checks: checklist.map(label => ({id:makeId(),label,done:false}))
}]));
const storageKey = 'ruegen-wanderplan-v1';
let data;
try { data = JSON.parse(localStorage.getItem(storageKey)) ?? initial(); }
catch { data = initial(); }
let selected = 'ruegen';
let editing = null;
const el = id => document.getElementById(id);
const form = el('stage-form');
const editor = el('editor');
const number = new Intl.NumberFormat('de-DE',{maximumFractionDigits:1});
const distance = km => number.format(km) + ' km';
const time = minutes => minutes < 60 ? minutes + ' min' : Math.floor(minutes / 60) + ' h' + (minutes % 60 ? ' ' + minutes % 60 + ' min' : '');
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const sum = (rows, key) => rows.reduce((total,row) => total + row[key],0);

function save(message) {
  try {
    localStorage.setItem(storageKey,JSON.stringify(data));
    el('feedback').textContent = message;
  } catch {
    el('feedback').textContent = 'Der Browser konnte den Plan nicht speichern.';
  }
  render();
}

function render() {
  const {stages,checks} = data[selected];
  const done = stages.filter(stage => stage.status === 'Abgeschlossen');
  const percent = stages.length ? Math.round(done.length / stages.length * 100) : 0;
  el('tours').innerHTML = Object.entries(tours).map(([key,tour]) => `<button data-tour="${key}" aria-pressed="${key === selected}">${tour.label}</button>`).join('');
  el('route-note').textContent = tours[selected].note;
  el('stats').innerHTML = [['Gesamtstrecke',distance(sum(stages,'km'))],['Gehzeit gesamt',time(sum(stages,'minutes'))],['Tagesetappen',stages.length],['Abgeschlossen',percent + ' %']].map(([label,value]) => `<div class="stat"><span>${label}</span><strong>${value}</strong></div>`).join('');
  el('progress').innerHTML = `<div class="progress-label"><span>${done.length} von ${stages.length} Etappen</span><strong>${percent} %</strong></div><progress aria-label="Abgeschlossene Etappen" value="${percent}" max="100"></progress><small>${distance(sum(done,'km'))} von ${distance(sum(stages,'km'))} abgeschlossen</small>`;
  el('stages').innerHTML = stages.map((stage,index) => `<article class="stage"><div class="stage-row"><span class="num" aria-label="Etappe ${index+1}">${index+1}</span><div><h3>${escape(stage.start)} <span aria-label="nach">–</span> ${escape(stage.end)}</h3><div class="stage-meta"><strong>${distance(stage.km)}</strong><span>${time(stage.minutes)}</span><span class="badge ${stage.status === 'Abgeschlossen' ? 'done' : stage.status === 'Unterwegs' ? 'active' : ''}">${escape(stage.status)}</span></div></div><button data-edit="${stage.id}" aria-label="Etappe ${index+1} bearbeiten">Bearbeiten</button></div>${stage.pause ? `<p class="note"><strong>Pause</strong> · ${escape(stage.pause)}</p>` : ''}${stage.stay ? `<p class="note"><strong>Übernachtung</strong> · ${escape(stage.stay)}</p>` : ''}${stage.notes ? `<p class="note">${escape(stage.notes)}</p>` : ''}</article>`).join('') || '<p>Für diese Tour sind noch keine Etappen geplant.</p>';
  el('checks').innerHTML = checks.map(item => `<div class="check"><label><input type="checkbox" data-check="${item.id}" ${item.done ? 'checked' : ''}><span>${escape(item.label)}</span></label><button data-remove="${item.id}" aria-label="${escape(item.label)} entfernen">×</button></div>`).join('');
}

function openEditor(id) {
  const stages = data[selected].stages;
  const index = stages.findIndex(stage => stage.id === id);
  editing = index < 0 ? null : id;
  form.reset();
  if (editing) {
    for (const [key,value] of Object.entries(stages[index])) {
      if (form.elements.namedItem(key)) form.elements.namedItem(key).value = value;
    }
  }
  form.elements.position.max = stages.length + (editing ? 0 : 1);
  form.elements.position.value = editing ? index + 1 : stages.length + 1;
  el('edit-title').textContent = editing ? 'Etappe bearbeiten' : 'Etappe hinzufügen';
  el('delete-stage').hidden = !editing;
  editor.showModal();
}

el('tours').addEventListener('click', event => {
  const key = event.target.dataset.tour;
  if (!key) return;
  selected = key;
  render();
  el('tours').querySelector('[aria-pressed=true]').focus();
});
el('add-stage').onclick = () => openEditor(null);
el('close').onclick = () => editor.close();
el('stages').addEventListener('click',event => {
  if (event.target.dataset.edit) openEditor(event.target.dataset.edit);
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  for (const field of ['start','end']) {
    values[field] = values[field].trim();
    if (!values[field]) { form.elements[field].focus(); return; }
  }
  const stages = data[selected].stages;
  const position = Number(values.position) - 1;
  delete values.position;
  if (editing) stages.splice(stages.findIndex(stage => stage.id === editing),1);
  const id = editing ?? makeId();
  stages.splice(position,0,{...values,id,km:Number(values.km),minutes:Number(values.minutes)});
  editor.close();
  save('Etappe gespeichert.');
  el('stages').querySelector(`[data-edit="${id}"]`).focus();
});
el('delete-stage').onclick = () => {
  if (!editing || !confirm('Diese Etappe löschen?')) return;
  data[selected].stages = data[selected].stages.filter(stage => stage.id !== editing);
  editor.close();
  save('Etappe gelöscht.');
  el('add-stage').focus();
};
el('checks').addEventListener('change',event => {
  const id = event.target.dataset.check;
  const item = data[selected].checks.find(check => check.id === id);
  if (!item) return;
  item.done = event.target.checked;
  save('Checkliste gespeichert.');
  el('checks').querySelector(`[data-check="${id}"]`).focus();
});
el('checks').addEventListener('click',event => {
  const id = event.target.dataset.remove;
  if (!id) return;
  data[selected].checks = data[selected].checks.filter(item => item.id !== id);
  save('Checklistenpunkt entfernt.');
  el('check-form').elements.item.focus();
});
el('check-form').addEventListener('submit',event => {
  event.preventDefault();
  const input = event.currentTarget.elements.item;
  if (!input.value.trim()) return;
  data[selected].checks.push({id:makeId(),label:input.value.trim(),done:false});
  input.value = '';
  save('Checklistenpunkt hinzugefügt.');
});
render();

const backupFormat = 'ruegen-wanderplan';
const backupVersion = 1;
const planFile = el('plan-file');
const backupFeedback = el('backup-feedback');
const stageStatuses = new Set(['Geplant', 'Unterwegs', 'Abgeschlossen']);

function validRows(rows, validFields) {
  if (!Array.isArray(rows)) return false;
  const ids = new Set();
  return rows.every(row => {
    if (!row || typeof row.id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(row.id) || ids.has(row.id)) return false;
    ids.add(row.id);
    return validFields(row);
  });
}

function validStage(stage) {
  return ['start', 'end'].every(key => typeof stage[key] === 'string' && stage[key].trim())
    && ['pause', 'stay', 'notes'].every(key => typeof stage[key] === 'string')
    && Number.isFinite(stage.km) && stage.km > 0 && stage.km <= 999
    && Number.isInteger(stage.minutes) && stage.minutes >= 1 && stage.minutes <= 9999
    && stageStatuses.has(stage.status);
}

function readBackup(text) {
  const backup = JSON.parse(text);
  if (backup?.format !== backupFormat || backup.version !== backupVersion) {
    throw new Error('Das Dateiformat oder die Version wird nicht unterstützt.');
  }
  const plan = backup.plan;
  if (!plan || Object.keys(plan).length !== Object.keys(tours).length) {
    throw new Error('In der Sicherung fehlen Touren oder sie enthält unbekannte Touren.');
  }
  for (const [key, {label}] of Object.entries(tours)) {
    const tour = plan[key];
    if (!validRows(tour?.stages, validStage)
      || !validRows(tour?.checks, item => typeof item.label === 'string' && item.label.trim() && typeof item.done === 'boolean')) {
      throw new Error(`Ungültige Etappen oder Checklisten für ${label}.`);
    }
  }
  return plan;
}

el('export-plan').onclick = () => {
  const contents = JSON.stringify({format: backupFormat, version: backupVersion, plan: data}, null, 2);
  const url = URL.createObjectURL(new Blob([contents], {type: 'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = `ruegen-wanderplan-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  backupFeedback.textContent = 'JSON-Download gestartet.';
};

el('import-plan').onclick = () => planFile.click();
planFile.addEventListener('change', async () => {
  const [file] = planFile.files;
  planFile.value = '';
  if (!file) return;

  let plan;
  try {
    plan = readBackup(await file.text());
  } catch (error) {
    backupFeedback.textContent = error instanceof SyntaxError
      ? 'Die Datei enthält kein gültiges JSON.'
      : `Import fehlgeschlagen: ${error.message}`;
    return;
  }

  const summary = Object.entries(tours).map(([key, {label}]) => {
    const {stages, checks} = plan[key];
    return `${label}: ${stages.length} Etappen, ${checks.length} Checklistenpunkte`;
  }).join('\n');
  if (!confirm(`${summary}\n\nDen aktuellen Plan für alle Touren durch diese Sicherung ersetzen?`)) {
    backupFeedback.textContent = 'Import abgebrochen.';
    return;
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(plan));
  } catch {
    backupFeedback.textContent = 'Der Browser konnte die Sicherung nicht speichern.';
    return;
  }
  data = plan;
  el('feedback').textContent = '';
  render();
  backupFeedback.textContent = 'Plan importiert und in diesem Browser gespeichert.';
});
