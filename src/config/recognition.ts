export type RecognitionEntry = {
  id: string;
  title: string;
  issuer: string;
  issued?: string;
  logo?: string;
  tags: string[];
  category: "certificate" | "award" | "trademark";
  credentialUrl?: string;
};

export const localRecognitions: RecognitionEntry[] = [
  {
    id: "responsible-ai",
    title: "AI Upskilling Program with RSA",
    issuer: "Nortis AI",
    issued: "06.2025",
    category: "certificate",
    tags: ["Responsible AI", "AI Ethics"],
    logo: "/images/recognition/logo-nortis-ai.png",
    credentialUrl: "https://drive.google.com/file/d/1ndHq1tjHfygrDXbyw_yglgJ1L4YL5fYu/view",
  },
  {
    id: "solana-learner",
    title: "Solana Learner Certificate",
    issuer: "HackQuest",
    issued: "03.07.2025",
    category: "certificate",
    tags: ["Solana", "Web3"],
    logo: "/images/recognition/logo-hackquest.png",
    credentialUrl: "https://drive.google.com/file/d/1ghGzrDUgXYTHP_-tdAw9EoQpPXPcKCZw/view",
  },
  {
    id: "ethereum-learner",
    title: "Ethereum Learner Certificate",
    issuer: "HackQuest",
    issued: "22.09.2025",
    category: "certificate",
    tags: ["Ethereum", "Web3"],
    logo: "/images/recognition/logo-hackquest.png",
    credentialUrl: "https://drive.google.com/file/d/1l6_-JOYz7LFYcpmRG3noJpYfs3gmJH9U/view",
  },
  {
    id: "figma-graphic-design",
    title: "Intensive Camp Graphic Design with Figma",
    issuer: "Special Skill",
    issued: "27.09.2025",
    category: "certificate",
    tags: ["Graphic Design", "Figma"],
    logo: "/images/recognition/logo-special-skill.png",
    credentialUrl: "https://drive.google.com/file/d/1WkfqJqM8gsD85pWV__0dpbkhXbeykvNz/view",
  },
  {
    id: "digital-skill-fair",
    title: "Digital Skill Fair (DSF) 44 - UIUX Design",
    issuer: "Dibimbing.id",
    issued: "27.09.2025",
    category: "certificate",
    tags: ["UI/UX Design"],
    logo: "/images/recognition/logo-dibimbing.png",
    credentialUrl: "https://drive.google.com/file/d/1MM1GblN3tWrav12jWowm6oXbk3EcZQqk/view",
  },
  {
    id: "uiux-design",
    title: "Intensive Camp UI/UX Design",
    issuer: "Special Skill",
    issued: "30.10.2025",
    category: "certificate",
    tags: ["UI/UX Design"],
    logo: "/images/recognition/logo-special-skill.png",
    credentialUrl: "https://drive.google.com/file/d/1ii0Q-jS_uq3VWohI7yOgLCZs1tfDfR8K/view",
  },
  {
    id: "wordpress-intensive",
    title: "Intensive Camp WordPress Development",
    issuer: "Special Skill",
    issued: "16.11.2025",
    category: "certificate",
    tags: ["WordPress", "Web Development"],
    logo: "/images/recognition/logo-special-skill.png",
    credentialUrl: "https://drive.google.com/file/d/1cuoHR29dH-zXPoT0FXIM3zlSozuSfosw/view",
  },
  {
    id: "ethereum-builder",
    title: "Ethereum Builder Certificate",
    issuer: "HackQuest",
    issued: "23.11.2025",
    category: "certificate",
    tags: ["Ethereum", "Web3 Development"],
    logo: "/images/recognition/logo-hackquest.png",
    credentialUrl: "https://drive.google.com/file/d/1ZswCBxIwEx1Ych_VFv5P36qVe-b8CDMr/view",
  },
  {
    id: "web-journey",
    title: "Kickstart Your Web Journey: From Development Lifecycle to Coding Basic",
    issuer: "Aksademy",
    issued: "10.12.2025",
    category: "certificate",
    tags: ["Web Development", "Coding Fundamentals"],
    logo: "/images/recognition/logo-aksademy.png",
    credentialUrl: "https://drive.google.com/file/d/1sd8pBnxFBkIx-wBDQuH6oii-AoVX-Z2c/view",
  },
  {
    id: "aksademy-ui-ux-design-figma",
    title: "Fullstack Intensive Bootcamp: UI-UX Design with Figma",
    issuer: "Aksademy",
    issued: "12.2025",
    category: "certificate",
    tags: ["UI/UX Design", "Figma"],
    logo: "/images/recognition/logo-aksademy.png",
    credentialUrl: "https://drive.google.com/file/d/1KMmgOVRateZ0ma4ab37J7REireJC2OvZ/view?usp=sharing",
  },
];

export function recognitionLogo(issuer?: string) {
  return localRecognitions.find((entry) => entry.issuer === issuer)?.logo;
}
