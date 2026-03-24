chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'playSound') {
    playAudio(message.filename);
  }
});

function playAudio(filename) {
  const audio = new Audio(chrome.runtime.getURL(`assets/sounds/${filename}`));
  audio.play().catch(e => console.error('Error playing sound in offscreen document', e));
}
