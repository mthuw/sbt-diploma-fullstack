import { dbMySQL } from "../config/mysql.js";

export const viewDip = async (req, res) => {
  try {
    const { student_wallet_address } = req.params;
    if (!student_wallet_address) {
      return res.status(400).json({ error: "Wallet address is required" });
    }
    const [studentDip] = await dbMySQL.query(
      "SELECT * FROM student_dip WHERE student_wallet_address = ?",
      [student_wallet_address.toLowerCase()],
    );
    return res.status(200).json({
      diplomas: studentDip,
      count: studentDip.length,
      success: true,
    });
  } catch (error) {
    console.error("Loading student diploma error:", error);
    return res.status(500).json({ error: "Failed to load student diploma" });
  }
};
