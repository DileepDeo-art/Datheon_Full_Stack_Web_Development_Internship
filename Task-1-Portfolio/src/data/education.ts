export interface JourneyMilestone {
  id: string;
  type: 'education' | 'certification' | 'focus';
  period: string;
  title: string;
  organization: string;
  subtitle: string;
  description: string;
  highlights: string[];
  accent: 'violet' | 'cyan' | 'blue';
  certificatePlaceholder?: {
    label: string;
    instructor: string;
    duration: string;
    completed: string;
    imagePath: string;
  };
}

export const journeyMilestones: JourneyMilestone[] = [
  {
    id: 'srm-btech',
    type: 'education',
    period: '2025 — 2029 (Expected)',
    title: 'B.Tech Computer Science & Engineering',
    organization: 'SRM Institute of Science and Technology, Delhi NCR',
    subtitle: 'Specialization: Artificial Intelligence & Machine Learning',
    description:
      'Currently in the Second Year, building core engineering foundations across programming, data structures, machine learning, and intelligent systems while experimenting through hands-on projects.',
    highlights: [
      'Current Standing: Second Year',
      'Expected Graduation: 2029',
      'CGPA: 8.0 / 10',
      'Focus: AI, Machine Learning & Software Development',
    ],
    accent: 'violet',
  },
  {
    id: 'udemy-python-ml',
    type: 'certification',
    period: 'Completed December 2025',
    title: 'Python for Data Science and Machine Learning Bootcamp',
    organization: 'Udemy / Pierian Training',
    subtitle: 'Instructor: Jose Portilla · Duration: 25 hours',
    description:
      'Completed intensive hands-on training strengthening practical Python workflows for data analysis, visualization, and classical machine learning fundamentals.',
    highlights: [
      'Platform: Udemy / Pierian Training',
      'Instructor: Jose Portilla',
      'Duration: 25 hours',
      'Completed: December 2025',
    ],
    accent: 'cyan',
    certificatePlaceholder: {
      label: 'Certificate Visual Slot',
      instructor: 'Jose Portilla',
      duration: '25 Hours',
      completed: 'December 2025',
      imagePath: '/images/certificates/python-ds-ml.webp',
    },
  },
  {
    id: 'hands-on-exploration',
    type: 'focus',
    period: 'Ongoing Exploration',
    title: 'Building Through Experimentation',
    organization: 'Independent Personal Projects — DILEEP.DEO',
    subtitle: 'Computer Vision · NLP · Full-Stack Interfaces',
    description:
      'Translating curiosity into working prototypes: multilingual translation platforms, pose-based fitness recognition, touchless gesture interfaces, face-matching pipelines, and modular productivity apps.',
    highlights: [
      'Published open-source experiments on GitHub',
      'Deployed OMNILANG AI live on the web',
      'Continuous exploration of AI + human-computer interaction',
    ],
    accent: 'blue',
  },
];
