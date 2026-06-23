/**
 * JIT-Coder App Logic - Pair Programming Redesign
 * Manages state, handles navigation, renders DOM, and implements conversational sandbox curricula.
 */

// Application State
const state = {
  currentView: 'landing', // 'landing', 'dashboard', 'congrats'
  project: null,          // Current active project object
  currentStepIndex: 0,    // Current milestone step index (0-based)
  completedSteps: [],     // Array of completed step indices
  stepVerified: false,    // Has the current step text output been verified?
  apiKey: localStorage.getItem('jit_coder_openrouter_key') || '',
  isCustomProject: false, // Is this a Gemini-generated project or a sandbox project?
  userEnvironment: '',    // VS Code, Replit, Google Colab, online editor
  debuggerOpen: true,     // Is the right debugger sidebar open?
  debuggerChat: [],       // History of debugger messages { sender: 'user'|'ai', text: string }
  isGenerating: false,    // Curriculum generation loading state
  isDebugging: false      // AI Stuck Helper loading state
};

// Conversational Sandbox Projects with Pair-Programming Flow
const SANDBOX_PROJECTS = {
  todo_python: {
    id: 'todo_python',
    title: 'Command-Line Todo Tracker',
    language: 'Python',
    difficulty: 'Beginner',
    steps: [
      {
        title: 'Print Your App Title',
        badge: 'Setup',
        task: "Create a folder named `py-todo` on your computer. Inside it, create a file named `todo.py`. Write code to print exactly the title '--- Task Tracker ---' when you run it. That's it.",
        concept: {
          title: 'Printing String Data',
          explanation: "In Python, the `print()` function displays text output in your terminal. Text string values must be enclosed inside double or single quotes so Python knows it is text, not code commands.",
          example: `print("--- Recipe Book ---")`
        },
        verification: {
          question: "Run 'python todo.py' in your terminal. What printed on your screen?",
          keywords: ["task", "tracker"]
        },
        postVerification: {
          underTheHood: "That print() call is basically your program talking out loud. Every time Python hits that line, it stops and sends that text to your terminal window. Nothing fancy — it's just raw output.",
          whyItMatters: "Real-world projects use print statements constantly behind the scenes to write system status logs and tell developers if something broke."
        }
      },
      {
        title: 'Define your Tasks List',
        badge: 'Storage',
        task: "Let's create a list variable named `tasks`. Add two items to it: 'Learn Python' and 'Build App'. Print the list.",
        concept: {
          title: 'Lists & Appending',
          explanation: "A list is defined using square brackets `[]`. You can append items incrementally using the `.append()` function. Printing a list directly shows it formatted inside brackets.",
          example: `fruits = []\nfruits.append("Apple")\nfruits.append("Banana")\nprint(fruits)`
        },
        verification: {
          question: "Run the script. What prints out on your screen?",
          keywords: ["learn", "python", "build", "app"]
        },
        postVerification: {
          underTheHood: "Declaring that list allocates a clean chunk of memory in your computer's RAM. Every time you call append, Python grows that space slightly and pushes your new task item to the back of the queue.",
          whyItMatters: "Lists and arrays are the absolute backbone of data management; you will use them to hold user database entries, shopping carts, or lists of pages."
        }
      },
      {
        title: 'Run a Commands Loop',
        badge: 'Loops',
        task: "Let's keep the program running so it prompts for commands. Add a loop that asks the user to type 'add' or 'quit'. If they type 'quit', print 'Goodbye!' and exit.",
        concept: {
          title: 'Infinite Loops and Inputs',
          explanation: "`while True` creates a loop that runs forever. `input()` prompts the user in the terminal and waits for text. `break` stops the loop immediately.",
          example: `while True:\n    action = input("Enter (go/stop): ")\n    if action == "stop":\n        print("Stopped.")\n        break`
        },
        verification: {
          question: "Run it, type 'quit' at the prompt, and press Enter. What is the final line printed in your terminal?",
          keywords: ["goodbye"]
        },
        postVerification: {
          underTheHood: "The while True structure locks Python in a tight loop. When it hits the input command, it completely freezes your CPU execution, waiting for the operating system to send keypress signals. Breaking the loop frees Python to finish up.",
          whyItMatters: "Practically all servers and applications run inside a continuous loop (an event loop) to listen for commands and web requests indefinitely without shutting down."
        }
      },
      {
        title: 'Add & List Tasks',
        badge: 'Operations',
        task: "Finish the app! If the user types 'add', prompt them for the task name and add it to your tasks list. If they type 'list', loop through the tasks and print them numbered (e.g. '1. Learn Python').",
        concept: {
          title: 'Looping with Indices',
          explanation: "You can check inputs using `elif`. A `for` loop combined with `range(len(items))` allows you to iterate over a list while keeping track of the item index numbers.",
          example: `items = ["Read Book", "Exercise"]\nfor i in range(len(items)):\n    print(str(i+1) + ". " + items[i])`
        },
        verification: {
          question: "Add the task 'Buy groceries' to your list, then type 'list'. Write exactly what the task line prints out.",
          keywords: ["1", "buy", "groceries"]
        },
        postVerification: {
          underTheHood: "The if checks direct Python down different branches of code. When you loop using range, Python runs a counter variable from 0 to the list size, pulling each task by its index number and printing it with a numbered prefix.",
          whyItMatters: "Looping through databases while applying checks is how you build feeds, compute shopping cart subtotals, or match search results in professional software."
        }
      }
    ]
  },
  discord_cat_bot: {
    id: 'discord_cat_bot',
    title: 'Discord Cat Meme Bot',
    language: 'JavaScript',
    difficulty: 'Intermediate',
    steps: [
      {
        title: 'Install the Library',
        badge: 'Setup',
        task: "Create a folder `cat-bot`. Open a terminal inside it. Run `npm init -y` to initialize Node, then run `npm install discord.js` to install the API library. Let's make sure it is installed successfully.",
        concept: {
          title: 'Package Managers',
          explanation: "`npm` (Node Package Manager) downloads code libraries written by others and installs them locally inside the `node_modules` folder, tracking them in a `package.json` file.",
          example: `npm install lodash`
        },
        verification: {
          question: "Run the command 'npm list discord.js' in your terminal. What is printed as the last line?",
          keywords: ["discord.js", "@"]
        },
        postVerification: {
          underTheHood: "npm reaches out to a public registry, downloads the Discord library code folder, and copies it into your node_modules. It then appends the version to your package.json so anyone else can install it.",
          whyItMatters: "Modern engineering relies on modular libraries; using package managers is how teams integrate massive utility tools (like databases or payment SDKs) instantly."
        }
      },
      {
        title: 'Initialize Bot Client',
        badge: 'Interface',
        task: "Create a file named `bot.js`. Import the discord.js module, initialize a Client object with Guilds, GuildMessages, and MessageContent intents, and set up an event handler to print 'Bot is online!' when ready.",
        concept: {
          title: 'Events & Callbacks',
          explanation: "We import code modules using `require()`. We register a callback function to run when a specific event occurs by calling `client.on()`. The ready event signals that the bot has connected to Discord servers.",
          example: `const { EventEmitter } = require("events");\nconst em = new EventEmitter();\nem.on("run", () => console.log("Running!"));\nem.emit("run");`
        },
        verification: {
          question: "Run the command 'node bot.js'. It will fail to login because you haven't supplied a token yet, but what is printed just before the login error?",
          keywords: ["online"]
        },
        postVerification: {
          underTheHood: "Creating a Client creates a web socket listener. Registering the 'ready' handler attaches your callback function to Node's internal event loop, waiting for the Discord gateway server to send a successful connection handshake.",
          whyItMatters: "Event-driven architecture is critical for microservices and backends to handle thousands of concurrent operations without locking up the server."
        }
      },
      {
        title: 'Listen for !cat Command',
        badge: 'Events',
        task: "Set up a messageCreate event handler. Ignore messages sent by other bots. If a user message content matches '!cat', reply to the message with a cat photo link (e.g. 'Here is your cat! https://cataas.com/cat').",
        concept: {
          title: 'Conditional Reply events',
          explanation: "The `messageCreate` event sends a message object to your listener. You check the sender properties using `message.author.bot` to avoid infinite bot loops, and reply using `message.reply()`.",
          example: `client.on("messageCreate", (msg) => {\n  if (msg.content === "!ping") msg.reply("pong");\n});`
        },
        verification: {
          question: "Add your developer Bot Token, start the bot, and send '!cat' in your test server. What text does the bot reply with?",
          keywords: ["here", "is", "your", "cat"]
        },
        postVerification: {
          underTheHood: "When a message drops in the channel, Discord's servers push a socket message containing the text. The author check halts the logic immediately to keep bots from trigger-looping each other, and reply sends an HTTP POST back to Discord's API.",
          whyItMatters: "Input validation and author filtering are crucial security practices to prevent recursive loops and spam attacks from exhausting system resources."
        }
      }
    ]
  },
  portfolio_html: {
    id: 'portfolio_html',
    title: 'Personal Portfolio Page',
    language: 'HTML/CSS',
    difficulty: 'Beginner',
    steps: [
      {
        title: 'Create the HTML Page',
        badge: 'HTML',
        task: "Create a folder `portfolio` and a file named `index.html`. Add standard HTML boilerplate structure, and set the main header (`<h1>`) text to 'Jane Doe'. Let's open it in your browser.",
        concept: {
          title: 'HTML Structure tags',
          explanation: "HTML layouts use nested tags. Page definitions go in `<html>` tags. Metadata is stored in `<head>`. User-facing layouts like `<h1>` headings and text are placed in `<body>`.",
          example: `<main>\n  <h1>John's Workspace</h1>\n  <p>Creator Profile</p>\n</main>`
        },
        verification: {
          question: "Open index.html in your browser. What name is printed at the top of the page?",
          keywords: ["jane", "doe"]
        },
        postVerification: {
          underTheHood: "The browser reads your index.html file and builds a tree structure in memory called the Document Object Model (DOM). It maps the h1 tag to its layout engine and draws your name as text pixels on the screen.",
          whyItMatters: "Writing structured, semantic HTML is essential so that search engine crawlers (like Google) and screen readers for visually impaired users can parse your page."
        }
      },
      {
        title: 'Style your page background',
        badge: 'CSS',
        task: "Create a stylesheet named `style.css` and link it in the head of your `index.html`. In `style.css`, style the body element to have a background color of `#f8f9fa` (light gray) and text color `#111111` (dark charcoal).",
        concept: {
          title: 'CSS Selectors and Linking',
          explanation: "We link a CSS file using `<link rel=\"stylesheet\" href=\"style.css\">` in HTML. CSS selectors select tags (like `body`) and define their visual attributes.",
          example: `body {\n  background-color: #ffffff;\n  color: #333333;\n}`
        },
        verification: {
          question: "Link the style and refresh your browser. Describe what color the page background is now.",
          keywords: ["gray", "grey", "light", "f8f9fa"]
        },
        postVerification: {
          underTheHood: "The browser hits the link tag, pauses rendering, downloads your style.css, and parses your CSS selector rules. It then updates the visual parameters of the DOM body node and repaints the screen.",
          whyItMatters: "Decoupling design rules (CSS) from markup (HTML) is how professional applications let teams modify the complete theme and visual style of a site without editing content files."
        }
      }
    ]
  }
};;

// Sandbox Debug Fallbacks
const SANDBOX_DEBUG_RESPONSES = {
  todo_python: [
    {
      keywords: ['syntax', 'colon', 'unexpected', 'error'],
      response: `### 🐍 Python Syntax Debug:
- **Missing Colons**: Ensure statements like \`while True:\` and \`if choice == "quit":\` end with colons (\`:\`).
- **Indentation**: Python uses spaces. Check that all statements inside your loops and conditional blocks are indented by 4 spaces.
- **Assignment vs Check**: Remember to use \`==\` when checking choices, not a single \`=\`.`
    },
    {
      keywords: ['file', 'not found', 'cannot find', 'run'],
      response: `### 📂 Directory Check:
- **Check terminal path**: Type \`dir\` (Windows) or \`ls\` (Mac/Linux) in your terminal. You must see \`todo.py\` in the output.
- **Change directory**: Run \`cd py-todo\` to navigate inside your project directory before executing \`python todo.py\`.`
    }
  ],
  discord_cat_bot: [
    {
      keywords: ['token', 'login', 'error', 'auth'],
      response: `### 🔑 Discord Login tips:
- **Intents**: Make sure Guilds, GuildMessages, and MessageContent intents are enabled in your Client initialization and enabled in your Discord Developer portal application settings under the 'Bot' tab.
- **Token**: Ensure your Bot token is pasted correctly in \`client.login("token_here")\`. Keep the string quotes.`
    }
  ]
};

// Initialize Application
function init() {
  const keyInput = document.getElementById('api-key-input');
  if (keyInput) keyInput.value = state.apiKey;

  // Set up settings overlay controls
  document.getElementById('save-key-btn').addEventListener('click', saveApiKey);
  document.getElementById('open-settings-btn').addEventListener('click', () => toggleModal(true));
  document.getElementById('close-modal-btn').addEventListener('click', () => toggleModal(false));
  document.getElementById('settings-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'settings-overlay') toggleModal(false);
  });

  // Custom Project Generation click
  document.getElementById('btn-generate').addEventListener('click', handleCustomProjectSubmit);

  // Navigation elements
  document.getElementById('btn-home-nav').addEventListener('click', returnToLanding);
  document.getElementById('btn-reset-congrats').addEventListener('click', returnToLanding);

  // Output Verification check button
  document.getElementById('btn-verify-output').addEventListener('click', checkStepVerification);
  document.getElementById('verify-output-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      checkStepVerification();
    }
  });

  // Next / Previous step routing
  document.getElementById('btn-next-step').addEventListener('click', advanceStep);
  document.getElementById('btn-prev-step').addEventListener('click', regressStep);

  // Debugger stuck help trigger
  document.getElementById('debugger-send-btn').addEventListener('click', handleDebuggerSubmit);
  document.getElementById('debugger-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleDebuggerSubmit();
    }
  });

  // Build sandbox project card click triggers
  const cards = document.querySelectorAll('.sandbox-card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const projectId = card.dataset.project;
      loadSandboxProject(projectId);
    });
  });

  render();
}

// Modal helper
function toggleModal(show) {
  const modal = document.getElementById('settings-overlay');
  if (show) {
    modal.classList.add('active');
  } else {
    modal.classList.remove('active');
  }
}

// Save API key
function saveApiKey() {
  const key = document.getElementById('api-key-input').value.trim();
  state.apiKey = key;
  localStorage.setItem('jit_coder_openrouter_key', key);
  showBanner('API Key saved successfully!', 'success');
  toggleModal(false);
}

// Banner alerts
function showBanner(message, type = 'info') {
  const container = document.getElementById('banner-container') || createBannerContainer();
  const banner = document.createElement('div');
  banner.className = `banner banner-${type}`;
  banner.style.padding = '12px 24px';
  banner.style.borderRadius = '2px';
  banner.style.marginTop = '10px';
  banner.style.fontWeight = '500';
  banner.style.fontSize = '0.85rem';
  banner.style.display = 'flex';
  banner.style.justifyContent = 'space-between';
  banner.style.alignItems = 'center';
  banner.style.border = '1px solid ' + (type === 'success' ? '#4A7C59' : '#b91c1c');
  banner.style.background = type === 'success' ? '#f4fbf7' : '#fdf3f3';
  banner.style.color = type === 'success' ? '#4A7C59' : '#b91c1c';

  banner.innerHTML = `
    <span>${message}</span>
    <button style="background:none; border:none; color:inherit; cursor:pointer; margin-left:20px; font-weight:bold; font-size: 1.1rem;">&times;</button>
  `;

  banner.querySelector('button').addEventListener('click', () => banner.remove());
  container.appendChild(banner);

  setTimeout(() => {
    banner.style.opacity = '0';
    banner.style.transition = 'opacity 0.3s ease';
    setTimeout(() => banner.remove(), 300);
  }, 4000);
}

function createBannerContainer() {
  const container = document.createElement('div');
  container.id = 'banner-container';
  container.style.position = 'fixed';
  container.style.top = '20px';
  container.style.right = '20px';
  container.style.zIndex = '300';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.gap = '10px';
  document.body.appendChild(container);
  return container;
}

// Load preloaded sandbox project card
function loadSandboxProject(projectId) {
  const proj = SANDBOX_PROJECTS[projectId];
  if (!proj) return;

  state.project = JSON.parse(JSON.stringify(proj));
  state.currentStepIndex = 0;
  state.completedSteps = [];
  state.stepVerified = false;
  state.isCustomProject = false;
  state.currentView = 'dashboard';

  state.debuggerChat = [
    { sender: 'ai', text: `Hi! Welcome to **${state.project.title}**. Paste any error output from your terminal or files here and I'll help you debug.` }
  ];

  render();
  showBanner(`Loaded sandbox project: ${state.project.title}`, 'success');
}

function createSetupStep(projectTitle, language) {
  return {
    title: 'Setup Project Environment',
    badge: 'SETUP',
    task: `Before writing code, tell us which environment you are running your code in: VS Code, Replit, Google Colab, or online editor. Type your environment in the box below to configure JIT-Coder.`,
    concept: {
      title: 'Environment Setup',
      explanation: 'Your development environment is where you edit and run your code. Professional developers use VS Code locally, while cloud platforms like Replit and Google Colab allow you to write and run code directly in your browser.',
      example: 'Environments:\n- VS Code\n- Replit\n- Google Colab\n- online editor'
    },
    verification: {
      question: 'Which environment are you running code in? (Type: VS Code, Replit, Google Colab, or online editor)',
      keywords: []
    },
    postVerification: {
      underTheHood: 'Storing your environment details allows JIT-Coder to customize tips and debugger parameters for your exact setup.',
      whyItMatters: 'Selecting the correct workspace environment is the first step of any software project, ensuring runtime and code execution consistency.'
    }
  };
}

// Handle Custom generation submitting
async function handleCustomProjectSubmit() {
  const projectInput = document.getElementById('project-idea').value.trim();
  const languageSelect = document.getElementById('project-lang').value;

  if (!projectInput) {
    showBanner('Please explain what you want to build!', 'error');
    return;
  }

  if (!state.apiKey) {
    showBanner('An OpenRouter API key is required to generate custom projects. Enter one in Settings!', 'error');
    toggleModal(true);
    return;
  }

  state.isGenerating = true;
  render();

  const genBtn = document.getElementById('btn-generate');
  const loadingMessages = [
    'Analyzing your project...',
    'Building your curriculum...',
    'Almost ready...'
  ];
  let loadingMsgIndex = 0;

  const loadingInterval = setInterval(() => {
    if (!state.isGenerating) {
      clearInterval(loadingInterval);
      return;
    }
    loadingMsgIndex = (loadingMsgIndex + 1) % loadingMessages.length;
    if (genBtn) {
      genBtn.innerHTML = `<i data-lucide="loader-2" class="spin" style="margin-right: 8px;"></i> ${loadingMessages[loadingMsgIndex].toUpperCase()}`;
      if (window.lucide) window.lucide.createIcons();
    }
  }, 2000);

  const errContainer = document.getElementById('generation-error');
  if (errContainer) {
    errContainer.style.display = 'none';
    errContainer.textContent = '';
  }

  try {
    const curriculum = await generateCurriculum(projectInput, languageSelect, state.apiKey);

    // Inject Setup Step 0 as the very first step
    const setupStep = createSetupStep(curriculum.title, curriculum.language);
    curriculum.steps.unshift(setupStep);

    state.project = curriculum;
    state.currentStepIndex = 0;
    state.completedSteps = [];
    state.stepVerified = false;
    state.isCustomProject = true;
    state.currentView = 'dashboard';

    state.debuggerChat = [
      { sender: 'ai', text: `Welcome to your custom project: **${state.project.title}**! Ask me any syntax or setup questions as you write code on your computer.` }
    ];

    showBanner('Curriculum generated successfully!', 'success');
  } catch (error) {
    showBanner(`Failed to generate: ${error.message}. Please double check your API key.`, 'error');
    if (errContainer) {
      errContainer.textContent = `ERROR: ${error.message}. Please check your OpenRouter console or your API key settings.`;
      errContainer.style.display = 'block';
    }
  } finally {
    clearInterval(loadingInterval);
    state.isGenerating = false;
    render();
  }
}

// Exit project dashboard
function returnToLanding() {
  state.project = null;
  state.currentStepIndex = 0;
  state.completedSteps = [];
  state.stepVerified = false;
  state.isCustomProject = false;
  state.debuggerChat = [];
  state.currentView = 'landing';
  render();
}

// Check if terminal input verification text is correct
function checkStepVerification() {
  if (!state.project) return;

  const currentStep = state.project.steps[state.currentStepIndex];
  const inputElement = document.getElementById('verify-output-input');
  const userInput = inputElement.value.trim().toLowerCase();

  const feedbackElement = document.getElementById('verify-output-feedback');

  if (!userInput) {
    feedbackElement.className = 'quiz-feedback error';
    feedbackElement.innerHTML = `<i class="lucide-x-circle"></i> Type what you see in the terminal before checking!`;
    return;
  }

  // Fuzzy keyword matching: all keywords must be present in the user's description (case-insensitive)
  const keywords = currentStep.verification.keywords || [];
  let allKeywordsMatch = false;
  if (state.isCustomProject && state.currentStepIndex === 0) {
    const envInput = userInput.trim().toLowerCase();
    if (envInput.includes('colab')) {
      state.userEnvironment = 'Google Colab';
    } else if (envInput.includes('replit')) {
      state.userEnvironment = 'Replit';
    } else if (envInput.includes('online')) {
      state.userEnvironment = 'Online Editor';
    } else {
      state.userEnvironment = 'VS Code';
    }
    allKeywordsMatch = true; // Setup step 0: accept any non-empty input
  } else {
    allKeywordsMatch = keywords.every(kw => userInput.includes(kw.toLowerCase()));
  }

  if (allKeywordsMatch) {
    feedbackElement.className = 'quiz-feedback success';
    feedbackElement.innerHTML = `<i class="lucide-check-circle-2"></i> That matches what we expected! You're ready for the next step.`;
    state.stepVerified = true;
  } else {
    feedbackElement.className = 'quiz-feedback error';
    feedbackElement.innerHTML = `<i class="lucide-x-circle"></i> Hmm, that output doesn't seem to contain the correct expected values. Double-check your code execution.`;
    state.stepVerified = false;
  }

  updateNextButtonState();
}

// Lock/unlock Next step button
function updateNextButtonState() {
  const nextBtn = document.getElementById('btn-next-step');
  if (state.stepVerified) {
    nextBtn.style.display = 'inline-flex';
    nextBtn.removeAttribute('disabled');
    nextBtn.style.opacity = '1';
    nextBtn.style.cursor = 'pointer';
  } else {
    nextBtn.style.display = 'none';
    nextBtn.setAttribute('disabled', 'true');
  }
}

// Go to next step
function advanceStep() {
  if (!state.project) return;

  if (!state.completedSteps.includes(state.currentStepIndex)) {
    state.completedSteps.push(state.currentStepIndex);
  }

  if (state.currentStepIndex < state.project.steps.length - 1) {
    state.currentStepIndex++;
    state.stepVerified = false;
    render();

    // Clear verify input field
    const inputElement = document.getElementById('verify-output-input');
    inputElement.value = '';

    document.querySelector('.workspace-panel').scrollTop = 0;
  } else {
    state.currentView = 'congrats';
    render();
    triggerConfetti();
  }
}

// Go back a step
function regressStep() {
  if (state.currentStepIndex > 0) {
    state.currentStepIndex--;
    state.stepVerified = true; // Let them navigate back freely
    render();

    const inputElement = document.getElementById('verify-output-input');
    inputElement.value = '';
  }
}

// Helper to copy code to Clipboard
function copyToClipboard(text, btnElement) {
  navigator.clipboard.writeText(text).then(() => {
    const origHtml = btnElement.innerHTML;
    btnElement.innerHTML = '<i class="lucide-check" style="color:var(--color-primary)"></i>';
    setTimeout(() => {
      btnElement.innerHTML = origHtml;
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy text: ', err);
  });
}

// Stuck helper send message
async function handleDebuggerSubmit() {
  const textarea = document.getElementById('debugger-input');
  const userText = textarea.value.trim();
  if (!userText) return;

  state.debuggerChat.push({ sender: 'user', text: userText });
  textarea.value = '';

  state.isDebugging = true;
  renderDebuggerChat();

  try {
    let aiResponse = '';

    if (state.isCustomProject && state.apiKey) {
      const currentStep = state.project.steps[state.currentStepIndex];
      aiResponse = await getDebugHelp(
        state.project.title,
        state.project.language,
        currentStep,
        userText,
        "",
        state.userEnvironment || 'VS Code',
        state.apiKey
      );
    } else {
      const projId = state.project.id;
      const responses = SANDBOX_DEBUG_RESPONSES[projId] || [];
      const match = responses.find(r =>
        r.keywords.some(keyword => userText.toLowerCase().includes(keyword))
      );

      if (match) {
        aiResponse = match.response;
      } else {
        aiResponse = `### 💡 JIT Debugger Tip:
I see you are getting an error or asking: *"${userText}"*.
Since you are in local **Sandbox Mode**, I don't have OpenRouter active to scan your exact error live. 
To get fully customized solutions for your code, please click **Settings** (top right) and connect a free **OpenRouter API Key**!

**Common fixes for this step:**
* Check that you typed the code exactly as shown in the Concept Example, adjusting it to match your task details.
* Make sure you ran the script in the correct directory.
* Ensure you typed your terminal output correctly in the verification field.`;
      }
    }

    state.debuggerChat.push({ sender: 'ai', text: aiResponse });
  } catch (error) {
    state.debuggerChat.push({
      sender: 'ai',
      text: `Sorry, I hit an error connecting to the AI: ${error.message}. Please verify your API Key and network connection.`
    });
  } finally {
    state.isDebugging = false;
    renderDebuggerChat();
  }
}

// Render stuck debugger chat history
function renderDebuggerChat() {
  const chatContainer = document.getElementById('debugger-chat-container');
  if (!chatContainer) return;

  chatContainer.innerHTML = '';

  state.debuggerChat.forEach(msg => {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${msg.sender}`;

    let formattedText = msg.text
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');

    if (formattedText.includes('###')) {
      formattedText = formattedText.replace(/###\s*(.+)/g, '<h4 style="margin:8px 0; color:var(--text-primary);">$1</h4>');
    }
    if (formattedText.includes('* ')) {
      formattedText = formattedText.replace(/\*\s*(.+)/g, '<li style="margin-left:12px;">$1</li>');
    }

    bubble.innerHTML = formattedText;
    chatContainer.appendChild(bubble);
  });

  if (state.isDebugging) {
    const loaderBubble = document.createElement('div');
    loaderBubble.className = 'chat-bubble ai';
    loaderBubble.innerHTML = '<span style="color:var(--text-muted)">AI is analyzing your error...</span>';
    chatContainer.appendChild(loaderBubble);
  }

  chatContainer.scrollTop = chatContainer.scrollHeight;
  if (window.lucide) window.lucide.createIcons();
}

// Celebration Confetti
function triggerConfetti() {
  if (window.confetti) {
    const duration = 4 * 1000;
    const end = Date.now() + duration;

    (function frame() {
      window.confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.8 },
        colors: ['#4A7C59', '#a3b19b', '#cbd5e1']
      });
      window.confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.8 },
        colors: ['#4A7C59', '#a3b19b', '#cbd5e1']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  }
}

// Main DOM routing
function render() {
  const landingSec = document.getElementById('landing-view');
  const dashboardSec = document.getElementById('dashboard-view');
  const congratsSec = document.getElementById('congrats-view');

  landingSec.style.display = 'none';
  dashboardSec.style.display = 'none';
  congratsSec.style.display = 'none';

  if (state.currentView === 'landing') {
    landingSec.style.display = 'block';
    renderLanding();
  } else if (state.currentView === 'dashboard') {
    dashboardSec.style.display = 'block';
    renderDashboard();
  } else if (state.currentView === 'congrats') {
    congratsSec.style.display = 'block';
    renderCongrats();
  }

  if (window.lucide) window.lucide.createIcons();
}

// Render Landing
function renderLanding() {
  const genBtn = document.getElementById('btn-generate');
  if (state.isGenerating) {
    genBtn.setAttribute('disabled', 'true');
    genBtn.innerHTML = '<i data-lucide="loader-2" class="spin" style="margin-right: 8px;"></i> Generating Curriculum...';
  } else {
    genBtn.removeAttribute('disabled');
    genBtn.innerHTML = '<i class="lucide-sparkles"></i> Generate Curriculum';
  }
}

// Render dashboard pair-programming workspace
function renderDashboard() {
  if (!state.project) return;

  const currentStep = state.project.steps[state.currentStepIndex];

  // 1. Navbar project meta
  document.getElementById('project-title-text').textContent = `${state.project.title} (${state.project.language})`;

  const totalSteps = state.project.steps.length;
  const progressPercent = Math.round((state.completedSteps.length / totalSteps) * 100);
  document.getElementById('progress-bar-fill').style.width = `${progressPercent}%`;
  document.getElementById('progress-text-display').textContent = `${state.completedSteps.length}/${totalSteps} Completed`;

  // 2. Timeline roadmap sidebar
  const roadmapContainer = document.getElementById('roadmap-timeline-container');
  roadmapContainer.innerHTML = '';

  state.project.steps.forEach((step, idx) => {
    const node = document.createElement('div');
    node.className = 'timeline-node';

    if (idx === state.currentStepIndex) {
      node.classList.add('active');
    } else if (state.completedSteps.includes(idx)) {
      node.classList.add('completed');
    } else if (idx > state.completedSteps.length && idx !== state.currentStepIndex) {
      node.classList.add('locked');
    }

    node.innerHTML = `
      <div class="timeline-dot"></div>
      <div class="timeline-content">
        <h4>${step.title}</h4>
        <span>Step ${idx + 1} of ${totalSteps} | ${step.badge}</span>
      </div>
    `;

    if (!node.classList.contains('locked')) {
      node.addEventListener('click', () => {
        state.currentStepIndex = idx;
        state.stepVerified = state.completedSteps.includes(idx);
        render();

        const inputElement = document.getElementById('verify-output-input');
        inputElement.value = '';
      });
    }

    roadmapContainer.appendChild(node);
  });

  // 3. Workspace rendering
  let badgeText = `STEP ${state.currentStepIndex + 1} OF ${totalSteps} | ${currentStep.badge.toUpperCase()}`;
  if (state.isCustomProject && state.userEnvironment) {
    badgeText += ` | ENV: ${state.userEnvironment.toUpperCase()}`;
  }
  document.getElementById('step-badge-element').textContent = badgeText;
  document.getElementById('step-title-element').textContent = `STEP ${state.currentStepIndex + 1}: ${currentStep.title.toUpperCase()}`;
  document.getElementById('step-desc-element').textContent = `Pair programming step ${state.currentStepIndex + 1} of ${totalSteps}`;

  // A. Render Task
  let taskText = currentStep.task;
  if (state.isCustomProject && state.userEnvironment === 'Google Colab') {
    taskText += `\n\n(Note: Since you are using Google Colab, write this code in a new cell. Do not use argparse or command-line patterns.)`;
  }
  document.getElementById('step-task-text').textContent = taskText;

  // B. Render Concept
  document.getElementById('step-concept-explanation').textContent = currentStep.concept.explanation;
  document.getElementById('step-concept-title').textContent = `Example: ${currentStep.concept.title}`;

  const codeContent = document.getElementById('concept-code-content');
  codeContent.textContent = currentStep.concept.example;

  const copyBtn = document.getElementById('concept-copy-btn');
  copyBtn.onclick = () => copyToClipboard(currentStep.concept.example, copyBtn);

  // C. Render Verification Question
  document.getElementById('verify-question-text').textContent = currentStep.verification.question;

  const feedbackElement = document.getElementById('verify-output-feedback');
  const whatBuiltCard = document.getElementById('what-you-built-card');

  if (state.stepVerified) {
    feedbackElement.className = 'quiz-feedback success';
    feedbackElement.innerHTML = `<i class="lucide-check-circle-2"></i> That matches what we expected! You're ready for the next step.`;

    if (currentStep.postVerification) {
      whatBuiltCard.style.display = 'block';
      document.getElementById('what-you-built-explanation').textContent = currentStep.postVerification.underTheHood;
      document.getElementById('what-you-built-why-matters').textContent = `Why it matters: ${currentStep.postVerification.whyItMatters}`;
    } else {
      whatBuiltCard.style.display = 'none';
    }
  } else {
    feedbackElement.innerHTML = '';
    feedbackElement.className = 'quiz-feedback';
    whatBuiltCard.style.display = 'none';
  }

  // 4. Update Footer Navigation
  const prevBtn = document.getElementById('btn-prev-step');
  if (state.currentStepIndex === 0) {
    prevBtn.style.visibility = 'hidden';
  } else {
    prevBtn.style.visibility = 'visible';
  }

  const nextBtn = document.getElementById('btn-next-step');
  const isLastStep = state.currentStepIndex === totalSteps - 1;
  nextBtn.innerHTML = isLastStep
    ? 'Finish Project! <i class="lucide-party-popper"></i>'
    : 'Complete & Next Step <i class="lucide-arrow-right"></i>';

  updateNextButtonState();

  // 5. Render stuck debugger
  renderDebuggerChat();
}

// Render congrats page
function renderCongrats() {
  document.getElementById('stats-project-title').textContent = state.project.title;
  document.getElementById('stats-steps-val').textContent = state.project.steps.length;
  document.getElementById('stats-lang-val').textContent = state.project.language;
}

// Start app on load
document.addEventListener('DOMContentLoaded', init);
