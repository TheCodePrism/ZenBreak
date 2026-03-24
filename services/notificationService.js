// src/services/notificationService.js

const BREAK_REMINDER_ALARM_NAME = 'breakReminder';

function createBreakReminder(intervalInMinutes) {
  chrome.alarms.create(BREAK_REMINDER_ALARM_NAME, {
    delayInMinutes: intervalInMinutes,
    periodInMinutes: intervalInMinutes
  });
}

function clearBreakReminder() {
  chrome.alarms.clear(BREAK_REMINDER_ALARM_NAME);
}

function showBreakNotification() {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: '../assets/images/icons/icons64.png',
    title: 'Time for a Break!',
    message: 'Take a short break to stay healthy and productive.',
    buttons: [
      { title: 'Snooze' },
      { title: 'Dismiss' }
    ],
    priority: 2
  });
}

chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
  if (buttonIndex === 0) {
    chrome.alarms.create(BREAK_REMINDER_ALARM_NAME, { delayInMinutes: 1 });
  } else {
    chrome.notifications.clear(notificationId);
  }
});

self.notificationService = { createBreakReminder, clearBreakReminder, showBreakNotification };
