import { BrowserProvider, Contract } from "ethers";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const CONTRACT_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
const CONTRACT_ABI = [
  "function mintDiploma(address student, bytes32 metadataHash) external returns (uint256)",
  "event DiplomaMinted(uint256 indexed tokenId, address indexed student, address indexed issuer, bytes32 metadataHash)",
];

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    // Check for both data.error and data.message for better error handling
    const message =
      data?.error ||
      data?.message ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  getStats() {
    return request("/diplomas/stats");
  },

  issueDiploma: async (form) => {
    // 1. Format the data (camelCase -> snake_case) and split the name
    const nameParts = form.studentName.trim().split(" ");
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ") || "";

    const payload = {
      student_id: form.studentId,
      student_first_name: firstName,
      student_last_name: lastName,
      student_email: form.email,
      student_wallet_address: form.walletAddress,
      degree_name: form.degreeName,
      major: form.major,
      graduation_date: form.graduationDate,
      university_name: form.universityName,
    };

    const hashData = await request("/diplomas/hash", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!window.ethereum) {
      throw new Error(
        "No crypto wallet found. Please install MetaMask to mint SBTs.",
      );
    }

    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();

    const diplomaContract = new Contract(
      CONTRACT_ADDRESS,
      CONTRACT_ABI,
      signer,
    );

    const tx = await diplomaContract.mintDiploma(
      payload.student_wallet_address,
      hashData.metadata_hash,
    );

    const receipt = await tx.wait();

    let mintedTokenId = null;
    for (const log of receipt.logs) {
      try {
        const parsedLog = diplomaContract.interface.parseLog(log);
        if (parsedLog && parsedLog.name === "DiplomaMinted") {
          mintedTokenId = Number(parsedLog.args.tokenId);
          break;
        }
      } catch (err) {
        console.log(err);
      }
    }

    if (!mintedTokenId) {
      throw new Error(
        "Transaction succeeded, but failed to locate the DiplomaMinted event.",
      );
    }

    const saveData = await request("/diplomas/issue", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        metadata_hash: hashData.metadata_hash,
        token_id: mintedTokenId,
        status: "minted",
      }),
    });

    return {
      message: saveData.message || "Diploma SBT successfully minted and saved.",
      tokenId: mintedTokenId,
      transactionHash: tx.hash,
    };
  },

  verifyDiploma({ tokenId, walletAddress }) {
    const params = new URLSearchParams();

    if (tokenId) params.append("token_id", tokenId);
    if (walletAddress) params.append("student_wallet_address", walletAddress);

    return request(`/diplomas/verify?${params.toString()}`);
  },

  getStudentDiplomas(walletAddress) {
    return request(`/students/${encodeURIComponent(walletAddress)}`);
  },

  revokeDiploma(tokenId, reason) {
    return request(`/diplomas/${encodeURIComponent(tokenId)}/revoke`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  },
};
