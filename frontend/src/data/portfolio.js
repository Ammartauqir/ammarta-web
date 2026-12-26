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
  { date: "Oct 2018 – Aug 2021", degree: "M.Sc. Automation & Robotics", institution: "TU Dortmund, Germany" },
  { date: "2012–2016 academic session", degree: "B.Sc. Electrical Engineering", institution: "University of the Punjab, Pakistan" },
];

export const skills = [
  { area: "Software & systems", tools: ["C", "C++", "Python", "Linux", "Bash", "Git"] },
  { area: "Automation & delivery", tools: ["Jenkins", "Groovy", "Docker", "CI/CD", "System & integration testing"] },
  { area: "Robotics & perception", tools: ["OpenCV", "PyTorch", "LiDAR", "ROS", "CAN", "Sensor fusion"] },
  { area: "Web & applied AI", tools: ["TypeScript", "Next.js", "React", "Supabase", "Gradio", "FastAPI", "OpenAI API"] },
  { area: "Earlier CV-listed tools & hardware", tools: ["TensorFlow", "scikit-learn", "MATLAB/Simulink", "SQL", "Raspberry Pi", "Jetson TX2", "I²C", "SPI"] },
];

// The CV inventory identifies these as professional tools; it does not establish
// years of use, mastery ratings, or the implementation language of the generator.
export const professionalTools = ["Python", "C++", "Bash", "Groovy", "Jenkins", "Docker", "Linux"];

export const scholarProfile = "https://scholar.google.com/citations?user=ruTpR3gAAAAJ&hl=en";

export const researchAward = {
  competition: "IEEE ComSoc Student Competition",
  project: "WiVi-Pass",
  year: 2021,
  team: "TU Dortmund",
  url: "https://www.comsoc.org/engagement-community/competitions/ieee-comsoc-student-competition/winners",
};

// Keep the author order from each publisher. The full bylines are in the BibTeX download.
export const publishedWorks = [
  {
    year: 2020,
    kind: "Demo abstract",
    title: "Demo Abstract: Perception vs. Reality - Never Believe in What You See",
    authors: "Y. Huang, F.-J. Wu, …, A. Tauqir, Y. Wang",
    venue: "19th ACM/IEEE International Conference on Information Processing in Sensor Networks (IPSN)",
    pages: "363–364",
    summary: "We combined stereo camera images with Bluetooth signals to locate objects in 3D and detect when the two systems disagreed.",
    url: "https://doi.org/10.1109/IPSN48710.2020.000-5",
    pdf: "https://conferences.computer.org/cpsiot/pdfs/IPSN2020-2ZapWCkbA6ELdouTqExUlt/549700a363/549700a363.pdf",
  },
  {
    year: 2017,
    kind: "Journal article",
    title: "Performance Analysis of Millimeter Wave in Satellite-Earth Systems",
    authors: "Shakeel-ur-Rehman, M. A. Tauqir, M. Iqbal",
    venue: "International Journal of Computer Science and Network Security (IJCSNS), 17(7)",
    pages: "258–266",
    summary: "We modelled how rain, clouds and atmospheric gases affect radio links between low Earth orbit satellites and ground stations.",
    url: "https://www.academia.edu/69134992/Performance_Analysis_of_Millimeter_Wave_in_Satellite_Earth_Systems",
  },
  {
    year: 2017,
    kind: "Journal article",
    title: "Design of an Autonomous Surveillance Quad Copter",
    authors: "M. K. Khan, A. Tauqir, H. Muazzam, O. M. Butt",
    venue: "Journal of Quality and Technology Management, 13(1)",
    pages: "85–98",
    summary: "We built a quadcopter that navigated by GPS, controlled its own flight and transmitted live video to a ground station.",
    url: "https://pu.edu.pk/images/journal/iqtm/PDF-FILES/005-V_XIII_I%2CJune2017.pdf",
  },
  {
    year: 2016,
    kind: "Conference paper",
    title: "Comparative analysis of motion planning techniques for autonomous mobile robots",
    authors: "A. Ullah, H. Muazzam, M. A. Tauqir, B. T. Mehmood",
    venue: "International Conference on Open Source Systems & Technologies (ICOSST)",
    pages: "23–28",
    summary: "We compared classical and heuristic planning methods by measuring the length of the routes they found and how long they took to compute.",
    url: "https://doi.org/10.1109/ICOSST.2016.7838332",
  },
];

// Thesis research is separate from the bibliography. The guide uses the
// submission outcome only when the visitor asks about the manuscript.
export const lidarSubmission = "Ammar was the first author of a LiDAR manuscript based on his master’s thesis at Continental ADAS. ICRA 2022 did not accept it for publication.";

export const publications = publishedWorks.map(
  (p) => `${p.authors} (${p.year}). ${p.title}. ${p.venue}, pp. ${p.pages}.`,
);

// Additional public-safe evidence from the owner-approved CV inventory. No
// unpublished metrics, internal employer names, attachments or referee data.
// These are separate from the featured case studies, not new measured results.
export const additionalProjects = [
  { title: "Satellite signal modelling", date: "2017 project", context: "Internship project", detail: "Modelled satellite signal attenuation under atmospheric and weather conditions to evaluate ground-station reception. Exact internship dates are not confirmed." },
  { title: "Indoor stereo-camera localization", date: "2020", context: "TU Dortmund · academic collaboration", detail: "Built the stereo-camera subsystem for indoor person localization and sent position estimates for comparison with independent Bluetooth measurements." },
  { title: "Visual SLAM", date: "2019", context: "TU Dortmund · academic project", detail: "Combined image keypoints, odometry and loop closure to map indoor spaces." },
  { title: "Mobile robot path planning", date: "2016", context: "Bachelor’s thesis", detail: "Used a genetic algorithm to optimize potential fields and step size for obstacle avoidance." },
  { title: "Autonomous quadcopter", date: "2017 project", context: "University of the Punjab · team project", detail: "Designed the controller and integrated subsystems as part of a team building an autonomous quadcopter." },
  { title: "Bluetooth vehicle controller", date: "2016", context: "Embedded systems project", detail: "Worked on hardware and embedded software for a mobile app that controlled vehicle locks and ignition over Bluetooth." },
  { title: "Vehicle speed estimation and lane departure warning", date: "2018", context: "AVIACELL · professional project", detail: "Estimated speed from distance changes across camera frames; detected lane markings and fitted curves to estimate lane boundaries and signal departures." },
  { title: "Image dehazing", date: "2017", context: "University of the Punjab · academic project", detail: "Applied the dark channel prior to improve visibility in foggy images." },
  { title: "Microcontroller and robotics coursework", date: "2015–2016", context: "University of the Punjab · coursework", detail: "Worked on a scaled parking model with UART-connected microcontrollers and a line-following robot using colour sensors and sonar obstacle avoidance." },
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
    evidence: "This is a qualitative, public-facing summary of professional work. Employer code, specifications and internal results are not published, and no numerical productivity improvement is claimed. JSON is the input and C++ the output; the implementation language of the generator is not documented.",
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
      "I tested how well a 3D U-Net trained on one LiDAR dataset could classify points in another.",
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
    year: "From 2019 · past project",
    type: "Research assistant · TU Dortmund",
    visual: "localization",
    summary:
      "Camera-based localization for logistics spaces, connecting visual information to physical position.",
    tags: ["Localization", "Multi-view geometry", "Robotics"],
    question:
      "How can cameras provide useful position estimates inside a logistics environment?",
    approach:
      "As a research assistant at TU Dortmund’s FLW InnovationLab, I developed Python software that synchronized images from at least three cameras per object and triangulated keypoints to estimate 3D object positions in logistics halls.",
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
    type: "Python · FastAPI · OpenAI API",
    visual: "ai",
    summary: "A question-answering interface for exploring professional experience and projects.",
    tags: ["Python", "Gradio", "OpenAI API", "Grounding"],
    question: "How can visitors ask specific questions about a résumé while keeping unsupported answers explicit?",
    approach: "The original Gradio prototype answered questions using résumé material. The browser answers common questions from this portfolio. By default, more complex questions and follow-ups go to OpenAI through a Vercel proxy and a Python FastAPI service on Hugging Face. Visitors can choose local answers only under Privacy.",
    contribution: "I built the original independent Python and Gradio chatbot and integrated the OpenAI API. The current integration uses an authenticated FastAPI endpoint in a Docker Space.",
    next: "Evaluate answers against approved public profile facts in English and German, including questions that cannot be answered.",
    evidence: "The local guide also provides a fallback when AI is unavailable. The AI service uses only the approved public portfolio snapshot and has no notification or contact-collection tools. No accuracy benchmark is claimed.",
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
    date: "Nov 2024 – present",
    role: "Software Engineer",
    place: "e.solutions GmbH",
    detail: "Embedded infotainment software, C++ code generation and software build and release workflows.",
  },
  {
    date: "Nov 2022 – Nov 2024",
    role: "Software Test Engineer",
    place: "e.solutions GmbH",
    detail: "Co-developed system-test tooling, redesigned test automation and integrated recurring validation into CI/CD.",
  },
  {
    date: "Nov 2021 – Nov 2022",
    role: "Engineering Consultant",
    place: "ALTEN GmbH · assigned to e.solutions",
    detail: "Developed and tested embedded software for an automotive infotainment gateway. Employed by ALTEN GmbH and assigned to e.solutions.",
  },
  {
    date: "Nov 2020 – Aug 2021",
    role: "Internship & Master’s Thesis",
    place: "Continental · ADAS",
    project: "lidar-segmentation",
    detail: "Trained a 3D U-Net to classify LiDAR points into 18 road-scene categories and evaluated how well it worked across datasets.",
  },
  {
    date: "Started Mar 2019 · past role",
    role: "Research Assistant",
    place: "TU Dortmund · FLW InnovationLab",
    detail: "Camera-based localization for logistics halls.",
  },
  {
    date: "Aug 2017 – Oct 2018",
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
