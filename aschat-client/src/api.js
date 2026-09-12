import axios from "axios";

// ✅ Use environment variable or fallback to localhost
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const SERVER_ORIGIN = import.meta.env.VITE_SERVER_ORIGIN || "http://localhost:5000";

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  try {
    const session = JSON.parse(localStorage.getItem("rbtchatSession"));
    if (session?.token) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
  } catch {
    localStorage.removeItem("rbtchatSession");
  }
  return config;
});

// ✅ This is what Chat.jsx is looking for!
export const getActiveServerOrigin = () => {
  return import.meta.env.VITE_SERVER_ORIGIN || "http://localhost:5000";
};

export default api;
export const UNAUTHORIZED_EVENT = 'unauthorized';

export async function uploadAvatar(file) {
  const form = new FormData();
  form.append("avatar", file);

  const res = await api.post(`/users/avatar`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function deleteAvatar() {
  const res = await api.delete(`/users/avatar`);
  return res.data;
}

export async function updateUserProfile(profileData) {
  const res = await api.put(`/users/profile`, profileData);
  return res.data;
}

export async function checkUsernameAvailability(username) {
  const res = await api.get(`/users/check-username`, { params: { username } });
  return res.data;
}

export async function getApprovalStatus() {
  const res = await api.get(`/users/approval-status`);
  return res.data;
}

export async function submitVerificationForm(formData) {
  const res = await api.post(`/users/verification-form`, formData);
  return res.data;
}

export async function uploadVerificationDoc(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await api.post(`/users/verification-upload`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function getPendingApprovals(status) {
  const params = status ? { status } : {};
  const res = await api.get(`/users/admin/pending-approvals`, { params });
  return res.data;
}

export async function reviewApplication(targetUserId, action, reviewNotes) {
  const res = await api.post(`/users/admin/review-application`, {
    targetUserId,
    action,
    reviewNotes,
  });
  return res.data;
}

export async function createApplicant(data) {
  const res = await api.post(`/users/admin/create-applicant`, data);
  return res.data;
}

export async function updateApplication(userId, data) {
  const res = await api.put(`/users/admin/application/${userId}`, data);
  return res.data;
}

export async function deleteApplication(userId) {
  const res = await api.delete(`/users/admin/application/${userId}`);
  return res.data;
}

export async function bulkApprovalAction(action, userIds, reviewNotes) {
  const res = await api.post(`/users/admin/bulk-approval-action`, {
    action,
    userIds,
    reviewNotes,
  });
  return res.data;
}

export async function getPlatformTelemetry() {
  const res = await api.get(`/analytics/platform-telemetry`);
  return res.data;
}