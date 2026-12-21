export const queryKeys = {
  courses: {
    all: ["courses"] as const,
    marquee: ["courses", "marquee"] as const,
    detail: (id: string) => ["courses", id] as const,
  },
  cart: {
    all: ["cart"] as const,
  },
  purchases: {
    all: ["purchases"] as const,
  },
  admin: {
    myCourses: ["admin", "courses"] as const,
    course: (id: string) => ["admin", "courses", id] as const,
  },
};
