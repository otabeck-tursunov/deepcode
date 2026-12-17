import { Router } from "express";
import { z } from "zod";
import crypto from "node:crypto";
import { query } from "../db/pool.js";
import { requireAuth } from "../services/auth.js";

export const groupsRouter = Router();

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // 0 O 1 I L yo'q
export const newCode = (len = 6) => Array.from(crypto.randomBytes(len), (b) => ALPHABET[b % ALPHABET.length]).join("");

export async function joinByCode(userId, code) {
  const { rows } = await query("select id, name from groups where join_code = $1 and is_open and archived_at is null", [String(code).toUpperCase()]);
  if (!rows[0]) return null;
  await query("insert into group_members (group_id, user_id) values ($1, $2) on conflict do nothing", [rows[0].id, userId]);
  return rows[0];
}

// Havola sahifasi uchun ochiq ma'lumot: faqat guruh nomi
groupsRouter.get("/join/:code", async (req, res) => {
  const { rows } = await query("select name from groups where join_code = $1 and is_open and archived_at is null", [req.params.code.toUpperCase()]);
  if (!rows[0]) return res.status(404).json({ error: "Havola yaroqsiz yoki yopilgan" });
  res.json({ name: rows[0].name });
});

groupsRouter.post("/join", requireAuth, async (req, res) => {
  const g = await joinByCode(req.user.id, req.body?.code || "");
  if (!g) return res.status(404).json({ error: "Havola yaroqsiz yoki yopilgan" });
  res.json({ group: g });
});

// Guruhdan chiqsa ham progressi saqlanadi
groupsRouter.delete("/:id/membership", requireAuth, async (req, res) => {
  await query("delete from group_members where group_id = $1 and user_id = $2", [Number(req.params.id) || 0, req.user.id]);
  res.json({ ok: true });
});
