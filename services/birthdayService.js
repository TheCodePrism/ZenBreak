async function fetchBirthdays() {
  try {
    const data = await StorageUtil.get(['birthdays']);
    return data.birthdays || [];
  } catch (error) {
    console.error('Error fetching birthdays:', error);
    return [];
  }
}

async function saveBirthdays(birthdays) {
  try {
    await StorageUtil.set({ birthdays });
  } catch (error) {
    console.error('Error saving birthdays:', error);
  }
}

function getTodayBirthdays(birthdays) {
  const today = new Date();
  return birthdays.filter(birthday => {
    const birthdayDate = new Date(birthday.date);
    return today.getMonth() === birthdayDate.getMonth() && today.getDate() === birthdayDate.getDate();
  });
}

// Expose functions to be used by other scripts
if (typeof window !== 'undefined') {
  window.fetchBirthdays = fetchBirthdays;
  window.saveBirthdays = saveBirthdays;
  window.getTodayBirthdays = getTodayBirthdays;
} else if (typeof self !== 'undefined') {
  self.fetchBirthdays = fetchBirthdays;
  self.saveBirthdays = saveBirthdays;
  self.getTodayBirthdays = getTodayBirthdays;
}