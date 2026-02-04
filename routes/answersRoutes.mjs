import { Router } from "express";
import connectionPool from "../utils/db.mjs";

const answersRouter = Router();

answersRouter.post("/:answerId/vote", async (req, res) => {
  const vote = req.body.vote;
  const getAnswerId = req.params.answerId;
  if (vote !== 1 && vote !== -1) {
    return res.status(400).json({ message: "Invalid vote value." });
  }
  try {
    const checkAnswer = await connectionPool.query(
      `select * from answers where id = $1`,
      [getAnswerId],
    );
    if (checkAnswer.rowCount === 0) {
      return res.status(404).json({ message: "Answer not found." });
    }
    const result = await connectionPool.query(
      `insert into answer_votes (answer_id, vote) values($1, $2)`,
      [getAnswerId, vote],
    );
    return res
      .status(200)
      .json({ message: "Vote on the answer has been recorded successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Unable to vote answer." });
  }
});
export default answersRouter;
