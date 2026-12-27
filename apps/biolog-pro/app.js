(() => {
  const STORAGE_KEY = 'biolog_pro_state_v1';

  const I18N = {
    es: {
      app_title: 'BioLog Pro',
      app_subtitle: 'Salud de Mascotas, Vacunas PDF y Riego de Plantas (100% Offline)',
      tab_today: 'Qué Toca Hoy',
      tab_pets: 'Mascotas & Vacunas',
      tab_plants: 'Plantas & Riego',
      tab_vetcard: 'Ficha Vet PDF',
      tab_backup: 'Backup & Opciones',
      kpi_due: 'Pendientes / Vencidas Hoy',
      kpi_pets: 'Mascotas Registradas',
      kpi_plants: 'Plantas en tu Jardín',
      today_agenda: 'Agenda Unificada (Ordenada por Urgencia)',
      btn_print_vet: 'Imprimir / Guardar PDF'
    },
    en: {
      app_title: 'BioLog Pro',
      app_subtitle: 'Pet Health, Vet PDF Card & Plant Watering (100% Offline)',
      tab_today: 'Due Today',
      tab_pets: 'Pets & Vaccines',
      tab_plants: 'Plants & Watering',
      tab_vetcard: 'Vet PDF Card',
      tab_backup: 'Backup & Options',
      kpi_due: 'Due / Overdue Today',
      kpi_pets: 'Registered Pets',
      kpi_plants: 'Garden Plants',
      today_agenda: 'Unified Care Agenda (By Urgency)',
      btn_print_vet: 'Print / Save PDF'
    },
    pt: {
      app_title: 'BioLog Pro',
      app_subtitle: 'Saúde de Pets, Vacinas PDF e Rega de Plantas (100% Offline)',
      tab_today: 'Hoje',
      tab_pets: 'Pets & Vacinas',
      tab_plants: 'Plantas & Rega',
      tab_vetcard: 'Ficha Vet PDF',
      tab_backup: 'Backup & Opções',
      kpi_due: 'Pendentes Hoje',
      kpi_pets: 'Pets',
      kpi_plants: 'Plantas',
      today_agenda: 'Agenda Unificada',
      btn_print_vet: 'Imprimir / PDF'
    },
    fr: {
      app_title: 'BioLog Pro',
      app_subtitle: 'Santé Animaux, Vaccins PDF & Arrosage Plantes (Hors-ligne)',
      tab_today: 'Aujourd’hui',
      tab_pets: 'Animaux',
      tab_plants: 'Plantes',
      tab_vetcard: 'Fiche Véto PDF',
      tab_backup: 'Sauvegarde',
      kpi_due: 'À faire aujourd’hui',
      kpi_pets: 'Animaux',
      kpi_plants: 'Plantes',
      today_agenda: 'Agenda unifié',
      btn_print_vet: 'Imprimer / PDF'
    },
    de: {
      app_title: 'BioLog Pro',
      app_subtitle: 'Haustier-Impfpass PDF & Pflanzengießen (100% Offline)',
      tab_today: 'Heute fällig',
      tab_pets: 'Haustiere',
      tab_plants: 'Pflanzen',
      tab_vetcard: 'Tierarzt-PDF',
      tab_backup: 'Backup',
      kpi_due: 'Heute fällig',
      kpi_pets: 'Haustiere',
      kpi_plants: 'Pflanzen',
      today_agenda: 'Pflegeplan nach Dringlichkeit',
      btn_print_vet: 'Drucken / PDF'
    },
    ja: {
      app_title: 'BioLog Pro',
      app_subtitle: 'ペット健康・ワクチンPDF＆植物水やり管理 (完全オフライン)',
      tab_today: '今日のケア',
      tab_pets: 'ペット＆ワクチン',
      tab_plants: '植物＆水やり',
      tab_vetcard: '獣医用PDF',
      tab_backup: 'バックアップ',
      kpi_due: '本日対応が必要',
      kpi_pets: '登録ペット',
      kpi_plants: '登録植物',
      today_agenda: '優先度別ケア一覧',
      btn_print_vet: '印刷 / PDF保存'
    }
  };

  function addDaysStr(baseDateStr, days) {
    const d = new Date(baseDateStr + 'T12:00:00');
    d.setDate(d.getDate() + Number(days || 0));
    return d.toISOString().slice(0, 10);
  }

  function daysUntil(dateStr) {
    const today = new Date(new Date().toISOString().slice(0, 10) + 'T12:00:00');
    const target = new Date(dateStr + 'T12:00:00');
    return Math.round((target - today) / 86400000);
  }

  function defaultState() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      settings: { lang: 'es', theme: 'botanical', fontScale: 100 },
      pets: [
        {
          id: 'pet_1',
          name: 'Luna',
          species: 'Perro',
          breed: 'Mestiza',
          weight: 14.5,
          weightHistory: [13.8, 14.2, 14.5],
          vet: 'Clínica Veterinaria Central — Tel: 236-440-1200',
          vaccineName: 'Antirrábica Anual',
          nextVaccine: addDaysStr(today, 5),
          allergies: 'Ninguna conocida'
        }
      ],
      plants: [
        {
          id: 'pl_1',
          name: 'Monstera Deliciosa',
          light: 'Luz Indirecta',
          location: 'Living',
          everyDays: 5,
          lastWatered: addDaysStr(today, -5),
          nextWater: today,
          notes: 'Rociar hojas en verano'
        },
        {
          id: 'pl_2',
          name: 'Albahaca Dulce',
          light: 'Sol Directo',
          location: 'Balcón',
          everyDays: 2,
          lastWatered: addDaysStr(today, -1),
          nextWater: addDaysStr(today, 1),
          notes: 'Podar flores para mantener hojas tiernas'
        }
      ]
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed, settings: { ...defaultState().settings, ...(parsed.settings || {}) } };
    } catch {
      return defaultState();
    }
  }

  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function escapeHtml(s) { return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function applySettings() {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    document.documentElement.style.setProperty('--font-scale', String(state.settings.fontScale / 100));
    document.getElementById('langSelect').value = state.settings.lang;
    document.getElementById('themeSelect').value = state.settings.theme;
    document.getElementById('sFontScale').value = state.settings.fontScale;
    document.getElementById('fontScaleVal').textContent = `${state.settings.fontScale}%`;
    const dict = I18N[state.settings.lang] || I18N.es;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
  }

  function statusBadge(days) {
    if (days <= 0) return `<span class="status-pill pill-due">${days === 0 ? 'HOY' : `Vencido (${Math.abs(days)}d)`}</span>`;
    if (days <= 7) return `<span class="status-pill pill-soon">En ${days} días</span>`;
    return `<span class="status-pill pill-ok">En ${days} días</span>`;
  }

  function renderToday() {
    const tasks = [];
    state.plants.forEach((p) => {
      const d = daysUntil(p.nextWater);
      tasks.push({ days: d, kind: 'plant', id: p.id, title: `Regar ${p.name}`, sub: `${p.location} • Cada ${p.everyDays} días` });
    });
    state.pets.forEach((pet) => {
      const d = daysUntil(pet.nextVaccine);
      tasks.push({ days: d, kind: 'pet', id: pet.id, title: `${pet.name}: ${pet.vaccineName}`, sub: `${pet.species} • Próx: ${pet.nextVaccine}` });
    });
    tasks.sort((a, b) => a.days - b.days);

    const dueCount = tasks.filter((t) => t.days <= 0).length;
    document.getElementById('kpiDue').textContent = String(dueCount);
    document.getElementById('kpiPets').textContent = String(state.pets.length);
    document.getElementById('kpiPlants').textContent = String(state.plants.length);

    document.getElementById('todayList').innerHTML = tasks.map((t) => `
      <div class="item-card">
        <div>
          <strong>${escapeHtml(t.title)}</strong> ${statusBadge(t.days)}
          <div class="muted">${escapeHtml(t.sub)}</div>
        </div>
        <div>
          ${t.kind === 'plant'
            ? `<button class="btn btn-primary btn-sm" data-water="${t.id}">Regar Hoy ✓</button>`
            : `<button class="btn btn-primary btn-sm" data-vac-done="${t.id}">Aplicada (+1 año) ✓</button>`}
        </div>
      </div>
    `).join('') || '<p class="muted">Todo al día.</p>';
  }

  function renderPets() {
    document.getElementById('petsList').innerHTML = state.pets.map((p) => `
      <div class="item-card">
        <div>
          <strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.species)} — ${escapeHtml(p.breed || 'Sin raza')})
          <div class="muted">Peso: ${p.weight} kg | Próx. vacuna: ${escapeHtml(p.vaccineName)} (${p.nextVaccine}) ${statusBadge(daysUntil(p.nextVaccine))}</div>
          <div class="muted">Vet: ${escapeHtml(p.vet || 'No cargado')}</div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-secondary btn-sm" data-vac-done="${p.id}">Vacuna OK</button>
          <button class="btn btn-secondary btn-sm" data-del-pet="${p.id}">✕</button>
        </div>
      </div>
    `).join('') || '<p class="muted">Agregá tu primera mascota.</p>';
  }

  function renderPlants() {
    document.getElementById('plantsList').innerHTML = state.plants.map((p) => `
      <div class="item-card">
        <div>
          <strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.location)} • ${escapeHtml(p.light)})
          <div class="muted">Último riego: ${p.lastWatered} | Próximo: ${p.nextWater} ${statusBadge(daysUntil(p.nextWater))}</div>
          ${p.notes ? `<div class="muted">Nota: ${escapeHtml(p.notes)}</div>` : ''}
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-primary btn-sm" data-water="${p.id}">Regar Hoy</button>
          <button class="btn btn-secondary btn-sm" data-del-plant="${p.id}">✕</button>
        </div>
      </div>
    `).join('') || '<p class="muted">Agregá tu primera planta.</p>';
  }

  function renderVetCard() {
    const sel = document.getElementById('vetPetSelect');
    const prevVal = sel.value;
    sel.innerHTML = state.pets.map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');
    if (prevVal && state.pets.some((p) => p.id === prevVal)) sel.value = prevVal;
    const pet = state.pets.find((p) => p.id === sel.value) || state.pets[0];
    const body = document.getElementById('vetSheetBody');
    if (!pet) {
      body.innerHTML = '<p>Registrá una mascota para generar su ficha veterinaria imprimible.</p>';
      return;
    }
    body.innerHTML = `
      <div style="border-bottom:2px solid #22c55e;padding-bottom:10px;margin-bottom:12px">
        <h3>FICHA VETERINARIA DE EMERGENCIA — ${escapeHtml(pet.name).toUpperCase()}</h3>
        <small>Generada offline con BioLog Pro • Fecha: ${new Date().toISOString().slice(0, 10)}</small>
      </div>
      <p><strong>Especie / Raza:</strong> ${escapeHtml(pet.species)} / ${escapeHtml(pet.breed || '-')}</p>
      <p><strong>Peso actual:</strong> ${pet.weight} kg</p>
      <p><strong>Próxima vacuna / control:</strong> ${escapeHtml(pet.vaccineName)} (${pet.nextVaccine})</p>
      <p><strong>Alergias y notas médicas:</strong> ${escapeHtml(pet.allergies || 'Ninguna registrada')}</p>
      <p><strong>Veterinario de cabecera:</strong> ${escapeHtml(pet.vet || 'Sin asignar')}</p>
    `;
  }

  function renderAll() {
    applySettings();
    renderToday();
    renderPets();
    renderPlants();
    renderVetCard();
  }

  // Events
  document.querySelectorAll('.tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      b.classList.add('active');
      document.getElementById('tab-' + b.dataset.tab).classList.add('active');
    });
  });

  document.getElementById('langSelect').addEventListener('change', (e) => { state.settings.lang = e.target.value; saveState(); renderAll(); });
  document.getElementById('themeSelect').addEventListener('change', (e) => { state.settings.theme = e.target.value; saveState(); renderAll(); });
  document.getElementById('vetPetSelect').addEventListener('change', renderVetCard);
  document.getElementById('btnPrintVet').addEventListener('click', () => window.print());

  document.getElementById('petForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.pets.unshift({
      id: 'pet_' + Date.now(),
      name: document.getElementById('petName').value.trim(),
      species: document.getElementById('petSpecies').value,
      breed: document.getElementById('petBreed').value.trim(),
      weight: parseFloat(document.getElementById('petWeight').value) || 1,
      weightHistory: [parseFloat(document.getElementById('petWeight').value) || 1],
      vet: document.getElementById('petVet').value.trim(),
      nextVaccine: document.getElementById('petNextVaccine').value,
      vaccineName: document.getElementById('petVaccineName').value.trim(),
      allergies: document.getElementById('petAllergies').value.trim()
    });
    e.target.reset();
    saveState(); renderAll(); showToast('Mascota guardada');
  });

  document.getElementById('plantForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const today = new Date().toISOString().slice(0, 10);
    const every = parseInt(document.getElementById('plantEveryDays').value, 10) || 4;
    state.plants.unshift({
      id: 'pl_' + Date.now(),
      name: document.getElementById('plantName').value.trim(),
      light: document.getElementById('plantLight').value,
      location: document.getElementById('plantLocation').value.trim() || 'Interior',
      everyDays: every,
      lastWatered: today,
      nextWater: addDaysStr(today, every),
      notes: document.getElementById('plantNotes').value.trim()
    });
    e.target.reset();
    saveState(); renderAll(); showToast('Planta agregada al jardín');
  });

  document.body.addEventListener('click', (e) => {
    const waterId = e.target.getAttribute('data-water');
    const vacId = e.target.getAttribute('data-vac-done');
    const delPet = e.target.getAttribute('data-del-pet');
    const delPlant = e.target.getAttribute('data-del-plant');
    const today = new Date().toISOString().slice(0, 10);

    if (waterId) {
      const p = state.plants.find((x) => x.id === waterId);
      if (p) { p.lastWatered = today; p.nextWater = addDaysStr(today, p.everyDays); saveState(); renderAll(); showToast(`${p.name} regada — próx. ${p.nextWater}`); }
    } else if (vacId) {
      const pet = state.pets.find((x) => x.id === vacId);
      if (pet) { pet.nextVaccine = addDaysStr(today, 365); saveState(); renderAll(); showToast(`Vacuna registrada para ${pet.name}`); }
    } else if (delPet) {
      state.pets = state.pets.filter((x) => x.id !== delPet); saveState(); renderAll();
    } else if (delPlant) {
      state.plants = state.plants.filter((x) => x.id !== delPlant); saveState(); renderAll();
    }
  });

  document.getElementById('sFontScale').addEventListener('input', (e) => {
    document.getElementById('fontScaleVal').textContent = `${e.target.value}%`;
  });
  document.getElementById('btnSaveAccess').addEventListener('click', () => {
    state.settings.fontScale = parseInt(document.getElementById('sFontScale').value, 10) || 100;
    saveState(); renderAll(); showToast('Escala aplicada');
  });

  document.getElementById('btnExportJson').addEventListener('click', () => {
    downloadFile('biolog_pro_backup.json', JSON.stringify(state, null, 2), 'application/json');
  });
  document.getElementById('btnExportCsv').addEventListener('click', () => {
    let csv = 'Tipo,Nombre,Detalle,ProximaFecha\n';
    state.pets.forEach((p) => { csv += `Mascota,"${p.name}","${p.species} - ${p.vaccineName}",${p.nextVaccine}\n`; });
    state.plants.forEach((p) => { csv += `Planta,"${p.name}","${p.location} (cada ${p.everyDays}d)",${p.nextWater}\n`; });
    downloadFile('biolog_pro_export.csv', csv, 'text/csv');
  });
  document.getElementById('inputImportJson').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try { const d = JSON.parse(r.result); if (d && d.pets) { state = d; saveState(); renderAll(); showToast('Backup restaurado'); } }
      catch { showToast('JSON inválido'); }
    };
    r.readAsText(f);
  });
  document.getElementById('btnLoadDemo').addEventListener('click', () => { state = defaultState(); saveState(); renderAll(); showToast('Ejemplo restaurado'); });

  function downloadFile(name, content, mime) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name; a.click(); URL.revokeObjectURL(a.href);
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  renderAll();
})();
