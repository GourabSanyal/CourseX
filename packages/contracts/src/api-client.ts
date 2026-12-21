import type { Course, CoursesResponse } from "./course";

async function parseJson<T>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

export const api = {
  async getMarqueeCourses(): Promise<Course[]> {
    const res = await fetch("/api/common/all-courses", {
      headers: { "x-request-source": "marquee" },
    });
    const json = await parseJson<CoursesResponse>(res);
    return json.data ?? [];
  },

  async getAllCourses(): Promise<CoursesResponse> {
    const res = await fetch("/api/common/all-courses");
    return parseJson<CoursesResponse>(res);
  },

  async getPurchasedCourses(): Promise<Course[]> {
    const res = await fetch("/api/user/purchased-courses");
    const json = await parseJson<{
      data?: Course[] | null;
      message?: string;
    }>(res);
    return json.data ?? [];
  },

  async toggleCart(courseId: string): Promise<{ success: boolean; inCart: boolean; message: string }> {
    const res = await fetch("/api/user/addToCart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId }),
    });
    return parseJson(res);
  },

  async syncCart(cart: Record<string, Course>): Promise<{ success: boolean; message: string }> {
    const res = await fetch("/api/user/syncCart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cart }),
    });
    return parseJson(res);
  },

  async getAdminCourses(): Promise<Course[]> {
    const res = await fetch("/api/admin/your-courses");
    const json = await parseJson<{ data?: Course[] | null }>(res);
    return json.data ?? [];
  },

  async getAdminCourse(id: string): Promise<Course | null> {
    const res = await fetch(`/api/admin/${id}`);
    if (!res.ok) return null;
    return parseJson<Course>(res);
  },

  async createCourse(input: Omit<Course, "_id">): Promise<{ message: string; data?: Course }> {
    const res = await fetch("/api/admin/createCourse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    return parseJson(res);
  },

  async updateCourse(course: Course): Promise<Course | { message: string; statusCode?: number }> {
    const res = await fetch("/api/admin/updateCourse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(course),
    });
    return parseJson(res);
  },

  async deleteCourse(id: string): Promise<{ message: string; data?: string }> {
    const res = await fetch("/api/admin/deleteCourse", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ _id: id }),
    });
    return parseJson(res);
  },

  async createOrder(): Promise<{
    orderID?: string;
    message?: string;
    statusCode?: number;
    amount?: number;
    currency?: string;
    keyId?: string;
  }> {
    const res = await fetch("/api/order/route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    return parseJson(res);
  },

  async verifyPayment(payload: {
    orderId: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`/api/order/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return parseJson(res);
  },
};
