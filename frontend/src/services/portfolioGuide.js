import { additionalProjects, education, experience, interests, languages, profile, professionalTools, projects, publications, skills } from "../data/portfolio";

const words = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter(
      (word) =>
        word.length > 2 &&
        ![
          "the",
          "and",
          "his",
          "her",
          "this",
          "that",
          "what",
          "does",
          "with",
          "about",
          "have",
          "ammar",
          "tauqir",
          "can",
          "you",
          "how",
          "for",
          "are",
        ].includes(word),
    );
const source = (label, to) => ({ label, to });

// A deliberately non-generative, browser-local guide. Answers are extracted from
// the same records used by the site; visitor questions are never transmitted.
export function answerPortfolioQuestion(question, projectId = null) {
  const q = question.toLowerCase();
  const context = projects.find((p) => p.id === projectId);
  const namedProject = projects.find(
    (p) =>
      q.includes(p.name.toLowerCase()) ||
      q.includes(p.id) ||
      (p.id === "thermal-vision" && /thermal (vision|video|imaging|camera)|breathing/.test(q)) ||
      (p.id === "embedded-systems" && /gateway|power management|startup|shutdown|thermal management/.test(q)) ||
      (p.id === "developer-tools" && /code generator|code generation|state.machine|developer tools/.test(q)) ||
      (p.id === "test-automation" && /test automation|system.test|regression test|jenkins pipeline/.test(q)) ||
      (p.id === "esp32-dashboard" && /esp32|touchscreen/.test(q)) ||
      (p.id === "portfolio-assistant" && /résumé assistant|resume assistant|portfolio assistant|chatbot/.test(q)) ||
      (p.id === "lidar-segmentation" && /lidar|point.cloud/.test(q)) ||
      (p.id === "camera-localization" && /camera|localization/.test(q)) ||
      (p.id === "autonomous-flight" && /plane|flight/.test(q)) ||
      (p.id === "study-assistant" && /mystudydreams|study assistant|student profiles/.test(q)) ||
      (p.id === "smart-home" && /smart.home|home.automation|mqtt/.test(q)),
  );
  const project = namedProject || context;
  if (
    /salary|married|religion|politic|admission chance|guarantee|visa|citizenship/.test(
      q,
    )
  )
    return {
      text: "That information is not available in this portfolio. Please ask Ammar directly rather than infer personal details or commitments.",
      sources: [source("Contact Ammar", "/contact")],
    };
  if (/contact|email|reach him|hire|availability|is he available/.test(q))
    return {
      text: `You can reach Ammar at ${profile.email}. He is based in ${profile.location}. Current availability and collaboration arrangements should be confirmed directly with him.`,
      sources: [source("Contact details", "/contact")],
    };
  if (
    /who is|introduce|tell me about ammar|about yourself|about him|overview/.test(
      q,
    )
  )
    return {
      text: `Ammar Tauqir is a software engineer based in ${profile.location}. He works at e.solutions on embedded software, developer tools, test automation and CI/CD. His research background includes LiDAR semantic segmentation and camera-based localization.`,
      sources: [
        source("About Ammar", "/about"),
        source("Selected work", "/projects"),
      ],
    };
  if (
    /salary|private|internal source|confidential|customer name|phone number|home address/.test(q)
  )
    return {
      text: "Those details are not part of this public portfolio. Please contact Ammar for information he can share.",
      sources: [source("Contact Ammar", "/contact")],
    };
  if (/publication|publikationen|papers?|veröffentlichungen|veroeffentlichungen/.test(q)) {
    return {
      text: publications.join("\n\n"),
      sources: [source("Research & publications", "/about#publications")],
    };
  }
  const extra = additionalProjects.find(p =>
    q.includes(p.title.toLowerCase()) ||
    (p.title === "Visual SLAM" && /\bslam\b/.test(q)) ||
    (p.title === "Mobile robot path planning" && /path planning|pathfinding|pfadplanung|genetic algorithm/.test(q)) ||
    (p.title === "Satellite signal modelling" && /satellite|satellit/.test(q)) ||
    (p.title === "Autonomous quadcopter" && /quadcopter|quadrokopter/.test(q)) ||
    (p.title === "Bluetooth vehicle controller" && /bluetooth.*vehicle|bluetooth.*fahrzeug/.test(q))
  );
  if (extra) return {
    text: `${extra.title} · ${extra.date} · ${extra.context}\n\n${extra.detail}`,
    sources: [source("Additional engineering projects", "/about#additional-projects")],
  };
  if (
    project &&
    /result|benchmark|accurac|evidence|limitation|source code|github|report|paper|dataset/.test(
      q,
    )
  )
    return {
      text: `${project.name}: ${project.evidence}`,
      sources: [
        source("Evidence & limitations", `/projects/${project.id}#evidence`),
        source("Contact for details", "/contact"),
      ],
    };
  if (project && /contribut|role|personally|implement|did he|did ammar/.test(q))
    return {
      text: project.contribution,
      sources: [
        source("His contribution", `/projects/${project.id}#contribution`),
      ],
    };
  if (project && /next|future|question|research direction/.test(q))
    return {
      text: `${project.question}\n\nA direction to explore: ${project.next}`,
      sources: [source("Project overview", `/projects/${project.id}`)],
    };
  if (
    project &&
    (namedProject || /project|approach|explain|work|tell|method/.test(q))
  )
    return {
      text: `${project.name}\n\n${project.approach}`,
      sources: [source("Read the project", `/projects/${project.id}`)],
    };
  if (
    /educat|degree|university|master|bachelor|cv|resume|qualification/.test(q)
  )
    return {
      text: education.map((item) => `${item.degree} · ${item.institution} (${item.date})`).join("\n\n"),
      sources: [
        source("Education & experience", "/about#education"),
        source("Print / save profile as PDF", "/about#cv"),
      ],
    };
  if (/language|german|deutsch|english|urdu|sprach/.test(q))
    return {
      text: languages.join("\n"),
      sources: [source("Languages & qualifications", "/about#languages")],
    };
  if (/research|phd|academic|thesis|publication|paper/.test(q))
    return {
      text: `His research background includes LiDAR semantic segmentation at Continental ADAS and camera-based localization as a research assistant at TU Dortmund. His interests span ${interests.map((i) => i.title.toLowerCase()).join(", ")}.\n\nPlease confirm publication details and prospective research arrangements directly with Ammar.`,
      sources: [
        source("Research interests", "/research"),
        source("LiDAR thesis project", "/projects/lidar-segmentation"),
        source("Research record", "/about#publications"),
      ],
    };
  if (/experience|career|job|automotive|professional|background/.test(q))
    return {
      text: experience
        .map((e) => `${e.role} · ${e.place} (${e.date})\n${e.detail}`)
        .join("\n\n"),
      sources: [source("Experience timeline", "/about#experience")],
    };
  if (
    /skill|python|react|flask|linux|program|typescript|c\+\+|tech stack|jenkins|docker|ci\/cd/.test(q)
  )
    return {
      text: `Professional tools: ${professionalTools.join(", ")}.\n\n` + skills.map((group) => `${group.area}: ${group.tools.join(", ")}`).join("\n\n") + "\n\nSee individual projects for context; not every tool was used on every project.",
      sources: [
        source("Technical background", "/about#skills"),
        source("Explore projects", "/projects"),
      ],
    };
  if (/fit|match|collaborat/.test(q))
    return {
      text: "For research collaboration, start with his LiDAR thesis work and camera-localization research experience. For engineering roles, look at automotive testing tools, embedded systems, and full-stack AI projects. This guide cannot judge admission chances or guarantee a match; the project evidence and a direct conversation are the best next steps.",
      sources: [
        source("Research background", "/research"),
        source("Professional experience", "/about#experience"),
        source("Start a conversation", "/contact"),
      ],
    };
  if (/project|work|built|build/.test(q))
    return {
      text: "Explore developer tools, system-test automation, embedded software, LiDAR semantic segmentation, camera localization, myStudyDreams and independent embedded and AI projects. Choose a case study for the approach, contribution and evidence.",
      sources: projects
        .slice(0, 3)
        .map((p) => source(p.name, `/projects/${p.id}`)),
    };
  if (/^(hi|hello|hey|help)[.! ]*$/.test(q))
    return {
      text: "Hello! I can help you explore Ammar’s projects, research background, experience, and contact details. Ask about a specific project or choose a suggested question.",
      sources: [
        source("Selected projects", "/projects"),
        source("Research interests", "/research"),
      ],
    };
  const tokens = words(q);
  const ranked = projects
    .map((p) => ({
      project: p,
      score: tokens.reduce(
        (n, token) =>
          n +
          (words(
            `${p.name} ${p.summary} ${p.approach} ${p.tags.join(" ")}`,
          ).includes(token)
            ? 1
            : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);
  if (ranked[0]?.score >= 2)
    return {
      text: `The closest documented project is ${ranked[0].project.name}. ${ranked[0].project.summary}\n\nThe portfolio may not address every part of your question; the source below contains the available detail.`,
      sources: [source("Related project", `/projects/${ranked[0].project.id}`)],
    };
  return {
    text: "I don’t have a supported answer to that in this portfolio. I can help with research, projects, education, skills, and experience. For other questions, contact Ammar.",
    sources: [
      source("Research", "/research"),
      source("Contact Ammar", "/contact"),
    ],
  };
}
