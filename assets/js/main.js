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
    if (mobileLayout.matches) {
      video.after(booking);
      visitNext.before(visit);
      contactDirect.prepend(contactChannels);
      booking.setAttribute('aria-labelledby', 'svyaz-h');
    } else {
      video.before(booking);
      bookingDetails.before(visit);
      visitButton.before(contactChannels);
      booking.setAttribute('aria-labelledby', 'visit-h');
    }
  }

  updateResponsiveLayout();
  mobileLayout.addEventListener('change', updateResponsiveLayout);
  var mapBuildings = $$('.building', plan);
  var buildingSelect = $('#building-select');
  var buildingInfo = $('#mapInfo');
  var residentExample = $('#building-resident-example');
  var buildingData = JSON.parse($('#building-data').textContent);
  buildingSelect.disabled = false;

  function selectBuilding(key) {
    var building = buildingData.find(function (item) { return item.key === key; });
    buildingSelect.value = building ? building.key : '';
    mapBuildings.forEach(function (shape) {
      shape.setAttribute('aria-pressed', String(Boolean(building && shape.dataset.building === building.key)));
    });
    buildingInfo.hidden = !building;
    residentExample.hidden = key !== residentExample.dataset.buildingKey;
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
  var demoOffers = D.demo !== false;
  var filters = $$('.filter button');
  var results = $('#room-results');
  var resultTitle = $('#room-results-title');
  var roomList = $('#room-list');

  function renderRooms(filter) {
    var type = filter.dataset.f;
    var list = D.free.filter(function (room) { return room.type === type; });
    filters.forEach(function (button) { button.setAttribute('aria-pressed', String(button === filter)); });
    resultTitle.textContent = filter.textContent;
    $('#room-results-note').hidden = !demoOffers || !list.length;
    $('#room-empty').hidden = list.length > 0;
    roomList.replaceChildren();
    list.forEach(function (room) {
      var building = buildingData.find(function (item) { return item.key === String(room.building); });
      var label = building ? building.label : 'Корпус ' + room.building;
      var item = document.createElement('li');
      var title = document.createElement('h4');
      title.textContent = fmt(room.area) + ' м² · ' + label;
      item.appendChild(title);
      var detail = document.createElement('p');
      detail.textContent = [room.floor ? 'Этаж ' + room.floor : '', room.note].filter(Boolean).join(' · ');
      if (detail.textContent) item.appendChild(detail);
      var links = document.createElement('div');
      links.className = 'room-links';
      if (building) {
        var mapLink = document.createElement('a');
        mapLink.href = '#territoriya';
        mapLink.textContent = 'На карте';
        mapLink.addEventListener('click', function () { selectBuilding(building.key); });
        links.appendChild(mapLink);
      }
      var inquiry = document.createElement('a');
      inquiry.href = 'mailto:info@nart.ru?subject=' + encodeURIComponent(
        demoOffers ? 'Подбор помещения — ' + room.type + ', ' + label :
          'Аренда — ' + room.type + ', ' + label + ', ' + fmt(room.area) + ' м²'
      );
      inquiry.textContent = demoOffers ? 'Спросить о похожем' : 'Уточнить наличие';
      links.appendChild(inquiry);
      item.appendChild(links);
      roomList.appendChild(item);
    });
    results.hidden = false;
    $('#freeStatus').textContent = 'Вариантов в списке: ' + list.length;
  }

  $('.filter').hidden = false;
  filters.forEach(function (button) {
    button.addEventListener('click', function () { renderRooms(button); });
  });
  $$('.offer li[data-type]').forEach(function (item) {
    var filter = filters.find(function (button) { return button.dataset.f === item.dataset.type; });
    if (!filter) return;
    var link = document.createElement('a');
    link.href = '#room-results';
    link.textContent = 'Посмотреть варианты';
    link.addEventListener('click', function () {
      renderRooms(filter);
      resultTitle.focus({ preventScroll: true });
    });
    $('.offer__free', item).appendChild(link);
  });

  /* ---------- Резиденты ---------- */
  if (!demoOffers && D.residents.length) {
    $('#rezidenty').hidden = false;
    var boardRows = $('#boardRows');
    D.residents.forEach(function (resident) {
      var row = document.createElement('div');
      row.className = 'brow';
      row.setAttribute('role', 'row');
      ['name', 'what', 'building'].forEach(function (key) {
        var cell = document.createElement('span');
        cell.setAttribute('role', 'cell');
        cell.textContent = resident[key];
        row.appendChild(cell);
      });
      boardRows.appendChild(row);
    });
  }
})();
