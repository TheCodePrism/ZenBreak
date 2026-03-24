console.log('quoteService.js loaded');

async function getRandomQuote() {
  try {
    const response = await fetch(chrome.runtime.getURL('assets/quotes.json'));
    const quotes = await response.json();
    const randomIndex = Math.floor(Math.random() * quotes.length);
    return quotes[randomIndex];
  } catch (error) {
    console.error('Error fetching quotes:', error);
    return "Keep going, you're doing great!";
  }
}

if (typeof window !== 'undefined') {
  console.log('Exposing getRandomQuote to window');
  window.getRandomQuote = getRandomQuote;
} else if (typeof self !== 'undefined') {
  console.log('Exposing getRandomQuote to self');
  self.getRandomQuote = getRandomQuote;
}
