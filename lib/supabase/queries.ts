import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Database,
  ContractInsert,
  ContractUpdate,
  RedFlagInsert,
  RecommendationInsert,
} from "./types";

type TypedClient = SupabaseClient<Database>;

/**
 * Uploads a contract file to the `contract-files` storage bucket.
 * Returns the storage path and public URL.
 */
export async function uploadContractFile(
  supabase: TypedClient,
  params: { file: File; userId: string }
) {
  const { file, userId } = params;

  const fileExt = file.name.split(".").pop() ?? "bin";
  const fileName = `${Date.now()}-${Math.random()
    .toString(36)
    .substring(2)}.${fileExt}`;
  const filePath = `contracts/${userId}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("contract-files")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("contract-files").getPublicUrl(filePath);

  return { filePath, publicUrl };
}

/**
 * Inserts a new contract row in `contracts` table.
 */
export async function createContractRecord(
  supabase: TypedClient,
  data: ContractInsert
) {
  const { data: contract, error } = await supabase
    .from("contracts")
    .insert([data] as unknown as never)
    .select()
    .single();

  if (error || !contract) {
    throw error ?? new Error("Failed to create contract record");
  }

  return contract;
}

/**
 * Inserts multiple red flags for a contract.
 */
export async function insertRedFlags(
  supabase: TypedClient,
  flags: RedFlagInsert[]
) {
  if (!flags.length) return;

  const { error } = await supabase.from("red_flags").insert(flags as unknown as never);

  if (error) {
    throw error;
  }
}

/**
 * Inserts multiple recommendations for a contract.
 */
export async function insertRecommendations(
  supabase: TypedClient,
  recommendations: RecommendationInsert[]
) {
  if (!recommendations.length) return;

  const { error } = await supabase
    .from("recommendations")
    .insert(recommendations as unknown as never);

  if (error) {
    throw error;
  }
}

/**
 * Updates a contract with analysis results.
 */
export async function updateContractAnalysis(
  supabase: TypedClient,
  contractId: string,
  update: ContractUpdate
) {
  const { error } = await supabase
    .from("contracts")
    .update(update as unknown as never)
    .eq("id", contractId);

  if (error) {
    throw error;
  }
}

