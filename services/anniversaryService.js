async function fetchAnniversaries() {
  try {
    const data = await StorageUtil.get(['anniversaries']);
    return data.anniversaries || [];
  } catch (error) {
    console.error('Error fetching anniversaries:', error);
    return [];
  }
}

async function saveAnniversaries(anniversaries) {
  try {
    await StorageUtil.set({ anniversaries });
  } catch (error) {
    console.error('Error saving anniversaries:', error);
  }
}

function getTodayAnniversaries(anniversaries) {
    const today = new Date();
    return anniversaries.filter(anniversary => {
      const anniversaryDate = new Date(anniversary.date);
      return today.getMonth() === anniversaryDate.getMonth() && today.getDate() === anniversaryDate.getDate();
    });
}

// Expose functions to be used by other scripts
if (typeof window !== 'undefined') {
  window.fetchAnniversaries = fetchAnniversaries;
  window.saveAnniversaries = saveAnniversaries;
  window.getTodayAnniversaries = getTodayAnniversaries;
} else if (typeof self !== 'undefined') {
  self.fetchAnniversaries = fetchAnniversaries;
  self.saveAnniversaries = saveAnniversaries;
  self.getTodayAnniversaries = getTodayAnniversaries;
}
