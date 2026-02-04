# Q&A Platform API

A REST API for a Question & Answer platform where users can ask questions, provide answers, and vote on content.

## ✨ Features

### Questions

- **Create Questions** - Users can create questions with:
  - Title and detailed description
  - Categories (Software, Food, Travel, Science, etc.)
- **View All Questions** - Browse all questions in the platform
- **View Single Question** - Get specific question details by ID
- **Edit Questions** - Update question title or description
- **Delete Questions** - Remove questions from the platform
- **Search Questions** - Find questions by title or category

### Answers

- **Create Answers** - Provide answers to questions
  - Answer content limited to 300 characters
- **View Answers** - See all answers for a specific question
- **Cascade Delete** - When a question is deleted, all its answers are automatically removed

### Voting

- **Vote on Questions** - Upvote or downvote questions
- **Vote on Answers** - Upvote or downvote answers

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Language:** JavaScript (ES6+)

---

## 📋 Prerequisites

Before starting, make sure you have installed:

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

---

## 🚀 Installation

### 1. Clone Repository

```bash
git clone git@github.com:mrpupHa/....
cd backend-skill-checkpoint-express-server
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database

Run the following SQL commands to create tables and seed data:

```sql
-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(255)
);

-- Create answers table
CREATE TABLE IF NOT EXISTS answers (
  id SERIAL PRIMARY KEY,
  question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
  content TEXT
);

-- Create question_votes table
CREATE TABLE IF NOT EXISTS question_votes (
  id SERIAL PRIMARY KEY,
  question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
  vote INTEGER CHECK (vote = 1 OR vote = -1)
);

-- Create answer_votes table
CREATE TABLE IF NOT EXISTS answer_votes (
  id SERIAL PRIMARY KEY,
  answer_id INTEGER REFERENCES answers(id) ON DELETE CASCADE,
  vote INTEGER CHECK (vote = 1 OR vote = -1)
);

-- Seed 100 sample questions
DO $$
DECLARE
  categories TEXT[] := ARRAY['technology', 'cuisine', 'travelling', 'science',
                             'literature', 'music', 'sports', 'movies',
                             'history', 'miscellaneous'];
BEGIN
  FOR i IN 1..100 LOOP
    INSERT INTO questions (title, description, category)
    VALUES (
      'Question Title ' || i || ' about ' ||
        categories[(i % array_length(categories, 1)) + 1],
      'This is a detailed description for question ' || i ||
        '. It covers various aspects of ' ||
        categories[(i % array_length(categories, 1)) + 1],
      categories[(i % array_length(categories, 1)) + 1]
    );
  END LOOP;
END $$;

-- Seed 100 sample answers
DO $$
BEGIN
  FOR i IN 1..100 LOOP
    INSERT INTO answers (question_id, content)
    VALUES (
      (SELECT id FROM questions ORDER BY RANDOM() LIMIT 1),
      'Answer ' || i || ' content goes here. It provides an in-depth explanation about ' ||
      CASE
        WHEN i % 10 = 0 THEN 'the latest advancements in technology.'
        WHEN i % 10 = 1 THEN 'the unique flavors of different cuisines.'
        WHEN i % 10 = 2 THEN 'the best travel destinations and tips.'
        WHEN i % 10 = 3 THEN 'recent scientific studies and their implications.'
        WHEN i % 10 = 4 THEN 'famous literary works and authors.'
        WHEN i % 10 = 5 THEN 'different genres of music and popular artists.'
        WHEN i % 10 = 6 THEN 'various sports and famous athletes.'
        WHEN i % 10 = 7 THEN 'popular movies and their reviews.'
        WHEN i % 10 = 8 THEN 'significant historical events and figures.'
        ELSE 'various interesting topics.'
      END
    );
  END LOOP;
END $$;

-- Seed 200 sample question votes
DO $$
BEGIN
  FOR i IN 1..200 LOOP
    INSERT INTO question_votes (question_id, vote)
    VALUES (
      (SELECT id FROM questions ORDER BY RANDOM() LIMIT 1),
      CASE WHEN RANDOM() > 0.5 THEN 1 ELSE -1 END
    );
  END LOOP;
END $$;

-- Seed 200 sample answer votes
DO $$
BEGIN
  FOR i IN 1..200 LOOP
    INSERT INTO answer_votes (answer_id, vote)
    VALUES (
      (SELECT id FROM answers ORDER BY RANDOM() LIMIT 1),
      CASE WHEN RANDOM() > 0.5 THEN 1 ELSE -1 END
    );
  END LOOP;
END $$;
```

### 4. Configure Environment Variables

Create a `.env` file:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=qa_platform
DB_USER=your_username
DB_PASSWORD=your_password
```

### 5. Start the Server

```bash
npm start
```

Server will run at `http://localhost:4000`

---

## 📚 API Documentation

### Base URL

```
http://localhost:4000
```

---

### 🧪 Test Connection

#### GET `/test`

Test if API is working

**Response:**

```json
"Server API is working 🚀"
```

---

### 📝 Questions

#### GET `/questions`

Get all questions

**Response:**

```json
{
  "data": [
    {
      "id": 1,
      "title": "How to learn JavaScript?",
      "description": "I'm a beginner...",
      "category": "technology",
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

---

#### GET `/questions/search?title=javascript&category=technology`

Search questions by title and/or category

**Query Parameters:**

- `title` (optional) - Search by question title
- `category` (optional) - Search by category

**Response:**

```json
{
  "data": [
    {
      "id": 1,
      "title": "How to learn JavaScript?",
      "description": "I'm a beginner...",
      "category": "technology"
    }
  ]
}
```

**Status Codes:**

- `200` - Success
- `400` - Invalid search parameters (both title and category are empty)
- `500` - Server error

---

#### GET `/questions/:questionId`

Get a single question by ID

**Response:**

```json
{
  "data": [
    {
      "id": 1,
      "title": "How to learn JavaScript?",
      "description": "I'm a beginner...",
      "category": "technology"
    }
  ]
}
```

**Status Codes:**

- `200` - Success
- `404` - Question not found
- `500` - Server error

---

#### POST `/questions`

Create a new question

**Request Body:**

```json
{
  "title": "How to learn JavaScript?",
  "description": "I'm a beginner and want to learn JS",
  "category": "technology"
}
```

**Response:**

```json
{
  "message": "Question created successfully."
}
```

**Status Codes:**

- `201` - Created successfully
- `400` - Invalid request data (missing required fields)
- `500` - Server error

---

#### PUT `/questions/:questionId`

Update an existing question

**Request Body:**

```json
{
  "title": "Updated title",
  "description": "Updated description",
  "category": "Updated category"
}
```

**Response:**

```json
{
  "message": "Question updated successfully."
}
```

**Status Codes:**

- `200` - Updated successfully
- `400` - Invalid request data
- `404` - Question not found
- `500` - Server error

---

#### DELETE `/questions/:questionId`

Delete a question (and all its answers)

**Response:**

```json
{
  "message": "Question post has been deleted successfully."
}
```

**Status Codes:**

- `200` - Deleted successfully
- `404` - Question not found
- `500` - Server error

---

### 💬 Answers

#### GET `/questions/:questionId/answers`

Get all answers for a specific question

**Response:**

```json
{
  "data": [
    {
      "id": 1,
      "question_id": 1,
      "content": "You should start with basic syntax...",
      "created_at": "2024-01-15T11:00:00.000Z"
    }
  ]
}
```

**Status Codes:**

- `200` - Success
- `404` - Question not found or no answers
- `500` - Server error

---

#### POST `/questions/:questionId/answers`

Create a new answer for a question

**Request Body:**

```json
{
  "content": "You should start with basic syntax and practice daily..."
}
```

**Response:**

```json
{
  "message": "Answer created successfully."
}
```

**Status Codes:**

- `201` - Created successfully
- `400` - Invalid request data (empty content)
- `404` - Question not found
- `500` - Server error

---

#### DELETE `/questions/:questionId/answers`

Delete all answers for a specific question

**Response:**

```json
{
  "message": "All answers for the question have been deleted successfully."
}
```

**Status Codes:**

- `200` - Deleted successfully
- `404` - Question not found
- `500` - Server error

---

### 👍 Votes

#### POST `/questions/:questionId/vote`

Vote on a question

**Request Body:**

```json
{
  "vote": 1
}
```

- `vote`: `1` (upvote) or `-1` (downvote)

**Response:**

```json
{
  "message": "Vote on the question has been recorded successfully."
}
```

**Status Codes:**

- `200` - Vote recorded successfully
- `400` - Invalid vote value (must be 1 or -1)
- `404` - Question not found
- `500` - Server error

---

#### POST `/answers/:answerId/vote`

Vote on an answer

**Request Body:**

```json
{
  "vote": -1
}
```

- `vote`: `1` (upvote) or `-1` (downvote)

**Response:**

```json
{
  "message": "Vote on the answer has been recorded successfully."
}
```

**Status Codes:**

- `200` - Vote recorded successfully
- `400` - Invalid vote value (must be 1 or -1)
- `404` - Answer not found
- `500` - Server error

---

## 🔧 Error Responses

All error responses follow this format:

### 400 Bad Request

```json
{
  "message": "Invalid request data."
}
```

### 404 Not Found

```json
{
  "message": "Question not found."
}
```

### 500 Internal Server Error

```json
{
  "message": "Unable to fetch questions."
}
```

---

## 📂 Project Structure

```
backend-skill-checkpoint-express-server/
├── server.js              # Main application entry point
├── utils/
│   └── db.mjs            # Database connection configuration
├── .env                  # Environment variables (not in repo)
├── .gitignore
├── package.json
└── README.md
```

---

## 🗄️ Database Schema

### Tables Overview

**questions**
| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| title | VARCHAR(255) | NOT NULL |
| description | TEXT | |
| category | VARCHAR(255) | |

**answers**
| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| question_id | INTEGER | FOREIGN KEY → questions(id), ON DELETE CASCADE |
| content | TEXT | |

**question_votes**
| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| question_id | INTEGER | FOREIGN KEY → questions(id), ON DELETE CASCADE |
| vote | INTEGER | CHECK (vote = 1 OR vote = -1) |

**answer_votes**
| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| answer_id | INTEGER | FOREIGN KEY → answers(id), ON DELETE CASCADE |
| vote | INTEGER | CHECK (vote = 1 OR vote = -1) |

---

## 🧪 Testing with cURL

### Create a Question

```bash
curl -X POST http://localhost:4000/questions \
  -H "Content-Type: application/json" \
  -d '{
    "title": "How to learn JavaScript?",
    "description": "I am a beginner in programming",
    "category": "technology"
  }'
```

### Get All Questions

```bash
curl http://localhost:4000/questions
```

### Search Questions

```bash
curl "http://localhost:4000/questions/search?title=javascript&category=technology"
```

### Get Single Question

```bash
curl http://localhost:4000/questions/1
```

### Update a Question

```bash
curl -X PUT http://localhost:4000/questions/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated: How to learn JavaScript?",
    "description": "Updated description",
    "category": "technology"
  }'
```

### Delete a Question

```bash
curl -X DELETE http://localhost:4000/questions/1
```

### Create an Answer

```bash
curl -X POST http://localhost:4000/questions/1/answers \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Start with the basics and practice regularly..."
  }'
```

### Vote on a Question (Upvote)

```bash
curl -X POST http://localhost:4000/questions/1/vote \
  -H "Content-Type: application/json" \
  -d '{"vote": 1}'
```

### Vote on an Answer (Downvote)

```bash
curl -X POST http://localhost:4000/answers/1/vote \
  -H "Content-Type: application/json" \
  -d '{"vote": -1}'
```

---

## 📄 License

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2024 mrpupHa

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 👤 Author

**mrpupHa**

- GitHub: [@mrpupHa](https://github.com/mrpupHa)
- Email: wwpptew101@gmail.com

---

## 🤝 Contributing

We welcome contributions from everyone!

### How to Contribute:

1. **Fork** this repository
2. Create a new **branch** (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add some AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. Open a **Pull Request**

### Contribution Guidelines:

- ✅ Write clean, readable code with comments
- ✅ Test your code before committing
- ✅ Write clear and descriptive commit messages
- ✅ Follow the project's code style and conventions
- ✅ Update documentation if needed
- ❌ Do not commit files containing sensitive data (passwords, API keys, etc.)

### Code of Conduct:

This project adheres to the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

---

## 🙏 Acknowledgments

- Express.js Documentation
- PostgreSQL Community
- Node.js Community
- All contributors who help improve this project

---

## 📞 Support

If you have any questions or run into issues:

- Contact via email: wwpptew101@gmail.com
- Check the documentation above

---

**⭐ If you found this project helpful, please give it a star on GitHub!**
