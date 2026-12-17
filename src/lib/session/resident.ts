import "server-only";
import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";
import { redirect } from "next/navigation";
import { asId } from "@/lib/domain";

export type ResidentSessionData = {
  residentId?: number;
};

const THIRTY_DAYS = 60 * 60 * 24 * 30;

function sessionOptions(): SessionOptions {
  const password = process.env.RESIDENT_SESSION_SECRET;
  if (!password || password.length < 32) {
    throw new Error("RESIDENT_SESSION_SECRET precisa ter pelo menos 32 caracteres.");
  }

  return {
    cookieName: "resident_session",
    password,
    ttl: THIRTY_DAYS,
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    },
  };
}

export async function getResidentSession() {
  return getIronSession<ResidentSessionData>(await cookies(), sessionOptions());
}

export async function readResidentId(): Promise<number | null> {
  try {
    const session = await getResidentSession();
    return asId(session.residentId);
  } catch {
    return null;
  }
}

export async function requireResident(): Promise<number> {
  const residentId = await readResidentId();
  if (!residentId) redirect("/morador/entrar");
  return residentId;
}
