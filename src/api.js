const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  getStats() {
    return request("/stats");
  },

  issueDiploma(payload) {
    return request("/diplomas/issue", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  verifyDiploma({ tokenId, walletAddress }) {
    const params = new URLSearchParams();

    if (tokenId) params.append("tokenId", tokenId);
    if (walletAddress) params.append("walletAddress", walletAddress);

    return request(`/diplomas/verify?${params.toString()}`);
  },

  getStudentDiplomas(walletAddress) {
    return request(`/students/${encodeURIComponent(walletAddress)}/diplomas`);
  },

  revokeDiploma(tokenId, reason) {
    return request(`/diplomas/${encodeURIComponent(tokenId)}/revoke`, {
      method: "POST",
      body: JSON.stringify({ reason })
    });
  }
};
