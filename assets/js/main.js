// НАРТ — поведение сайта
(function () {
  var D = window.NART || { free: [], residents: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };

  /* ---------- Меню ---------- */
  var nav = $('#nav'), menu = $('#menu');
  menu.hidden = false;
  nav.classList.add('nav-ready');
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { menu.click(); menu.focus(); }
  });
  menu.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Закрыть' : 'Меню';
  });
  nav.addEventListener('click', function (e) {
    var link = e.target.closest('a');
    if (link && nav.classList.contains('is-open')) {
      menu.click();
      var heading = $(link.hash + ' h1, ' + link.hash + ' h2');
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    }
  });

  // Подсветка текущего вопроса в навигации
  var navMap = { kto: 'kto', chto: 'chto', otlichie: 'otlichie', vyezd: 'otlichie', video: 'otlichie', rezidenty: 'otlichie', svyaz: 'svyaz' };
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = navMap[e.target.id];
        $$('.top__nav a').forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(navMap).forEach(function (id) { var el = document.getElementById(id); if (el) secObs.observe(el); });
  }

  var cameraTimes = $$('.cam__t');
  var cameraClock = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow', day: '2-digit', month: '2-digit', year: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  var cameraTimer;

  function updateCameraTimes() {
    var now = new Date();
    var display = cameraClock.format(now).replace(', ', ' · ');
    cameraTimes.forEach(function (time) {
      time.dateTime = now.toISOString();
      time.textContent = display;
    });
  }

  function runCameraClock() {
    clearInterval(cameraTimer);
    if (document.hidden) return;
    updateCameraTimes();
    cameraTimer = setInterval(updateCameraTimes, 1000);
  }

  if (cameraTimes.length) {
    runCameraClock();
    document.addEventListener('visibilitychange', runCameraClock);
  }

  $('#year').textContent = new Date().getFullYear();

  /* ---------- План корпусов ---------- */
  var plan = $('#plan');
  var desktopPlanFrame = plan.getAttribute('viewBox');
  var mobileLayout = window.matchMedia('(max-width: 700px)');
  var midWidthLayout = window.matchMedia('(min-width: 701px) and (max-width: 1050px)');
  var booking = $('#svyaz');
  var video = $('#video');
  var visit = $('.visit');
  var bookingDetails = $('.contact__grid', booking);
  var contactDirect = $('.contact__direct', booking);
  var contactChannels = $('.contact__channels', booking);
  var visitButton = $('.btn', visit);
  var visitNext = visit.nextElementSibling;

  function updateResponsiveLayout() {
    plan.setAttribute('viewBox', mobileLayout.matches ? '-412 -480 866 548' : desktopPlanFrame);
    if (mobileLayout.matches || midWidthLayout.matches) video.after(booking);
    else video.before(booking);

    if (mobileLayout.matches) {
      visitNext.before(visit);
      contactDirect.prepend(contactChannels);
      booking.setAttribute('aria-labelledby', 'svyaz-h');
    } else {
      bookingDetails.before(visit);
      visitButton.before(contactChannels);
      booking.setAttribute('aria-labelledby', 'visit-h');
    }
  }

  updateResponsiveLayout();
  mobileLayout.addEventListener('change', updateResponsiveLayout);
  midWidthLayout.addEventListener('change', updateResponsiveLayout);
  var mapBuildings = $$('.building', plan);
  var buildingSelect = $('#building-select');
  var buildingInfo = $('#mapInfo');
  var residentExample = $('#building-resident-example');
  var buildingData = JSON.parse($('#building-data').textContent);
  buildingSelect.disabled = false;

  var demoOffers = D.demo !== false;
  var occupiedRooms = D.occupied || [];
  var residentsById = new Map(D.residents.map(function (resident) { return [resident.id, resident]; }));

  function renderBuildingResidents(buildingKey) {
    var assignments = new Map();
    occupiedRooms.forEach(function (room) {
      var resident = residentsById.get(room.resident);
      if (String(room.building) !== buildingKey || !resident) return;
      if (!assignments.has(resident)) assignments.set(resident, []);
      assignments.get(resident).push(room);
    });
    residentExample.hidden = !assignments.size;
    $('#building-resident-note').hidden = !demoOffers;
    var list = $('#building-residents');
    list.replaceChildren();
    assignments.forEach(function (rooms, resident) {
      var card = document.createElement('li');
      card.className = 'resident-card';
      var logo = document.createElement('div');
      logo.className = 'resident-card__logo' + (resident.lightLogoPanel ? ' resident-card__logo--light' : '');
      logo.setAttribute('aria-hidden', 'true');
      if (resident.logo) {
        var image = document.createElement('img');
        image.src = 'assets/img/' + resident.logo;
        image.alt = '';
        image.width = image.height = resident.logoSize || 48;
        logo.appendChild(image);
      } else {
        logo.textContent = resident.mark || resident.name.slice(0, 2);
      }
      var name = document.createElement('span');
      name.textContent = resident.name;
      var units = document.createElement('ul');
      units.className = 'resident-card__units';
      rooms.forEach(function (room) {
        var unit = document.createElement('li');
        unit.textContent = [room.unit, room.type, fmt(room.area) + ' м²'].filter(Boolean).join(' · ');
        units.appendChild(unit);
      });
      card.append(logo, name, units);
      list.appendChild(card);
    });
  }

  function selectBuilding(key) {
    var building = buildingData.find(function (item) { return item.key === key; });
    buildingSelect.value = building ? building.key : '';
    mapBuildings.forEach(function (shape) {
      shape.setAttribute('aria-pressed', String(Boolean(building && shape.dataset.building === building.key)));
    });
    buildingInfo.hidden = !building;
    renderBuildingResidents(building ? building.key : null);
    if (!building) return;
    $('#building-label').textContent = building.label;
    $('#building-address').textContent = 'Софийская улица, ' + building.address;
    $('#building-inquiry').href = 'mailto:info@nart.ru?subject=' +
      encodeURIComponent('Аренда — Софийская улица, ' + building.address);
  }

  buildingSelect.addEventListener('change', function () { selectBuilding(buildingSelect.value); });
  var gate = $('.entry-marker', plan);
  plan.addEventListener('click', function (event) {
    var building = event.target.closest('.building');
    if (building) selectBuilding(building.dataset.building);
    if (event.target.closest('.entry-marker') &&
        (event.detail === 0 || event.pointerType === 'touch' ||
         (!event.pointerType && window.matchMedia('(hover: none)').matches))) {
      gate.setAttribute('aria-pressed', String(gate.getAttribute('aria-pressed') !== 'true'));
    }
  });
  plan.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var building = event.target.closest('.building');
    if (building) {
      event.preventDefault();
      selectBuilding(building.dataset.building);
    } else if (event.target === gate) {
      event.preventDefault();
      gate.setAttribute('aria-pressed', String(gate.getAttribute('aria-pressed') !== 'true'));
    }
  });

  /* ---------- Подбор помещений по типу ---------- */
  var catalog = D.free.concat(occupiedRooms);
  var filters = $$('.filter button');
  var results = $('#room-results');
  var panelTemplate = $('#room-panel-template');

  function buildRoomPanel(filter, index) {
    var list = catalog.filter(function (room) { return room.type === filter.dataset.f; });
    var panel = panelTemplate.content.firstElementChild.cloneNode(true);
    var title = $('h3', panel);
    panel.id = 'room-panel-' + index;
    title.id = panel.id + '-title';
    panel.setAttribute('aria-labelledby', title.id);
    filter.setAttribute('aria-controls', panel.id);
    title.textContent = filter.textContent;
    $('.room-description', panel).textContent = filter.dataset.description;
    $('.room-note', panel).hidden = !demoOffers || !list.length;
    $('.room-empty', panel).hidden = list.length > 0;
    var roomList = $('.room-list', panel);
    list.forEach(function (room) {
      var building = buildingData.find(function (item) { return item.key === String(room.building); });
      var label = building ? building.label : 'Корпус ' + room.building;
      var item = document.createElement('li');
      var occupied = Boolean(room.resident);
      if (occupied) item.className = 'room-card--occupied';
      var title = document.createElement('h4');
      title.textContent = fmt(room.area) + ' м²';
      if (room.unit) {
        var unit = document.createElement('span');
        unit.className = 'room-unit';
        unit.textContent = '№ ' + room.unit;
        title.appendChild(unit);
      }
      var status = document.createElement('p');
      status.className = 'room-status';
      status.textContent = label + ' · ' + (occupied ? 'Занято' : 'Свободно');
      item.append(title, status);
      var detail = document.createElement('p');
      detail.textContent = [room.floor ? 'Этаж ' + room.floor : '', room.note].filter(Boolean).join(' · ');
      if (detail.textContent) item.appendChild(detail);
      roomList.appendChild(item);
      if (occupied) return;

      var links = document.createElement('div');
      links.className = 'room-links';
      if (building) {
        var mapLink = document.createElement('a');
        mapLink.href = '#territoriya';
        mapLink.textContent = 'На карте';
        mapLink.addEventListener('click', function () { selectBuilding(building.key); });
        links.appendChild(mapLink);
      }
      if (!demoOffers) {
        var inquiry = document.createElement('a');
        inquiry.href = 'mailto:info@nart.ru?subject=' + encodeURIComponent(
          'Аренда — ' + room.type + ', ' + label + ', ' + fmt(room.area) + ' м²'
        );
        inquiry.textContent = 'Уточнить наличие';
        links.appendChild(inquiry);
      }
      if (building || !demoOffers) item.appendChild(links);
    });
    results.appendChild(panel);
    return { filter: filter, panel: panel, count: list.length };
  }

  var roomPanels = filters.map(buildRoomPanel);
  function showRoomPanel(selected, announce) {
    roomPanels.forEach(function (entry) {
      var active = entry === selected;
      entry.filter.setAttribute('aria-pressed', String(active));
      entry.panel.inert = !active;
      entry.panel.classList.toggle('is-current', active);
    });
    if (announce) $('#freeStatus').textContent = selected.filter.textContent + '. Вариантов в списке: ' + selected.count;
  }

  roomPanels.forEach(function (entry) {
    entry.filter.addEventListener('click', function () { showRoomPanel(entry, true); });
  });
  showRoomPanel(roomPanels[0], false);
  $('.filter').hidden = false;
  results.hidden = false;

  /* ---------- Резиденты ---------- */
  if (!demoOffers && D.residents.length) {
    $('#rezidenty').hidden = false;
    var boardRows = $('#boardRows');
    occupiedRooms.forEach(function (room) {
      var resident = residentsById.get(room.resident);
      if (!resident) return;
      var row = document.createElement('div');
      row.className = 'brow';
      row.setAttribute('role', 'row');
      [resident.name, room.unit || room.type, room.building].forEach(function (value) {
        var cell = document.createElement('span');
        cell.setAttribute('role', 'cell');
        cell.textContent = value;
        row.appendChild(cell);
      });
      boardRows.appendChild(row);
    });
  }
})();
