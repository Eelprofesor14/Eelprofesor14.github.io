import { STRINGS, detectLanguage, saveLanguage } from './i18n.js';
import { buildPhotoFilename, buildExportFilename, sanitizeSegment } from './filename.js';
import { buildZip } from './zip.js';
import { buildPdfReport } from './pdf.js';
import {
  getAllProjects, putProject, deleteProjectWithPhotos,
  getPhotosByProject, putPhoto, deletePhoto, getMeta, setMeta,
} from './storage.js';
import { processImageFile } from './stamp.js';
import { showRewardedAd, showSoftInterstitial, requestInAppReview, downloadOrShareBytes } from './ads.js';

let lang = detectLanguage();
let t = STRINGS[lang];
let projects = [];
let activeProjectId = null;
let photos = [];
let screen = 'projects';
let galleryFilter = 'all';
let toastMsg = '';
let toastTimer = null;

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function getActiveProject() {
  return projects.find((p) => p.id === activeProjectId) || null;
}

function showToast(msg) {
  toastMsg = msg;
  if (toastTimer) clearTimeout(toastTimer);
  renderToast();
  toastTimer = setTimeout(() => { toastMsg = ''; renderToast(); }, 3200);
}

function renderToast() {
  let el = document.getElementById('toast');
  if (!el) return;
  el.textContent = toastMsg;
  el.classList.toggle('show', Boolean(toastMsg));
}

function tagLabel(tag) {
  return ({ before: t.tagBefore, during: t.tagDuring, after: t.tagAfter, issue: t.tagIssue })[tag] || tag;
}

function tplPrefix(tpl) {
  return ({ construction: 'Obra', inspection: 'Insp', workshop: 'Taller', inventory: 'Stock' })[tpl] || 'Foto';
}

function openAdPreviewModal(placementId, cb) {
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <div class="modal-card">
      <h3>&#9654; ${esc(t.adPreviewTitle)}</h3>
      <p>${esc(t.adPreviewBody(placementId))}</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-act="cancel">${esc(t.cancel)}</button>
        <button class="btn btn-primary" data-act="claim" disabled>2...</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  const claimBtn = modal.querySelector('[data-act="claim"]');
  let left = 2;
  const timer = setInterval(() => {
    left--;
    if (left <= 0) {
      clearInterval(timer);
      claimBtn.disabled = false;
      claimBtn.textContent = t.adCompleteBtn;
    } else {
      claimBtn.textContent = `${left}...`;
    }
  }, 900);
  modal.querySelector('[data-act="cancel"]').onclick = () => { clearInterval(timer); modal.remove(); cb(false); };
  claimBtn.onclick = () => { clearInterval(timer); modal.remove(); cb(true); };
}

async function refreshData() {
  projects = await getAllProjects();
  if (activeProjectId && !projects.some((p) => p.id === activeProjectId)) {
    activeProjectId = null;
  }
  if (!activeProjectId && projects.length > 0) {
    const firstActive = projects.find((p) => !p.archived) || projects[0];
    activeProjectId = firstActive.id;
  }
  photos = activeProjectId ? await getPhotosByProject(activeProjectId) : [];
}

function renderHeader() {
  const proj = getActiveProject();
  return `
    <header class="app-header">
      <div>
        <div class="brand">
          <span class="brand-dot"></span>
          <strong>${esc(t.appTitle)}</strong>
          <span class="pill">${esc(t.offlineBadge)}</span>
        </div>
        ${proj ? `<div class="sub-proj">${esc(proj.name)}${proj.client ? ' · ' + esc(proj.client) : ''}</div>` : ''}
      </div>
      <button class="btn btn-lang" id="btnLang">${esc(t.langToggle)}</button>
    </header>`;
}

function renderNav() {
  const items = [
    ['projects', t.navProjects, '&#128193;'],
    ['camera', t.navCamera, '&#128247;'],
    ['gallery', t.navGallery, '&#128444;'],
    ['report', t.navReport, '&#128196;'],
  ];
  return `
    <nav class="bottom-nav">
      ${items.map(([id, label, icon]) => `
        <button class="nav-btn ${screen === id ? 'active' : ''}" data-nav="${id}">
          <span class="nav-ico">${icon}</span>
          <span>${esc(label)}</span>
        </button>`).join('')}
    </nav>`;
}

function renderProjects() {
  const active = projects.filter((p) => !p.archived);
  const archived = projects.filter((p) => p.archived);
  return `
    <section class="panel">
      <div class="row-between">
        <h2>${esc(t.activeProjects)}</h2>
        <button class="btn btn-primary" id="btnNewProject">${esc(t.newProject)}</button>
      </div>
      ${active.length === 0 ? `<div class="empty">${esc(t.noProjects)}</div>` : active.map(projectCard).join('')}
      ${archived.length ? `<h3 class="mt-lg">${esc(t.archivedProjects)}</h3>${archived.map(projectCard).join('')}` : ''}
    </section>`;
}

function projectCard(p) {
  const selected = p.id === activeProjectId;
  return `
    <article class="card ${selected ? 'selected' : ''}">
      <div class="row-between">
        <div>
          <h3>${esc(p.name)}</h3>
          <div class="meta">${esc(p.client || p.template)} · ${esc(t.photosCount(p.photoCount || 0))}</div>
        </div>
        <button class="btn btn-sm btn-primary" data-open-proj="${esc(p.id)}">${esc(t.open)}</button>
      </div>
      <div class="card-actions">
        <button class="btn btn-sm btn-ghost" data-toggle-arch="${esc(p.id)}">${esc(p.archived ? t.unarchive : t.archive)}</button>
        <button class="btn btn-sm btn-danger" data-del-proj="${esc(p.id)}">${esc(t.delete)}</button>
      </div>
    </article>`;
}

function renderCamera() {
  const proj = getActiveProject();
  if (!proj) return `<section class="panel"><div class="empty">${esc(t.noProjectSelected)}</div></section>`;
  const nextSeq = (proj.seq || 0) + 1;
  const prefix = proj.lastPrefix || tplPrefix(proj.template);
  const nextFile = buildPhotoFilename(prefix, nextSeq, 'jpg');
  const curTag = proj.lastTag || 'before';
  return `
    <section class="panel">
      <h2>${esc(t.navCamera)} — ${esc(proj.name)}</h2>
      <div class="field">
        <label>${esc(t.prefixLabel)}</label>
        <input id="inpPrefix" type="text" value="${esc(prefix)}" maxlength="40" />
        <div class="hint">${esc(t.nextName)}: <strong id="nextFilePreview">${esc(nextFile)}</strong></div>
      </div>
      <div class="field">
        <label>${esc(t.tagLabel)}</label>
        <div class="chip-row">
          ${['before', 'during', 'after', 'issue'].map((tg) => `
            <button type="button" class="chip ${curTag === tg ? 'active' : ''}" data-tag="${tg}">${esc(tagLabel(tg))}</button>`).join('')}
        </div>
      </div>
      <div class="field">
        <label>${esc(t.notePlaceholder)}</label>
        <input id="inpNote" type="text" placeholder="${esc(t.notePlaceholder)}" maxlength="120" />
      </div>
      <label class="check-row">
        <input id="chkStamp" type="checkbox" ${proj.stampEnabled !== false ? 'checked' : ''} />
        <span>${esc(t.stampToggle)}</span>
      </label>
      <label class="capture-btn">
        <input id="inpCamera" type="file" accept="image/*" capture="environment" hidden />
        &#128247; ${esc(t.takePhoto)}
      </label>
      <p class="hint center">${esc(t.takePhotoHint)}</p>
    </section>`;
}

function renderGallery() {
  const proj = getActiveProject();
  if (!proj) return `<section class="panel"><div class="empty">${esc(t.noProjectSelected)}</div></section>`;
  const list = galleryFilter === 'all' ? photos : photos.filter((p) => p.tag === galleryFilter);
  return `
    <section class="panel">
      <div class="row-between">
        <h2>${esc(t.navGallery)} (${photos.length})</h2>
      </div>
      <div class="chip-row mb-md">
        ${['all', 'before', 'during', 'after', 'issue'].map((tg) => `
          <button class="chip ${galleryFilter === tg ? 'active' : ''}" data-filter="${tg}">${esc(tg === 'all' ? t.tagAll : tagLabel(tg))}</button>`).join('')}
      </div>
      ${list.length === 0 ? `<div class="empty">${esc(t.galleryEmpty)}</div>` : `
        <div class="photo-grid">
          ${list.map((p, idx) => `
            <article class="photo-card">
              <img src="${esc(p.dataUrl)}" alt="${esc(p.filename)}" />
              <div class="photo-body">
                <div class="photo-name">${esc(p.filename)}</div>
                <div class="meta">${esc(tagLabel(p.tag))} · ${esc(p.timestampStr)}</div>
                ${p.note ? `<div class="photo-note">${esc(p.note)}</div>` : ''}
                <div class="card-actions">
                  <button class="btn btn-xs btn-ghost" data-dl-photo="${esc(p.id)}">${esc(t.saveToGallery)}</button>
                  <button class="btn btn-xs btn-ghost" data-ren-photo="${esc(p.id)}">${esc(t.rename)}</button>
                  ${idx > 0 ? `<button class="btn btn-xs btn-ghost" data-up-photo="${esc(p.id)}">&#8593;</button>` : ''}
                  <button class="btn btn-xs btn-danger" data-del-photo="${esc(p.id)}">${esc(t.delete)}</button>
                </div>
              </div>
            </article>`).join('')}
        </div>`}
    </section>`;
}

function renderReport() {
  const proj = getActiveProject();
  if (!proj) return `<section class="panel"><div class="empty">${esc(t.noProjectSelected)}</div></section>`;
  return `
    <section class="panel">
      <h2>${esc(t.reportTitle)}</h2>
      <div class="field">
        <label>${esc(t.technicianLabel)}</label>
        <input id="inpTech" type="text" value="${esc(proj.technician || '')}" maxlength="80" placeholder="E.g. Jeyden Technical Services" />
      </div>
      <div class="field">
        <label>${esc(t.generalNotesLabel)}</label>
        <textarea id="inpNotes" rows="3" maxlength="260">${esc(proj.reportNotes || '')}</textarea>
      </div>
      <div class="field">
        <label>${esc(t.layoutLabel)}</label>
        <select id="selLayout">
          <option value="2" ${proj.pdfLayout !== 4 ? 'selected' : ''}>${esc(t.layout2)}</option>
          <option value="4" ${proj.pdfLayout === 4 ? 'selected' : ''}>${esc(t.layout4)}</option>
        </select>
      </div>
      ${proj.brandUnlocked
        ? `<div class="badge-ok">${esc(t.brandUnlocked)}</div>`
        : `<button class="btn btn-ghost w-full mb-sm" id="btnUnlockBrand">&#9654; ${esc(t.brandStampBtn)}</button>`}
      <button class="btn btn-primary w-full mb-sm" id="btnExportPdf">&#9654; ${esc(t.exportPdfBtn)}</button>
      <button class="btn btn-accent w-full" id="btnExportZip">&#9654; ${esc(t.exportZipBtn)}</button>
      <p class="hint mt-md">${esc(t.backupNote)}</p>
    </section>`;
}

function render() {
  const root = document.getElementById('app');
  let body = '';
  if (screen === 'projects') body = renderProjects();
  else if (screen === 'camera') body = renderCamera();
  else if (screen === 'gallery') body = renderGallery();
  else body = renderReport();

  root.innerHTML = `${renderHeader()}<main class="app-main">${body}</main>${renderNav()}<div id="toast" class="toast ${toastMsg ? 'show' : ''}">${esc(toastMsg)}</div>`;
  bindEvents();
}

function openNewProjectModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <div class="modal-card">
      <h3>${esc(t.newProject)}</h3>
      <div class="field"><label>${esc(t.projectName)}</label><input id="mpName" type="text" maxlength="60" placeholder="Obra Norte 2026" /></div>
      <div class="field"><label>${esc(t.clientSite)}</label><input id="mpClient" type="text" maxlength="60" /></div>
      <div class="field"><label>${esc(t.template)}</label>
        <select id="mpTpl">
          <option value="construction">${esc(t.tplConstruction)}</option>
          <option value="inspection">${esc(t.tplInspection)}</option>
          <option value="workshop">${esc(t.tplWorkshop)}</option>
          <option value="inventory">${esc(t.tplInventory)}</option>
        </select>
      </div>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-act="cancel">${esc(t.cancel)}</button>
        <button class="btn btn-primary" data-act="create">${esc(t.create)}</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  modal.querySelector('[data-act="cancel"]').onclick = () => modal.remove();
  modal.querySelector('[data-act="create"]').onclick = async () => {
    const name = modal.querySelector('#mpName').value.trim();
    if (!name) return;
    const tpl = modal.querySelector('#mpTpl').value;
    const proj = {
      id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      client: modal.querySelector('#mpClient').value.trim(),
      template: tpl,
      lastPrefix: tplPrefix(tpl),
      lastTag: 'before',
      stampEnabled: true,
      seq: 0,
      photoCount: 0,
      archived: false,
      pdfLayout: 2,
      technician: '',
      reportNotes: '',
      brandUnlocked: false,
      createdAt: Date.now(),
    };
    await putProject(proj);
    activeProjectId = proj.id;
    await refreshData();
    modal.remove();
    screen = 'camera';
    render();
  };
}

function bindEvents() {
  document.getElementById('btnLang')?.addEventListener('click', () => {
    lang = lang === 'en' ? 'es' : 'en';
    t = STRINGS[lang];
    saveLanguage(lang);
    render();
  });

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.onclick = () => { screen = btn.dataset.nav; render(); };
  });

  document.getElementById('btnNewProject')?.addEventListener('click', openNewProjectModal);

  document.querySelectorAll('[data-open-proj]').forEach((btn) => {
    btn.onclick = async () => {
      activeProjectId = btn.dataset.openProj;
      await refreshData();
      screen = 'camera';
      render();
    };
  });

  document.querySelectorAll('[data-toggle-arch]').forEach((btn) => {
    btn.onclick = async () => {
      const p = projects.find((x) => x.id === btn.dataset.toggleArch);
      if (!p) return;
      p.archived = !p.archived;
      await putProject(p);
      await refreshData();
      render();
    };
  });

  document.querySelectorAll('[data-del-proj]').forEach((btn) => {
    btn.onclick = async () => {
      if (!confirm(t.confirmDeleteProject)) return;
      await deleteProjectWithPhotos(btn.dataset.delProj);
      await refreshData();
      render();
    };
  });

  // Camera screen bindings
  const proj = getActiveProject();
  const inpPrefix = document.getElementById('inpPrefix');
  if (inpPrefix && proj) {
    inpPrefix.oninput = () => {
      const preview = document.getElementById('nextFilePreview');
      if (preview) preview.textContent = buildPhotoFilename(inpPrefix.value, (proj.seq || 0) + 1, 'jpg');
    };
  }
  document.querySelectorAll('[data-tag]').forEach((btn) => {
    btn.onclick = async () => {
      if (!proj) return;
      proj.lastTag = btn.dataset.tag;
      await putProject(proj);
      render();
    };
  });
  const inpCamera = document.getElementById('inpCamera');
  if (inpCamera && proj) {
    inpCamera.onchange = async () => {
      const file = inpCamera.files?.[0];
      if (!file) return;
      const prefix = document.getElementById('inpPrefix')?.value || tplPrefix(proj.template);
      const note = document.getElementById('inpNote')?.value?.trim() || '';
      const applyStamp = Boolean(document.getElementById('chkStamp')?.checked);
      const nextSeq = (proj.seq || 0) + 1;
      const filename = buildPhotoFilename(prefix, nextSeq, 'jpg');
      const nowStr = new Date().toLocaleString(lang === 'es' ? 'es-AR' : 'en-US');

      const processed = await processImageFile(file, {
        maxWidth: 1600,
        quality: 0.82,
        applyStamp,
        stampTitle: `${filename} · ${tagLabel(proj.lastTag || 'before')}`,
        stampProject: proj.name,
        stampDate: nowStr,
      });

      const photo = {
        id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        projectId: proj.id,
        filename,
        tag: proj.lastTag || 'before',
        note,
        width: processed.width,
        height: processed.height,
        jpegBytes: processed.bytes,
        dataUrl: processed.dataUrl,
        size: processed.size,
        timestampStr: nowStr,
        order: Date.now(),
        createdAt: Date.now(),
      };
      await putPhoto(photo);
      proj.seq = nextSeq;
      proj.lastPrefix = prefix;
      proj.stampEnabled = applyStamp;
      proj.photoCount = (proj.photoCount || 0) + 1;
      await putProject(proj);
      await refreshData();
      showToast(t.savedToProject(filename));
      render();
    };
  }

  // Gallery bindings
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.onclick = () => { galleryFilter = btn.dataset.filter; render(); };
  });
  document.querySelectorAll('[data-dl-photo]').forEach((btn) => {
    btn.onclick = () => {
      const p = photos.find((x) => x.id === btn.dataset.dlPhoto);
      if (p) downloadOrShareBytes(new Uint8Array(p.jpegBytes), p.filename, 'image/jpeg');
    };
  });
  document.querySelectorAll('[data-ren-photo]').forEach((btn) => {
    btn.onclick = async () => {
      const p = photos.find((x) => x.id === btn.dataset.renPhoto);
      if (!p) return;
      const stem = prompt(t.rename, p.filename.replace(/\.jpg$/i, ''));
      if (!stem) return;
      p.filename = `${sanitizeSegment(stem, 'Photo')}.jpg`;
      await putPhoto(p);
      await refreshData();
      render();
    };
  });
  document.querySelectorAll('[data-up-photo]').forEach((btn) => {
    btn.onclick = async () => {
      const idx = photos.findIndex((x) => x.id === btn.dataset.upPhoto);
      if (idx <= 0) return;
      const a = photos[idx - 1];
      const b = photos[idx];
      const tmp = a.order ?? a.createdAt;
      a.order = b.order ?? b.createdAt;
      b.order = tmp;
      await putPhoto(a);
      await putPhoto(b);
      await refreshData();
      render();
    };
  });
  document.querySelectorAll('[data-del-photo]').forEach((btn) => {
    btn.onclick = async () => {
      if (!confirm(t.confirmDeletePhoto) || !proj) return;
      await deletePhoto(btn.dataset.delPhoto);
      proj.photoCount = Math.max(0, (proj.photoCount || 1) - 1);
      await putProject(proj);
      await refreshData();
      render();
    };
  });

  // Report bindings
  if (proj) {
    const saveReportFields = async () => {
      const tech = document.getElementById('inpTech')?.value?.trim() || '';
      const notes = document.getElementById('inpNotes')?.value?.trim() || '';
      const layout = Number(document.getElementById('selLayout')?.value) === 4 ? 4 : 2;
      proj.technician = tech;
      proj.reportNotes = notes;
      proj.pdfLayout = layout;
      await putProject(proj);
    };
    document.getElementById('inpTech')?.addEventListener('change', saveReportFields);
    document.getElementById('inpNotes')?.addEventListener('change', saveReportFields);
    document.getElementById('selLayout')?.addEventListener('change', saveReportFields);

    document.getElementById('btnUnlockBrand')?.addEventListener('click', async () => {
      const ok = await showRewardedAd('unlock_custom_brand_stamp', openAdPreviewModal);
      if (!ok) { showToast(t.adSkipped); return; }
      proj.brandUnlocked = true;
      await putProject(proj);
      showToast(t.brandUnlocked);
      render();
    });

    document.getElementById('btnExportPdf')?.addEventListener('click', async () => {
      if (photos.length === 0) { showToast(t.noPhotosExport); return; }
      await saveReportFields();
      const ok = await showRewardedAd('export_pdf_report', openAdPreviewModal);
      if (!ok) { showToast(t.adSkipped); return; }
      showToast(t.generating);
      const pdfBytes = buildPdfReport({
        projectName: proj.name,
        client: proj.client,
        technician: proj.brandUnlocked ? proj.technician : '',
        notes: proj.reportNotes,
        dateStr: new Date().toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US'),
        perPage: proj.pdfLayout || 2,
        photos: photos.map((p) => ({
          filename: p.filename,
          tag: tagLabel(p.tag),
          note: p.note,
          width: p.width,
          height: p.height,
          jpegBytes: p.jpegBytes,
          timestampStr: p.timestampStr,
        })),
      });
      const outName = buildExportFilename(proj.name, 'pdf');
      downloadOrShareBytes(pdfBytes, outName, 'application/pdf');
      showToast(t.pdfReady(outName, Math.round(pdfBytes.byteLength / 1024)));

      const count = (await getMeta('pdf_exports_count', 0)) + 1;
      await setMeta('pdf_exports_count', count);
      if (count >= 2) {
        requestInAppReview();
        showSoftInterstitial('post_export_interstitial');
      }
    });

    document.getElementById('btnExportZip')?.addEventListener('click', async () => {
      if (photos.length === 0) { showToast(t.noPhotosExport); return; }
      await saveReportFields();
      const ok = await showRewardedAd('export_named_zip', openAdPreviewModal);
      if (!ok) { showToast(t.adSkipped); return; }
      showToast(t.generating);
      const zipBytes = buildZip(photos.map((p) => ({
        name: p.filename,
        data: new Uint8Array(p.jpegBytes),
      })));
      const outName = buildExportFilename(proj.name, 'zip');
      downloadOrShareBytes(zipBytes, outName, 'application/zip');
      showToast(t.zipReady(outName, Math.round(zipBytes.byteLength / 1024)));
      showSoftInterstitial('post_export_interstitial');
    });
  }
}

(async function init() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  await refreshData();
  render();
})();
