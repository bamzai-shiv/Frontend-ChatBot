
// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
  // API URL
  const apiUrl = 'http://api/generate';

  // Sidebar elements
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const overlay = document.getElementById('overlay');

  // Theme toggle elements
  const toggleThemeBtn = document.getElementById('toggleThemeBtn');
  const themeIcon = toggleThemeBtn.querySelector('i');
  const themeText = toggleThemeBtn.querySelector('span');

  // Chat elements
  const messageInput = document.getElementById('messageInput');
  const sendButton = document.getElementById('sendButton');
  const messagesContainer = document.getElementById('messagesContainer');
  const welcomeScreen = document.getElementById('welcomeScreen');

  // ========== SIDEBAR FUNCTIONALITY ==========
  function toggleSidebar() {
    sidebar.classList.toggle('collapsed');
    const icon = sidebarToggle.querySelector('i');
    if (sidebar.classList.contains('collapsed')) {
      icon.classList.replace('fa-bars', 'fa-chevron-right');
    } else {
      icon.classList.replace('fa-chevron-right', 'fa-bars');
    }
    localStorage.setItem('sidebarState', sidebar.classList.contains('collapsed') ? 'collapsed' : 'expanded');
  }

  function toggleMobileSidebar() {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
  }

  sidebarToggle.addEventListener('click', toggleSidebar);
  mobileMenuToggle.addEventListener('click', toggleMobileSidebar);
  overlay.addEventListener('click', toggleMobileSidebar);

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && sidebar.classList.contains('open')) {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    }
  });

  const savedSidebarState = localStorage.getItem('sidebarState');
  if (savedSidebarState === 'collapsed') {
    sidebar.classList.add('collapsed');
    const icon = sidebarToggle.querySelector('i');
    if (icon.classList.contains('fa-bars')) {
      icon.classList.replace('fa-bars', 'fa-chevron-right');
    }
  }

  // ========== THEME FUNCTIONALITY ==========
  function applyTheme(theme) {
    if (theme === 'light') {
      document.body.classList.add('light-mode');
      themeIcon.classList.replace('fa-sun', 'fa-moon');
      themeText.textContent = 'Dark Mode';
    } else {
      document.body.classList.remove('light-mode');
      if (themeIcon.classList.contains('fa-moon')) {
        themeIcon.classList.replace('fa-moon', 'fa-sun');
      } else {
        themeIcon.classList.add('fa-sun');
      }
      themeText.textContent = 'Light Mode';
    }
    localStorage.setItem('theme', theme);
  }

  toggleThemeBtn.addEventListener('click', () => {
    const currentTheme = localStorage.getItem('theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
  });

  const savedTheme = localStorage.getItem('theme') || 'dark';
  applyTheme(savedTheme);

  // ========== CHAT FUNCTIONALITY ==========

  // Create a chat message element
  function createMessageElement(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';

    const textP = document.createElement('p');
    textP.className = 'message-text';
    textP.textContent = text;

    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    const now = new Date();
    timeDiv.textContent = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

    contentDiv.appendChild(textP);
    contentDiv.appendChild(timeDiv);
    messageDiv.appendChild(contentDiv);

    return messageDiv;
  }

  // Show typing indicator
  function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.id = 'typingIndicator';
    for (let i = 0; i < 3; i++) {
      const bubble = document.createElement('div');
      bubble.className = 'typing-bubble';
      typingDiv.appendChild(bubble);
    }
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Remove typing indicator
  function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
      messagesContainer.removeChild(typingIndicator);
    }
  }

  // Scroll chat to bottom
  function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Send message handler with API call
  async function sendMessage() {
    const message = messageInput.value.trim();
    if (message === '') return;

    // Remove welcome screen if present
    if (welcomeScreen && welcomeScreen.parentNode === messagesContainer) {
      messagesContainer.removeChild(welcomeScreen);
    }

    // Add user message to chat
    const userMessageElement = createMessageElement(message, 'user');
    messagesContainer.appendChild(userMessageElement);

    // Clear input and scroll
    messageInput.value = '';
    scrollToBottom();

    // Show typing indicator
    showTypingIndicator();

    try {
      // Call chatbot API
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: message })
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const data = await response.json();

      // Remove typing indicator
      removeTypingIndicator();

      // Add bot message from API response
      const botReply = data.answer || 'Sorry, no response from bot.';
      const botMessageElement = createMessageElement(botReply, 'bot');
      messagesContainer.appendChild(botMessageElement);
      scrollToBottom();

    } catch (error) {
      removeTypingIndicator();
      const errorMessage = createMessageElement('Error: Could not get response from server.', 'bot');
      messagesContainer.appendChild(errorMessage);
      scrollToBottom();
      console.error('Fetch error:', error);
    }
  }

  // Event listeners for sending messages
  sendButton.addEventListener('click', sendMessage);
  messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // ========== ADDITIONAL UI ENHANCEMENTS ==========
  document.addEventListener('click', (event) => {
    if (
      sidebar.contains(event.target) ||
      sidebarToggle.contains(event.target) ||
      mobileMenuToggle.contains(event.target)
    ) {
      return;
    }
    if (window.innerWidth <= 768 && sidebar.classList.contains('open')) {
      toggleMobileSidebar();
    }
  });
});


