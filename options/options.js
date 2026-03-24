document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('settings-form');
  const breakIntervalInput = document.getElementById('breakInterval');
  const quoteIntervalInput = document.getElementById('quoteInterval');
  const birthdayNameInput = document.getElementById('birthdayName');
  const birthdayDateInput = document.getElementById('birthdayDate');
  const anniversaryNameInput = document.getElementById('anniversaryName');
  const anniversaryDateInput = document.getElementById('anniversaryDate');
  const addBirthdayButton = document.getElementById('addBirthdayButton');
  const addAnniversaryButton = document.getElementById('addAnniversaryButton');
  const birthdayList = document.getElementById('birthdayList');
  const anniversaryList = document.getElementById('anniversaryList');
  const notificationCheckboxes = document.querySelectorAll('input[name="notifications"]');
  const successMessage = document.getElementById('success-message');
  const tabButtons = document.querySelectorAll('.tab-button');
  const tabContents = document.querySelectorAll('.tab-content');
  const exportButton = document.getElementById('exportButton');
  const importButton = document.getElementById('importButton');
  const importFileInput = document.getElementById('importFile');

  // Tab functionality
  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const tabName = button.getAttribute('data-tab');
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));
      button.classList.add('active');
      document.getElementById(tabName).classList.add('active');
    });
  });

  function displayBirthdays(birthdays) {
    birthdayList.innerHTML = '';
    birthdays.forEach((birthday, index) => {
      const birthdayItem = document.createElement('div');
      birthdayItem.className = 'list-item';
      birthdayItem.innerHTML = `
              <span>${birthday.name} - ${formatDate(birthday.date)}</span>
              <button type="button" class="delete-btn" data-index="${index}">Delete</button>
          `;
      birthdayList.appendChild(birthdayItem);
    });
    addDeleteListeners(birthdayList, 'birthdays');
  }

  function displayAnniversaries(anniversaries) {
    anniversaryList.innerHTML = '';
    anniversaries.forEach((anniversary, index) => {
      const anniversaryItem = document.createElement('div');
      anniversaryItem.className = 'list-item';
      anniversaryItem.innerHTML = `
              <span>${anniversary.name} - ${formatDate(anniversary.date)}</span>
              <button type="button" class="delete-btn" data-index="${index}">Delete</button>
          `;
      anniversaryList.appendChild(anniversaryItem);
    });
    addDeleteListeners(anniversaryList, 'anniversaries');
  }

  function addDeleteListeners(list, type) {
    list.querySelectorAll('.delete-btn').forEach(button => {
      button.addEventListener('click', async () => {
        const index = parseInt(button.getAttribute('data-index'));
        const items = await fetchItems(type);
        items.splice(index, 1);
        await saveItems(type, items);
        if (type === 'birthdays') {
          displayBirthdays(items);
        } else {
          displayAnniversaries(items);
        }
      });
    });
  }

  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  }

  async function fetchItems(type) {
    const data = await StorageUtil.get([type]);
    return data[type] || [];
  }

  async function saveItems(type, items) {
    await StorageUtil.set({ [type]: items });
  }

  // Load saved settings
  StorageUtil.get(['breakInterval', 'quoteInterval', 'notifications', 'birthdays', 'anniversaries']).then(function (data) {
    breakIntervalInput.value = data.breakInterval || 60;
    quoteIntervalInput.value = data.quoteInterval || 60;

    let notifications = data.notifications || [];
    notifications.forEach(notification => {
      const checkbox = document.querySelector(`input[name="notifications"][value="${notification}"]`);
      if (checkbox) {
        checkbox.checked = true;
      }
    });

    displayBirthdays(data.birthdays || []);
    displayAnniversaries(data.anniversaries || []);
  });

  // Add birthday
  addBirthdayButton.addEventListener('click', async function () {
    const name = birthdayNameInput.value.trim();
    const date = birthdayDateInput.value;
    if (name && date) {
      const birthdays = await fetchItems('birthdays');
      birthdays.push({ name, date });
      await saveItems('birthdays', birthdays);
      displayBirthdays(birthdays);
      birthdayNameInput.value = '';
      birthdayDateInput.value = '';
    }
  });

  // Add anniversary
  addAnniversaryButton.addEventListener('click', async function () {
    const name = anniversaryNameInput.value.trim();
    const date = anniversaryDateInput.value;
    if (name && date) {
      const anniversaries = await fetchItems('anniversaries');
      anniversaries.push({ name, date });
      await saveItems('anniversaries', anniversaries);
      displayAnniversaries(anniversaries);
      anniversaryNameInput.value = '';
      anniversaryDateInput.value = '';
    }
  });

  // Save settings
  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const breakInterval = parseInt(breakIntervalInput.value);
    const quoteInterval = parseInt(quoteIntervalInput.value);
    const selectedNotifications = Array.from(notificationCheckboxes)
      .filter(checkbox => checkbox.checked)
      .map(checkbox => checkbox.value);

    const birthdays = await fetchItems('birthdays');
    const anniversaries = await fetchItems('anniversaries');

    StorageUtil.set({
      breakInterval: breakInterval,
      quoteInterval: quoteInterval,
      notifications: selectedNotifications,
      birthdays: birthdays,
      anniversaries: anniversaries
    }).then(function () {
      if (chrome.runtime.lastError) {
        showMessage('Error saving settings. Please try again.', 'error');
      } else {
        showMessage('Settings saved successfully!', 'success');
        chrome.runtime.sendMessage({ action: 'updateReminders' });
      }
    });
  });

  function showMessage(message, type) {
    const messageElement = document.createElement('div');
    messageElement.textContent = message;
    messageElement.className = `message ${type}`;

    // Remove any existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());

    // Add the new message
    form.appendChild(messageElement);

    // Remove the message after 3 seconds
    setTimeout(() => {
      messageElement.remove();
    }, 3000);
  }

  // Input validation
  breakIntervalInput.addEventListener('input', function () {
    this.value = Math.max(1, Math.min(240, this.value));
  });

  quoteIntervalInput.addEventListener('input', function () {
    this.value = Math.max(1, Math.min(240, this.value));
  });

  // Export Settings
  exportButton.addEventListener('click', async function () {
    const data = await StorageUtil.get(['breakInterval', 'quoteInterval', 'notifications', 'birthdays', 'anniversaries']);
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wellness_reminder_settings.json';
    a.click();
    URL.revokeObjectURL(url);
    showMessage('Settings exported successfully!', 'success');
  });

  // Import Settings
  importButton.addEventListener('click', function () {
    importFileInput.click();
  });

  importFileInput.addEventListener('change', function (event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async function (e) {
      try {
        const importedData = JSON.parse(e.target.result);
        
        // Basic validation to ensure it's a valid settings object
        if (typeof importedData === 'object' && importedData !== null) {
          await StorageUtil.set({
            breakInterval: importedData.breakInterval || 60,
            quoteInterval: importedData.quoteInterval || 60,
            notifications: importedData.notifications || [],
            birthdays: importedData.birthdays || [],
            anniversaries: importedData.anniversaries || []
          });
          
          showMessage('Settings imported successfully! Reloading...', 'success');
          chrome.runtime.sendMessage({ action: 'updateReminders' });
          
          // Reload the page to reflect the new imported settings after a short delay
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        } else {
          showMessage('Invalid file format.', 'error');
        }
      } catch (error) {
        showMessage('Error reading file. Make sure it is a valid JSON file.', 'error');
      }
      importFileInput.value = ''; // Reset the input
    };
    reader.readAsText(file);
  });
});