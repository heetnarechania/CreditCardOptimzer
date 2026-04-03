import { NextResponse } from "next/server";
import { z } from "zod";

import { sendPasswordChangedEmail } from "@/lib/mailer";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/tokens";

const bodySchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const now = new Date();
  const tokenHash = hashToken(parsed.data.token);

  const token = await prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: { gt: now },
    },
    include: { user: true },
  });

  if (!token) {
    return NextResponse.json({ error: "Token is invalid or expired." }, { status: 400 });
  }

  const newHash = await hashPassword(parsed.data.password);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: token.userId },
      data: { passwordHash: newHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: token.id },
      data: { usedAt: now },
    }),
    prisma.session.deleteMany({
      where: { userId: token.userId },
    }),
  ]);

  await sendPasswordChangedEmail(token.user.email);

  return NextResponse.json({ message: "Password has been reset." });
}
