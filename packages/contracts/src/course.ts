import { z } from "zod";

export const courseSchema = z.object({
  _id: z.string(),
  title: z.string(),
  description: z.string(),
  price: z.number(),
  imageLink: z.string(),
  published: z.boolean(),
});

export type Course = z.infer<typeof courseSchema>;

export const coursesResponseSchema = z.object({
  message: z.string(),
  data: z.array(courseSchema).nullable().optional(),
  inCart: z.array(courseSchema).nullable().optional(),
  statusCode: z.number().optional(),
});

export type CoursesResponse = z.infer<typeof coursesResponseSchema>;
