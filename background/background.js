importScripts('../utils/storageUtil.js');
importScripts('../services/notificationService.js');
importScripts('../services/quoteService.js');
importScripts('../services/birthdayService.js');
importScripts('../services/anniversaryService.js');

let creating;
async function setupOffscreenDocument() {
  const offscreenUrl = chrome.runtime.getURL('background/offscreen.html');
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [offscreenUrl]
  });
  if (existingContexts.length > 0) return;

  if (creating) {
    await creating;
  } else {
    creating = chrome.offscreen.createDocument({
      url: 'background/offscreen.html',
      reasons: ['AUDIO_PLAYBACK'],
      justification: 'To play break and quote reminder sounds'
    });
    await creating;
    creating = null;
  }
}

async function playAudio(filename) {
  try {
    await setupOffscreenDocument();
    chrome.runtime.sendMessage({
      action: 'playSound',
      filename: filename
    });
  } catch (e) {
    console.error('Failed to play audio offscreen', e);
  }
}

async function checkDailyEvents() {
  const data = await StorageUtil.get(['notifications', 'remindersPaused']);
  if (data.remindersPaused) return;
  const notifications = data.notifications || ['breaks', 'quotes', 'birthdays', 'anniversaries'];
  
  if (notifications.includes('birthdays')) {
    const birthdays = await fetchBirthdays();
    const todayBirthdays = getTodayBirthdays(birthdays);
    todayBirthdays.forEach(birthday => {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: '../assets/images/icons/icons64.png',
        title: 'Happy Birthday!',
        message: `Wishing ${birthday.name} a fantastic birthday!`,
        priority: 1
      });
    });
  }

  if (notifications.includes('anniversaries')) {
    const anniversaries = await fetchAnniversaries();
    const todayAnniversaries = getTodayAnniversaries(anniversaries);
    todayAnniversaries.forEach(anniversary => {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: '../assets/images/icons/icons64.png',
        title: 'Happy Anniversary!',
        message: `Wishing ${anniversary.name} a wonderful anniversary!`,
        priority: 1
      });
    });
  }
}

async function setAlarms() {
  const data = await StorageUtil.get(['breakInterval', 'quoteInterval', 'notifications']);
  console.log('Loaded alarm data:', data);
  const breakInterval = parseInt(data.breakInterval) || 60;
  const quoteInterval = parseInt(data.quoteInterval) || 60;
  let notifications = data.notifications;
  if (!Array.isArray(notifications)) {
    notifications = ['breaks', 'quotes', 'birthdays', 'anniversaries'];
  }

  chrome.alarms.clearAll(async () => {
    console.log('Cleared all existing alarms');

    if (notifications.includes('breaks')) {
      chrome.alarms.create('breaks', { periodInMinutes: breakInterval });
      console.log(`Set breakReminder alarm with interval: ${breakInterval} minutes`);
    }
    if (notifications.includes('quotes')) {
      chrome.alarms.create('quotes', { periodInMinutes: quoteInterval });
      console.log(`Set quoteReminder alarm with interval: ${quoteInterval} minutes`);
    }
    if (notifications.includes('birthdays') || notifications.includes('anniversaries')) {
      chrome.alarms.create('dailyCheck', { periodInMinutes: 1440 }); // Every 24h
      checkDailyEvents(); // Also check now
    }
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  console.log('Wellness Reminder Extension Installed');
  const data = await StorageUtil.get(['birthdays', 'anniversaries', 'quotes']);
  if (!data.birthdays) await StorageUtil.set({ birthdays: [] });
  if (!data.anniversaries) await StorageUtil.set({ anniversaries: [] });
  setAlarms();
});

chrome.runtime.onStartup.addListener(() => {
  console.log('Wellness Reminder Extension Started');
  setAlarms();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  console.log(`Alarm triggered: ${alarm.name}`);
  const data = await StorageUtil.get(['remindersPaused']);
  if (data.remindersPaused) {
    console.log('Reminders paused, skipping audio and notification.');
    return;
  }

  if (alarm.name === 'breaks') {
    playAudio('breakReminder.wav');
    notificationService.showBreakNotification();
  }

  if (alarm.name === 'quotes') {
    playAudio('breakReminder.wav');
    const quote = await getRandomQuote();
    chrome.notifications.create({
      type: 'basic',
      iconUrl: '../assets/images/icons/icons64.png',
      title: 'Cheer up!',
      message: quote,
      priority: 1
    });
  }

  if (alarm.name === 'dailyCheck') {
    checkDailyEvents();
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'updateReminders') {
    console.log('Updating reminders');
    setAlarms();
  }
});
