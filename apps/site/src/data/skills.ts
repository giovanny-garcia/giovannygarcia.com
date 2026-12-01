export interface SkillCategory {
  name: string;
  skills: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    name: "Languages",
    skills: ["TypeScript", "JavaScript", "Python", "C++", "C#", "GDScript"],
  },
  {
    name: "Web & APIs",
    skills: [
      "React",
      "Node.js",
      "Fastify",
      "REST APIs",
      "SQLite",
      "HTML/CSS",
      "Tailwind CSS",
      "Vite",
    ],
  },
  {
    name: "Tools & Platforms",
    skills: [
      "Git/GitHub",
      "Docker",
      "Linux",
      "Windows",
      "AWS S3/CloudFront",
      "Electron",
      "Claude Code",
    ],
  },
  {
    name: "Games & Embedded",
    skills: [
      "Godot 4",
      "GDScript",
      "Gameplay UI",
      "ESP32",
      "PlatformIO",
      "Blender",
    ],
  },
];
