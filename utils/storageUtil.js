// src/utils/storageUtil.js

const StorageUtil = {
  get: async (keys) => {
    return new Promise((resolve) => {
      chrome.storage.sync.get(keys, resolve);
    });
  },

  set: async (items) => {
    return new Promise((resolve) => {
      chrome.storage.sync.set(items, resolve);
    });
  },

  remove: async (keys) => {
    return new Promise((resolve) => {
      chrome.storage.sync.remove(keys, resolve);
    });
  }
};

if (typeof window !== 'undefined') {
  window.StorageUtil = StorageUtil;
} else if (typeof self !== 'undefined') {
  self.StorageUtil = StorageUtil;
}
