import { dbMySQL } from "../config/mysql.js";
import { ethers } from "ethers";
import crypto from "crypto";

function hashFunction(data) {
  const secret = process.env.METADATA_SECRET;
  if (!secret) {
    throw new Error("METADATA_SECRET is missing in .env");
  }
  const metadataString = [
    String(data.student_id).trim(),
    String(data.student_wallet_address).toLowerCase().trim(),
    String(data.degree_name).trim(),
    String(data.major).trim(),
    String(data.graduation_date).trim(),
    String(data.university_name).trim(),
    secret,
  ].join("|");
  return ethers.keccak256(ethers.toUtf8Bytes(metadataString));
}

export const getAllDiplomas = async (req, res) => {
  try {
    const [diplomas] = await dbMySQL.query(
      "SELECT * FROM student_dip ORDER BY created_at DESC",
    );
    return res.status(200).json({
      success: true,
      count: diplomas.length,
      diplomas,
    });
  } catch (error) {
    return res.status(500).json({ error: "Couldn't load all diplomas" });
  }
};

export const hashMetadata = async (req, res) => {
  const {
    student_id,
    student_wallet_address,
    degree_name,
    major,
    graduation_date,
    university_name,
  } = req.body;
  if (
    !student_id ||
    !student_wallet_address ||
    !degree_name ||
    !major ||
    !graduation_date ||
    !university_name
  ) {
    return res.status(400).json({
      error: "Missing required metadata fields",
    });
  }
  if (!ethers.isAddress(student_wallet_address)) {
    return res.status(400).json({
      error: "Invalid student wallet address",
    });
  }

  const metadataHash = hashFunction({
    student_id,
    student_wallet_address,
    degree_name,
    major,
    graduation_date,
    university_name,
  });
  return res.status(200).json({
    success: true,
    metadata_hash: metadataHash,
  });
};

export const saveStudent = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: "Provide student info" });
    }
    const {
      student_id,
      student_first_name,
      student_last_name,
      student_email,
      student_wallet_address,
      degree_name,
      major,
      graduation_date,
      university_name,
      token_id,
      metadata_hash,
      status,
      created_at,
    } = req.body;

    const [existedStudent] = await dbMySQL.query(
      "SELECT * FROM student_dip WHERE student_email=  ?",
      [student_email],
    );
    if (existedStudent.length > 0) {
      return res
        .status(409)
        .json({ error: "This email is already registered" });
    }

    const insertStudentQuery =
      "INSERT INTO student_dip (student_id,student_first_name,student_last_name,student_email,student_wallet_address,degree_name,major,graduation_date,university_name,token_id,metadata_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?)";
    await dbMySQL.query(insertStudentQuery, [
      student_id,
      student_first_name,
      student_last_name,
      student_email,
      student_wallet_address,
      degree_name,
      major,
      graduation_date,
      university_name,
      token_id,
      metadata_hash,
    ]);

    return res.status(201).json({
      message: "Student saved successfully!",
      success: true,
    });
  } catch (error) {
    console.error("MySQL Error:", error);
    return res.status(500).json({ error: "Saving student info failed" });
  }
};

export const getStats = async (req, res) => {
  try {
    const [[{ totalIssued }]] = await dbMySQL.query(
      "SELECT COUNT(*) AS totalIssued FROM student_dip",
    );
    const [[{ totalRevoked }]] = await dbMySQL.query(
      "SELECT COUNT(student_id) AS totalRevoked FROM student_dip WHERE status='REVOKED'",
    );
    const issuedDip = totalIssued || 0;
    const revokeDip = totalRevoked || 0;
    const activeDip = totalIssued - totalRevoked;
    const verification = 50;
    return res.status(200).json({
      issuedDip,
      revokeDip,
      activeDip,
      verification,
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    return res
      .status(500)
      .json({ error: "Failed to load dashboard statistics" });
  }
};

export const verifyDiploma = async (req, res) => {
  try {
    const { student_wallet_address, token_id } = req.query;
    if (!student_wallet_address && !token_id) {
      return res
        .status(400)
        .json({ error: "Wallet address or token ID is required" });
    }
    let query = "SELECT * FROM student_dip WHERE ";
    const condition = [];
    const queryValues = [];

    if (student_wallet_address) {
      condition.push("student_wallet_address = ?");
      queryValues.push(student_wallet_address.toLowerCase());
    }

    if (token_id) {
      condition.push("token_id = ?");
      queryValues.push(token_id.toLowerCase());
    }

    query += condition.join(" AND ");

    const [studentDip] = await dbMySQL.query(query, queryValues);
    return res.status(200).json({
      diplomas: studentDip,
      count: studentDip.length,
      success: true,
    });
  } catch (error) {
    console.error("Verifying student diploma error:", error);
    return res.status(500).json({ error: "Failed to verify student diploma" });
  }
};

export const revokeDip = async (req, res) => {
  try {
    const { token_id } = req.params;
    const { reason } = req.body;
    if (!token_id) {
      return res.status(400).json({ error: "Token ID is required" });
    }
    console.log(
      `Revoking Token ${token_id}. Reason: ${reason || "None provided"}`,
    );

    const [result] = await dbMySQL.query(
      "UPDATE student_dip SET status = 'REVOKED' WHERE token_id = ?",
      [token_id],
    );

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ error: "Diploma not found in the database." });
    }

    return res.status(200).json({
      success: true,
      message: `Diploma Token ID ${token_id} has been successfully revoked.`,
    });
  } catch (error) {
    console.error("Revoking student diploma error:", error);
    return res.status(500).json({ error: "Failed to revoke student diploma" });
  }
};
