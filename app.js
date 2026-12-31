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

  // 1. Cargar datos desde flora.json
  try {
    const res = await fetch('./flora.json');
    especies = await res.json();
    renderizar(especies);
  } catch (err) {
    countText.textContent = 'Error al cargar flora.json. Abre el proyecto con Live Server.';
  }

  // 2. Dibujar tarjetas con el estilo de tu style.css
  function renderizar(lista) {
    grid.innerHTML = '';
    countText.textContent = `Mostrando ${lista.length} especies registradas`;

    lista.forEach(planta => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-img-wrap">
          <img class="card-img" src="${planta.imagen}" alt="${planta.nombre}" onerror="this.style.display='none'">
          <span class="card-badge">${planta.origen}</span>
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
      card.addEventListener('click', () => abrirDetalle(planta));
      grid.appendChild(card);
    });
  }
  // 3. Filtrar por texto, hábito/categoría y origen
  function filtrar() {
    const texto = searchInput.value.toLowerCase().trim();
    const cat = catFilter.value;
    const origen = originFilter.value;

    const filtradas = especies.filter(p => {
      const okTexto =
        p.nombre.toLowerCase().includes(texto) ||
        p.cientifico.toLowerCase().includes(texto) ||
        (p.etiquetaCategoria && p.etiquetaCategoria.toLowerCase().includes(texto));

      let okCat = false;
      if (cat === 'todos') {
        okCat = true;
      } else if (cat === 'liquen') {
        okCat = p.etiquetaCategoria && p.etiquetaCategoria.toLowerCase().includes('liquen');
      } else {
        okCat = p.categoria === cat && (!p.etiquetaCategoria || !p.etiquetaCategoria.toLowerCase().includes('liquen'));
      }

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

  // 4. Botón para ocultar/mostrar la barra de filtros
  toggleFiltersBtn.addEventListener('click', () => {
    const oculto = filtersBody.classList.toggle('collapsed');
    toggleFiltersBtn.textContent = oculto ? 'Mostrar filtros ▼' : 'Ocultar filtros ▲';
  });

  // 5. Ventana emergente (Modal) con la ficha detallada
  const modal = document.getElementById('modalDetalle');
  const closeModal = document.getElementById('closeModalDetalle');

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

  closeModal.addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });
    // 6. Ventana emergente (Modal) de Bibliografía
  const btnBiblio = document.getElementById('btnBiblio');
  const modalBiblio = document.getElementById('modalBiblio');
  const closeModalBiblio = document.getElementById('closeModalBiblio');

  if (btnBiblio && modalBiblio && closeModalBiblio) {
    btnBiblio.addEventListener('click', () => modalBiblio.classList.add('open'));
    closeModalBiblio.addEventListener('click', () => modalBiblio.classList.remove('open'));
    modalBiblio.addEventListener('click', (e) => {
      if (e.target === modalBiblio) modalBiblio.classList.remove('open');
    });
  }

});
