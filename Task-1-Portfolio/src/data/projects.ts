export type ProjectCategory =
  | 'Artificial Intelligence'
  | 'Machine Learning'
  | 'Computer Vision'
  | 'Full Stack'
  | 'Productivity'
  | 'Cybersecurity';

export type ProjectStatus =
  | 'Live Web App'
  | 'Active Development'
  | 'Experimental Build'
  | 'Prototype'
  | 'Details Updating';

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  slug: string;
  subtitle: string;
  category: string;
  filterCategories: ProjectCategory[];
  shortDescription: string;
  fullDescription: string;
  objective: string;
  features: string[];
  technologies: string[];
  status: ProjectStatus;
  statusNote: string;
  thumbnail: string;
  preview: string;
  gallery: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
  featuredLayout?: 'fullbleed' | 'split-left' | 'split-right' | 'panoramic';
  accent: 'violet' | 'cyan' | 'blue' | 'mixed';
  technicalNotes: string[];
  challenges: string[];
  futureImprovements: string[];
  visualTheme:
    | 'omnilang'
    | 'fitvision'
    | 'ai-virtual-mouse'
    | 'airboard'
    | 'cyberscan-v3'
    | 'classroom-attendance'
    | 'lifeos'
    | 'cybershield';
  modules?: string[];
  dataPending?: boolean;
}

export const projects: ProjectItem[] = [
  {
    id: 'omnilang-ai',
    number: '01',
    title: 'OMNILANG AI',
    slug: 'omnilang',
    subtitle: 'Multilingual AI Translation Platform',
    category: 'Artificial Intelligence / NLP / Full Stack Development',
    filterCategories: ['Artificial Intelligence', 'Full Stack'],
    shortDescription:
      'A unified multilingual translation platform bringing text translation, voice processing, image OCR, and document workflows into a single intelligent interface.',
    fullDescription:
      'OMNILANG AI is a multilingual AI translation platform designed to bring text translation, voice processing, image OCR, and document-related translation capabilities into one unified application. Combining a React and Vite frontend with a FastAPI and SQLite backend, it integrates offline and online translation pathways alongside Faster-Whisper transcription, Argos Translate, and OCR extraction.',
    objective:
      'Unify fragmented translation utilities—text, speech, imagery, and documents—inside one cohesive full-stack experience with user history and glossary control.',
    features: [
      'Multilingual text translation',
      'Voice transcription with Faster-Whisper',
      'Voice translation workflow',
      'Image text extraction & OCR translation',
      'Document translation functionality',
      'Translation history persistence',
      'Glossary management',
      'User authentication',
      'Translation provider integrations & Argos Translate support',
    ],
    technologies: [
      'React',
      'Vite',
      'Python',
      'FastAPI',
      'SQLite',
      'Faster-Whisper',
      'Argos Translate',
      'OCR',
    ],
    status: 'Live Web App',
    statusNote: 'Deployed live on Vercel with public source code on GitHub.',
    thumbnail: '/images/projects/omnilang/thumbnail.webp',
    preview: '/images/projects/omnilang/preview.webp',
    gallery: [
      '/images/projects/omnilang/preview.webp',
      '/images/projects/omnilang/thumbnail.webp',
    ],
    githubUrl: 'https://github.com/DileepDeo-art/OMNILANG-AI',
    liveUrl: 'https://omnilang-ai.vercel.app',
    featured: true,
    featuredLayout: 'fullbleed',
    accent: 'cyan',
    technicalNotes: [
      'React + Vite client communicating with a modular FastAPI REST backend.',
      'SQLite database managing user authentication, translation history, and custom glossaries.',
      'Multi-provider translation layer integrating local Argos Translate models and OCR pipelines.',
    ],
    challenges: [
      'Coordinating diverse media inputs—plain text, audio waveforms, images, and documents—within a unified workflow.',
      'Maintaining clean state synchronization across history logs, glossaries, and provider backends.',
    ],
    futureImprovements: [
      'Planned: Expanded offline language pack coverage and refined streaming audio transcription.',
      'Planned: Richer document layout preservation during export.',
    ],
    visualTheme: 'omnilang',
  },
  {
    id: 'fitvision-ai',
    number: '02',
    title: 'FITVISION AI',
    slug: 'fitvision',
    subtitle: 'Intelligent Exercise Recognition & Pose Analysis',
    category: 'Artificial Intelligence / Machine Learning / Computer Vision',
    filterCategories: ['Artificial Intelligence', 'Machine Learning', 'Computer Vision'],
    shortDescription:
      'An intelligent fitness analysis platform designed to recognize exercises and analyze human movement through pose estimation, sequence modeling, and 3D visualization.',
    fullDescription:
      'FitVision AI is an intelligent fitness analysis platform built to recognize exercises and interpret human movement using pose estimation and sequence-based machine learning classification. It pairs Python computer vision and TensorFlow pipelines with an interactive React dashboard and 3D human visualization concept.',
    objective:
      'Explore how pose landmarks and temporal sequence classification can turn standard camera input into structured exercise feedback and repetition tracking.',
    features: [
      'Exercise recognition pipeline',
      'Pose landmark analysis via MediaPipe',
      'Repetition counting logic',
      'Push-up recognition',
      'Squat recognition',
      'Jumping jack recognition',
      'Bicep curl recognition',
      'Sequence-based machine learning classification',
      'Interactive fitness dashboard & 3D human visualization',
    ],
    technologies: [
      'Python',
      'TensorFlow',
      'MediaPipe',
      'OpenCV',
      'React',
      'Vite',
      'JavaScript',
    ],
    status: 'Active Development',
    statusNote: 'Actively evolving—architecture and interface continue to be refined.',
    thumbnail: '/images/projects/fitvision/thumbnail.webp',
    preview: '/images/projects/fitvision/preview.webp',
    gallery: [
      '/images/projects/fitvision/preview.webp',
      '/images/projects/fitvision/thumbnail.webp',
    ],
    githubUrl: null,
    liveUrl: null,
    featured: true,
    featuredLayout: 'split-left',
    accent: 'violet',
    technicalNotes: [
      'MediaPipe pose estimation feeds skeletal coordinate landmarks into OpenCV and TensorFlow pipelines.',
      'Sequence-based classification targets temporal motion patterns across multiple exercise types.',
      'React + Vite frontend provides the interactive dashboard and 3D visual feedback layer.',
    ],
    challenges: [
      'Distinguishing movement phases reliably across varying camera angles and speeds.',
      'Connecting real-time Python pose analysis smoothly with an interactive web visualization.',
    ],
    futureImprovements: [
      'Planned: Additional exercise classes and richer biomechanical form cues.',
      'Planned: Public repository release and live interactive demo deployment.',
    ],
    visualTheme: 'fitvision',
  },
  {
    id: 'ai-virtual-mouse',
    number: '03',
    title: 'AI VIRTUAL MOUSE',
    slug: 'ai-virtual-mouse',
    subtitle: 'Touchless Hand-Gesture Cursor Control',
    category: 'Computer Vision / Human-Computer Interaction',
    filterCategories: ['Computer Vision', 'Artificial Intelligence'],
    shortDescription:
      'An experimental computer vision application that lets users guide their computer cursor directly through real-time hand gesture tracking.',
    fullDescription:
      'AI Virtual Mouse explores touchless human-computer interaction by mapping real-time hand landmarks captured through a standard webcam to virtual mouse movement and gestures. Built with Python, OpenCV, and MediaPipe, it turns everyday hand poses into an expressive desktop control experiment.',
    objective:
      'Investigate natural, hardware-free cursor navigation using lightweight real-time hand tracking.',
    features: [
      'Real-time hand landmark tracking',
      'Gesture-based cursor movement mapping',
      'Virtual mouse interaction layer',
      'Live OpenCV camera feed processing',
      'Touchless HCI exploration concept',
    ],
    technologies: ['Python', 'OpenCV', 'MediaPipe'],
    status: 'Experimental Build',
    statusNote: 'Source code available publicly on GitHub.',
    thumbnail: '/images/projects/ai-virtual-mouse/thumbnail.webp',
    preview: '/images/projects/ai-virtual-mouse/preview.webp',
    gallery: [
      '/images/projects/ai-virtual-mouse/preview.webp',
      '/images/projects/ai-virtual-mouse/thumbnail.webp',
    ],
    githubUrl: 'https://github.com/DileepDeo-art/AI-Virtual-Mouse',
    liveUrl: null,
    featured: true,
    featuredLayout: 'split-right',
    accent: 'blue',
    technicalNotes: [
      'Uses MediaPipe hand landmark detection over real-time OpenCV video frames.',
      'Maps finger landmark geometry to screen-space pointer coordinates.',
    ],
    challenges: [
      'Balancing cursor responsiveness against natural hand jitter in webcam feeds.',
      'Keeping frame processing fluid across ordinary lighting conditions.',
    ],
    futureImprovements: [
      'Planned: Expanded gesture vocabulary and adaptive smoothing controls.',
      'Planned: Calibration workflow for varied display resolutions.',
    ],
    visualTheme: 'ai-virtual-mouse',
  },
  {
    id: 'airboard',
    number: '04',
    title: 'AIRBOARD',
    slug: 'airboard',
    subtitle: 'Virtual Air-Writing & Gesture Drawing Canvas',
    category: 'Computer Vision / Gesture Interaction',
    filterCategories: ['Computer Vision'],
    shortDescription:
      'A virtual air-writing and drawing experiment that transforms tracked hand motion into live digital strokes inside an interactive canvas.',
    fullDescription:
      'AirBoard is a virtual air-writing and drawing experiment powered by hand tracking to explore creative, gesture-based interaction with digital environments. By combining OpenCV visual feedback with MediaPipe landmark detection, it turns mid-air movement into freeform digital sketches.',
    objective:
      'Explore how computer vision can make sketching and writing in open space feel immediate and expressive.',
    features: [
      'Hand landmark detection',
      'Virtual freehand drawing',
      'Air-writing interaction concept',
      'Real-time visual feedback canvas',
      'Gesture-driven drawing workflow',
    ],
    technologies: ['Python', 'OpenCV', 'MediaPipe'],
    status: 'Experimental Build',
    statusNote: 'Source code available publicly on GitHub.',
    thumbnail: '/images/projects/airboard/thumbnail.webp',
    preview: '/images/projects/airboard/preview.webp',
    gallery: [
      '/images/projects/airboard/preview.webp',
      '/images/projects/airboard/thumbnail.webp',
    ],
    githubUrl: 'https://github.com/DileepDeo-art/AirBoard',
    liveUrl: null,
    featured: true,
    featuredLayout: 'panoramic',
    accent: 'mixed',
    technicalNotes: [
      'Real-time MediaPipe landmark positions drive persistent OpenCV drawing overlays.',
      'Separates pointer motion from active stroke rendering via gesture state.',
    ],
    challenges: [
      'Designing intuitive transitions between drawing, pausing, and clearing strokes in mid-air.',
      'Keeping stroke paths visually legible during rapid hand motion.',
    ],
    futureImprovements: [
      'Planned: Additional brush styles and canvas export options.',
      'Planned: Improved multi-gesture toolbar controls.',
    ],
    visualTheme: 'airboard',
  },
  {
    id: 'cyberscan-v3',
    number: '05',
    title: 'CYBERSCAN V3',
    slug: 'cyberscan-v3',
    subtitle: 'Face Detection & Recognition Scanner',
    category: 'Artificial Intelligence / Computer Vision / Face Recognition',
    filterCategories: ['Artificial Intelligence', 'Computer Vision'],
    shortDescription:
      'A face detection and recognition scanning application exploring identity matching through YuNet, SFace, and ONNX inference pipelines.',
    fullDescription:
      'CyberScan V3 is a face detection and recognition-based scanning application that explores identity matching using modern ONNX computer vision models. It combines YuNet detection and SFace recognition with configurable match thresholds and CSV-backed scan history logging. Portfolio visuals remain strictly abstract—no real biometric data is displayed.',
    objective:
      'Study lightweight ONNX face detection and embedding-based identity matching with transparent threshold tuning and structured scan logs.',
    features: [
      'Face detection via YuNet',
      'Face recognition & matching via SFace',
      'ONNX model inference integration',
      'Known identity comparison workflow',
      'Configurable match threshold settings',
      'Scan history tracking',
      'CSV-based history storage',
    ],
    technologies: ['Python', 'OpenCV', 'YuNet', 'SFace', 'ONNX'],
    status: 'Prototype',
    statusNote: 'Abstract biometric visuals shown—no personal biometric data published.',
    thumbnail: '/images/projects/cyberscan-v3/thumbnail.webp',
    preview: '/images/projects/cyberscan-v3/preview.webp',
    gallery: [
      '/images/projects/cyberscan-v3/preview.webp',
      '/images/projects/cyberscan-v3/thumbnail.webp',
    ],
    githubUrl: null,
    liveUrl: null,
    featured: false,
    accent: 'cyan',
    technicalNotes: [
      'OpenCV DNN runtime loads YuNet for detection and SFace for feature extraction.',
      'Matches embeddings against known entries with an adjustable similarity threshold.',
      'Scan records persist cleanly into CSV format for inspection.',
    ],
    challenges: [
      'Selecting threshold values that balance false positives and missed matches across lighting conditions.',
    ],
    futureImprovements: [
      'Planned: Enhanced visualization of embedding comparisons using synthetic test cases.',
      'Planned: Structured database storage option alongside CSV logs.',
    ],
    visualTheme: 'cyberscan-v3',
  },
  {
    id: 'ai-classroom-attendance',
    number: '06',
    title: 'AI CLASSROOM ATTENDANCE',
    slug: 'classroom-attendance',
    subtitle: 'Face-Assisted Attendance Management App',
    category: 'Artificial Intelligence / Automation / Computer Vision',
    filterCategories: ['Artificial Intelligence', 'Computer Vision', 'Productivity'],
    shortDescription:
      'An AI-assisted classroom attendance system built with Streamlit to identify students via facial recognition and organize attendance records.',
    fullDescription:
      'The AI Classroom Attendance System is an automation-focused computer vision application designed to assist with face-based student identification and attendance record management. Featuring a Streamlit interface, it is architected with a target classroom scale of approximately 100 students.',
    objective:
      'Streamline classroom roll-call workflows by pairing computer vision identification with organized digital student and attendance management.',
    features: [
      'Face-based student identification workflow',
      'Attendance recording',
      'Student management interface',
      'Attendance history viewing',
      'Streamlit web dashboard',
      'Designed around a target scale of ~100 students',
    ],
    technologies: ['Python', 'Streamlit', 'Computer Vision', 'Face Recognition'],
    status: 'Prototype',
    statusNote: 'Target scale is ~100 students; deployment and accuracy benchmarks are not claimed.',
    thumbnail: '/images/projects/classroom-attendance/thumbnail.webp',
    preview: '/images/projects/classroom-attendance/preview.webp',
    gallery: [
      '/images/projects/classroom-attendance/preview.webp',
      '/images/projects/classroom-attendance/thumbnail.webp',
    ],
    githubUrl: null,
    liveUrl: null,
    featured: false,
    accent: 'blue',
    technicalNotes: [
      'Streamlit provides the interactive roster, recording, and history UI.',
      'Computer vision identification layer maps recognized entries into structured attendance logs.',
    ],
    challenges: [
      'Designing roster management and record history to remain manageable around a ~100-student target class size.',
    ],
    futureImprovements: [
      'Planned: Formal evaluation across varied classroom lighting scenarios.',
      'Planned: Exportable summary reports for educators.',
    ],
    visualTheme: 'classroom-attendance',
  },
  {
    id: 'lifeos',
    number: '07',
    title: 'LIFEOS',
    slug: 'lifeos',
    subtitle: 'Personal Intelligence Command Center',
    category: 'Full Stack Development / Productivity / Personal Intelligence',
    filterCategories: ['Full Stack', 'Productivity'],
    shortDescription:
      'An experimental personal command center uniting academics, AI intelligence, career skills, sports, health, goals, and habits in one interface.',
    fullDescription:
      'LifeOS is an experimental personal command center designed to bring different areas of personal development and productivity into one unified, modular React interface. Rather than scattering routines across disconnected apps, it organizes academic tracking, career planning, goals, habits, and health into dedicated modules.',
    objective:
      'Prototype a cohesive personal operating system interface tailored for continuous student growth and structured focus.',
    features: [
      'Modular command-center dashboard',
      'Overview module',
      'AI Intelligence module',
      'Academics organization',
      'Career and Skills planning',
      'Sports and Health module',
      'Goals and Habits management',
      'Settings module',
    ],
    modules: [
      'Overview',
      'AI Intelligence',
      'Academics',
      'Career & Skills',
      'Sports & Health',
      'Goals & Habits',
      'Settings',
    ],
    technologies: ['React', 'Vite', 'JavaScript', 'CSS'],
    status: 'Active Development',
    statusNote: 'Experimental interface continuing to evolve module by module.',
    thumbnail: '/images/projects/lifeos/thumbnail.webp',
    preview: '/images/projects/lifeos/preview.webp',
    gallery: [
      '/images/projects/lifeos/preview.webp',
      '/images/projects/lifeos/thumbnail.webp',
    ],
    githubUrl: null,
    liveUrl: null,
    featured: false,
    accent: 'violet',
    technicalNotes: [
      'Built with React, Vite, JavaScript, and custom CSS styling.',
      'Modular component architecture separates each life domain into its own navigable view.',
    ],
    challenges: [
      'Balancing dense multi-domain organization with calm visual hierarchy and low cognitive friction.',
    ],
    futureImprovements: [
      'Planned: Deeper cross-module linking and persistent backend sync.',
      'Planned: Smart reflection summaries once an AI backend is connected.',
    ],
    visualTheme: 'lifeos',
  },
  {
    id: 'cybershield',
    number: '08',
    title: 'CYBERSHIELD',
    slug: 'cybershield',
    subtitle: 'Cybersecurity Exploration Project',
    category: 'Cybersecurity',
    filterCategories: ['Cybersecurity'],
    shortDescription:
      'An earlier cybersecurity project initiated while exploring security-focused software development. Full technical details are being verified and updated.',
    fullDescription:
      'CyberShield is an earlier cybersecurity project that was started as part of my exploration of security-focused software development. Its exact implementation details and feature set are intentionally marked as pending verification before publishing specific technical claims.',
    objective:
      'Explore foundational security-oriented software concepts. Detailed scope and documentation will be updated once the source archive is verified.',
    features: [
      'Entry preserved in complete project archive',
      'Exact technical feature set pending verification',
      'Editable metadata structure ready for future updates',
    ],
    technologies: ['Cybersecurity (Details Updating)'],
    status: 'Details Updating',
    statusNote: 'No unverified security capabilities are claimed. Editable placeholder entry.',
    thumbnail: '/images/projects/cybershield/thumbnail.webp',
    preview: '/images/projects/cybershield/preview.webp',
    gallery: [
      '/images/projects/cybershield/preview.webp',
      '/images/projects/cybershield/thumbnail.webp',
    ],
    githubUrl: null,
    liveUrl: null,
    featured: false,
    accent: 'blue',
    technicalNotes: [
      'Technical implementation details are awaiting archive verification prior to publication.',
    ],
    challenges: [
      'Ensuring all published project documentation reflects verified source code.',
    ],
    futureImprovements: [
      'Planned: Audit and document verified codebase modules and architecture notes.',
    ],
    visualTheme: 'cybershield',
    dataPending: true,
  },
];

export const projectFilterCategories: ('All' | ProjectCategory)[] = [
  'All',
  'Artificial Intelligence',
  'Machine Learning',
  'Computer Vision',
  'Full Stack',
  'Productivity',
  'Cybersecurity',
];

export const projectStatuses: ('All' | ProjectStatus)[] = [
  'All',
  'Live Web App',
  'Active Development',
  'Experimental Build',
  'Prototype',
  'Details Updating',
];
