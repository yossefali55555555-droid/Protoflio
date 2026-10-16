// ✏️ Edit everything about you and your projects here.
export const profile = {
  name: "Youssef Ali",
  email: "yossefali55555555@gmail.com",
  photo: "/images/profile.jpg", // put your file at public/images/profile.jpg
};

export type VisualKind = "dev" | "logic" | "review" | "auth" | "api" | "research";
export type Project = {
  title: string;
  description: string;
  tags: string[];
  visual: VisualKind;
  link?: string; // add a real URL to show the "View project" button; leave "" to hide it
};

export const projects: Project[] = [
  {
    title: "Saraha App",
    description:
      "A web application covering backend development and API design, with user authentication, email verification, and password-reset workflows.",
    tags: ["Node.js", "API design", "Authentication", "Email verification", "Password reset"],
    visual: "auth",
    link: "",
  },
  {
    title: "REST API Development",
    description:
      "A showcase of backend architecture: CRUD operations, request validation, database interaction, and authentication flows.",
    tags: ["REST", "CRUD", "Validation", "Database", "Auth flows"],
    visual: "api",
    link: "",
  },
  {
    title: "Web Security Research",
    description:
      "A showcase of authorized application testing: business logic analysis, authentication and authorization testing, and secure code review.",
    tags: ["Business logic", "Authorization", "Authentication", "Code review"],
    visual: "research",
    link: "",
  },
];
