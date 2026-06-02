import { ethers } from "ethers";

const URL = `https://eth-mainnet.g.alchemy.com/v2/9g2zNQM9sZvJa9zE5Sz-u/${process.env.ALCHEMY_API}`;

const provider = new ethers.JsonRpcProvider(URL);
