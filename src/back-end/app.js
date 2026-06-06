import studentRouter from "./routers/student.router.js";
import diplomaRouter from "./routers/diploma.router.js";
import express from "express";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

app.use("/api/diplomas", diplomaRouter);
app.use("/api/students", studentRouter);
const PORT = 5001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
