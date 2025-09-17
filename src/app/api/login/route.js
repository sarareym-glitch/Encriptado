// src/app/api/login/route.js
import pool from "../../../lib/db";

export async function POST(req) {
  try {
    const body = await req.json();
    const username = body.username ?? body.nombre;
    const password = body.password ?? body.pass;

    if (!username || !password) {
      return new Response(JSON.stringify({ success: false, message: "Faltan credenciales" }), { status: 400 });
    }

    const q = `SELECT id_user, nombre FROM usuario WHERE nombre = $1 AND pass = crypt($2, pass)`;
    const result = await pool.query(q, [username, password]);

    if (result.rows.length > 0) {
      return new Response(JSON.stringify({ success: true, user: result.rows[0] }), { status: 200 });
    } else {
      return new Response(JSON.stringify({ success: false, message: "Usuario o contraseña incorrectos" }), { status: 401 });
    }
  } catch (err) {
    console.error("Error /api/login:", err);
    return new Response(JSON.stringify({ success: false, message: "Error en el servidor" }), { status: 500 });
  }
}

