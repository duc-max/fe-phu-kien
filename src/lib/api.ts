/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosError } from "axios";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<any>) => {
    let message = error.message;

    const data = error.response?.data as any;
    if (data?.message) {
      message = Array.isArray(data.message)
        ? data.message.join(", ")
        : data.message;
    }

    return Promise.reject(new Error(message));
  },
);

export async function apiGet<T>(path: string): Promise<T> {
  const res = await api.get<T>(path, {
    // luôn lấy dữ liệu mới cho trang admin
  });
  return res.data;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await api.post<T>(path, body);
  return res.data;
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const res = await api.patch<T>(path, body);
  return res.data;
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const res = await api.put<T>(path, body);
  return res.data;
}

export async function apiDelete<T>(path: string): Promise<T> {
  const res = await api.delete<T>(path);
  return res.data;
}

