import { pool } from "../../db";

const createIssueIntoDb = async (payload: any) => {
  const { title, description, type, status, reporter_id } = payload;

  
  const user = await pool.query(`SELECT * FROM users WHERE id = $1`, [
    reporter_id,
  ]);

if (!title || title.length > 150) {
  throw new Error("Title is required and max 150 chars");
}

if (!description || description.length < 20) {
  throw new Error("Description must be at least 20 chars");
}

if (type !== "bug" && type !== "feature_request") {
  throw new Error("Invalid issue type");
}

  const result = await pool.query(
    `
    INSERT INTO issues (
      title,
      description,
      type,
      status,
      reporter_id
    )
    VALUES (
      $1,
      $2,
      $3,
      COALESCE($4, 'open'),
      $5
    )
    RETURNING *
    `,
    [title, description, type, status, reporter_id],
  );

  return result.rows[0];
};

const getAllIssuesFromDb = async (query: any) => {
  let sql = `SELECT * FROM issues WHERE 1=1`;
  const values = [];
  let index = 1;

  if (query.type) {
    sql += ` AND type = $${index++}`;
    values.push(query.type);
  }

  if (query.status) {
    sql += ` AND status = $${index++}`;
    values.push(query.status);
  }

  sql +=
    query.sort === "oldest"
      ? " ORDER BY created_at ASC"
      : " ORDER BY created_at DESC";

  const issues = await pool.query(sql, values);

  const data = [];

  for (const issue of issues.rows) {
    const reporter = await pool.query(
      `
      SELECT id,name,role
      FROM users
      WHERE id=$1
      `,
      [issue.reporter_id],
    );

    data.push({
      ...issue,
      reporter: reporter.rows[0],
    });
  }

  return data;
};


const getSingleIssueFromDb = async (id: number) => {
  const result = await pool.query(`SELECT * FROM issues WHERE id = $1`, [id]);

  if (result.rows.length === 0) {
    throw new Error("Issue not found");
  }

const issue = result.rows[0];

const reporterRes = await pool.query(
  `
  SELECT id,name,role
  FROM users
  WHERE id=$1
  `,
  [issue.reporter_id],
);

return {
  ...issue,
  reporter: reporterRes.rows[0],
  };
};
const updateIssueInDb = async (id: number, user: any, payload: any) => {
  // Check issue exists
  const issueRes = await pool.query("SELECT * FROM issues WHERE id = $1", [id]);

  if (issueRes.rows.length === 0) {
    const err: any = new Error("Issue not found");
    err.status = 404;
    throw err;
  }

  const issue = issueRes.rows[0];

  // Contributor permission
  if (user.role === "contributor") {
    if (issue.reporter_id !== user.id) {
      const err: any = new Error("You cannot update others' issues");
      err.status = 403;
      throw err;
    }

    if (issue.status !== "open") {
      const err: any = new Error("Only open issues can be updated");
      err.status = 409;
      throw err;
    }
  }

  let updated;

  // Maintainer can update status
  if (user.role === "maintainer") {
    updated = await pool.query(
      `
      UPDATE issues
      SET
        title = $1,
        description = $2,
        type = $3,
        status = $4,
        updated_at = NOW()
      WHERE id = $5
      RETURNING *
      `,
      [payload.title, payload.description, payload.type, payload.status, id],
    );
  } else {
    // Contributor cannot update status
    updated = await pool.query(
      `
      UPDATE issues
      SET
        title = $1,
        description = $2,
        type = $3,
        updated_at = NOW()
      WHERE id = $4
      RETURNING *
      `,
      [payload.title, payload.description, payload.type, id],
    );
  }

  // Assignment অনুযায়ী শুধু updated issue return হবে
  return updated.rows[0];
};

const deleteIssueFromDb = async (id: number, user: any) => {
  // 1. maintainer only check
  if (user.role !== "maintainer") {
    const err: any = new Error("Only maintainer can delete issues");
    err.status = 403;
    throw err;
  }

  // 2. check issue exists
  const issueRes = await pool.query("SELECT * FROM issues WHERE id = $1", [id]);

  if (issueRes.rows.length === 0) {
    const err: any = new Error("Issue not found");
    err.status = 404;
    throw err;
  }

  // 3. delete
  const deleted = await pool.query(
    "DELETE FROM issues WHERE id = $1 RETURNING *",
    [id],
  );

  return deleted.rows[0];
};

export const issueService = {
  createIssueIntoDb,
  getAllIssuesFromDb,
  getSingleIssueFromDb,
  updateIssueInDb,
  deleteIssueFromDb,
};
