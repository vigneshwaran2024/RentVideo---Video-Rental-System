export type Role = 'CUSTOMER' | 'ADMIN';

export type AuthSession = {
  email: string;
  password: string;
  role: Role;
  firstName: string;
  lastName: string;
};

export type RegisterPayload = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: Role | '';
};

export type Video = {
  id: number;
  title: string;
  director: string;
  genre: string;
  available: boolean;
};

export type VideoPayload = {
  title: string;
  director: string;
  genre: string;
  available?: boolean;
};

export type ApiError = {
  status: number;
  message: string;
};

export type RegisterResponse = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
};

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? '';

function authHeader(session: AuthSession | null) {
  const headers: Record<string, string> = {};
  if (session) {
    headers.Authorization = `Basic ${btoa(`${session.email}:${session.password}`)}`;
  }
  return headers;
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    if (response.status === 204) {
      return undefined as T;
    }
    return response.json() as Promise<T>;
  }

  let message = 'Unexpected error';
  try {
    const body = await response.json();
    message = body.message ?? message;
  } catch {
    message = response.statusText || message;
  }

  const error: ApiError = {
    status: response.status,
    message,
  };

  throw error;
}

export async function registerUser(payload: RegisterPayload) {
  const response = await fetch(`${baseUrl}/api/public/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...payload,
      role: payload.role || null,
    }),
  });

  return parseResponse<RegisterResponse>(response);
}

export async function loginUser(email: string, password: string) {
  const response = await fetch(`${baseUrl}/api/public/login`, {
    headers: {
      ...authHeader({ email, password, role: 'CUSTOMER', firstName: '', lastName: '' }),
    },
  });

  return parseResponse<{ message: string; email: string; role: Role }>(response);
}

export async function fetchVideos(session: AuthSession | null) {
  const response = await fetch(`${baseUrl}/api/videos`, {
    headers: {
      ...authHeader(session),
    },
  });

  return parseResponse<Video[]>(response);
}

export async function createVideo(session: AuthSession, payload: VideoPayload) {
  const response = await fetch(`${baseUrl}/api/admin/videos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(session),
    },
    body: JSON.stringify(payload),
  });

  return parseResponse<Video>(response);
}

export async function updateVideo(session: AuthSession, id: number, payload: VideoPayload) {
  const response = await fetch(`${baseUrl}/api/admin/videos/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(session),
    },
    body: JSON.stringify(payload),
  });

  return parseResponse<Video>(response);
}

export async function deleteVideo(session: AuthSession, id: number) {
  const response = await fetch(`${baseUrl}/api/admin/videos/${id}`, {
    method: 'DELETE',
    headers: {
      ...authHeader(session),
    },
  });

  return parseResponse<void>(response);
}
