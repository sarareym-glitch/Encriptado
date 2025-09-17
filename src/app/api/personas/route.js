// src/app/api/personas/route.js
import pool from "../../../lib/db";

export async function GET() {
  try {
    // encode(correo,'base64') convierte el bytea en texto base64 legible
    const q = `
      SELECT id,
             documento,
             nombre,
             encode(correo, 'base64') AS correo_enc,
             encode(celular, 'base64') AS celular_enc
      FROM persona
      ORDER BY id
    `;
    const result = await pool.query(q);
    return new Response(JSON.stringify({ ok: true, personas: result.rows }), { status: 200 });
  } catch (err) {
    console.error("Error /api/personas:", err);
    return new Response(JSON.stringify({ ok: false, message: "Error" }), { status: 500 });
  }
}

