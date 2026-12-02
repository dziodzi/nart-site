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
  var navMap = { kto: 'kto', history: 'history', news: 'news', photos: 'photos', chto: 'chto', infrastruktura: 'infrastruktura', otlichie: 'infrastruktura', vyezd: 'infrastruktura', video: 'infrastruktura', rezidenty: 'infrastruktura', svyaz: 'svyaz' };
  if ('IntersectionObserver' in window) {
    var secObs;
    function observeNavigation() {
      if (secObs) secObs.disconnect();
      var height = window.innerHeight;
      secObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = navMap[entry.target.id];
          $$('.top__nav a').forEach(function (link) {
            link.classList.toggle('is-on', link.hash === '#' + id);
          });
        });
      }, { rootMargin: '-' + Math.floor(height * .45) + 'px 0px -' + Math.floor(height * .5) + 'px 0px' });
      Object.keys(navMap).forEach(function (id) {
        var section = document.getElementById(id);
        if (section) secObs.observe(section);
      });
    }
    observeNavigation();
    window.addEventListener('resize', observeNavigation);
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
  var partnersFirstLayout = window.matchMedia('(max-width: 700px), (max-width: 1050px) and (orientation: portrait)');
  var booking = $('#svyaz');
  var video = $('#video');
  var partners = $('#rezidenty');
  var visit = $('.visit');
  var bookingDetails = $('.contact__grid', booking);
  var contactDirect = $('.contact__direct', booking);
  var contactChannels = $('.contact__channels', booking);
  var visitButton = $('.btn', visit);
  var visitNext = visit.nextElementSibling;

  function updateResponsiveLayout() {
    plan.setAttribute('viewBox', mobileLayout.matches ? '-412 -480 866 548' : desktopPlanFrame);
    if (partnersFirstLayout.matches) {
      video.after(partners, booking);
    } else {
      if (midWidthLayout.matches) video.after(booking);
      else video.before(booking);
      booking.after(partners);
    }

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
  partnersFirstLayout.addEventListener('change', updateResponsiveLayout);
  var mapBuildings = $$('.building', plan);
  var buildingSelect = $('#building-select');
  var buildingInfo = $('#mapInfo');
  var residentExample = $('#building-resident-example');
  var buildingData = JSON.parse($('#building-data').textContent);
  buildingSelect.disabled = false;

  var demoOffers = D.demo !== false;
  var occupiedRooms = D.occupied || [];
  var catalog = D.free.concat(occupiedRooms);
  var floorRooms = new Map();
  if (demoOffers) catalog.forEach(function (room) {
    if (!room.unit || !room.floor) return;
    var building = String(room.building);
    if (!floorRooms.has(building)) floorRooms.set(building, []);
    floorRooms.get(building).push(room);
  });
  var residentsById = new Map(D.residents.map(function (resident) { return [resident.id, resident]; }));

  function createResidentCard(resident) {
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
    var details = document.createElement('div');
    details.appendChild(name);
    card.append(logo, details);
    return card;
  }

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
      var card = createResidentCard(resident);
      var units = document.createElement('ul');
      units.className = 'resident-card__units';
      rooms.forEach(function (room) {
        var unit = document.createElement('li');
        unit.textContent = [room.unit, room.type, fmt(room.area) + ' м²'].filter(Boolean).join(' · ');
        units.appendChild(unit);
      });
      card.lastElementChild.appendChild(units);
      list.appendChild(card);
    });
  }

  var yandexMaps = $$('[data-yandex-map]');
  var defaultYandexUrls = yandexMaps.map(function (link) { return link.href; });

  function selectBuilding(key) {
    var building = buildingData.find(function (item) { return item.key === key; });
    buildingSelect.value = building ? building.key : '';
    mapBuildings.forEach(function (shape) {
      shape.setAttribute('aria-pressed', String(Boolean(building && shape.dataset.building === building.key)));
    });
    buildingInfo.hidden = !building;
    var rooms = building ? floorRooms.get(building.key) : null;
    $('#building-floor').hidden = !rooms;
    var summary = $('#building-summary');
    summary.hidden = !rooms;
    if (rooms) {
      var levels = Array.from(new Set(rooms.map(function (room) { return Number(room.floor); }))).sort(function (a, b) { return a - b; });
      summary.textContent = 'Этажи на схеме: ' + levels.join(', ') + ' · Помещений: ' + rooms.length;
    }
    renderBuildingResidents(building ? building.key : null);
    yandexMaps.forEach(function (link, index) {
      link.href = building
        ? 'https://yandex.ru/maps/?text=' + encodeURIComponent('Санкт-Петербург, Софийская улица, ' + building.address)
        : defaultYandexUrls[index];
      if (building) link.setAttribute('aria-label', 'Яндекс Карты: ' + building.label);
      else link.removeAttribute('aria-label');
    });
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

  /* ---------- Планировки ---------- */
  var floorDialog = $('#floor-dialog');
  var floorLevels = $('#floor-levels');
  var floorUnits = $('#floor-units');
  var floorUnitsSecondary = $('#floor-units-secondary');
  var floorRoomList = $('#floor-room-list');
  var floorRoomSelect = $('#floor-room-select');
  var floorCore = $('#floor-core-template');
  var floorSpecPanel = $('#floor-spec-panel');
  var floorSpecs = $('#floor-specs');
  var floorInquiry = $('#floor-inquiry');
  var floorViewport = $('#floor-viewport');
  var floorSheet = $('#floor-sheet');
  var floorDoor = $('#floor-door-template');
  var zoomOut = $('#floor-zoom-out');
  var zoomIn = $('#floor-zoom-in');
  var floorZoom = 100;

  function setFloorZoom(value) {
    floorZoom = value;
    floorSheet.style.setProperty('--floor-zoom', value + '%');
    $('#floor-zoom-value').textContent = value + '%';
    zoomOut.disabled = value <= 100;
    zoomIn.disabled = value >= 175;
    if (value === 100) floorViewport.scrollLeft = 0;
  }

  zoomOut.addEventListener('click', function () { setFloorZoom(Math.max(100, floorZoom - 25)); });
  zoomIn.addEventListener('click', function () { setFloorZoom(Math.min(175, floorZoom + 25)); });

  function openFloor(buildingKey, preferredRoom) {
    var building = buildingData.find(function (item) { return item.key === buildingKey; });
    var rooms = floorRooms.get(buildingKey);
    if (!building || !rooms || floorDialog.open) return;
    var levels = Array.from(new Set(rooms.map(function (room) { return String(room.floor); })));
    levels.sort(function (a, b) { return a.localeCompare(b, 'ru', { numeric: true }); });
    var levelButtons = new Map();
    $('#floor-title').textContent = building.label;
    $('#floor-address').textContent = 'Софийская улица, ' + building.address;
    floorLevels.replaceChildren();
    setFloorZoom(100);
    function showLevel(level, initialRoom) {
      levelButtons.forEach(function (button, key) {
        button.setAttribute('aria-pressed', String(key === level));
      });
      var units = rooms.filter(function (room) { return String(room.floor) === level; });
      var controls = new Map();
      var split = Math.ceil(units.length / 2);
      var roomColumns = function (roomsOnSide) {
        return roomsOnSide.map(function (room) {
          return 'minmax(41px, ' + Math.max(1, Math.sqrt(Number(room.area) || 0)) + 'fr)';
        });
      };
      floorUnits.replaceChildren();
      floorUnits.style.gridTemplateColumns = roomColumns(units.slice(0, split)).join(' ');
      var lowerRooms = units.slice(split);
      var leftCount = Math.ceil(lowerRooms.length / 2);
      var lowerSides = [lowerRooms.slice(0, leftCount), lowerRooms.slice(leftCount)].map(function (sideRooms) {
        var side = document.createElement('div');
        side.className = 'floor-wing';
        side.style.gridTemplateColumns = roomColumns(sideRooms).join(' ');
        return side;
      });
      var core = floorCore.content.firstElementChild.cloneNode(true);
      floorUnitsSecondary.replaceChildren(lowerSides[0], core, lowerSides[1]);
      var entry = core.querySelector('.floor-entry');
      entry.hidden = level !== '1';
      if (level === '1') core.querySelector('.floor-lobby').append(floorDoor.content.cloneNode(true));
      floorRoomList.replaceChildren();
      floorRoomList.scrollTop = 0;
      $('#floor-room-count').textContent = String(units.length).padStart(2, '0');
      floorRoomSelect.replaceChildren(new Option('Нет свободных помещений', ''));
      floorRoomSelect.disabled = units.every(function (room) { return Boolean(room.resident); });
      $('#floor-list-help').hidden = units.length <= 3;
      function revealRoomDetails() {
        var mobilePicker = floorRoomSelect.offsetWidth > 0;
        var panel = floorSpecPanel.parentElement;
        if (mobilePicker && !floorSpecPanel.hidden && panel.getBoundingClientRect().bottom > floorDialog.getBoundingClientRect().bottom) {
          panel.scrollIntoView({ block: 'end', behavior: 'instant' });
        }
      }
      function selectUnit(room) {
        controls.forEach(function (buttons, item) {
          buttons.forEach(function (button) { button.setAttribute('aria-pressed', String(item === room)); });
        });
        floorRoomSelect.value = room ? room.unit : '';
        floorSpecPanel.hidden = !room;
        $('#floor-detail-room').textContent = room
          ? room.unit + ' · ' + room.type
          : 'На этом этаже нет свободных помещений';
        if (!room) return;

        floorSpecs.replaceChildren();
        [
          ['Площадь', room.area ? fmt(room.area) + ' м²' : ''],
          ['Мощность', room.power ? fmt(room.power) + ' кВт' : ''],
          ['Высота потолка', room.height ? room.height.toLocaleString('ru-RU') + ' м' : ''],
          ['Этаж', room.floor],
          ['Отопление', room.heating],
          ['Доступ', room.access],
          ['Особенности', room.note]
        ].forEach(function (spec) {
          if (!spec[1]) return;
          var entry = document.createElement('div');
          var key = document.createElement('dt');
          var value = document.createElement('dd');
          key.textContent = spec[0];
          value.textContent = spec[1];
          entry.append(key, value);
          floorSpecs.appendChild(entry);
        });
        floorInquiry.href = 'mailto:info@nart.ru?subject=' + encodeURIComponent(
          'Параметры помещения ' + room.unit + ', ' + building.label
        );
      }

      units.forEach(function (room, index) {
        var occupied = Boolean(room.resident);
        var tag = occupied ? 'div' : 'button';
        var shape = document.createElement(tag);
        shape.className = 'floor-unit' + (occupied ? ' floor-unit--occupied' : '');
        var name = document.createElement('span');
        name.className = 'floor-unit-id';
        name.textContent = room.unit;
        var meta = document.createElement('small');
        meta.textContent = occupied ? 'Занято' : room.type;
        var fixture = document.createElement('span');
        fixture.className = 'floor-fixture';
        fixture.dataset.kind = room.type === 'Офис' ? 'desk' : room.type === 'Склад' ? 'rack' : 'workbench';
        fixture.setAttribute('aria-hidden', 'true');
        var label = document.createElement('span');
        label.className = 'floor-unit-label';
        label.append(name, meta);
        shape.append(label, fixture, floorDoor.content.cloneNode(true));
        if (room.type === 'Офис' || room.type === 'Свободная') shape.classList.add('floor-unit--window');
        var row = document.createElement(tag);
        row.className = 'floor-room-row' + (occupied ? ' floor-room-row--occupied' : '');
        var number = document.createElement('span');
        number.className = 'floor-room-number';
        number.textContent = room.unit;
        var kind = document.createElement('span');
        kind.textContent = occupied ? 'Занято' : room.type === 'Свободная' ? 'Свободная планировка' : room.type;
        var area = document.createElement('span');
        area.className = 'floor-room-area';
        area.textContent = fmt(room.area) + ' м²';
        row.append(number, kind, area);
        if (!occupied) {
          shape.setAttribute('aria-label', room.unit + ', ' + room.type + ', ' + fmt(room.area) + ' м²');
          controls.set(room, [shape, row]);
          floorRoomSelect.add(new Option(room.unit + ' · ' + fmt(room.area) + ' м²', room.unit));
          [shape, row].forEach(function (button) {
            button.type = 'button';
            button.addEventListener('click', function () { selectUnit(room); revealRoomDetails(); });
          });
        }
        (index < split ? floorUnits : lowerSides[index - split < leftCount ? 0 : 1]).appendChild(shape);
        floorRoomList.appendChild(row);
      });
      if (!floorRoomSelect.disabled) floorRoomSelect.remove(0);
      floorRoomSelect.onchange = function () {
        selectUnit(units.find(function (room) { return room.unit === floorRoomSelect.value && !room.resident; }));
        revealRoomDetails();
      };
      selectUnit(controls.has(initialRoom) ? initialRoom : units.find(function (room) { return !room.resident; }));
    }

    levels.forEach(function (level) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = level + ' этаж';
      button.addEventListener('click', function () { showLevel(level); });
      levelButtons.set(level, button);
      floorLevels.appendChild(button);
    });
    showLevel(preferredRoom ? String(preferredRoom.floor) : levels[0], preferredRoom);
    floorDialog.showModal();
    floorDialog.scrollTop = 0;
    floorViewport.scrollLeft = 0;
  }

  $('#building-floor').addEventListener('click', function () { openFloor(buildingSelect.value); });

  /* ---------- Подбор помещений по типу ---------- */
  var filters = $$('.filter button');
  var results = $('#room-results');
  var panelTemplate = $('#room-panel-template');

  function buildRoomPanel(filter, index) {
    var list = catalog.filter(function (room) { return !filter.dataset.f || room.type === filter.dataset.f; });
    var panel = panelTemplate.content.firstElementChild.cloneNode(true);
    var title = $('h3', panel);
    panel.id = 'room-panel-' + index;
    title.id = panel.id + '-title';
    panel.setAttribute('aria-labelledby', title.id);
    filter.setAttribute('aria-controls', panel.id);
    title.textContent = filter.textContent;
    title.classList.toggle('visually-hidden', !filter.dataset.f);
    var description = $('.room-description', panel);
    description.textContent = filter.dataset.description;
    description.hidden = !filter.dataset.description;
    $('.room-note', panel).hidden = !demoOffers || !list.length;
    $('.room-empty', panel).hidden = list.length > 0;
    var roomList = $('.room-list', panel);
    var cards = [];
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
      detail.textContent = [!filter.dataset.f ? (room.type === 'Свободная' ? 'Свободная планировка' : room.type) : '', room.floor ? 'Этаж ' + room.floor : '', room.note].filter(Boolean).join(' · ');
      if (detail.textContent) item.appendChild(detail);
      roomList.appendChild(item);
      cards.push({ room: room, element: item });
      if (occupied) return;

      var links = document.createElement('div');
      links.className = 'room-links';
      if (building) {
        var mapLink = document.createElement('a');
        mapLink.href = '#territoriya';
        mapLink.textContent = 'На карте';
        mapLink.addEventListener('click', function () { selectBuilding(building.key); });
        links.appendChild(mapLink);
        if (floorRooms.has(building.key) && room.unit && room.floor) {
          var floorButton = document.createElement('button');
          floorButton.type = 'button';
          floorButton.textContent = 'Планировка';
          floorButton.setAttribute('aria-haspopup', 'dialog');
          floorButton.addEventListener('click', function () { openFloor(building.key, room); });
          links.appendChild(floorButton);
        }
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
    return { filter: filter, panel: panel, limit: 6, cards: cards };
  }

  var roomPanels = filters.map(buildRoomPanel);
  var activeRoomPanel = roomPanels[0];
  var roomMore = $('#room-more');
  var roomMoreWrap = $('#room-more-wrap');
  var search = $('#room-search');
  var searchFields = Object.fromEntries($$('#room-search-fields [name]').map(function (field) {
    return [field.name, field];
  }));
  searchFields.query = $('#room-search-query');
  var searchReset = $('#room-search-reset');
  var matches = [];
  var buildingsWithRooms = new Set(catalog.map(function (room) { return String(room.building); }));
  buildingData.forEach(function (building) {
    if (buildingsWithRooms.has(building.key)) searchFields.building.add(new Option(building.label, building.key));
  });
  Array.from(new Set(catalog.map(function (room) { return String(room.floor || ''); }).filter(Boolean)))
    .sort(function (a, b) { return a.localeCompare(b, 'ru', { numeric: true }); })
    .forEach(function (floor) { searchFields.floor.add(new Option(floor, floor)); });

  function roomSearchKey(value) {
    return String(value || '').toLowerCase().replace(/[^a-zа-яё0-9]/gi, '');
  }

  function updateRoomCardLimit(announce) {
    var query = roomSearchKey(searchFields.query.value);
    var building = searchFields.building.value;
    var floor = searchFields.floor.value;
    var min = searchFields.minArea.valueAsNumber;
    var max = searchFields.maxArea.valueAsNumber;
    var status = searchFields.status.value;
    var invalidRange = min > max;
    $('#room-search-error').hidden = !invalidRange;
    matches = [];
    activeRoomPanel.cards.forEach(function (entry) {
      var room = entry.room;
      var matchesFilters = !invalidRange
        && (!query || roomSearchKey(room.unit).includes(query))
        && (!building || String(room.building) === building)
        && (!floor || String(room.floor) === floor)
        && (Number.isNaN(min) || Number(room.area) >= min)
        && (Number.isNaN(max) || Number(room.area) <= max)
        && (!status || Boolean(room.resident) === (status === 'occupied'));
      entry.element.hidden = !matchesFilters || matches.length >= activeRoomPanel.limit;
      if (matchesFilters) matches.push(entry.element);
    });
    $('.room-empty', activeRoomPanel.panel).hidden = matches.length > 0;
    $('.room-note', activeRoomPanel.panel).hidden = !demoOffers || !matches.length;
    roomMoreWrap.hidden = matches.length <= activeRoomPanel.limit;
    $('#room-search-count').textContent = 'Найдено: ' + matches.length;
    searchReset.hidden = activeRoomPanel === roomPanels[0] && Object.values(searchFields).every(function (field) { return !field.value; });
    if (announce) $('#freeStatus').textContent = activeRoomPanel.filter.textContent + '. Найдено: ' + matches.length;
  }

  search.addEventListener('input', function () {
    activeRoomPanel.limit = 6;
    updateRoomCardLimit(true);
  });
  searchReset.addEventListener('click', function () {
    Object.values(searchFields).forEach(function (field) { field.value = ''; });
    roomPanels[0].limit = 6;
    showRoomPanel(roomPanels[0], true);
    searchFields.query.focus();
  });
  function showRoomPanel(selected, announce) {
    activeRoomPanel = selected;
    roomPanels.forEach(function (entry) {
      var active = entry === selected;
      entry.filter.setAttribute('aria-pressed', String(active));
      entry.panel.hidden = !active;
    });
    updateRoomCardLimit(announce);
  }

  roomPanels.forEach(function (entry) {
    entry.filter.addEventListener('click', function () { showRoomPanel(entry, true); });
  });
  roomMore.addEventListener('click', function () {
    var firstNewCard = matches[activeRoomPanel.limit];
    activeRoomPanel.limit += 6;
    updateRoomCardLimit();
    if (firstNewCard) {
      firstNewCard.tabIndex = -1;
      firstNewCard.focus();
    }
  });
  showRoomPanel(roomPanels[0], false);
  $('#room-search').hidden = false;
  results.hidden = false;

  if (D.residents.length) {
    $('#resident-directory-label').textContent = demoOffers ? 'Примеры в демо-каталоге' : 'Все резиденты';
    var directory = $('#resident-directory-list');
    D.residents.forEach(function (resident) {
      var name = document.createElement('li');
      name.textContent = resident.name;
      directory.appendChild(name);
    });
    $('#resident-directory').hidden = false;
  }
})();
