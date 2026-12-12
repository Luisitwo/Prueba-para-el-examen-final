/**
 * Conecta Empleo - Lógica de Interacción, Estado y Accesibilidad (Vanilla JS)
 */
document.addEventListener('DOMContentLoaded', () => {
  const announcer = document.getElementById('live-announcer');

  /**
   * Función auxiliar para anunciar actualizaciones dinámicas a lectores de pantalla
   */
  function announce(message) {
    if (!announcer) return;
    announcer.textContent = '';
    setTimeout(() => {
      announcer.textContent = message;
    }, 50);
  }

  /* ========================================================================
     1. NAVEGACIÓN SPA ENTRE LAS 3 VISTAS (PESTAÑAS ACCESIBLES)
     ======================================================================== */
  const navTabs = document.querySelectorAll('.nav-tab');
  const viewPanels = document.querySelectorAll('.view-section');

  function switchTab(targetTab) {
    const targetPanelId = targetTab.dataset.target;

    navTabs.forEach((tab) => {
      const isSelected = tab === targetTab;
      tab.classList.toggle('active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    viewPanels.forEach((panel) => {
      const isMatch = panel.id === targetPanelId;
      panel.classList.toggle('active', isMatch);
      panel.hidden = !isMatch;
    });

    announce(`Vista cambiada a ${targetTab.textContent.trim()}`);
  }

  navTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => switchTab(tab));

    // Soporte de navegación por flechas izquierda/derecha en barra de pestañas
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIndex = (index + dir + navTabs.length) % navTabs.length;
        navTabs[nextIndex].focus();
        switchTab(navTabs[nextIndex]);
      }
    });
  });

  /* ========================================================================
     2. VISTA 1: ESTUDIANTES (Buscador, Agenda y Ruta IA)
     ======================================================================== */
  const searchInput = document.getElementById('student-search');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const jobCards = document.querySelectorAll('.job-card');
  let activeModality = 'todos';

  function filterStudentJobs() {
    const query = searchInput.value.toLowerCase().trim();
    let visibleCount = 0;

    jobCards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const keywords = card.dataset.keywords || '';
      const modalities = card.dataset.modality || '';

      const matchesText = text.includes(query) || keywords.includes(query);
      const matchesModality = activeModality === 'todos' || modalities.includes(activeModality);

      const shouldShow = matchesText && matchesModality;
      card.classList.toggle('hidden', !shouldShow);
      if (shouldShow) visibleCount++;
    });

    announce(`Mostrando ${visibleCount} ofertas para estudiantes`);
  }

  searchInput.addEventListener('input', filterStudentJobs);

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeModality = btn.dataset.filter;
      filterStudentJobs();
    });
  });

  // Botón funcional "Guardar en Agenda" con feedback visual
  const agendaBtns = document.querySelectorAll('.btn-agenda');
  const agendaDrawer = document.getElementById('agenda-drawer');
  const agendaList = document.getElementById('agenda-list');
  const savedReminders = new Map();

  function renderAgenda() {
    agendaList.innerHTML = '';
    if (savedReminders.size === 0) {
      agendaDrawer.classList.add('hidden');
      return;
    }

    agendaDrawer.classList.remove('hidden');
    savedReminders.forEach((deadline, title) => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${title}</strong> — Recordatorio activo: <span>${deadline}</span>`;
      agendaList.appendChild(li);
    });
  }

  agendaBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const title = btn.dataset.jobTitle;
      const deadline = btn.dataset.deadline;
      const isSaved = btn.getAttribute('aria-pressed') === 'true';
      const textSpan = btn.querySelector('.btn-text');
      const iconSpan = btn.querySelector('.btn-icon');

      if (!isSaved) {
        btn.setAttribute('aria-pressed', 'true');
        textSpan.textContent = 'Guardado en Agenda';
        iconSpan.textContent = '✓';
        savedReminders.set(title, deadline);
        announce(`Recordatorio guardado para ${title}`);
      } else {
        btn.setAttribute('aria-pressed', 'false');
        textSpan.textContent = 'Guardar en Agenda';
        iconSpan.textContent = '📅';
        savedReminders.delete(title);
        announce(`Recordatorio eliminado para ${title}`);
      }
      renderAgenda();
    });
  });

  // Módulo Interactivo: Ruta IA
  const aiRouteForm = document.getElementById('ai-route-form');
  const interestSelect = document.getElementById('student-interest');
  const goalInput = document.getElementById('student-goal');
  const coursesBox = document.getElementById('recommended-courses-box');

  const coursesCatalog = {
    frontend: [
      { title: 'HTML5 Semántico y Accesibilidad Web (WCAG)', duration: '6 horas' },
      { title: 'JavaScript Moderno y Consumo de APIs REST', duration: '10 horas' },
      { title: 'Control de Versiones Colaborativo con Git', duration: '4 horas' }
    ],
    datos: [
      { title: 'Fundamentos de SQL y Consultas Relacionales', duration: '8 horas' },
      { title: 'Limpieza de Datos y Procesos ETL Básicos', duration: '6 horas' },
      { title: 'Visualización Efectiva de Indicadores (KPIs)', duration: '5 horas' }
    ],
    cloud: [
      { title: 'Introducción a Redes, Linux y Contenedores', duration: '9 horas' },
      { title: 'Arquitectura Cloud Fundamental y Seguridad IAM', duration: '7 horas' },
      { title: 'Automatización de Despliegues CI/CD', duration: '5 horas' }
    ]
  };

  function updateAiRoute() {
    const selectedArea = interestSelect.value;
    const userGoal = goalInput.value.trim() || 'Tu meta profesional';
    const courses = coursesCatalog[selectedArea] || coursesCatalog.frontend;

    coursesBox.innerHTML = `
      <p class="small-text"><strong>Meta activa:</strong> "${userGoal}"</p>
      ${courses.map((c) => `
        <div class="course-item">
          <strong>${c.title}</strong>
          <div class="small-text" style="margin:0;">Duración estimada: ${c.duration} • Certificado gratuito</div>
        </div>
      `).join('')}
    `;
  }

  aiRouteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    updateAiRoute();
    announce('Ruta IA actualizada según tus intereses y meta');
  });

  // Inicializar Ruta IA al cargar
  updateAiRoute();

  /* ========================================================================
     3. VISTA 2: PROFESIONALES (Privacidad CV, Match IA y 1 Clic)
     ======================================================================== */
  const privacyToggle = document.getElementById('cv-privacy-toggle');
  const privacyLabel = document.getElementById('privacy-label');
  const privacyDesc = document.getElementById('privacy-desc');

  privacyToggle.addEventListener('click', () => {
    const isPublic = privacyToggle.getAttribute('aria-checked') === 'true';
    const nextState = !isPublic;

    privacyToggle.setAttribute('aria-checked', String(nextState));
    if (nextState) {
      privacyLabel.innerHTML = 'Visibilidad de CV: <strong>Público para Reclutadores</strong>';
      privacyDesc.textContent = 'Tu perfil aparece en búsquedas activas verificadas.';
      announce('Tu currículum ahora es público para reclutadores');
    } else {
      privacyLabel.innerHTML = 'Visibilidad de CV: <strong>Modo Confidencial (Oculto)</strong>';
      privacyDesc.textContent = 'Solo las empresas a las que postules directamente verán tu perfil.';
      announce('Tu currículum ahora está en modo confidencial');
    }
  });

  // Recálculo dinámico de % Match IA
  const criteriaCheckboxes = document.querySelectorAll('.ai-criterion');
  const scoreAEl = document.getElementById('match-score-a');
  const barAEl = document.getElementById('match-bar-a');
  const scoreBEl = document.getElementById('match-score-b');
  const barBEl = document.getElementById('match-bar-b');

  function recalculateMatchScores() {
    let baseA = 88;
    let baseB = 74;

    criteriaCheckboxes.forEach((cb) => {
      if (cb.checked) {
        baseA += parseInt(cb.dataset.impactA, 10);
        baseB += parseInt(cb.dataset.impactB, 10);
      }
    });

    // Limitar entre 40% y 99%
    const finalA = Math.min(99, Math.max(40, baseA));
    const finalB = Math.min(99, Math.max(40, baseB));

    scoreAEl.textContent = `${finalA}%`;
    barAEl.style.width = `${finalA}%`;

    scoreBEl.textContent = `${finalB}%`;
    barBEl.style.width = `${finalB}%`;

    announce(`Compatibilidad recalculada: Oferta A ${finalA}%, Oferta B ${finalB}%`);
  }

  criteriaCheckboxes.forEach((cb) => {
    cb.addEventListener('change', recalculateMatchScores);
  });

  // Botón Postular en 1 clic
  const oneClickBtns = document.querySelectorAll('.btn-one-click');
  const oneClickFeedback = document.getElementById('one-click-feedback');

  oneClickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const offerName = btn.dataset.offer;
      btn.textContent = '✓ Postulado';
      btn.disabled = true;

      oneClickFeedback.classList.remove('hidden');
      oneClickFeedback.innerHTML = `✅ <strong>¡Postulación exprés enviada!</strong> Tu perfil verificado fue remitido para <em>${offerName}</em>.`;
      announce(`Postulación enviada con éxito a ${offerName}`);
    });
  });

  /* ========================================================================
     4. VISTA 3: CAMBIO DE SECTOR (Accesibilidad Real, Asistente IA y Comprobante)
     ======================================================================== */
  const htmlEl = document.documentElement;
  const btnFontInc = document.getElementById('btn-font-increase');
  const btnFontDec = document.getElementById('btn-font-decrease');
  const fontScaleIndicator = document.getElementById('font-scale-indicator');
  const btnHighContrast = document.getElementById('btn-high-contrast');

  let currentScale = 1.0;

  function updateFontScale(newScale) {
    currentScale = Math.min(1.3, Math.max(0.85, Number(newScale.toFixed(2))));
    htmlEl.style.setProperty('--font-scale', currentScale);
    const percent = Math.round(currentScale * 100);
    fontScaleIndicator.textContent = `${percent}%`;
    announce(`Tamaño de texto ajustado al ${percent} por ciento`);
  }

  btnFontInc.addEventListener('click', () => updateFontScale(currentScale + 0.1));
  btnFontDec.addEventListener('click', () => updateFontScale(currentScale - 0.1));

  btnHighContrast.addEventListener('click', () => {
    const isHC = htmlEl.getAttribute('data-high-contrast') === 'true';
    const nextHC = !isHC;
    htmlEl.setAttribute('data-high-contrast', String(nextHC));
    btnHighContrast.setAttribute('aria-pressed', String(nextHC));
    announce(nextHC ? 'Tema de alto contraste activado' : 'Tema de alto contraste desactivado');
  });

  // Simulador de Asistente IA por Voz/Texto y Control del Usuario
  const btnVoiceSim = document.getElementById('btn-voice-sim');
  const micBtnText = document.getElementById('mic-btn-text');
  const voiceStatus = document.getElementById('voice-status');
  const experienceInput = document.getElementById('past-experience-input');
  const btnAnalyzeSkills = document.getElementById('btn-analyze-skills');
  const suggestedSkillsList = document.getElementById('suggested-skills-list');
  const acceptedSkillsTags = document.getElementById('accepted-skills-tags');

  const acceptedSkills = new Set();

  // Simulación realista de dictado por voz accesible
  btnVoiceSim.addEventListener('click', () => {
    const isListening = btnVoiceSim.getAttribute('aria-pressed') === 'true';
    if (isListening) return;

    btnVoiceSim.setAttribute('aria-pressed', 'true');
    micBtnText.textContent = 'Escuchando...';
    voiceStatus.textContent = '🎙️ Micrófono activo: habla ahora...';
    announce('Micrófono simulado activado, transcribiendo experiencia');

    setTimeout(() => {
      experienceInput.value =
        'Trabajé 5 años coordinando turnos en logística y atención presencial a clientes, resolviendo incidencias urgentes y capacitando al personal nuevo.';
      btnVoiceSim.setAttribute('aria-pressed', 'false');
      micBtnText.textContent = 'Dictar por Voz';
      voiceStatus.textContent = '✔ Transcripción completada. Puedes editar el texto antes de analizar.';
      announce('Transcripción de voz completada');
    }, 1500);
  });

  function renderAcceptedTags() {
    acceptedSkillsTags.innerHTML = '';
    if (acceptedSkills.size === 0) {
      acceptedSkillsTags.innerHTML = '<span class="empty-note">Aún no has aceptado habilidades sugeridas arriba.</span>';
      return;
    }

    acceptedSkills.forEach((skillName) => {
      const tag = document.createElement('span');
      tag.className = 'skill-tag';
      tag.textContent = `✓ ${skillName}`;
      acceptedSkillsTags.appendChild(tag);
    });
  }

  function renderSkillSuggestions(suggestions) {
    suggestedSkillsList.innerHTML = '';

    suggestions.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'skill-decision-item';

      li.innerHTML = `
        <div>
          <strong>${item.skill}</strong>
          <p class="small-text" style="margin:0;">${item.reason}</p>
        </div>
        <div class="decision-buttons">
          <button type="button" class="btn btn-accent btn-accept">Aceptar</button>
          <button type="button" class="btn btn-outline btn-discard">Descartar</button>
        </div>
      `;

      const btnAccept = li.querySelector('.btn-accept');
      const btnDiscard = li.querySelector('.btn-discard');

      btnAccept.addEventListener('click', () => {
        li.classList.add('accepted');
        li.classList.remove('discarded');
        acceptedSkills.add(item.skill);
        renderAcceptedTags();
        announce(`Habilidad ${item.skill} aceptada y añadida a tu perfil`);
      });

      btnDiscard.addEventListener('click', () => {
        li.classList.add('discarded');
        li.classList.remove('accepted');
        acceptedSkills.delete(item.skill);
        renderAcceptedTags();
        announce(`Habilidad ${item.skill} descartada`);
      });

      suggestedSkillsList.appendChild(li);
    });
  }

  btnAnalyzeSkills.addEventListener('click', () => {
    const rawText = experienceInput.value.toLowerCase();
    const generated = [
      {
        skill: 'Resolución de Conflictos y Empatía con Usuarios',
        reason: 'Equivalente directo a Soporte y Retención de Clientes (Customer Success).'
      },
      {
        skill: 'Gestión Operativa bajo Presión y Cumplimiento de SLA',
        reason: 'Valioso para equipos ágiles de operaciones y coordinación de proyectos.'
      }
    ];

    if (rawText.includes('capacit') || rawText.includes('equipo') || rawText.includes('turno')) {
      generated.push({
        skill: 'Mentoría y Onboarding de Equipos',
        reason: 'Experiencia demostrada formando nuevos integrantes en procesos.'
      });
    }

    renderSkillSuggestions(generated);
    announce(`Se han generado ${generated.length} sugerencias de habilidades transferibles para tu revisión`);
  });

  // Cargar sugerencias iniciales de ejemplo
  renderSkillSuggestions([
    {
      skill: 'Comunicación Asertiva con Clientes',
      reason: 'Transferible a roles de Atención Omnicanal y Customer Success.'
    },
    {
      skill: 'Organización de Inventarios y Registro Digital',
      reason: 'Base sólida para Gestión de CRM y Soporte Administrativo.'
    }
  ]);

  // Confirmación Explícita de Envío de CV con Código de Comprobante
  const consentCheck = document.getElementById('explicit-consent-check');
  const btnSendCv = document.getElementById('btn-send-cv');
  const receiptBox = document.getElementById('receipt-box');
  const receiptCodeVal = document.getElementById('receipt-code-value');
  const receiptTimestamp = document.getElementById('receipt-timestamp');

  btnSendCv.addEventListener('click', () => {
    if (!consentCheck.checked) {
      alert('Por favor, marca la casilla de confirmación para autorizar el envío de tu perfil.');
      consentCheck.focus();
      return;
    }

    // Generar código alfanumérico único de comprobante
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const code = `CE-2026-${randomNum}`;
    const now = new Date().toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });

    receiptCodeVal.textContent = code;
    receiptTimestamp.textContent = `Fecha y hora de registro: ${now} • Habilidades incluidas: ${acceptedSkills.size}`;
    receiptBox.classList.remove('hidden');
    receiptBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    announce(`Postulación enviada con éxito. Tu código de comprobante es ${code}`);
  });
});