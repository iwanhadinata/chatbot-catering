const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversation = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat box and conversation
  appendMessage('user', userMessage);
  conversation.push({ role: 'user', text: userMessage });
  input.value = '';

  // Show thinking message
  const thinkingDiv = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    if (!response.ok) {
      throw new Error('Server error');
    }

    const data = await response.json();
    const aiResponse = data.result || 'Sorry, no response received.';

    // Replace thinking with actual response
    thinkingDiv.textContent = aiResponse;
    thinkingDiv.classList.remove('thinking');
    conversation.push({ role: 'model', text: aiResponse });

  } catch (error) {
    console.error('Error:', error);
    // Replace thinking with error message
    thinkingDiv.textContent = 'Failed to get response from server.';
    thinkingDiv.classList.remove('thinking');
    thinkingDiv.classList.add('error');
  }

  // Scroll to bottom
  chatBox.scrollTop = chatBox.scrollHeight;
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  if (text === 'Thinking...') {
    msg.classList.add('thinking');
  }
  msg.textContent = text;
  chatBox.appendChild(msg);
  return msg; // Return the element for later modification
}
