import { dbMySQL } from "../config/mysql.js";
import { ethers } from "ethers";
import crypto from "crypto";

export const getAllDiplomas = async (req, res) => {
  try {
  } catch (error) {
    return res.status(500).json({ error: "Couldn't load all diplomas" });
  }
};
