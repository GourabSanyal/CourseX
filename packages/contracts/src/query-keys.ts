export const queryKeys = {
  courses: {
    all: ["courses"] as const,
    list: (scope: string) => ["courses", "list", scope] as const,
    marquee: ["courses", "marquee"] as const,
    detail: (id: string) => ["courses", id] as const,
  },
  cart: {
    all: ["cart"] as const,
  },
  purchases: {
    all: ["purchases"] as const,
    forUser: (userId: string) => ["purchases", userId] as const,
  },
  admin: {
    myCourses: ["admin", "courses"] as const,
    myCoursesFor: (userId: string) => ["admin", "courses", userId] as const,
    course: (id: string) => ["admin", "courses", id] as const,
  },
};
