import { NextResponse } from "next/server";
import mariadb from "mariadb";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = new URL(process.env.DATABASE_URL!);
  try {
    const conn = await mariadb.createConnection({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.slice(1),
      ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
      connectTimeout: 10000,
    });
    const rows = await conn.query("SELECT 1 AS ok");
    await conn.end();
    return NextResponse.json({ ok: true, rows });
  } catch (e) {
    const err = e as { message?: string; code?: string; errno?: number };
    return NextResponse.json(
      {
        ok: false,
        host: url.hostname,
        port: url.port,
        database: url.pathname.slice(1),
        message: err.message,
        code: err.code,
        errno: err.errno,
      },
      { status: 500 }
    );
  }
}