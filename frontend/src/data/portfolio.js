export const profile = {
  name: "Muhammad Ammar Tauqir",
  shortName: "Ammar Tauqir",
  email: "ammar.tauqir2@gmail.com",
  location: "Ingolstadt, Germany",
  github: "https://github.com/ammartauqir",
  linkedin: "https://www.linkedin.com/in/muhammad-ammar-tauqir-5754339b/",
  aiResume: "https://huggingface.co/spaces/AmmarTauqir/virtual_resume",
};

export const professionalFocus = [
  {
    title: "Software engineering & developer tools",
    detail: "C++ code generation, developer tooling, and software build and release workflows.",
    project: "developer-tools",
  },
  {
    title: "Test automation & CI/CD",
    detail: "System, integration and regression testing, reusable automation and scheduled Jenkins pipelines.",
    project: "test-automation",
  },
  {
    title: "Embedded software & robotics",
    detail: "Embedded infotainment software, power management, camera-based localization and 3D perception.",
    project: "embedded-systems",
  },
];

export const education = [
  { date: "2018–2021", degree: "M.Sc. Automation & Robotics", institution: "TU Dortmund, Germany" },
  { date: "2012–2016", degree: "B.Sc. Electrical Engineering", institution: "University of the Punjab, Pakistan" },
];

export const skills = [
  { area: "Software & systems", tools: ["C", "C++", "Python", "Linux", "Bash", "Git"] },
  { area: "Automation & delivery", tools: ["Jenkins", "Groovy", "Docker", "CI/CD", "System & integration testing"] },
  { area: "Robotics & perception", tools: ["OpenCV", "PyTorch", "LiDAR", "ROS", "CAN", "Sensor fusion"] },
  { area: "Web & applied AI", tools: ["TypeScript", "Next.js", "React", "Supabase", "Gradio", "OpenAI API"] },
];

export const languages = ["English · business fluent", "German · certified B1", "Urdu · native"];

// Public-facing summaries only: no employer source code, internal names, private links,
// customer data, or unsupported impact figures.
export const projects = [
  {
    id: "developer-tools",
    title: "Developer tools & code generation",
    name: "Developer tools",
    category: "Software engineering",
    year: "Professional work",
    type: "Automotive software · e.solutions",
    visual: "ai",
    summary: "Helping transform structured specifications into C++ state-machine code and automating software delivery.",
    tags: ["C++", "JSON", "Developer tooling", "CI/CD"],
    question: "How can teams reduce repetitive development and release work?",
    approach: "Use structured specifications to generate state-machine code, and automate recurring build and release steps through CI pipelines.",
    contribution: "I contributed to a generator that produces C++ state-machine code from JSON specifications and created Jenkins build and release pipelines.",
    next: "A possible independent demonstration would use a small, original state-machine specification, generated code and automated tests.",
    evidence: "This is a qualitative, public-facing summary of professional work. Employer code, specifications and internal results are not published, and no numerical productivity improvement is claimed.",
  },
  {
    id: "test-automation",
    title: "Automating system-level validation",
    name: "Test automation",
    category: "Software engineering",
    year: "Professional work",
    type: "Automotive software · e.solutions",
    visual: "ai",
    summary: "Connecting reusable infotainment system-test tooling with continuous integration and recurring validation.",
    tags: ["System testing", "Jenkins", "CI/CD", "Automation"],
    question: "How can repeatable integration and regression checks become part of a team's routine?",
    approach: "Combine system-test tooling, repeatable test workflows and scheduled CI runs to exercise software consistently.",
    contribution: "I co-developed a system-test automation tool, redesigned automation for integration into CI/CD, and created Jenkins pipelines for scheduled system, integration and regression tests.",
    next: "A standalone example could demonstrate deterministic replay, failure reporting and CI integration using public or synthetic inputs.",
    evidence: "Shared ownership is intentional. Internal test assets, logs and performance figures are not included; no quantified savings or coverage results are claimed.",
  },
  {
    id: "embedded-systems",
    title: "Reliable embedded software",
    name: "Embedded software",
    category: "Embedded systems",
    year: "Professional work",
    type: "Automotive gateway & infotainment",
    visual: "localization",
    summary: "Developing and testing gateway software and device behavior across startup, shutdown and thermal management.",
    tags: ["Embedded software", "C++", "Linux", "Validation"],
    question: "How do embedded devices behave predictably throughout their operating lifecycle?",
    approach: "Develop and validate device lifecycle behavior, including startup and shutdown, and contribute to thermal management.",
    contribution: "I developed and tested infotainment gateway software, implemented and tested power-management behavior, and contributed to a thermal management service.",
    next: "Independent device and state-machine examples can demonstrate lifecycle testing without exposing employer-specific software.",
    evidence: "This overview omits proprietary specifications, source code and customer details. No reliability or latency benchmark is claimed.",
  },
  {
    id: "lidar-segmentation",
    title: "Understanding a world of points",
    name: "LiDAR Semantic Segmentation",
    category: "Perception",
    year: "2020–2021",
    type: "Master’s thesis · Continental ADAS",
    visual: "lidar",
    summary:
      "Training and evaluating semantic segmentation models for automotive LiDAR point clouds across datasets.",
    tags: ["3D perception", "Machine learning", "LiDAR"],
    question:
      "How can a system turn an unstructured point cloud into a meaningful understanding of its surroundings?",
    approach:
      "During my internship and master’s thesis at Continental ADAS, I trained a 3D U-Net to assign LiDAR points to 18 road-scene categories, compared performance across datasets, and evaluated model changes in ablation studies.",
    contribution:
      "Training and evaluation of semantic-segmentation models, including cross-dataset comparison and ablation experiments.",
    next: "Cross-dataset generalization, robustness to sparse observations, and the relationship between perception quality and downstream decisions.",
    evidence:
      "This overview describes the work listed in my profile. A thesis PDF, reproducible benchmark, and public implementation are not linked here; please contact me for further details.",
  },
  {
    id: "thermal-vision",
    title: "Seeing beyond visible light",
    name: "Thermal Vision System",
    category: "Perception",
    year: "2020",
    type: "Thermal imaging · collaboration",
    visual: "thermal",
    summary:
      "Tracking breathing patterns from thermal video for an art installation.",
    tags: ["Sensor fusion", "Computer vision", "Thermal imaging"],
    question:
      "What can complementary sensors reveal when a single view is incomplete?",
    approach:
      "In a 2020 project with the Academy of Theater and Digitality, I tracked the nose in thermal images and analysed temperature changes to detect breathing patterns.",
    contribution:
      "Thermal-camera nose tracking and temperature-pattern analysis.",
    next: "Comparing individual sensors with fused inputs under controlled changes in illumination, with explicit accuracy and latency measurements.",
    evidence:
      "The interactive comparison on this website is a synthetic illustration, not a thermal capture or an evaluation of this project. Measured results and public code are not supplied here.",
  },
  {
    id: "camera-localization",
    title: "Finding position through perspective",
    name: "Camera-based Localization",
    category: "Robotics",
    year: "2019–2020",
    type: "Research assistant · TU Dortmund",
    visual: "localization",
    summary:
      "Camera-based localization for logistics spaces, connecting visual information to physical position.",
    tags: ["Localization", "Multi-view geometry", "Robotics"],
    question:
      "How can cameras provide useful position estimates inside a logistics environment?",
    approach:
      "As a research assistant at TU Dortmund’s FLW InnovationLab, I developed Python software that synchronized images from multiple cameras and triangulated keypoints to estimate 3D object positions in logistics halls.",
    contribution:
      "Development of the camera synchronization and multi-view localization software during my research-assistant role.",
    next: "Understanding sensitivity to camera placement, calibration error, and temporary occlusion.",
    evidence:
      "The role and project are described in my existing profile. Quantitative localization results, datasets, and a public implementation are not linked here.",
  },
  {
    id: "study-assistant",
    links: [{ label: "Visit myStudyDreams", url: "https://www.mystudydreams.com" }],
    title: "Making knowledge more approachable",
    name: "myStudyDreams",
    category: "Applied AI",
    year: "Exploration",
    type: "Independent web application",
    visual: "ai",
    summary:
      "A web application helping international students prepare to study in Germany.",
    tags: ["Next.js", "TypeScript", "Supabase", "Applied AI"],
    question:
      "How can student guidance and profile management be made more reliable and accessible?",
    approach:
      "The platform includes student intake and profiles, study-readiness guidance, study-direction support and cost estimation. The web application uses Next.js, TypeScript and Supabase for its profile workflow.",
    contribution:
      "I built sign-in and student profiles, including version checks to prevent conflicting updates from overwriting newer edits.",
    next: "Evaluate guidance accuracy, improve the application journey and test profile-update edge cases.",
    evidence:
      "The case study describes implemented functionality, not a measured improvement in student outcomes. The public website is linked below.",
  },
  {
    id: "portfolio-assistant",
    title: "An interactive résumé assistant",
    name: "Portfolio assistant",
    category: "Applied AI",
    year: "Independent project",
    type: "Python · Gradio · OpenAI API",
    visual: "ai",
    summary: "A question-answering interface for exploring professional experience and projects.",
    tags: ["Python", "Gradio", "OpenAI API", "Grounding"],
    question: "How can visitors ask specific questions about a résumé while keeping unsupported answers explicit?",
    approach: "Provide a conversational interface using résumé material as context, with explicit handling of questions the available material does not answer. This portfolio also includes a separate browser-local guide.",
    contribution: "I built the independent Python and Gradio chatbot and integrated the OpenAI API.",
    next: "Evaluate answers against approved public profile facts in English and German, including questions that cannot be answered.",
    evidence: "The external chatbot and the local portfolio guide are separate implementations. The external chatbot is not linked here pending a review of its résumé knowledge base. No accuracy benchmark is claimed.",
  },
  {
    id: "esp32-dashboard",
    title: "An ESP32 touchscreen dashboard",
    name: "ESP32 dashboard",
    category: "Embedded systems",
    year: "Independent project",
    type: "Embedded C++ · connected device",
    visual: "localization",
    summary: "A personal touchscreen device combining system status, volume controls and a Wi-Fi-synchronized clock.",
    tags: ["ESP32", "C++", "Wi-Fi", "User interface"],
    question: "How can an embedded interface surface useful system information and controls?",
    approach: "Use ESP32 firmware to display system status and time and provide a touchscreen interface for volume control.",
    contribution: "I wrote the C++ firmware for the dashboard's volume controls, system status and Wi-Fi-synchronized clock.",
    next: "Prepare a shareable demonstration and test reconnection behavior.",
    evidence: "The project is described without a public source link or measurements. A demo and reproducible setup are not yet published here.",
  },
  {
    id: "autonomous-flight",
    title: "From signals to flight",
    name: "Autonomous RC Plane",
    category: "Robotics",
    year: "Exploration",
    type: "Navigation + control",
    visual: "flight",
    summary:
      "Exploring RC aircraft, navigation, sensor fusion, and custom control systems.",
    tags: ["Control systems", "Navigation", "Embedded"],
    question:
      "How do sensing, control, and hardware come together in an autonomous aircraft?",
    approach:
      "My RC and robotics interests include GPS-based navigation, real-time sensor fusion, motors, ESCs, servos, and custom controllers.",
    contribution:
      "Hands-on exploration of RC hardware and autonomous-control systems, as described in my existing portfolio.",
    next: "Separating simulation from hardware experiments, and evaluating behavior under sensor noise and external disturbances.",
    evidence:
      "Flight-test logs, benchmark results, and a public implementation are not linked here. Contact me for the current project status.",
  },
  {
    id: "smart-home",
    title: "Connecting a home’s moving parts",
    name: "Smart Home Automation",
    category: "Applied AI",
    year: "Exploration",
    type: "Connected systems",
    visual: "ai",
    summary:
      "Exploring connected devices, automation, and AI-assisted home operations.",
    tags: ["Home Assistant", "MQTT", "Automation"],
    question:
      "How can connected devices work together to make everyday routines simpler?",
    approach:
      "The smart-home project in my portfolio explores Home Assistant integration, MQTT messaging, voice interfaces, energy optimization, and security monitoring.",
    contribution:
      "Home-automation and connected-device exploration as described in my project portfolio.",
    next: "Evaluating reliability, useful automation, and the tradeoff between convenience and privacy.",
    evidence:
      "This is a project overview. Measured energy savings, deployment details, and a public implementation are not supplied here. Please ask for the current project status.",
  },
];

export const experience = [
  {
    date: "Late 2024 — present",
    role: "Software Engineer",
    place: "e.solutions GmbH",
    detail: "Embedded software, developer tooling and release engineering.",
  },
  {
    date: "2022 — 2024",
    role: "Software Test Engineer",
    place: "e.solutions GmbH",
    detail: "Co-developed system-test tooling, redesigned test automation and integrated recurring validation into CI/CD.",
  },
  {
    date: "2021 — 2022",
    role: "Engineering Consultant",
    place: "ALTEN GmbH · assigned to e.solutions",
    detail: "Developed and tested software for an automotive infotainment gateway.",
  },
  {
    date: "2020 — 2021",
    role: "Internship & Master’s Thesis",
    place: "Continental · ADAS",
    detail:
      "LiDAR point-cloud semantic segmentation using machine-learning methods.",
  },
  {
    date: "2019 — 2020",
    role: "Research Assistant",
    place: "TU Dortmund · FLW InnovationLab",
    detail: "Camera-based localization for logistics halls.",
  },
  {
    date: "2017 — 2018",
    role: "Embedded Systems Engineer",
    place: "AVIACELL Technologies",
    detail: "Implemented camera-based vehicle speed estimation and lane departure warning algorithms in C/C++, with embedded controller work and CAN simulation.",
  },
];

export const interests = [
  {
    number: "01",
    title: "Perceiving the physical world",
    text: "3D scene understanding, complementary sensors, and visual information that can support real decisions.",
    question:
      "How can perception remain useful when observations are incomplete?",
    tags: "3D PERCEPTION / SENSOR FUSION",
  },
  {
    number: "02",
    title: "Connecting perception to action",
    text: "Localization, navigation, and the practical relationship between sensing, control, and robotic hardware.",
    question:
      "How should uncertainty in sensing influence a system’s next action?",
    tags: "LOCALIZATION / AUTONOMY",
  },
  {
    number: "03",
    title: "Building useful intelligence",
    text: "AI systems that help people work and learn, with attention to grounding, evaluation, and clear limitations.",
    question:
      "How do we distinguish a convincing AI response from a useful one?",
    tags: "APPLIED AI / EVALUATION",
  },
];
