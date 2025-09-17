// src/app/api/desencriptar/route.js
import pool from "../../../lib/db";
const PGCRYPTO_KEY = "santofimio"; // tu clave fija

export async function POST(req) {
  try {
    const { id, campo } = await req.json();

    if (!id || !['correo','celular'].includes(campo)) {
      return new Response(JSON.stringify({ ok: false, message: "Datos inválidos" }), { status: 400 });
    }

    const q = `SELECT pgp_sym_decrypt(${campo}::bytea, $1) AS valor FROM persona WHERE id = $2 LIMIT 1`;
    const result = await pool.query(q, [PGCRYPTO_KEY, id]);

    if (result.rows.length === 0) {
      return new Response(JSON.stringify({ ok: false, message: "No encontrado" }), { status: 404 });
    }

    // pgp_sym_decrypt devuelve bytea -> en pg lo convierte a text automáticamente en la consulta
    return new Response(JSON.stringify({ ok: true, valor: result.rows[0].valor }), { status: 200 });
  } catch (err) {
    console.error("Error /api/desencriptar:", err);
    return new Response(JSON.stringify({ ok: false, message: "Error servidor" }), { status: 500 });
  }
}

