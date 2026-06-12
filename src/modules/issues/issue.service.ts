import { pool } from "../../db";

const createIssueIntoDb = async (payload: any) => {
  const { title, description, type, status, reporter_id } = payload;

  // Reporter user exists কিনা check
  const user = await pool.query(`SELECT * FROM users WHERE id = $1`, [
    reporter_id,
  ]);

  if (user.rows.length === 0) {
    throw new Error("Reporter not found");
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
const getAllIssuesFromDb = async () => {
  const result = await pool.query(`
    SELECT * FROM issues
    ORDER BY created_at DESC
  `);

  return result.rows;
};
const getSingleIssueFromDb = async (id: number) => {
  const result = await pool.query(`SELECT * FROM issues WHERE id = $1`, [id]);

  if (result.rows.length === 0) {
    throw new Error("Issue not found");
  }

  return result.rows[0];
};
const updateIssueInDb = async (id: number, user: any, payload: any) => {
  // 1. issue fetch
  const issueRes = await pool.query("SELECT * FROM issues WHERE id = $1", [id]);

  if (issueRes.rows.length === 0) {
    const err: any = new Error("Issue not found");
    err.status = 404;
    throw err;
  }

  const issue = issueRes.rows[0];

  // 2. permission check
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

  // 3. update query
  const updated = await pool.query(
    `
    UPDATE issues
    SET title = $1,
        description = $2,
        type = $3,
        updated_at = NOW()
    WHERE id = $4
    RETURNING *
    `,
    [payload.title, payload.description, payload.type, id],
  );

  const updatedIssue = updated.rows[0];

  // 4. reporter object attach (NO JOIN rule follow)
  const reporterRes = await pool.query(
    "SELECT id, name, role FROM users WHERE id = $1",
    [updatedIssue.reporter_id],
  );

  return {
    ...updatedIssue,
    reporter: reporterRes.rows[0],
  };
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
