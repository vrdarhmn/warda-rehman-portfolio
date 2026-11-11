/* =========================================================
   PROJECT DATA
========================================================= */

const projects = {

  novadesk: {
    number: "01",
    category: "AI / AUTOMATION",
    eyebrow: "FEATURED PROJECT",
    title: "NovaDesk",
    subtitle: "AI-Powered Desktop Assistant",

    overview:
      "A desktop assistant designed to automate desktop tasks through natural-language and voice interaction.",

    features: [
      "GPT-4 integration for natural-language interaction",
      "Desktop task automation through PyAutoGUI",
      "SpeechRecognition for voice input",
      "Text-to-speech for voice interaction",
      "Natural-language control of desktop applications"
    ],

    stack: [
      "Python",
      "GPT-4",
      "PyAutoGUI",
      "SpeechRecognition",
      "TTS"
    ]
  },


  petsearch: {
    number: "02",
    category: "AI / SEMANTIC SEARCH",
    eyebrow: "AI PROJECT",
    title: "PetSearchRAG",
    subtitle: "Semantic Search System",

    overview:
      "A retrieval-augmented semantic search system built using LangChain, Gemini embeddings and Pinecone.",

    features: [
      "RAG pipeline using LangChain",
      "Gemini embeddings",
      "Vector storage with Pinecone",
      "Semantic document retrieval",
      "Vector similarity for relevant results"
    ],

    stack: [
      "LangChain",
      "Gemini",
      "Pinecone",
      "RAG"
    ]
  },


  vocamate: {
    number: "03",
    category: "AI / VOICE",
    eyebrow: "AI PROJECT",
    title: "VocaMate",
    subtitle: "OpenAI-Integrated Personal Assistant",

    overview:
      "A voice assistant created with GPT-3.5 and Python for conversational interaction, reminders and real-time updates.",

    features: [
      "GPT-3.5 integration",
      "Voice-based interaction",
      "Speech-to-text",
      "Text-to-speech",
      "Reminder handling",
      "Real-time information handling"
    ],

    stack: [
      "Python",
      "GPT-3.5",
      "Speech-to-Text",
      "TTS"
    ]
  },


  vending: {
    number: "04",
    category: "DSA / C++",
    eyebrow: "SOFTWARE ENGINEERING",
    title: "Vending Machine",
    subtitle: "DSA Interactive System",

    overview:
      "An interactive vending-machine system developed as a DSA project, combining inventory and transaction functionality.",

    features: [
      "Array-based data structures",
      "DFS",
      "BFS",
      "Inventory management",
      "Transaction handling",
      "Interactive system design"
    ],

    stack: [
      "C++",
      "Arrays",
      "DFS",
      "BFS",
      "DSA"
    ]
  },


  bank: {
    number: "05",
    category: "OOP / JAVA",
    eyebrow: "SOFTWARE ENGINEERING",
    title: "Bank Management System",
    subtitle: "Object-Oriented Java System",

    overview:
      "A modular banking system created to apply fundamental object-oriented programming principles.",

    features: [
      "Encapsulation",
      "Inheritance",
      "Polymorphism",
      "Abstraction",
      "Account management",
      "Transaction handling"
    ],

    stack: [
      "Java",
      "OOP",
      "Encapsulation",
      "Inheritance"
    ]
  }

};


/* =========================================================
   DOM
========================================================= */

const body = document.body;

const header =
  document.getElementById("siteHeader");

const scrollProgress =
  document.getElementById("scrollProgress");

const mobileMenuButton =
  document.getElementById("mobileMenuButton");

const mobileNav =
  document.getElementById("mobileNav");

const commandButton =
  document.getElementById("commandButton");

const commandOverlay =
  document.getElementById("commandOverlay");

const commandInput =
  document.getElementById("commandInput");

const projectModal =
  document.getElementById("projectModal");

const modalClose =
  document.getElementById("modalClose");

const copyEmail =
  document.getElementById("copyEmail");

const copyLabel =
  document.getElementById("copyLabel");


/* =========================================================
   HEADER SCROLL
========================================================= */

function updateHeader() {

  if (window.scrollY > 30) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }

}

window.addEventListener(
  "scroll",
  updateHeader,
  { passive: true }
);

updateHeader();


/* =========================================================
   SCROLL PROGRESS
========================================================= */

function updateScrollProgress() {

  const scrollTop =
    window.scrollY;

  const documentHeight =
    document.documentElement.scrollHeight -
    window.innerHeight;

  const progress =
    documentHeight > 0
      ? (scrollTop / documentHeight) * 100
      : 0;

  scrollProgress.style.width =
    `${progress}%`;

}

window.addEventListener(
  "scroll",
  updateScrollProgress,
  { passive: true }
);

updateScrollProgress();


/* =========================================================
   MOBILE NAV
========================================================= */

function setMobileMenu(open) {

  mobileNav.classList.toggle(
    "open",
    open
  );

  mobileMenuButton.setAttribute(
    "aria-expanded",
    String(open)
  );

  body.classList.toggle(
    "command-open",
    open
  );

}

mobileMenuButton.addEventListener(
  "click",
  () => {

    const isOpen =
      mobileNav.classList.contains("open");

    setMobileMenu(!isOpen);

  }
);


document
  .querySelectorAll(".mobile-nav a")
  .forEach(link => {

    link.addEventListener(
      "click",
      () => setMobileMenu(false)
    );

  });


/* =========================================================
   SMOOTH NAVIGATION
========================================================= */

document
  .querySelectorAll('a[href^="#"]')
  .forEach(link => {

    link.addEventListener(
      "click",
      event => {

        const target =
          document.querySelector(
            link.getAttribute("href")
          );

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      }
    );

  });


/* =========================================================
   ACTIVE NAV
========================================================= */

const sections =
  document.querySelectorAll(
    "main section[id]"
  );

const navLinks =
  document.querySelectorAll(
    "[data-nav]"
  );

const sectionObserver =
  new IntersectionObserver(
    entries => {

      entries.forEach(entry => {

        if (!entry.isIntersecting) {
          return;
        }

        navLinks.forEach(link => {

          link.classList.toggle(
            "active",
            link.dataset.nav ===
            entry.target.id
          );

        });

      });

    },
    {
      rootMargin:
        "-35% 0px -55% 0px"
    }
  );

sections.forEach(section => {
  sectionObserver.observe(section);
});


/* =========================================================
   REVEAL
========================================================= */

const revealObserver =
  new IntersectionObserver(
    entries => {

      entries.forEach(entry => {

        if (
          entry.isIntersecting
        ) {

          entry.target.classList.add(
            "visible"
          );

          revealObserver.unobserve(
            entry.target
          );

        }

      });

    },
    {
      threshold: 0.12
    }
  );


document
  .querySelectorAll(".reveal")
  .forEach(element => {

    revealObserver.observe(element);

  });


/* =========================================================
   PROJECT FILTER
========================================================= */

const filterButtons =
  document.querySelectorAll(
    ".filter"
  );

const projectCards =
  document.querySelectorAll(
    ".project-card"
  );

filterButtons.forEach(button => {

  button.addEventListener(
    "click",
    () => {

      const filter =
        button.dataset.filter;

      filterButtons.forEach(item => {

        item.classList.toggle(
          "active",
          item === button
        );

      });


      projectCards.forEach(card => {

        const categories =
          card.dataset.category
            .split(" ");

        const visible =
          filter === "all" ||
          categories.includes(filter);

        card.classList.toggle(
          "hidden",
          !visible
        );

      });

    }
  );

});


/* =========================================================
   PROJECT MODAL
========================================================= */

function openProject(projectId) {

  const project =
    projects[projectId];

  if (!project) return;


  document.getElementById(
    "modalNumber"
  ).textContent =
    project.number;


  document.getElementById(
    "modalCategory"
  ).textContent =
    project.category;


  document.getElementById(
    "modalEyebrow"
  ).textContent =
    project.eyebrow;


  document.getElementById(
    "modalTitle"
  ).textContent =
    project.title;


  document.getElementById(
    "modalSubtitle"
  ).textContent =
    project.subtitle;


  document.getElementById(
    "modalOverview"
  ).textContent =
    project.overview;


  const features =
    document.getElementById(
      "modalFeatures"
    );

  features.innerHTML = "";

  project.features.forEach(
    feature => {

      const li =
        document.createElement("li");

      li.textContent =
        feature;

      features.appendChild(li);

    }
  );


  const stack =
    document.getElementById(
      "modalStack"
    );

  stack.innerHTML = "";

  project.stack.forEach(
    technology => {

      const tag =
        document.createElement("span");

      tag.textContent =
        technology;

      stack.appendChild(tag);

    }
  );


  projectModal.classList.add(
    "open"
  );

  projectModal.setAttribute(
    "aria-hidden",
    "false"
  );

  body.classList.add(
    "modal-open"
  );

  modalClose.focus();

}


function closeProject() {

  projectModal.classList.remove(
    "open"
  );

  projectModal.setAttribute(
    "aria-hidden",
    "true"
  );

  body.classList.remove(
    "modal-open"
  );

}


document
  .querySelectorAll(
    "[data-open-project]"
  )
  .forEach(button => {

    button.addEventListener(
      "click",
      () => {

        openProject(
          button.dataset.openProject
        );

      }
    );

  });


document
  .querySelectorAll(
    "[data-close-modal]"
  )
  .forEach(element => {

    element.addEventListener(
      "click",
      closeProject
    );

  });


modalClose.addEventListener(
  "click",
  closeProject
);


/* =========================================================
   COMMAND PALETTE
========================================================= */

function openCommandPalette() {

  commandOverlay.classList.add(
    "open"
  );

  commandOverlay.setAttribute(
    "aria-hidden",
    "false"
  );

  setTimeout(
    () => commandInput.focus(),
    50
  );

}


function closeCommandPalette() {

  commandOverlay.classList.remove(
    "open"
  );

  commandOverlay.setAttribute(
    "aria-hidden",
    "true"
  );

  commandInput.value = "";

}


commandButton.addEventListener(
  "click",
  openCommandPalette
);


document
  .querySelectorAll(
    "[data-close-command]"
  )
  .forEach(element => {

    element.addEventListener(
      "click",
      closeCommandPalette
    );

  });


document
  .querySelectorAll(
    "[data-command]"
  )
  .forEach(button => {

    button.addEventListener(
      "click",
      () => {

        const command =
          button.dataset.command;

        closeCommandPalette();

        if (command === "email") {

          window.location.href =
            "mailto:s.wardarehman22@gmail.com";

          return;

        }

        const target =
          document.querySelector(command);

        if (target) {

          target.scrollIntoView({
            behavior: "smooth"
          });

        }

      }
    );

  });


/* =========================================================
   COMMAND SEARCH
========================================================= */

commandInput.addEventListener(
  "input",
  () => {

    const query =
      commandInput.value
        .trim()
        .toLowerCase();

    document
      .querySelectorAll(
        ".command-options button"
      )
      .forEach(button => {

        const text =
          button.textContent
            .toLowerCase();

        button.style.display =
          !query ||
          text.includes(query)
            ? "grid"
            : "none";

      });

  }
);


/* =========================================================
   KEYBOARD CONTROLS
========================================================= */

document.addEventListener(
  "keydown",
  event => {

    if (
      (event.ctrlKey ||
       event.metaKey) &&
      event.key.toLowerCase() === "k"
    ) {

      event.preventDefault();

      openCommandPalette();

    }


    if (event.key === "Escape") {

      closeProject();

      closeCommandPalette();

      setMobileMenu(false);

    }

  }
);


/* =========================================================
   COPY EMAIL
========================================================= */

copyEmail.addEventListener(
  "click",
  async () => {

    const email =
      "s.wardarehman22@gmail.com";

    try {

      await navigator.clipboard.writeText(
        email
      );

      copyLabel.textContent =
        "Copied";

      copyLabel.style.color =
        "var(--white)";

      setTimeout(
        () => {

          copyLabel.textContent =
            "Copy";

          copyLabel.style.color =
            "";

        },
        1800
      );

    } catch {

      window.location.href =
        `mailto:${email}`;

    }

  }
);


/* =========================================================
   CURRENT YEAR
========================================================= */

document.getElementById(
  "currentYear"
).textContent =
  new Date().getFullYear();


/* =========================================================
   POINTER SYSTEM
========================================================= */

const cursorDot =
  document.querySelector(
    ".cursor-dot"
  );

const cursorRing =
  document.querySelector(
    ".cursor-ring"
  );


if (
  window.matchMedia(
    "(pointer: fine)"
  ).matches
) {

  let mouseX = 0;
  let mouseY = 0;

  let ringX = 0;
  let ringY = 0;


  window.addEventListener(
    "mousemove",
    event => {

      mouseX =
        event.clientX;

      mouseY =
        event.clientY;

      cursorDot.style.left =
        `${mouseX}px`;

      cursorDot.style.top =
        `${mouseY}px`;

    }
  );


  function animateCursor() {

    ringX +=
      (mouseX - ringX) * .14;

    ringY +=
      (mouseY - ringY) * .14;

    cursorRing.style.left =
      `${ringX}px`;

    cursorRing.style.top =
      `${ringY}px`;

    requestAnimationFrame(
      animateCursor
    );

  }

  animateCursor();


  document
    .querySelectorAll(
      "a, button, .project-card"
    )
    .forEach(element => {

      element.addEventListener(
        "mouseenter",
        () => {

          cursorRing.classList.add(
            "active"
          );

        }
      );

      element.addEventListener(
        "mouseleave",
        () => {

          cursorRing.classList.remove(
            "active"
          );

        }
      );

    });

}


/* =========================================================
   MAGNETIC BUTTONS
========================================================= */

document
  .querySelectorAll(".magnetic")
  .forEach(button => {

    button.addEventListener(
      "mousemove",
      event => {

        const rect =
          button.getBoundingClientRect();

        const x =
          event.clientX -
          rect.left -
          rect.width / 2;

        const y =
          event.clientY -
          rect.top -
          rect.height / 2;

        button.style.transform =
          `translate(${x * .08}px, ${y * .08}px)`;

      }
    );


    button.addEventListener(
      "mouseleave",
      () => {

        button.style.transform =
          "";

      }
    );

  });


/* =========================================================
   PROJECT CARD POINTER RESPONSE
========================================================= */

document
  .querySelectorAll(
    ".featured-project"
  )
  .forEach(card => {

    card.addEventListener(
      "mousemove",
      event => {

        if (
          window.innerWidth < 900
        ) return;

        const rect =
          card.getBoundingClientRect();

        const x =
          event.clientX -
          rect.left;

        const y =
          event.clientY -
          rect.top;

        const rotateY =
          ((x / rect.width) - .5) * 2;

        const rotateX =
          ((y / rect.height) - .5) * -2;

        card.style.transform =
          `perspective(1200px)
           rotateX(${rotateX}deg)
           rotateY(${rotateY}deg)`;

      }
    );


    card.addEventListener(
      "mouseleave",
      () => {

        card.style.transform =
          "";

      }
    );

  });


/* =========================================================
   IMAGE / CONTENT SAFETY
========================================================= */

window.addEventListener(
  "load",
  () => {

    document.documentElement
      .classList.add("loaded");

  }
);