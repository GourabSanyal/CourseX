export const demoCourses = [
  {
    title: "TypeScript Fundamentals",
    description: "Types, generics, and patterns for production apps.",
    price: 499,
    imageLink: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800",
    published: true,
  },
  {
    title: "Next.js App Router Deep Dive",
    description: "RSC, streaming, and data fetching that scales.",
    price: 799,
    imageLink: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800",
    published: true,
  },
  {
    title: "MongoDB for Product Engineers",
    description: "Schema design, indexes, and aggregation pipelines.",
    price: 599,
    imageLink: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800",
    published: true,
  },
  {
    title: "Payments with Razorpay",
    description: "Orders, signatures, webhooks, and idempotent enrollments.",
    price: 399,
    imageLink: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800",
    published: true,
  },
  {
    title: "Draft: Internal Only",
    description: "Unpublished course used in characterisation tests.",
    price: 99,
    imageLink: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800",
    published: false,
  },
] as const;

export const demoAdmin = {
  username: "Demo Admin",
  email: "admin@coursex.dev",
  password: "AdminDemo123!",
  role: "admin" as const,
};

export const demoLearner = {
  username: "Demo Learner",
  email: "learner@coursex.dev",
  password: "LearnerDemo123!",
  role: "learner" as const,
};
