import { github } from "./places";

type Study = { school: string; study: string; detail: string };
type Skill = { name: string; tools: string; use: string };
type Profile = {
  role: string;
  education: Study[];
  ambition: string;
  question: string;
  skills: Skill[];
  projects: {
    name: string;
    detail: string;
    image: string;
    destination: "axiom" | "battle" | "studio";
  }[];
};

export const joey: Profile = {
  role: "AI Engineer",
  education: [
    {
      school: "University of Rochester",
      study:
        "I studied Data Science with a minor in Mathematics at the University of Rochester",
      detail:
        "through the Goergen Institute for Data Science and Artificial Intelligence.",
    },
    {
      school: "Georgia Institute of Technology",
      study:
        "I’m currently pursuing a master’s degree in Computer Science at the Georgia Institute of Technology.",
      detail:
        "I want to become a better programmer and dig deeper into reinforcement learning and deep learning.",
    },
  ],
  ambition:
    "Someday I’d like to apply for a PhD that brings together origami, statistics, linear algebra and artificial intelligence.",
  question:
    "Could I give a computer a shape I’ve imagined and have it show me where to crease a square of paper?",
  skills: [
    {
      name: "AI systems",
      tools: "Python · Data science",
      use: "I like giving an agent a choice and watching what it learns from the consequences.",
    },
    {
      name: "Interactive software",
      tools: "JavaScript · TypeScript · React · Three.js",
      use: "Sometimes the best way to get someone to look at my projects is to hand them the keys to a pink car.",
    },
    {
      name: "Math you can play with",
      tools: "Linear algebra · Statistics",
      use: "I like turning an equation into something you can move with your thumb.",
    },
  ],
  projects: [
    {
      name: "Axiom",
      detail: "Interactive math and AI labs",
      image: "/dream.webp",
      destination: "axiom",
    },
    {
      name: "Battle Lab",
      detail: "Reinforcement learning experiments",
      image: "/portfolio/game.webp",
      destination: "battle",
    },
    {
      name: "3D Studio",
      detail: "Three interactive sculptures",
      image: "/portfolio/joey.jpg",
      destination: "studio",
    },
  ],
};

export const education = joey.education.map((e) => e.study + " " + e.detail);
export const resume = [
  "Joey | Joes in Love",
  joey.role,
  github,
  "",
  "Education",
  ...education,
  "",
  "Selected work",
  ...joey.projects.map((p) => p.name + " | " + p.detail),
  "JIL | A drivable Three.js portfolio with mini-games",
  "",
  "Skills",
  ...joey.skills.map((s) => s.name + " | " + s.tools),
  "",
  "Future ambitions",
  joey.ambition,
  joey.question,
].join("\n");

type Entry = {
  title: string;
  stamp: "story" | "pc" | "paper" | "trophy";
  paragraphs: string[];
  margin: string;
};
export const journal: Entry[] = [
  {
    title: "A little about me",
    stamp: "story",
    paragraphs: [
      "I’m an " +
        joey.role +
        " who loves mathematics, artificial intelligence and building things that probably didn’t need to exist. I wanted to see them exist anyway.",
      "My favorite thing about myself is my passion. I fall in love with whatever I’m building. That’s what JIL means to me. Joes in Love.",
      "I started out wanting to show you a few projects. Somewhere along the way I gave you a car and put a bowling alley down the street.",
    ],
    margin: "Welcome to my room. ♥",
  },
  {
    title: "The original plan",
    stamp: "pc",
    paragraphs: [
      "What originally attracted me to data science and AI? World domination.",
      ...education,
    ],
    margin: "Still working on step one.",
  },
  {
    title: "A question I keep folding",
    stamp: "paper",
    paragraphs: [
      "Linear algebra is my favorite part of mathematics. I can turn a piece of paper over in my hands and watch a reflection happen.",
      joey.question,
      joey.ambition,
      "I’d love to use math and machine learning to design folded structures that change shape when their surroundings change.",
    ],
    margin: "Try the crane by the window.",
  },
  {
    title: "A very short victory lap",
    stamp: "trophy",
    paragraphs: [
      "Outside of engineering, I enjoy origami, cartwheels and winning.",
      "I keep challenging people at things they’re already very good at. I thought I could beat Hannah at bowling. I challenged Alex to a swim race. These choices were not especially wise.",
      "One of my greatest accomplishments is coming in second place in a bowling match against Hannah.",
    ],
    margin: "There were two of us. — Joey",
  },
];
