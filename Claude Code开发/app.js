/**
 * FreeMemory — UI interaction logic
 * Stage 1: Homepage toast and placeholder handlers
 * Stage 3: List view navigation and card rendering
 * Stage 4: Text record page and save flow
 * Stage 5: Detail page
 */

// ---- Toast ----

function showToast(message) {
  var toast = document.getElementById('toast');
  var toastText = document.getElementById('toastText');
  if (!toast || !toastText) {
    // Defensive: create toast if DOM element missing
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toastText = document.createElement('span');
    toastText.id = 'toastText';
    toastText.className = 'toast-text';
    toast.appendChild(toastText);
    document.body.appendChild(toast);
  }

  toastText.textContent = message;
  toast.classList.add('show');

  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(function () {
    toast.classList.remove('show');
  }, 1500);
}

// ---- Stage 1 placeholder handlers ----

function onRecordClick() {
  showSiriView();
}

function onTextRecordClick() {
  showRecordView();
}

// ---- Bottom nav ----

var BOTTOM_NAV_PAGES = ['home', 'list', 'detail', 'privacy', 'calendar', 'search'];

// Event delegation on the nav element (more reliable than inline onclick)
(function () {
  var nav = document.getElementById('bottomNav');
  if (!nav) return;
  nav.addEventListener('click', function (e) {
    // Walk up from the click target to find a [data-nav] button
    var target = e.target;
    while (target && target !== nav) {
      if (target.hasAttribute && target.hasAttribute('data-nav')) {
        var action = target.getAttribute('data-nav');
        if (action === 'home') { goHome(); return; }
        if (action === 'library') { goLibrary(); return; }
        if (action === 'record') { toggleRecordSheet(); return; }
      }
      target = target.parentNode;
    }
  });
})();

function updateBottomNav(active) {
  var nav = document.getElementById('bottomNav');
  var navHome = document.getElementById('navHome');
  var navRecord = document.getElementById('navRecord');
  var navLibrary = document.getElementById('navLibrary');
  if (!nav) return;

  if (BOTTOM_NAV_PAGES.indexOf(active) !== -1) {
    nav.classList.remove('hidden');
  } else {
    nav.classList.add('hidden');
  }

  if (navHome) navHome.classList.remove('active');
  if (navRecord) navRecord.classList.remove('active');
  if (navLibrary) navLibrary.classList.remove('active');

  if (active === 'home') { if (navHome) navHome.classList.add('active'); }
  if (active === 'record' || active === 'siri') { if (navRecord) navRecord.classList.add('active'); }
  if (active === 'list' || active === 'detail' || active === 'calendar') { if (navLibrary) navLibrary.classList.add('active'); }
  if (active === 'privacy') { if (navHome) navHome.classList.add('active'); }
}

function goHome() {
  closeRecordSheet();
  showHomeView();
}

function goLibrary() {
  closeRecordSheet();
  showAllList();
}

// ---- Record sheet ----

var isRecordSheetOpen = false;

function openRecordSheet() {
  isRecordSheetOpen = true;
  var overlay = document.getElementById('sheetOverlay');
  var sheet = document.getElementById('recordSheet');
  if (overlay) overlay.classList.remove('hidden');
  if (sheet) sheet.classList.remove('hidden');
  document.getElementById('navRecord').classList.add('active');
}

function closeRecordSheet() {
  isRecordSheetOpen = false;
  var overlay = document.getElementById('sheetOverlay');
  var sheet = document.getElementById('recordSheet');
  if (overlay) overlay.classList.add('hidden');
  if (sheet) sheet.classList.add('hidden');
  document.getElementById('navRecord').classList.remove('active');
}

function toggleRecordSheet() {
  if (isRecordSheetOpen) {
    closeRecordSheet();
  } else {
    openRecordSheet();
  }
}

function goSiriRecord() {
  closeRecordSheet();
  showSiriView();
}

function goTextRecord() {
  closeRecordSheet();
  showRecordView();
}

// ---- Calendar state ----

var calendarYear, calendarMonth;
var currentListDate = null;   // null = all, "YYYY-MM-DD" = day filter
var detailReturnSource = 'list'; // 'list' or 'calendar-day'

function formatDateKey(d) {
  var m = d.getMonth() + 1;
  var day = d.getDate();
  return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
}

function parseRecordDate(isoString) {
  try { return new Date(isoString); } catch (e) { return null; }
}

function getInspirationDateMap() {
  var records = InspirationStore.getAll();
  var map = {};
  for (var i = 0; i < records.length; i++) {
    var d = parseRecordDate(records[i].createdAt);
    if (!d) continue;
    var key = formatDateKey(d);
    map[key] = (map[key] || 0) + 1;
  }
  return map;
}

function showCalendar() {
  hideAllPages();
  var calPage = document.getElementById('calendarPage');
  if (calPage) calPage.classList.remove('hidden');
  var now = new Date();
  calendarYear = now.getFullYear();
  calendarMonth = now.getMonth(); // 0-indexed
  renderCalendar();
  updateBottomNav('calendar');
}

function prevMonth() {
  calendarMonth--;
  if (calendarMonth < 0) { calendarMonth = 11; calendarYear--; }
  renderCalendar();
}

function nextMonth() {
  calendarMonth++;
  if (calendarMonth > 11) { calendarMonth = 0; calendarYear++; }
  renderCalendar();
}

function renderCalendar() {
  var grid = document.getElementById('calendarGrid');
  var label = document.getElementById('monthLabel');
  if (!grid || !label) return;

  label.textContent = calendarYear + '年' + (calendarMonth + 1) + '月';

  var dateMap = getInspirationDateMap();
  var today = new Date();
  var todayKey = formatDateKey(today);

  var firstDay = new Date(calendarYear, calendarMonth, 1);
  var startDow = firstDay.getDay(); // 0=Sun
  // Convert to Mon=0
  startDow = startDow === 0 ? 6 : startDow - 1;

  var daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();

  var html = '<div class="calendar-weekdays">';
  var weekLabels = ['一', '二', '三', '四', '五', '六', '日'];
  for (var w = 0; w < 7; w++) {
    html += '<div class="calendar-weekday">' + weekLabels[w] + '</div>';
  }
  html += '</div><div class="calendar-days">';

  // Empty cells before first day
  for (var e = 0; e < startDow; e++) {
    html += '<div class="calendar-day empty"></div>';
  }

  // Day cells
  for (var d = 1; d <= daysInMonth; d++) {
    var dateObj = new Date(calendarYear, calendarMonth, d);
    var key = formatDateKey(dateObj);
    var count = dateMap[key] || 0;
    var classes = 'calendar-day';
    if (key === todayKey) classes += ' today';
    if (count > 0) classes += ' has-entries';

    html += '<div class="' + classes + '" onclick="showDayList(\'' + key + '\')">';
    html += '<span>' + d + '</span>';
    html += '</div>';
  }

  html += '</div>';
  grid.innerHTML = html;
}

function showDayList(dateKey) {
  currentListDate = dateKey;
  detailReturnSource = 'calendar-day';
  var parts = dateKey.split('-');
  var title = parts[0] + '年' + parseInt(parts[1]) + '月' + parseInt(parts[2]) + '日';
  showListViewInternal(title, dateKey);
}

function showAllList() {
  currentListDate = null;
  detailReturnSource = 'list';
  showListViewInternal('灵感库', null);
}

function showListViewInternal(title, dateKey) {
  hideAllPages();
  var listPage = document.getElementById('listPage');
  if (listPage) listPage.classList.remove('hidden');

  var titleEl = document.getElementById('listTitle');
  if (titleEl) titleEl.textContent = title || '灵感库';

  var backBtn = listPage.querySelector('.back-btn');
  if (backBtn) {
    if (dateKey && dateKey !== '_fav_') {
      backBtn.setAttribute('onclick', 'showCalendar()');       // day list → calendar
    } else if (dateKey === '_fav_') {
      backBtn.setAttribute('onclick', 'showAllList()');        // fav → all list
    } else {
      backBtn.setAttribute('onclick', 'showHomeView()');       // all list → home
    }
  }

  // Header buttons visibility
  var isDay = dateKey && dateKey !== '_fav_';
  var favBtn = document.getElementById('listFavBtn');
  var calBtn = document.getElementById('listCalBtn');
  var searchBtn = document.getElementById('listSearchBtn');
  if (favBtn) favBtn.style.display = (isDay || dateKey === '_fav_') ? 'none' : '';
  if (calBtn) calBtn.style.display = (isDay || dateKey === '_fav_') ? 'none' : '';
  if (searchBtn) {
    if (dateKey === '_fav_') { searchBtn.setAttribute('onclick', 'showSearchFromFav()'); searchBtn.style.display = ''; }
    else if (isDay) { searchBtn.style.display = 'none'; }
    else { searchBtn.setAttribute('onclick', 'showSearchFromList()'); searchBtn.style.display = ''; }
  }

  currentListDate = dateKey || null;
  updateBottomNav('list');
  renderList();
}

function showCalendarFromList() {
  showCalendar();
}

function showSearchFromList() {
  showSearchView('all');
}

function showSearchFromFav() {
  showSearchView('fav');
}

// ---- Navigation ----

function hideAllPages() {
  var homePage = document.querySelector('.home-page');
  var listPage = document.getElementById('listPage');
  var calendarPage = document.getElementById('calendarPage');
  var recordPage = document.getElementById('recordPage');
  var siriPage = document.getElementById('siriPage');
  var detailPage = document.getElementById('detailPage');
  var searchPage = document.getElementById('searchPage');
  var privacyPage = document.getElementById('privacyPage');
  if (homePage) homePage.classList.add('hidden');
  if (listPage) listPage.classList.add('hidden');
  if (calendarPage) calendarPage.classList.add('hidden');
  if (recordPage) recordPage.classList.add('hidden');
  if (siriPage) siriPage.classList.add('hidden');
  if (detailPage) detailPage.classList.add('hidden');
  if (searchPage) searchPage.classList.add('hidden');
  if (privacyPage) privacyPage.classList.add('hidden');
}

function showPrivacyView() {
  hideAllPages();
  var privacyPage = document.getElementById('privacyPage');
  if (privacyPage) privacyPage.classList.remove('hidden');
  updateBottomNav('privacy');
}

function showHomeView() {
  hideAllPages();
  var homePage = document.querySelector('.home-page');
  if (homePage) homePage.classList.remove('hidden');
  updateBottomNav('home');
}

// ---- Favorites list ----

function showFavList() {
  currentListDate = null;
  detailReturnSource = 'fav';
  showListViewInternal('收藏灵感', '_fav_');
}

// ---- Search page ----

var currentSearchQ = '';
var currentSearchSource = 'all'; // 'all' or 'fav'

function showSearchView(source) {
  currentSearchSource = source || 'all';
  hideAllPages();
  var searchPage = document.getElementById('searchPage');
  if (searchPage) searchPage.classList.remove('hidden');
  updateBottomNav('search');
  var input = document.getElementById('searchInput');
  if (input) {
    input.value = currentSearchQ;
    input.placeholder = currentSearchSource === 'fav' ? '搜索收藏记录' : '搜索全部记录';
    input.focus();
  }
  updateSearchUI();
}

function goBackFromSearch() {
  currentSearchQ = '';
  var input = document.getElementById('searchInput');
  if (input) input.value = '';
  if (currentSearchSource === 'fav') { showFavList(); }
  else { showAllList(); }
}

function onSearchInput() {
  var input = document.getElementById('searchInput');
  currentSearchQ = input ? input.value.trim() : '';
  updateSearchClearBtn();
  doSearch();
}

function clearSearchInput() {
  currentSearchQ = '';
  var input = document.getElementById('searchInput');
  if (input) { input.value = ''; input.focus(); }
  updateSearchClearBtn();
  updateSearchUI();
}

function updateSearchClearBtn() {
  var btn = document.getElementById('searchClear');
  if (btn) {
    if (currentSearchQ) { btn.classList.remove('hidden'); }
    else { btn.classList.add('hidden'); }
  }
}

function doSearch() {
  updateSearchClearBtn();
  updateSearchUI();
}

function updateSearchUI() {
  var allRecords = InspirationStore.getAll();
  var pool = currentSearchSource === 'fav' ? allRecords.filter(function(r) { return r.favorite; }) : allRecords;
  var emptyAll = document.getElementById('searchEmptyAll');
  var recentDiv = document.getElementById('searchRecent');
  var noResult = document.getElementById('searchEmptyNoResult');
  var resultsDiv = document.getElementById('searchResults');

  if (!emptyAll || !recentDiv || !noResult || !resultsDiv) return;

  emptyAll.classList.add('hidden');
  recentDiv.classList.add('hidden');
  noResult.classList.add('hidden');
  resultsDiv.classList.add('hidden');
  resultsDiv.innerHTML = '';

  if (pool.length === 0) {
    emptyAll.classList.remove('hidden');
    if (currentSearchSource === 'fav') {
      document.querySelector('#searchEmptyAll .empty-title').textContent = '还没有收藏';
      document.querySelector('#searchEmptyAll .empty-desc').textContent = '在详情页点击星标，把重要想法收藏起来';
    } else {
      document.querySelector('#searchEmptyAll .empty-title').textContent = '还没有灵感';
      document.querySelector('#searchEmptyAll .empty-desc').textContent = '先记录一句想法吧';
    }
    return;
  }

  if (currentSearchQ) {
    var results = searchRecords(pool, currentSearchQ);
    results.sort(function (a, b) { return b.createdAt.localeCompare(a.createdAt); });
    if (results.length === 0) {
      noResult.classList.remove('hidden');
      if (currentSearchSource === 'fav') {
        document.querySelector('#searchEmptyNoResult .empty-title').textContent = '没有找到相关收藏';
      } else {
        document.querySelector('#searchEmptyNoResult .empty-title').textContent = '没有找到相关灵感';
      }
    } else {
      resultsDiv.classList.remove('hidden');
      resultsDiv.innerHTML = renderCardList(results);
    }
  } else {
    var recent = pool.slice(0, 10);
    recentDiv.classList.remove('hidden');
    var recentTitle = document.querySelector('#searchRecent .search-recent-title');
    if (recentTitle) recentTitle.textContent = currentSearchSource === 'fav' ? '最近收藏' : '最近灵感';
    document.getElementById('searchRecentList').innerHTML = renderCardList(recent);
  }
}

function searchRecords(records, q) {
  var ql = q.toLowerCase();
  return records.filter(function (r) {
    if ((r.title || '').toLowerCase().indexOf(ql) !== -1) return true;
    if ((r.rawContent || '').toLowerCase().indexOf(ql) !== -1) return true;
    if ((r.summary || '').toLowerCase().indexOf(ql) !== -1) return true;
    if ((r.category || '').toLowerCase().indexOf(ql) !== -1) return true;
    if ((r.analysis || '').toLowerCase().indexOf(ql) !== -1) return true;
    if (r.tags && r.tags.length > 0) {
      if (r.tags.join(' ').toLowerCase().indexOf(ql) !== -1) return true;
    }
    return false;
  });
}

function renderCardList(records) {
  var html = '';
  for (var i = 0; i < records.length; i++) {
    var r = records[i];
    var preview = truncatePreview(r.rawContent, 80);
    var favMark = r.favorite ? '<span class="card-fav-star">★</span>' : '';
    var tagsHtml = '';
    if (r.tags && r.tags.length > 0) {
      tagsHtml = '<div class="card-tags">';
      for (var t = 0; t < Math.min(r.tags.length, 3); t++) {
        tagsHtml += '<span class="card-tag">' + escapeHtml(r.tags[t]) + '</span>';
      }
      tagsHtml += '</div>';
    }
    html +=
      '<div class="inspiration-card" data-id="' + r.id + '" onclick="goDetailFromSearch(\'' + r.id + '\')">' +
        '<div class="card-title">' + escapeHtml(r.title) + favMark + '</div>' +
        '<div class="card-preview">' + escapeHtml(preview) + '</div>' +
        tagsHtml +
        '<div class="card-meta">' +
          '<span class="card-status status-' + r.status + '">' + getStatusLabel(r.status) + '</span>' +
          '<span class="card-category">' + escapeHtml(getCategoryLabel(r.category)) + '</span>' +
          '<span class="card-date">' + formatDate(r.createdAt) + '</span>' +
        '</div>' +
      '</div>';
  }
  return html;
}

function goDetailFromSearch(id) {
  detailReturnSource = 'search';
  showDetailView(id);
}

// ---- Favorite toggle ----

function toggleFavorite() {
  if (!currentDetailRecord) return;
  var newVal = InspirationStore.toggleFavorite(currentDetailRecord.id);
  currentDetailRecord.favorite = newVal;
  var btnFav = document.getElementById('btnFav');
  if (btnFav) {
    if (newVal) { btnFav.classList.add('favorited'); }
    else { btnFav.classList.remove('favorited'); }
  }
  showToast(newVal ? '已收藏' : '已取消收藏');
}

function showListView() {
  showAllList();
}

function showRecordView() {
  hideAllPages();
  var recordPage = document.getElementById('recordPage');
  if (recordPage) recordPage.classList.remove('hidden');
  updateBottomNav('record');
  var textarea = document.getElementById('recordTextarea');
  if (textarea) {
    textarea.value = '';
    textarea.focus();
  }
  updateSaveButton();
}

function showSiriView() {
  hideAllPages();
  var siriPage = document.getElementById('siriPage');
  if (siriPage) siriPage.classList.remove('hidden');
  updateBottomNav('siri');
  var textarea = document.getElementById('siriTextarea');
  if (textarea) {
    textarea.value = '';
    textarea.focus();
  }
  updateSiriSaveButton();
}

function showDetailView(id) {
  hideAllPages();
  var detailPage = document.getElementById('detailPage');
  if (detailPage) detailPage.classList.remove('hidden');
  updateBottomNav('detail');
  renderDetail(id);
}

function goBackFromDetail() {
  if (detailReturnSource === 'search') {
    showSearchView();
  } else if (detailReturnSource === 'fav') {
    showFavList();
  } else if (detailReturnSource === 'calendar-day' && currentListDate) {
    showDayList(currentListDate);
  } else {
    showAllList();
  }
}

// ---- Text record ----

function onRecordInput() {
  updateSaveButton();
}

function updateSaveButton() {
  var textarea = document.getElementById('recordTextarea');
  var btnSave = document.getElementById('btnSave');
  if (!textarea || !btnSave) return;
  var content = textarea.value.trim();
  btnSave.disabled = content.length === 0;
}

function onSaveRecord() {
  var textarea = document.getElementById('recordTextarea');
  if (!textarea) return;

  var content = textarea.value.trim();
  if (content.length === 0) {
    showToast('请输入灵感内容后再保存');
    return;
  }

  var record = InspirationStore.create(content);
  showToast('已保存，正在分析');
  showDayListAfterSave();

  AIAnalysisService.analyze(record.id, function () {
    renderList();
  });
}

// ---- Siri simulation (stage 10) ----

var SIRI_PREFIXES = ['记录灵感', '保存想法', '今日记录', '记一下', '帮我记录'];

/**
 * Parse a Siri command string.
 * Returns { prefix: string|null, content: string }
 */
function parseSiriCommand(input) {
  var trimmed = input.trim();
  if (!trimmed) return { prefix: null, content: '' };

  for (var i = 0; i < SIRI_PREFIXES.length; i++) {
    var prefix = SIRI_PREFIXES[i];
    if (trimmed.indexOf(prefix) === 0) {
      // Remove prefix and any separator chars: , ，: ： space
      var rest = trimmed.slice(prefix.length);
      var cleaned = rest.replace(/^[\s,，:：]+/, '').trim();
      return { prefix: prefix, content: cleaned };
    }
  }

  return { prefix: null, content: trimmed };
}

function onSiriInput() {
  updateSiriSaveButton();
}

function updateSiriSaveButton() {
  var textarea = document.getElementById('siriTextarea');
  var btnSave = document.getElementById('btnSiriSave');
  if (!textarea || !btnSave) return;
  btnSave.disabled = textarea.value.trim().length === 0;
}

function onSiriSave() {
  var textarea = document.getElementById('siriTextarea');
  if (!textarea) return;

  var input = textarea.value.trim();
  if (input.length === 0) {
    showToast('请输入记录内容后再保存');
    return;
  }

  var parsed = parseSiriCommand(input);

  if (parsed.content.length === 0) {
    showToast('未识别到灵感正文，请重新输入');
    return;
  }

  var record = InspirationStore.create(parsed.content);

  if (parsed.prefix) {
    showToast('已保存，正在分析');
  } else {
    showToast('未识别到固定口令，已按完整内容保存');
  }

  showDayListAfterSave();
  AIAnalysisService.analyze(record.id, function () {
    renderList();
  });
}

function showDayListAfterSave() {
  var today = new Date();
  var key = formatDateKey(today);
  showDayList(key);
}

// ---- List rendering ----

var STATUS_LABELS = {
  pending: '待处理',
  analyzing: '分析中',
  completed: '已完成',
  failed: '失败'
};

function formatDate(isoString) {
  var d = new Date(isoString);
  var now = new Date();
  var month = d.getMonth() + 1;
  var day = d.getDate();
  var hours = d.getHours();
  var minutes = d.getMinutes();
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };

  var timeStr = pad(hours) + ':' + pad(minutes);

  // Same day: show "今天 HH:MM"
  if (d.toDateString() === now.toDateString()) {
    return '今天 ' + timeStr;
  }

  // Yesterday: show "昨天 HH:MM"
  var yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) {
    return '昨天 ' + timeStr;
  }

  // This year: "M月D日 HH:MM"
  if (d.getFullYear() === now.getFullYear()) {
    return month + '月' + day + '日 ' + timeStr;
  }

  // Different year: "YYYY年M月D日"
  return d.getFullYear() + '年' + month + '月' + day + '日';
}

function getStatusLabel(status) {
  return STATUS_LABELS[status] || status;
}

function getCategoryLabel(category) {
  return category || '未分类';
}

function truncatePreview(text, maxLen) {
  maxLen = maxLen || 80;
  var cleaned = text.replace(/\n/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen) + '...';
}

// ---- Filter drag-to-scroll (stage 12) ----

(function () {
  var rows = document.querySelectorAll('.filter-row');
  for (var i = 0; i < rows.length; i++) {
    enableDragScroll(rows[i]);
  }
})();

function enableDragScroll(el) {
  var isDown = false;
  var startX = 0;
  var scrollLeft = 0;

  el.addEventListener('mousedown', function (e) {
    isDown = true;
    startX = e.pageX - el.offsetLeft;
    scrollLeft = el.scrollLeft;
  });

  el.addEventListener('mouseleave', function () {
    isDown = false;
  });

  el.addEventListener('mouseup', function () {
    isDown = false;
  });

  el.addEventListener('mousemove', function (e) {
    if (!isDown) return;
    e.preventDefault();
    var x = e.pageX - el.offsetLeft;
    el.scrollLeft = scrollLeft - (x - startX);
  });
}

// ---- Filter state (stage 12) ----

var currentCategoryFilter = '全部';
var currentStatusFilter = '全部';

function setCategoryFilter(value) {
  currentCategoryFilter = value;
  updateFilterChips();
  renderList();
}

function setStatusFilter(value) {
  currentStatusFilter = value;
  updateFilterChips();
  renderList();
}

function updateFilterChips() {
  var chips = document.querySelectorAll('.filter-chip');
  for (var i = 0; i < chips.length; i++) {
    var chip = chips[i];
    var cat = chip.getAttribute('data-category');
    var st = chip.getAttribute('data-status');
    if (cat !== null) {
      chip.classList.toggle('active', cat === currentCategoryFilter);
    }
    if (st !== null) {
      chip.classList.toggle('active', st === currentStatusFilter);
    }
  }
}

function getFilteredRecords() {
  var records = InspirationStore.getAll();
  return records.filter(function (r) {
    // Favorite filter (special key _fav_)
    if (currentListDate === '_fav_') {
      if (!r.favorite) return false;
    }
    // Date filter (calendar day)
    if (currentListDate && currentListDate !== '_fav_') {
      var d = parseRecordDate(r.createdAt);
      if (!d || formatDateKey(d) !== currentListDate) return false;
    }
    if (currentCategoryFilter !== '全部') {
      var cat = r.category || '未分类';
      if (cat !== currentCategoryFilter) return false;
    }
    if (currentStatusFilter !== '全部') {
      if (r.status !== currentStatusFilter) return false;
    }
    return true;
  });
}

function renderList() {
  var allRecords = InspirationStore.getAll();
  var records = getFilteredRecords();
  var emptyState = document.getElementById('emptyState');
  var cardList = document.getElementById('cardList');
  var listCount = document.getElementById('listCount');

  if (!emptyState || !cardList || !listCount) return;

  var filteredCount = records.length;
  var totalCount = allRecords.length;

  if (currentListDate === '_fav_') {
    listCount.textContent = filteredCount + ' 条收藏';
  } else if (currentCategoryFilter === '全部' && currentStatusFilter === '全部') {
    listCount.textContent = totalCount + ' 条灵感';
  } else {
    listCount.textContent = filteredCount + ' / ' + totalCount + ' 条';
  }

  if (filteredCount === 0) {
    emptyState.style.display = 'flex';
    cardList.innerHTML = '';
    if (currentListDate === '_fav_') {
      document.querySelector('#emptyState .empty-title').textContent = '还没有收藏灵感';
      document.querySelector('#emptyState .empty-desc').textContent = '在详情页点击星标，把重要想法收藏起来';
    } else {
      document.querySelector('#emptyState .empty-title').textContent = '还没有灵感';
      document.querySelector('#emptyState .empty-desc').textContent = '先记录一句想法吧';
    }
    return;
  }

  emptyState.style.display = 'none';

  var html = '';
  for (var i = 0; i < records.length; i++) {
    var r = records[i];
    var preview = truncatePreview(r.rawContent, 80);

    // Tags: show up to 3
    var tagsHtml = '';
    if (r.tags && r.tags.length > 0) {
      tagsHtml = '<div class="card-tags">';
      var maxTags = Math.min(r.tags.length, 3);
      for (var t = 0; t < maxTags; t++) {
        tagsHtml += '<span class="card-tag">' + escapeHtml(r.tags[t]) + '</span>';
      }
      tagsHtml += '</div>';
    }

    var favMark = r.favorite ? '<span class="card-fav-star">★</span>' : '';
    html +=
      '<div class="inspiration-card" data-id="' + r.id + '" onclick="onCardClick(\'' + r.id + '\')">' +
        '<div class="card-title">' + escapeHtml(r.title) + favMark + '</div>' +
        '<div class="card-preview">' + escapeHtml(preview) + '</div>' +
        tagsHtml +
        '<div class="card-meta">' +
          '<span class="card-status status-' + r.status + '">' + getStatusLabel(r.status) + '</span>' +
          '<span class="card-category">' + escapeHtml(getCategoryLabel(r.category)) + '</span>' +
          '<span class="card-date">' + formatDate(r.createdAt) + '</span>' +
        '</div>' +
      '</div>';
  }
  cardList.innerHTML = html;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function onCardClick(id) {
  showDetailView(id);
}

// ---- Detail rendering ----

var currentDetailRecord = null;

function renderDetail(id) {
  var notFound = document.getElementById('detailNotFound');
  var loaded = document.getElementById('detailLoaded');
  var btnCopyAll = document.getElementById('btnCopyAll');
  if (!notFound || !loaded) return;

  var record = InspirationStore.getById(id);
  if (!record) {
    currentDetailRecord = null;
    loaded.style.display = 'none';
    notFound.style.display = 'flex';
    if (btnCopyAll) btnCopyAll.style.display = 'none';
    return;
  }

  currentDetailRecord = record;
  notFound.style.display = 'none';
  loaded.style.display = 'block';
  if (btnCopyAll) btnCopyAll.style.display = 'inline-flex';

  // Favorite button state
  var btnFav = document.getElementById('btnFav');
  if (btnFav) {
    if (record.favorite) { btnFav.classList.add('favorited'); }
    else { btnFav.classList.remove('favorited'); }
  }

  // Meta: status + category + date
  var metaHtml =
    '<span class="card-status status-' + record.status + '">' + getStatusLabel(record.status) + '</span>' +
    '<span class="card-category">' + escapeHtml(getCategoryLabel(record.category)) + '</span>' +
    '<span class="detail-date">' + formatDate(record.createdAt) + '</span>';
  document.getElementById('detailMeta').innerHTML = metaHtml;

  // Title
  document.getElementById('detailItemTitle').textContent = record.title;

  // Tags
  var tagsEl = document.getElementById('detailTags');
  if (record.tags && record.tags.length > 0) {
    var tagsHtml = '';
    for (var i = 0; i < record.tags.length; i++) {
      tagsHtml += '<span class="detail-tag">' + escapeHtml(record.tags[i]) + '</span>';
    }
    tagsEl.innerHTML = tagsHtml;
  } else {
    tagsEl.innerHTML = '<span class="detail-tag-placeholder">暂无标签</span>';
  }

  // Raw content
  document.getElementById('detailRawContent').textContent = record.rawContent || '';

  // Summary
  var summaryEl = document.getElementById('detailSummary');
  if (record.status === 'analyzing') {
    summaryEl.textContent = 'AI 正在整理中……';
    summaryEl.classList.add('detail-module-placeholder');
  } else if (record.summary) {
    summaryEl.textContent = record.summary;
    summaryEl.classList.remove('detail-module-placeholder');
  } else {
    summaryEl.textContent = '暂未生成摘要';
    summaryEl.classList.add('detail-module-placeholder');
  }

  // Analysis
  var analysisEl = document.getElementById('detailAnalysis');
  var errorDiv = document.getElementById('detailError');
  var errorText = document.getElementById('detailErrorText');

  if (record.status === 'analyzing') {
    analysisEl.textContent = 'AI 正在整理中……';
    analysisEl.classList.add('detail-module-placeholder');
    if (errorDiv) errorDiv.style.display = 'none';
  } else if (record.status === 'failed') {
    analysisEl.textContent = record.analysis || '分析失败，未返回具体错误信息';
    analysisEl.classList.add('detail-module-placeholder');
    if (errorDiv) errorDiv.style.display = 'block';
    if (errorText) errorText.textContent = record.analysis || '未知错误';
  } else if (record.analysis) {
    analysisEl.innerHTML = renderMarkdown(record.analysis);
    analysisEl.classList.remove('detail-module-placeholder');
    if (errorDiv) errorDiv.style.display = 'none';
  } else {
    analysisEl.textContent = '暂未生成分析';
    analysisEl.classList.add('detail-module-placeholder');
    if (errorDiv) errorDiv.style.display = 'none';
  }
}

// ---- Re-analysis ----

function retryAnalysis() {
  if (!currentDetailRecord) return;
  var recordId = currentDetailRecord.id;
  showToast('正在重新分析');
  AIAnalysisService.analyze(recordId, function () {
    renderDetail(recordId);
    renderList();
  });
}

// ---- Markdown rendering (stage 11) ----

function renderMarkdown(md) {
  if (!md) return '';

  // Escape HTML first (we'll selectively unescape safe tags later)
  var html = escapeHtml(md);

  // Bold: **text**
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Split into blocks by double newlines
  var blocks = html.split(/\n\n+/);
  var result = [];

  for (var i = 0; i < blocks.length; i++) {
    var block = blocks[i].trim();
    if (!block) continue;

    var lines = block.split('\n');
    var firstLine = lines[0];

    // ## Heading
    if (/^##\s/.test(firstLine)) {
      var headingText = firstLine.replace(/^##\s+/, '');
      result.push('<h3 class="md-h2">' + headingText + '</h3>');
      // Add remaining lines as paragraph if any
      if (lines.length > 1) {
        result.push('<p>' + lines.slice(1).join('\n') + '</p>');
      }
      continue;
    }

    // Numbered list (1. item / 2. item)
    if (/^\d+\.\s/.test(firstLine)) {
      var listItems = [];
      for (var j = 0; j < lines.length; j++) {
        var line = lines[j].trim();
        if (/^\d+\.\s/.test(line)) {
          listItems.push('<li>' + line.replace(/^\d+\.\s+/, '') + '</li>');
        } else if (line) {
          // Continuation of last item
          var lastIdx = listItems.length - 1;
          if (lastIdx >= 0) {
            listItems[lastIdx] = listItems[lastIdx].replace('</li>', '\n' + line + '</li>');
          }
        }
      }
      result.push('<ol class="md-ol">' + listItems.join('') + '</ol>');
      continue;
    }

    // Regular paragraph
    result.push('<p>' + block + '</p>');
  }

  return result.join('\n');
}

// ---- Clipboard ----

function copyToClipboard(text) {
  // Use execCommand as primary — it works synchronously and guarantees toast displays.
  // Also try the modern clipboard API as enhancement (best-effort).
  var textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.top = '-9999px';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  var shown = false;
  try {
    document.execCommand('copy');
    showToast('已复制');
    shown = true;
  } catch (e) {
    // execCommand failed, try modern API
  }
  document.body.removeChild(textarea);

  // If execCommand didn't work, try the modern clipboard API as fallback
  if (!shown && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      showToast('已复制');
    }).catch(function () {
      showToast('复制失败，请重试');
    });
  } else if (!shown) {
    showToast('复制失败，请重试');
  }
}

function copyModule(type) {
  if (!currentDetailRecord) return;
  var text = '';
  if (type === 'rawContent') {
    text = currentDetailRecord.rawContent || '';
  } else if (type === 'summary') {
    text = currentDetailRecord.summary || '暂未生成摘要';
  } else if (type === 'analysis') {
    text = currentDetailRecord.analysis || '暂未生成分析';
  }
  copyToClipboard(text);
}

function copyAll() {
  if (!currentDetailRecord) return;
  var r = currentDetailRecord;
  var tagsText = (r.tags && r.tags.length > 0) ? r.tags.join('、') : '暂无标签';
  var summaryText = r.summary || '暂未生成摘要';
  var analysisText = r.analysis || '暂未生成分析';

  var md = [
    '# ' + r.title,
    '',
    '创建时间：' + formatDate(r.createdAt),
    '状态：' + getStatusLabel(r.status),
    '分类：' + getCategoryLabel(r.category),
    '标签：' + tagsText,
    '',
    '## 原始灵感',
    '',
    r.rawContent || '',
    '',
    '## AI 摘要',
    '',
    summaryText,
    '',
    '## AI 分析',
    '',
    analysisText
  ].join('\n');

  copyToClipboard(md);
}

// ---- Startup: recover stuck analyzing records ----
(function () {
  if (typeof AIAnalysisService !== 'undefined' && AIAnalysisService.recoverAnalyzingRecords) {
    AIAnalysisService.recoverAnalyzingRecords();
  }
})();
