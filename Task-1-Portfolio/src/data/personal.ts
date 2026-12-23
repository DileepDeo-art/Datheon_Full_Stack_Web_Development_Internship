export interface PersonalInfo {
  fullName: string;
  brand: string;
  tagline: string;
  heroHeadline: string[];
  roles: string[];
  introduction: string;
  educationSummary: {
    degree: string;
    specialization: string;
    institute: string;
    year: string;
    expectedGraduation: string;
    cgpa: string;
  };
  location: string;
  timezone: string;
  languages: string[];
  profilePhoto: string;
  resumePath: string;
  resumeFileName: string;
  availabilityLabel: string;
  pillars: {
    index: string;
    title: string;
    description: string;
    accent: 'violet' | 'cyan' | 'blue';
  }[];
  manifestoWords: string;
}

export const personal: PersonalInfo = {
  fullName: 'Dileep Prasad Deo',
  brand: 'DILEEP.DEO',
  tagline: 'ENGINEERING INTELLIGENCE. BUILDING THE UNEXPECTED.',
  heroHeadline: ['ENGINEERING', 'INTELLIGENCE.', 'BUILDING THE', 'UNEXPECTED.'],
  roles: [
    'AI/ML Enthusiast',
    'Software Developer',
    'Computer Vision Explorer',
    'Creative Technologist',
  ],
  introduction:
    'I am a Computer Science student passionate about building intelligent applications that connect artificial intelligence with real-world problems. I enjoy exploring computer vision, machine learning, Python and modern web technologies. I believe in learning through experimentation, turning ideas into working products and continuously challenging what technology can do.',
  educationSummary: {
    degree: 'B.Tech Computer Science and Engineering',
    specialization: 'Artificial Intelligence & Machine Learning',
    institute: 'SRM Institute of Science and Technology, Delhi NCR',
    year: 'Second Year',
    expectedGraduation: '2029',
    cgpa: '8.0/10',
  },
  location: 'West Delhi, India',
  timezone: 'Asia/Kolkata',
  languages: ['English', 'Hindi'],
  profilePhoto: '/images/profile.jpg',
  resumePath: '/Dileep_Prasad_Deo_Resume.pdf',
  resumeFileName: 'Dileep_Prasad_Deo_Resume.pdf',
  availabilityLabel: 'OPEN TO LEARNING & COLLABORATION',
  manifestoWords:
    'Every neural layer, every frame tracked in real time, every interface crafted with precision starts as pure curiosity. I turn concepts from artificial intelligence, computer vision, and full-stack software into working digital experiments.',
  pillars: [
    {
      index: '01',
      title: 'Artificial Intelligence & ML',
      description:
        'Exploring how models learn patterns from data—from classical Scikit-learn pipelines to sequence-based TensorFlow architectures for real-world recognition.',
      accent: 'violet',
    },
    {
      index: '02',
      title: 'Computer Vision',
      description:
        'Teaching software to perceive movement, gestures, and spatial structure using OpenCV, MediaPipe landmarks, YuNet, SFace, and ONNX inference.',
      accent: 'cyan',
    },
    {
      index: '03',
      title: 'Human-Computer Interaction',
      description:
        'Rethinking touchless interfaces where hands, voice, and posture become expressive inputs for digital environments and creative tools.',
      accent: 'blue',
    },
    {
      index: '04',
      title: 'Modern Full-Stack Craft',
      description:
        'Bridging Python AI backends like FastAPI and SQLite with responsive React and Vite interfaces that feel fluid, intentional, and alive.',
      accent: 'violet',
    },
  ],
};
