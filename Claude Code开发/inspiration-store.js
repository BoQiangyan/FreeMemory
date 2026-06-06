/**
 * FreeMemory — Inspiration data model and localStorage store
 * Stage 2: Data model and local persistence
 *
 * All data management logic lives here, separate from UI code.
 */

var InspirationStore = (function () {
  'use strict';

  var STORAGE_KEY = 'freememory_inspirations';

  // ---- Private helpers ----

  function generateId() {
    return 'ins_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function now() {
    return new Date().toISOString();
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function save(records) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (e) {
      console.error('[FreeMemory] Failed to save to localStorage:', e);
    }
  }

  // ---- Public API ----

  /**
   * Create a new inspiration record.
   * @param {string} rawContent - The raw inspiration text.
   * @param {Object} [opts] - Optional overrides.
   * @returns {Object} The created record.
   */
  function create(rawContent, opts) {
    opts = opts || {};
    var record = {
      id: opts.id || generateId(),
      title: opts.title || rawContent.slice(0, 20).replace(/\n/g, ' ').trim() || '未命名灵感',
      rawContent: rawContent,
      summary: opts.summary || '',
      category: opts.category || '',
      tags: opts.tags || [],
      analysis: opts.analysis || '',
      favorite: opts.favorite !== undefined ? opts.favorite : false,
      status: opts.status || 'pending',
      createdAt: opts.createdAt || now(),
      updatedAt: opts.updatedAt || now()
    };
    var records = load();
    records.unshift(record);
    save(records);
    return record;
  }

  /**
   * Get all inspiration records, newest first.
   * @returns {Array}
   */
  function getAll() {
    return load();
  }

  /**
   * Get a single inspiration by id.
   * @param {string} id
   * @returns {Object|undefined}
   */
  function getById(id) {
    var records = load();
    for (var i = 0; i < records.length; i++) {
      if (records[i].id === id) return records[i];
    }
    return undefined;
  }

  /**
   * Update fields of an existing inspiration.
   * @param {string} id
   * @param {Object} fields - Key/value pairs to merge.
   * @returns {Object|undefined} The updated record, or undefined if not found.
   */
  function update(id, fields) {
    var records = load();
    for (var i = 0; i < records.length; i++) {
      if (records[i].id === id) {
        Object.keys(fields).forEach(function (key) {
          records[i][key] = fields[key];
        });
        records[i].updatedAt = now();
        save(records);
        return records[i];
      }
    }
    return undefined;
  }

  /**
   * Delete an inspiration by id.
   * @param {string} id
   * @returns {boolean} true if deleted, false if not found.
   */
  function remove(id) {
    var records = load();
    for (var i = 0; i < records.length; i++) {
      if (records[i].id === id) {
        records.splice(i, 1);
        save(records);
        return true;
      }
    }
    return false;
  }

  /**
   * Delete all inspiration records.
   */
  function clearAll() {
    save([]);
  }

  /**
   * Get the total count of stored inspirations.
   * @returns {number}
   */
  function count() {
    return load().length;
  }

  /**
   * Toggle favorite status. Returns the new favorite value.
   * Records without a favorite field default to false.
   */
  function toggleFavorite(id) {
    var records = load();
    for (var i = 0; i < records.length; i++) {
      if (records[i].id === id) {
        var current = records[i].favorite === true;
        records[i].favorite = !current;
        records[i].updatedAt = now();
        save(records);
        return !current;
      }
    }
    return false;
  }

  // ---- Public API surface ----
  return {
    create: create,
    getAll: getAll,
    getById: getById,
    update: update,
    remove: remove,
    clearAll: clearAll,
    count: count,
    toggleFavorite: toggleFavorite
  };
})();

// ---- Dev helpers (exposed on window for console testing) ----
var __FM = (function () {
  function createInspiration(rawContent) {
    var r = InspirationStore.create(rawContent);
    console.log('[FreeMemory] Created:', r);
    return r;
  }

  function listInspirations() {
    var all = InspirationStore.getAll();
    console.log('[FreeMemory] Total ' + all.length + ' record(s):');
    all.forEach(function (r, i) {
      console.log('  [' + i + '] ' + r.id + ' | ' + r.status + ' | ' + r.title);
    });
    return all;
  }

  function getInspiration(id) {
    var r = InspirationStore.getById(id);
    if (r) {
      console.log('[FreeMemory] Found:', r);
    } else {
      console.log('[FreeMemory] Not found: ' + id);
    }
    return r;
  }

  function updateInspiration(id, fields) {
    var r = InspirationStore.update(id, fields);
    if (r) {
      console.log('[FreeMemory] Updated:', r);
    } else {
      console.log('[FreeMemory] Not found: ' + id);
    }
    return r;
  }

  function deleteInspiration(id) {
    var ok = InspirationStore.remove(id);
    console.log('[FreeMemory] ' + (ok ? 'Deleted: ' + id : 'Not found: ' + id));
    return ok;
  }

  function clearAll() {
    InspirationStore.clearAll();
    console.log('[FreeMemory] All records cleared.');
  }

  return {
    createInspiration: createInspiration,
    listInspirations: listInspirations,
    getInspiration: getInspiration,
    updateInspiration: updateInspiration,
    deleteInspiration: deleteInspiration,
    clearAll: clearAll
  };
})();
