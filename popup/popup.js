document.addEventListener('DOMContentLoaded', function() {
  StorageUtil.get(['breakInterval', 'quoteInterval', 'notifications', 'remindersPaused']).then(async function(data) {
    const notifications = data.notifications || [];
    const remindersPaused = data.remindersPaused || false;

    if (remindersPaused) {
      document.getElementById('stopButton').classList.add('hidden');
      document.getElementById('startButton').classList.remove('hidden');
    } else {
      document.getElementById('stopButton').classList.remove('hidden');
      document.getElementById('startButton').classList.add('hidden');
    }

    if (notifications.includes('breaks')) {
      document.getElementById('interval-container').classList.remove('hidden');
      document.getElementById('interval').innerText = data.breakInterval || 60; // Default to 60 minutes
    }

    if (notifications.includes('quotes')) {
      document.getElementById('quote-interval-container').classList.remove('hidden');
      document.getElementById('quote').classList.remove('hidden');
      document.getElementById('quote-interval').innerText = data.quoteInterval || 60; // Default to 60 minutes

      if (typeof getRandomQuote === 'function') {
        try {
          const quote = await getRandomQuote();
          document.getElementById('quote').classList.remove('hidden');
          document.getElementById('quote').innerText = quote;
        } catch (error) {
          console.error('Error getting random quote:', error);
        }
      } else {
        console.error('getRandomQuote is not defined');
      }
    }

    const today = new Date();

    if (notifications.includes('birthdays')) {
      const birthdays = await fetchBirthdays();
      const todayBirthdays = getTodayBirthdays(birthdays);
      todayBirthdays.forEach(birthday => {
        const birthdayContainer = document.getElementById('birthday-container');
        birthdayContainer.classList.remove('hidden');
        const birthdayList = document.getElementById('birthday-list');
        const birthdayItem = document.createElement('div');
        birthdayItem.className = 'birthday-item';
        birthdayItem.innerHTML = `
          <img src="${birthday.photo || ''}" alt="Photo of ${birthday.name}">
          <p>Birthday wishes ${birthday.name}!</p>
        `;
        birthdayList.appendChild(birthdayItem);
      });
    }

    if (notifications.includes('anniversaries')) {
      const anniversaries = await fetchAnniversaries();
      const todayAnniversaries = getTodayAnniversaries(anniversaries);
      todayAnniversaries.forEach(anniversary => {
        const anniversaryDate = new Date(anniversary.date);
        const anniversaryContainer = document.getElementById('anniversary-container');
        anniversaryContainer.classList.remove('hidden');
        const anniversaryList = document.getElementById('anniversary-list');
        const anniversaryItem = document.createElement('div');
        anniversaryItem.className = 'anniversary-item';
        const years = today.getFullYear() - anniversaryDate.getFullYear();
        anniversaryItem.innerHTML = `
          <img src="${anniversary.photo || ''}" alt="Photo of ${anniversary.name}">
          <p>Happy ${years}th Anniversary, ${anniversary.name}!</p>
        `;
        anniversaryList.appendChild(anniversaryItem);
      });
    }

    document.getElementById('notifications').innerText = notifications.join(', ');
  });

  document.getElementById('stopButton').addEventListener('click', function() {
    StorageUtil.set({ remindersPaused: true }).then(function() {
      chrome.alarms.clearAll(function() {
        document.getElementById('stopButton').classList.add('hidden');
        document.getElementById('startButton').classList.remove('hidden');
      });
    });
  });

  document.getElementById('startButton').addEventListener('click', function() {
    StorageUtil.set({ remindersPaused: false }).then(function() {
      chrome.runtime.sendMessage({ action: 'updateReminders' });
      document.getElementById('stopButton').classList.remove('hidden');
      document.getElementById('startButton').classList.add('hidden');
    });
  });
});
