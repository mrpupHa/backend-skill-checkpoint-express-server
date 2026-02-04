import { Router } from "express";
import connectionPool from "../utils/db.mjs";

const questionsRouter = Router();
questionsRouter.get("/", async (req, res) => {
  try {
    const result = await connectionPool.query(`select * from questions`);
    return res.status(200).json({
      data: result.rows,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch questions." });
  }
});

questionsRouter.get("/search", async (req, res) => {
  let { title, category } = req.query;

  if (title) title = title.trim();
  if (category) category = category.trim();

  if (!title && !category) {
    return res.status(400).json({ message: "Invalid search parameters." });
  }
  try {
    let query = `select * from questions where 1=1`;
    const values = [];
    let index = 1;

    if (title) {
      query += ` and title ilike $${index}`;
      values.push(`%${title}%`);
      index++;
    }

    if (category) {
      query += ` and category ilike $${index}`;
      values.push(`%${category}%`);
      index++;
    }
    const result = await connectionPool.query(query, values);
    return res.status(200).json({ data: result.rows });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch a question." });
  }
});

questionsRouter.get("/:questionId", async (req, res) => {
  const getQuestionId = req.params.questionId;
  try {
    const result = await connectionPool.query(
      `select * from questions where id = $1`,
      [getQuestionId],
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }
    return res.status(200).json({
      data: result.rows,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch questions." });
  }
});

questionsRouter.get("/:questionID/answers", async (req, res) => {
  const getQuestionId = req.params.questionID;
  try {
    const checkQuestion = await connectionPool.query(
      `select * from questions where id = $1`,
      [getQuestionId],
    );
    if (!checkQuestion.rows[0]) {
      return res.status(404).json({ message: "Question not found." });
    }
    const result = await connectionPool.query(
      "SELECT * FROM answers WHERE question_id = $1",
      [getQuestionId],
    );
    //เพิ่มเติมนอกเหนือ doc ให้ตอบกลับในกรณีไม่มี answer ของ question
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Answer not found." });
    }
    return res.status(200).json({
      data: result.rows,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch answers." });
  }
});

questionsRouter.post("/", async (req, res) => {
  const { title, description, category } = req.body;
  const newQuestion = {
    ...req.body,
  };
  try {
    if (!title || !description || !category) {
      return res.status(400).json({ message: "Invalid request data." });
    }
    const result = await connectionPool.query(
      `
      insert into questions (title, description, category)
      values($1, $2, $3)`,
      [newQuestion.title, newQuestion.description, newQuestion.category],
    );
    return res.status(201).json({ message: "Question created successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Unable to create question." });
  }
});

questionsRouter.post("/:questionId/answers", async (req, res) => {
  let getQuestionId = req.params.questionId;
  let { content } = req.body;

  if (content) content = content.trim();

  if (!content) {
    return res.status(400).json({ message: "Invalid request data." });
  }
  if (content.length > 300) {
    return res.status(400).json({
      message: "Answer content must not exceed 300 characters.",
    });
  }
  try {
    const checkQuestion = await connectionPool.query(
      `
      select * from questions where id=$1`,
      [getQuestionId],
    );
    if (checkQuestion.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }
    const result = await connectionPool.query(
      `insert into answers (question_id, content) values($1, $2)`,
      [getQuestionId, content],
    );
    return res.status(201).json({ message: "Answer created successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Unable to create answers." });
  }
});

questionsRouter.post("/:questionId/vote", async (req, res) => {
  const vote = req.body.vote;
  const getQuestionId = req.params.questionId;
  if (vote !== 1 && vote !== -1) {
    return res.status(400).json({ message: "Invalid vote value." });
  }
  try {
    const checkQuestion = await connectionPool.query(
      `select * from questions where id= $1`,
      [getQuestionId],
    );
    if (checkQuestion.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }
    const result = await connectionPool.query(
      `insert into question_votes (question_id, vote) values($1, $2)`,
      [getQuestionId, vote],
    );
    return res.status(200).json({
      message: "Vote on the question has been recorded successfully.",
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to vote question." });
  }
});

questionsRouter.put("/:questionId", async (req, res) => {
  const { title, description, category } = req.body;
  const getQuestionId = req.params.questionId;
  const updatedQuestion = {
    ...req.body,
  };
  if (!title || !description || !category) {
    return res.status(400).json({ message: "Invalid request data." });
  }
  try {
    const result = await connectionPool.query(
      `
      update questions set title =$2, description =$3, category =$4 where id = $1`,
      [
        getQuestionId,
        updatedQuestion.title,
        updatedQuestion.description,
        updatedQuestion.category,
      ],
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }
    return res.status(200).json({ message: "Question updated successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

questionsRouter.delete("/:questionId", async (req, res) => {
  const getQuestionId = req.params.questionId;
  try {
    await connectionPool.query(
      `DELETE FROM answer_votes 
       WHERE answer_id IN (
         SELECT id FROM answers WHERE question_id = $1
       )`,
      [getQuestionId],
    );

    await connectionPool.query(
      `DELETE FROM question_votes WHERE question_id = $1`,
      [getQuestionId],
    );

    await connectionPool.query(`DELETE FROM answers WHERE question_id = $1`, [
      getQuestionId,
    ]);
    const result = await connectionPool.query(
      `
      delete from questions where id =$1`,
      [getQuestionId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }
    return res
      .status(200)
      .json({ message: "Question post has been deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Unable to delete question." });
  }
});

questionsRouter.delete("/:questionId/answers", async (req, res) => {
  const getQuestionId = req.params.questionId;
  try {
    const checkQuestion = await connectionPool.query(
      `
      select * from questions where id = $1`,
      [getQuestionId],
    );
    if (checkQuestion.rowCount === 0) {
      return res.status(404).json({ message: "Question not found." });
    }
    const result = await connectionPool.query(
      `delete from answers where question_id = $1`,
      [getQuestionId],
    );
    return res.status(200).json({
      message: "All answers for the question have been deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to delete answers." });
  }
});

export default questionsRouter;
