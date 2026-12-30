"use server";

import { revalidatePath } from "next/cache";
import { getUser } from "./auth";
import { getDb } from "./db";
import type { Contract } from "./types";

// Actions can be called without opening a screen, so each one checks the user itself.

/** Saves one Excel file: all of it, or nothing. Returns false when nothing was saved. */
export async function saveUpload(fileName: string, contracts: Contract[]) {
  if (!(await getUser())) return false;
  const db = getDb();
  if (!db || !contracts.length) return false;
  const { error } = await db.rpc("save_upload", { p_file_name: fileName, p_contracts: contracts });
  if (error) {
    console.error("Saving the upload failed:", error);
    return false;
  }
  revalidatePath("/", "layout");
  return true;
}

/** Saves the notes of one contract. Returns false when nothing was saved. */
export async function saveNotes(number: string, notes: string) {
  if (!(await getUser())) return false;
  const db = getDb();
  if (!db) return false;
  const { data, error } = await db.from("contracts")
    .update({ notes: notes.trim() || null }).eq("contract_number", number).select("contract_number");
  if (error) console.error("Saving the notes failed:", error);
  if (error || !data.length) return false;
  revalidatePath("/", "layout");
  return true;
}
