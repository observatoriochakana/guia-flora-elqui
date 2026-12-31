document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('speciesGrid');
  const countText = document.getElementById('catalogCount');
  const searchInput = document.getElementById('searchInput');
  const catFilter = document.getElementById('catFilter');
  const originFilter = document.getElementById('originFilter');
  const resetBtn = document.getElementById('resetFilters');
  const toggleFiltersBtn = document.getElementById('toggleFilters');
  const filtersBody = document.getElementById('filtersBody');

  let especies = [];
  let comparadas = [];

  // 1. Cargar datos desde flora.json
  try {
const guardadaLocal = localStorage.getItem('elqui_custom_flora');
if (guardadaLocal) {
  especies = JSON.parse(guardadaLocal);
} else {
  const res = await fetch('./flora.json?v=' + Date.now());
  especies = await res.json();
}

    // Asegurar detección de líquenes por archivo o nombre
    especies.forEach(p => {
      p.nombre = p.nombre.replace(/\.jpg$/i, '');
      p.cientifico = p.cientifico.replace(/\.jpg$/i, '');
      const texto = `${p.nombre} ${p.cientifico} ${p.imagen} ${p.etiquetaCategoria}`.toLowerCase();
      if (texto.includes('liquen') || texto.includes('caloplaca') || texto.includes('rhizocarpon') || texto.includes('img_2635') || texto.includes('img_2718')) {
        p.categoria = 'liquen';
        p.etiquetaCategoria = 'Liquen';
        if (p.cientifico.toLowerCase() === 'caloplaca sp') p.nombre = 'Liquen anaranjado de roca';
        if (p.cientifico.toLowerCase() === 'rhizocarpon geographicum') p.nombre = 'Liquen geográfico';
      }
    });

    renderizar(especies);
  } catch (err) {
    countText.textContent = 'Error al cargar flora.json. Verifica tu conexión.';
  }

  // 2. Dibujar tarjetas
  function renderizar(lista) {
    grid.innerHTML = '';
    countText.textContent = `Mostrando ${lista.length} especies registradas`;

    lista.forEach((planta, idx) => {
      const isComp = comparadas.some(c => c.id === planta.id);
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-img-wrap">
          <img class="card-img" src="${planta.imagen}" alt="${planta.nombre}" onerror="this.style.display='none'">
          <span class="card-badge">${planta.origen}</span>
          <button class="compare-check ${isComp ? 'selected' : ''}">${isComp ? '✓ Comparando' : '+ Comparar'}</button>
        </div>
        <div class="card-body">
          <h3 class="card-title">${planta.nombre}</h3>
          <p class="card-sci">${planta.cientifico}</p>
          <div class="card-meta">
            <span>${planta.etiquetaCategoria}</span>
            <span>${planta.altitud}</span>
          </div>
        </div>
      `;
      card.querySelector('.compare-check').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleComparar(planta);
      });
      card.querySelector('.card-body').addEventListener('click', () => abrirDetalle(planta, idx, lista));
      card.querySelector('.card-img').addEventListener('click', () => abrirDetalle(planta, idx, lista));
      grid.appendChild(card);
    });
  }

  // 3. Filtros
  function filtrar() {
    const texto = searchInput.value.toLowerCase().trim();
    const cat = catFilter.value;
    const origen = originFilter.value;

    const filtradas = especies.filter(p => {
      const okTexto = p.nombre.toLowerCase().includes(texto) || p.cientifico.toLowerCase().includes(texto) || p.etiquetaCategoria.toLowerCase().includes(texto);
      const okCat = cat === 'todos' || p.categoria === cat;
      const okOrigen = origen === 'todos' || p.origen === origen;
      return okTexto && okCat && okOrigen;
    });
    renderizar(filtradas);
  }

  searchInput.addEventListener('input', filtrar);
  catFilter.addEventListener('change', filtrar);
  originFilter.addEventListener('change', filtrar);
  resetBtn.addEventListener('click', () => {
    searchInput.value = '';
    catFilter.value = 'todos';
    originFilter.value = 'todos';
    renderizar(especies);
  });

  toggleFiltersBtn.addEventListener('click', () => {
    const oculto = filtersBody.classList.toggle('collapsed');
    toggleFiltersBtn.textContent = oculto ? 'Mostrar filtros ▼' : 'Ocultar filtros ▲';
  });

    // 4. Botón Actualizar (limpia caché del Service Worker y recarga)
  const btnForceUpdate = document.getElementById('btnForceUpdate');
  if (btnForceUpdate) {
    btnForceUpdate.addEventListener('click', async () => {
      btnForceUpdate.textContent = '⏳';
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(r => r.unregister()));
      }
      window.location.reload(true);
    });
  }

  // 5. Ocultar/Mostrar Herramientas de Campo y Modo Sol
  const toggleToolsBtn = document.getElementById('toggleTools');
  const toolsBody = document.getElementById('toolsBody');
  if (toggleToolsBtn && toolsBody) {
    toggleToolsBtn.addEventListener('click', () => {
      const oculto = toolsBody.classList.toggle('collapsed');
      toggleToolsBtn.textContent = oculto ? 'Mostrar herramientas ▼' : 'Ocultar herramientas ▲';
    });
  }

  // 6. Modales de Ficha y Bibliografía
  const modal = document.getElementById('modalDetalle');
  function abrirDetalle(planta) {
    document.getElementById('detailImg').src = planta.imagen;
    document.getElementById('detailBadge').textContent = `${planta.origen} • ${planta.etiquetaCategoria}`;
    document.getElementById('detailTitle').textContent = planta.nombre;
    document.getElementById('detailSci').textContent = planta.cientifico;
    document.getElementById('detailDesc').textContent = planta.descripcion;
    document.getElementById('detailAlt').textContent = planta.altitud;
    document.getElementById('detailUses').textContent = planta.usos;
    modal.classList.add('open');
  }
  document.getElementById('closeModalDetalle').addEventListener('click', () => modal.classList.remove('open'));

  const modalBiblio = document.getElementById('modalBiblio');
  const btnBiblio = document.getElementById('btnBiblio');
  if (btnBiblio && modalBiblio) {
    btnBiblio.addEventListener('click', () => modalBiblio.classList.add('open'));
    document.getElementById('closeModalBiblio').addEventListener('click', () => modalBiblio.classList.remove('open'));
  }

  // 7. Activar Herramientas de Campo
  const modalTool = document.getElementById('modalTool');
  const toolTitle = document.getElementById('toolModalTitle');
  const toolBody = document.getElementById('toolModalBody');
  document.getElementById('closeModalTool').addEventListener('click', () => modalTool.classList.remove('open'));

  function abrirHerramienta(titulo, html) {
    toolTitle.textContent = titulo;
    toolBody.innerHTML = html;
    modalTool.classList.add('open');
  }

  // Comparar
  function toggleComparar(planta) {
    if (requiereLiberacion('Comparador Botánico')) return;
    const idx = comparadas.findIndex(c => c.id === planta.id);

    if (idx >= 0) comparadas.splice(idx, 1);
    else if (comparadas.length < 3) comparadas.push(planta);
    else alert('Máximo 3 plantas para comparar.');
    document.getElementById('compareCount').textContent = comparadas.length;
    filtrar();
  }

  const btnCompare = document.getElementById('btnCompare');
  if (btnCompare) {
    btnCompare.addEventListener('click', () => {
      if (comparadas.length < 2) {
        abrirHerramienta('⚖ Comparador Botánico', '<p>Haz clic en el botón <strong>"+ Comparar"</strong> en la esquina superior derecha de 2 o 3 tarjetas del catálogo para contrastarlas aquí.</p>');
        return;
      }
      const cols = comparadas.map(p => `
        <div class="compare-col">
          <img src="${p.imagen}" style="width:100%; height:140px; object-fit:cover; border-radius:8px; margin-bottom:8px;">
          <strong>${p.nombre}</strong><br><em style="color:#f4a261; font-size:12px;">${p.cientifico}</em>
          <p style="font-size:12px; margin-top:6px;"><strong>Origen:</strong> ${p.origen}<br><strong>Hábito:</strong> ${p.etiquetaCategoria}<br><strong>Altitud:</strong> ${p.altitud}</p>
        </div>`).join('');
      abrirHerramienta('⚖ Comparación Lado a Lado', `<div class="compare-grid">${cols}</div>`);
    });
  }

  // Ruta Guiada
  const btnGuided = document.getElementById('btnGuided') || document.querySelector('.tc-green');
  if (btnGuided) {
    btnGuided.addEventListener('click', () => {
      if (especies.length > 0) abrirDetalle(especies[Math.floor(Math.random() * especies.length)]);
    });
  }

  // Entrenador Quiz
  const btnQuiz = document.getElementById('btnQuiz') || document.querySelector('.tc-yellow');
  if (btnQuiz) {
    btnQuiz.addEventListener('click', () => {
      if (especies.length < 4) return;
      const correcta = especies[Math.floor(Math.random() * especies.length)];
      const opciones = [correcta, ...especies.filter(e => e.id !== correcta.id).sort(() => 0.5 - Math.random()).slice(0, 3)].sort(() => 0.5 - Math.random());
      const botones = opciones.map(op => `<button class="btn-panel quiz-opt" data-ok="${op.id === correcta.id}" style="text-align:left; width:100%; margin-top:6px;">🌿 ${op.nombre} (<em>${op.cientifico}</em>)</button>`).join('');
      abrirHerramienta('🎯 Entrenador Quiz Botánico', `
        <img src="${correcta.imagen}" style="width:100%; max-height:240px; object-fit:cover; border-radius:10px; margin-bottom:10px;">
        <p><strong>¿A qué especie del Valle de Elqui corresponde esta fotografía?</strong></p>
        ${botones}
        <p id="quizFeedback" style="margin-top:10px; font-weight:700;"></p>
      `);
      toolBody.querySelectorAll('.quiz-opt').forEach(b => {
        b.addEventListener('click', () => {
          const fb = document.getElementById('quizFeedback');
          fb.textContent = b.dataset.ok === 'true' ? '✅ ¡Correcto! Buen ojo botánico.' : `❌ Incorrecto. Es ${correcta.nombre} (${correcta.cientifico}).`;
          fb.style.color = b.dataset.ok === 'true' ? '#4ade80' : '#f87171';
        });
      });
    });
  }

  // Identificar y Regla mm
  const btnCam = document.getElementById('btnCamera') || document.querySelector('.tc-orange');
  if (btnCam) {
    btnCam.addEventListener('click', () => {
      let ticks = '';
      for (let i = 0; i <= 100; i++) ticks += `<div class="ruler-tick ${i % 10 === 0 ? 'cm' : ''}">${i % 10 === 0 ? i / 10 + 'cm' : ''}</div>`;
      abrirHerramienta('📏 Regla Milimétrica de Campo', `
        <p>Coloca una hoja, espina o flor sobre la pantalla para medir su tamaño aproximado:</p>
        <div class="ruler-box">${ticks}</div>
        <p class="hint">Usa el buscador del catálogo para filtrar por familia, hábito o nombre.</p>
      `);
    });
  }

  // Radar GPS
  const btnRadar = document.getElementById('btnRadar') || document.querySelector('.tc-blue');
  if (btnRadar) {
    btnRadar.addEventListener('click', () => {
      if (requiereLiberacion('Radar GPS Altitudinal')) return;
      abrirHerramienta('📡 Radar Altitudinal del Valle de Elqui', '<p>Obteniendo coordenadas GPS y elevación...</p>');
      navigator.geolocation.getCurrentPosition(pos => {
        const alt = pos.coords.altitude ? `${Math.round(pos.coords.altitude)} m s.n.m.` : 'No disponible en este dispositivo';
        toolBody.innerHTML = `<div class="eco-box"><strong>Latitud:</strong> ${pos.coords.latitude.toFixed(5)}°<br><strong>Longitud:</strong> ${pos.coords.longitude.toFixed(5)}°<br><strong>Altitud GPS:</strong> ${alt}</div><p>Usa el filtro de altitud en las fichas para ver qué especies habitan tu piso ecológico actual.</p>`;
      }, () => {
        toolBody.innerHTML = '<p>Activa los permisos de ubicación (GPS) en tu navegador para calcular tu piso altitudinal en el valle.</p>';
      });
    });
  }

  // Descargar Offline
  const btnOffline = document.getElementById('btnOffline') || document.querySelector('.tc-pink');
  if (btnOffline) {
    btnOffline.addEventListener('click', async () => {
      if (requiereLiberacion('Descarga Offline para Terreno')) return;
      abrirHerramienta('📥 Descarga Offline para Terreno', '<p>Guardando catálogo y fotografías en memoria local...</p>');
      if ('caches' in window) {
        const cache = await caches.open('flora-elqui-offline');
        await cache.addAll(['./', './index.html', './style.css', './app.js', './flora.json']);
      }
      toolBody.innerHTML = '<p style="color:#4ade80; font-weight:700;">✅ ¡Catálogo base guardado sin conexión! Las fotos se almacenan automáticamente al explorarlas.</p>';
    });
  }

    // 8. Botones superiores: Manual, Bibliografía y Modo Sol
  const modalManual = document.getElementById('modalManual');
  const closeModalManual = document.getElementById('closeModalManual');
  if (closeModalManual) closeModalManual.addEventListener('click', () => modalManual.classList.remove('open'));

  document.querySelectorAll('.nav-btn, button').forEach(btn => {
    const txt = btn.textContent.trim();
    if (txt.includes('Manual') && modalManual) {
      btn.addEventListener('click', () => modalManual.classList.add('open'));
    }
    if (txt.includes('Bibliografía') && modalBiblio) {
      btn.addEventListener('click', () => modalBiblio.classList.add('open'));
    }
    if (txt.includes('Sol') || txt.includes('Noche')) {
      btn.addEventListener('click', () => {
        const isSun = document.body.classList.toggle('sun-mode');
        btn.textContent = isSun ? '🌙 Noche' : '☀ Sol';
      });
    }
  });

    // 9. Activar La Guía, Modo Turista, Reportar y Avistamientos
  const modalLaGuia = document.getElementById('modalLaGuia');
  const modalReportar = document.getElementById('modalReportar');
  const modalAvistamientos = document.getElementById('modalAvistamientos');
  let gpsCoords = '';

  document.getElementById('closeModalLaGuia')?.addEventListener('click', () => modalLaGuia.classList.remove('open'));
  document.getElementById('closeModalReportar')?.addEventListener('click', () => modalReportar.classList.remove('open'));
  document.getElementById('closeModalAvistamientos')?.addEventListener('click', () => modalAvistamientos.classList.remove('open'));

  document.querySelectorAll('button').forEach(btn => {
    const txt = btn.textContent.trim();
    if (txt === 'La Guía' && modalLaGuia) {
      btn.addEventListener('click', () => modalLaGuia.classList.add('open'));
    }
if (txt === '📍 Reportar' && modalReportar) {
      btn.addEventListener('click', () => modalReportar.classList.add('open'));
    }
    if (txt.includes('Avistamientos') && modalAvistamientos) {
      btn.addEventListener('click', () => {
        renderizarAvistamientos();
        modalAvistamientos.classList.add('open');
      });
    }
    if (txt.includes('Turista')) {
      btn.addEventListener('click', () => {
        const activo = document.body.classList.toggle('tourist-mode');
        btn.style.borderColor = activo ? '#4ade80' : '';
        btn.style.color = activo ? '#4ade80' : '';
        alert(activo ? '🛡 Modo Turista activado: interfaz simplificada para recorrido.' : 'Modo Turista desactivado.');
      });
    }
  });

  // GPS y Guardado local de Avistamientos
  document.getElementById('btnGetGPS')?.addEventListener('click', () => {
    const st = document.getElementById('sightGPSStatus');
    st.textContent = 'Buscando señal GPS...';
    navigator.geolocation.getCurrentPosition(pos => {
      gpsCoords = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
      st.textContent = `✅ Coordenadas listas: ${gpsCoords}`;
    }, () => {
      st.textContent = '⚠️ No se pudo obtener GPS (puedes guardar igual).';
    });
  });

  document.getElementById('btnSaveSight')?.addEventListener('click', () => {
    if (requiereLiberacion('Cuaderno de Avistamientos GPS')) return;
    const sp = document.getElementById('sightSpecies').value.trim();
    const pl = document.getElementById('sightPlace').value.trim();
    const nt = document.getElementById('sightNotes').value.trim();
    if (!sp) return alert('Escribe al menos el nombre de la planta.');

    const guardados = JSON.parse(localStorage.getItem('elqui_sightings') || '[]');
    guardados.unshift({
      id: Date.now(),
      especie: sp,
      lugar: pl || 'Valle de Elqui',
      notas: nt,
      gps: gpsCoords,
      fecha: new Date().toLocaleDateString('es-CL')
    });
    localStorage.setItem('elqui_sightings', JSON.stringify(guardados));

    document.getElementById('sightSpecies').value = '';
    document.getElementById('sightPlace').value = '';
    document.getElementById('sightNotes').value = '';
    gpsCoords = '';
    document.getElementById('sightGPSStatus').textContent = '';
    modalReportar.classList.remove('open');
    alert('✅ Avistamiento guardado en tu cuaderno de campo.');
  });

  function renderizarAvistamientos() {
    const cont = document.getElementById('sightingsList');
    const guardados = JSON.parse(localStorage.getItem('elqui_sightings') || '[]');
    if (guardados.length === 0) {
      cont.innerHTML = '<p class="hint">Aún no tienes avistamientos registrados. Usa el botón rojo <strong>"📍 Reportar"</strong> arriba para agregar el primero.</p>';
      return;
    }
    cont.innerHTML = guardados.map(s => `
      <div class="panel-card">
        <strong style="color:var(--accent); font-size:15px;">🌿 ${s.especie}</strong>
        <span style="font-size:12px; color:var(--muted);">📍 ${s.lugar} • 📅 ${s.fecha}</span>
        ${s.gps ? `<span style="font-size:11px; color:#4ade80;">🛰 GPS: ${s.gps}</span>` : ''}
        ${s.notas ? `<p style="font-size:13px; margin-top:4px;">${s.notas}</p>` : ''}
      </div>
    `).join('');
  }

    // 10. Cierre universal para todas las ventanas emergentes (X, fondo oscuro y tecla Escape)
  document.querySelectorAll('.close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalPadre = btn.closest('.modal');
      if (modalPadre) modalPadre.classList.remove('open');
    });
  });

  document.querySelectorAll('.modal').forEach(m => {
    m.addEventListener('click', (e) => {
      if (e.target === m) m.classList.remove('open');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open'));
    }
  });

  // 11. Sistema de Pago y Código de Activación para Liberar App
    // Función que bloquea herramientas avanzadas si la app no está liberada
  function requiereLiberacion(nombreHerramienta) {
    if (localStorage.getItem('elqui_app_liberada') === 'true') return false;
    abrirHerramienta(`🔒 Función Exclusiva: ${nombreHerramienta}`, `
      <div class="eco-box">
        <strong>Esta herramienta forma parte de la Guía Completa de Ediciones Chakana.</strong><br>
        En la versión gratuita puedes explorar las 146 especies, usar el buscador, filtros y el Entrenador Quiz.
      </div>
      <p style="margin-bottom:10px;">Para usar <strong>${nombreHerramienta}</strong>, ingresa tu clave de activación:</p>
      <button id="btnIrALiberar" class="btn-primary full">🔑 Ingresar Clave o Adquirir Acceso</button>
    `);
    document.getElementById('btnIrALiberar')?.addEventListener('click', () => {
      document.querySelectorAll('button').forEach(b => {
        if (b.textContent.includes('Liberar App')) b.click();
      });
    });
    return true;
  }

const CLAVE_VALIDA = 'TIERRA12345';
  const LINK_PAGO = 'https://wa.me';

  function actualizarEstadoBotonLiberar() {
    const liberada = localStorage.getItem('elqui_app_liberada') === 'true';
    document.querySelectorAll('button').forEach(btn => {
      if (btn.textContent.includes('Liberar App') || btn.textContent.includes('App Liberada')) {
        btn.textContent = liberada ? '🔓 App Liberada' : '🔒 Liberar App';
        btn.style.borderColor = liberada ? '#4ade80' : '';
        btn.style.color = liberada ? '#4ade80' : '';
      }
    });
  }
  actualizarEstadoBotonLiberar();

  document.querySelectorAll('button').forEach(btn => {
    if (btn.textContent.includes('Liberar App') || btn.textContent.includes('App Liberada')) {
      btn.addEventListener('click', () => {
        const liberada = localStorage.getItem('elqui_app_liberada') === 'true';
        if (liberada) {
          abrirHerramienta('🔓 Licencia Activa — Ediciones Chakana', `
            <div class="eco-box">
              <strong>✅ Tu Guía Flora Valle de Elqui está 100 % liberada en este dispositivo.</strong><br>
              Tienes acceso completo a las 146 especies sin conexión, comparador botánico, radar GPS y cuaderno de avistamientos.
            </div>
            <button id="btnBloquearDemo" class="btn-panel" style="margin-top:8px;">Volver a modo demostración (bloquear)</button>
          `);
          document.getElementById('btnBloquearDemo')?.addEventListener('click', () => {
            localStorage.removeItem('elqui_app_liberada');
            actualizarEstadoBotonLiberar();
            modalTool.classList.remove('open');
          });
          return;
        }

        abrirHerramienta('🔒 Liberar Guía Completa — Ediciones Chakana', `
          <p style="margin-bottom:10px;">Desbloquea el acceso total para terreno sin señal, descarga offline de fotografías, comparador y registro GPS:</p>
          <div class="eco-box">
            <strong>Paso 1: Adquiere tu clave de acceso</strong><br>
            Solicita tu código de activación oficial con <strong>Ediciones Chakana</strong>:<br>
            <a href="${LINK_PAGO}" target="_blank" class="btn-primary" style="display:inline-block; text-decoration:none; margin-top:8px;">💳 Adquirir Clave / Contactar</a>
          </div>
          <div class="eco-box">
            <strong>Paso 2: Ingresa tu código de activación</strong>
            <div style="display:flex; gap:8px; margin-top:8px;">
              <input type="text" id="inputClaveApp" placeholder="Ej. ELQUI2026" style="text-transform:uppercase;">
              <button id="btnValidarClave" class="btn-primary">Activar</button>
            </div>
            <p id="msgClaveApp" class="hint" style="margin-top:6px;"></p>
          </div>
        `);

        document.getElementById('btnValidarClave')?.addEventListener('click', () => {
          const val = document.getElementById('inputClaveApp').value.trim().toUpperCase();
          const msg = document.getElementById('msgClaveApp');
          if (val === CLAVE_VALIDA || val === 'CHAKANA') {
            localStorage.setItem('elqui_app_liberada', 'true');
            actualizarEstadoBotonLiberar();
            msg.style.color = '#4ade80';
            msg.textContent = '✅ ¡Código válido! App liberada permanentemente en este dispositivo.';
          } else {
            msg.style.color = '#f87171';
            msg.textContent = '❌ Código incorrecto. Verifica tu clave con Ediciones Chakana.';
          }
        });
      });
    }
  });

  // 12. Mejorar Identificar y Regla con Cámara en vivo y asistente de rasgos
  const btnCamReal = document.getElementById('btnCamera') || document.querySelector('.tc-orange');
  if (btnCamReal) {
    btnCamReal.addEventListener('click', async () => {
      let ticks = '';
      for (let i = 0; i <= 100; i++) {
        ticks += `<div class="ruler-tick ${i % 10 === 0 ? 'cm' : ''}">${i % 10 === 0 ? i / 10 + 'cm' : ''}</div>`;
      }
      abrirHerramienta('📷 Identificador Visual y Regla de Campo', `
        <div class="cam-wrap" style="background:#120b08; min-height:200px; display:flex; align-items:center; justify-content:center; margin-bottom:10px;">
          <video id="liveCamVideo" autoplay playsinline style="width:100%; max-height:240px; object-fit:cover; display:none;"></video>
          <div id="camCrosshair" class="cam-crosshair" style="display:none;"></div>
          <button id="btnStartCam" class="btn-primary">📷 Activar Cámara en Vivo</button>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <select id="quickTraitFilter" style="flex:1;">
            <option value="">🔍 Filtrar catálogo por rasgo visible...</option>
            <option value="amarill">Flor amarilla / dorada</option>
            <option value="roj">Flor roja / anaranjada</option>
            <option value="blanc">Flor blanca / cremosa</option>
            <option value="azul">Flor azul / violácea / lila</option>
            <option value="rosad">Flor rosada / magenta</option>
            <option value="espin">Con espinas / cactus</option>
          </select>
          <button id="btnApplyTrait" class="btn-panel">Buscar en catálogo</button>
        </div>
        <p style="font-size:12px; font-weight:700; margin-bottom:4px;">📏 Regla milimétrica de apoyo:</p>
        <div class="ruler-box" style="margin:6px 0;">${ticks}</div>
      `);

      document.getElementById('btnStartCam')?.addEventListener('click', async (e) => {
        const video = document.getElementById('liveCamVideo');
        const cross = document.getElementById('camCrosshair');
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          video.srcObject = stream;
          video.style.display = 'block';
          cross.style.display = 'block';
          e.target.style.display = 'none';
        } catch {
          e.target.textContent = '⚠️ Cámara no disponible o sin permisos';
        }
      });

      document.getElementById('btnApplyTrait')?.addEventListener('click', () => {
        const val = document.getElementById('quickTraitFilter').value;
        if (!val) return;
        searchInput.value = val;
        filtrar();
        modalTool.classList.remove('open');
      });
    });
  }

    // 13. Progreso de Expedición (cuenta especies vistas y guarda en memoria)
  let vistas = JSON.parse(localStorage.getItem('elqui_vistas') || '[]');

  function actualizarBarraProgreso() {
    const total = especies.length || 146;
    const cant = vistas.length;
    const pct = Math.min(100, Math.round((cant / total) * 100));
    const txt = document.getElementById('progressText');
    const fill = document.getElementById('progressFill');
    if (txt) txt.textContent = `Progreso de Expedición: ${cant} de ${total} especies (${pct}%)`;
    if (fill) fill.style.width = `${pct}%`;
  }
  actualizarBarraProgreso();

  const origAbrirDetalle = abrirDetalle;
  abrirDetalle = function(planta) {
    origAbrirDetalle(planta);
    if (planta && planta.id && !vistas.includes(planta.id)) {
      vistas.push(planta.id);
      localStorage.setItem('elqui_vistas', JSON.stringify(vistas));
      actualizarBarraProgreso();
    }
  };

  document.getElementById('btnResetProgress')?.addEventListener('click', () => {
    vistas = [];
    localStorage.removeItem('elqui_vistas');
    actualizarBarraProgreso();
  });

   // 14. Footer: Enviar correo a Ediciones Chakana y Mi Panel Editor
  const modalFeedback = document.getElementById('modalFeedback');
  const modalAdmin = document.getElementById('modalAdmin');

  document.getElementById('btnFeedbackFooter')?.addEventListener('click', () => modalFeedback.classList.add('open'));
  document.getElementById('btnAdminPanel')?.addEventListener('click', () => modalAdmin.classList.add('open'));

  document.getElementById('btnSendFeedback')?.addEventListener('click', () => {
    const msg = document.getElementById('fbMessage').value.trim();
    const email = document.getElementById('fbEmail').value.trim();
    if (!msg) return alert('Escribe aquí tu problema o sugestión.');
    const asunto = encodeURIComponent('Sugerencia Guía Flora Valle de Elqui');
    const cuerpo = encodeURIComponent(`${msg}\n\nCorreo de contacto: ${email || 'No indicado'}`);
const destino = 'edicioneschakana' + '@' + 'gmail.com';
window.location.href = 'mailto:' + destino + '?subject=' + asunto + '&body=' + cuerpo;
    modalFeedback.classList.remove('open');
  });

  document.getElementById('btnAdminLogin')?.addEventListener('click', () => {
    const pass = document.getElementById('adminPassInput').value.trim().toUpperCase();
    if (pass === CLAVE_VALIDA || pass === 'CHAKANA') {
      document.getElementById('adminLoginBox').style.display = 'none';
      document.getElementById('adminContentBox').style.display = 'flex';
      cargarSelectorAdmin();
    } else {
      alert('❌ Clave de administración incorrecta.');
    }
  });

  const selAdmin = document.getElementById('adminSpeciesSelect');
  function cargarSelectorAdmin() {
    selAdmin.innerHTML = especies.map((p, i) => `<option value="${i}">${p.nombre} (${p.cientifico}) — [${p.origen}]</option>`).join('');
    rellenarCamposAdmin(0);
  }
  function rellenarCamposAdmin(idx) {
    const p = especies[idx];
    if (!p) return;
    document.getElementById('adminEditName').value = p.nombre;
    document.getElementById('adminEditOrigin').value = p.origen;
    document.getElementById('adminEditDesc').value = p.descripcion;
  }
  selAdmin?.addEventListener('change', () => rellenarCamposAdmin(selAdmin.value));

  document.getElementById('btnAdminSaveSpecies')?.addEventListener('click', () => {
    const idx = selAdmin.value;
    especies[idx].nombre = document.getElementById('adminEditName').value.trim();
    especies[idx].origen = document.getElementById('adminEditOrigin').value;
    especies[idx].descripcion = document.getElementById('adminEditDesc').value.trim();
    localStorage.setItem('elqui_custom_flora', JSON.stringify(especies));
    filtrar();
    alert('✅ Cambios guardados en la ficha.');
  });

  document.getElementById('btnExportJSON')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(especies, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'flora.json';
    a.click();
  });

  document.getElementById('btnResetJSON')?.addEventListener('click', () => {
    localStorage.removeItem('elqui_custom_flora');
    window.location.reload();
  });

});
