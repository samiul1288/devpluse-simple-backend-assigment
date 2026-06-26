import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../../db";
import config from "../../config";

interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role?: "contributor" | "maintainer";
}

interface LoginPayload {
  email: string;
  password: string;
}

const signupIntoDB = async (payload: SignupPayload) => {
  
  const { name, email, password, role } = payload;

if (!name || !email || !password) {
  throw new Error("All fields are required");
}

if (password.length < 6) {
  throw new Error("Password must be at least 6 characters");
}

if (role && role !== "contributor" && role !== "maintainer") {
  throw new Error("Invalid role");
}
  const existingUser = await pool.query(
    `SELECT * FROM users WHERE email = $1`,
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, COALESCE($4, 'contributor'))
    RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, hashedPassword, role],
  );

  return result.rows[0];
};

const loginIntoDB = async (payload: LoginPayload) => {
  const { email, password } = payload;

  const user = await pool.query(`SELECT * FROM users WHERE email = $1`, [
    email,
  ]);
console.log("USER =>", user.rows);
  if (user.rows.length === 0) {
    throw new Error("User not found");
  }

  const isPasswordMatched = await bcrypt.compare(
    password,
    user.rows[0].password,
  );

  if (!isPasswordMatched) {
    throw new Error("Invalid credentials");
  }

  const token = jwt.sign(
    {
      id: user.rows[0].id,
      name: user.rows[0].name,
      role: user.rows[0].role,
    },
    config.secret as string,
    {
      expiresIn: "7d",
    },
  );

  return {
    token,
    user: {
      id: user.rows[0].id,
      name: user.rows[0].name,
      email: user.rows[0].email,
      role: user.rows[0].role,
      created_at: user.rows[0].created_at,
      updated_at: user.rows[0].updated_at,
    },
  };
};

export const authService = {
  signupIntoDB,
  loginIntoDB,
};
