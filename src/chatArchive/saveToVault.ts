import { normalizePath } from "obsidian";

/** The slice of the Obsidian vault API the save helper needs. */
export interface VaultWriter {
	create(path: string, data: string): Promise<unknown>;
	append?(file: any, data: string): Promise<unknown>;
	delete?(file: any, force?: boolean): Promise<unknown>;
	createFolder?(path: string): Promise<unknown>;
	getAbstractFileByPath?(path: string): unknown;
	adapter?: {
		append?(path: string, data: string): Promise<void>;
		remove?(path: string): Promise<void>;
	};
}

export interface StreamingVaultSink {
	write(chunk: string): Promise<void>;
	append(chunk: string): Promise<void>;
}

function stamp(date = new Date()): string {
	const p = (n: number) => String(n).padStart(2, "0");
	return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}_${p(date.getHours())}${p(date.getMinutes())}${p(date.getSeconds())}`;
}

function withSuffix(filename: string, suffix: string): string {
	const dot = filename.lastIndexOf(".");
	return dot > 0
		? `${filename.slice(0, dot)}_${suffix}${filename.slice(dot)}`
		: `${filename}_${suffix}`;
}

function isAlreadyExists(error: unknown): boolean {
	return /already exists/i.test(
		(error as Error | undefined)?.message ?? String(error),
	);
}

/** Normalize the user's export-folder setting ("" = vault root). */
export function normalizeExportFolder(folder: string | undefined): string {
	const trimmed = (folder ?? "").trim().replace(/^\/+|\/+$/g, "");
	return trimmed ? normalizePath(trimmed) : "";
}

async function ensureFolder(vault: VaultWriter, folder: string) {
	if (!folder || !vault.createFolder) return;
	if (vault.getAbstractFileByPath?.(folder)) return;
	try {
		await vault.createFolder(folder);
	} catch (error) {
		// A concurrent create (or a folder the cache hasn't seen) is fine.
		if (!isAlreadyExists(error)) throw error;
	}
}

/**
 * Create a new file in the vault (never overwrites). When the name is taken,
 * retries with a timestamp suffix, then with a counter added to it, until a
 * free name is found (names are finite, so this ends). Any error that is not
 * an "already exists" collision is rethrown so real failures are not masked.
 * Returns the path written.
 */
export async function saveToVault(
	vault: VaultWriter,
	folder: string | undefined,
	filename: string,
	content: string,
	now: () => Date = () => new Date(),
): Promise<string> {
	const dir = normalizeExportFolder(folder);
	await ensureFolder(vault, dir);
	const join = (name: string) =>
		dir ? normalizePath(`${dir}/${name}`) : name;
	const stampedAt = stamp(now());
	for (let attempt = 0; ; attempt++) {
		const name =
			attempt === 0
				? filename
				: withSuffix(
						filename,
						attempt === 1 ? stampedAt : `${stampedAt}_${attempt}`,
					);
		const path = join(name);
		try {
			await vault.create(path, content);
			return path;
		} catch (error) {
			if (!isAlreadyExists(error)) throw error;
		}
	}
}

/**
 * Create a new vault file and stream chunks into it via `vault.create` +
 * `vault.append` (or `vault.adapter.append`), retrying only on "already exists"
 * collisions so existing files are never overwritten. Falls back to buffering
 * into `saveToVault` only when the vault writer implements neither append API.
 */
export async function streamToVault<T>(
	vault: VaultWriter,
	folder: string | undefined,
	filename: string,
	run: (sink: StreamingVaultSink) => Promise<T>,
	now: () => Date = () => new Date(),
): Promise<{ path: string; result: T }> {
	const dir = normalizeExportFolder(folder);
	await ensureFolder(vault, dir);
	const join = (name: string) =>
		dir ? normalizePath(`${dir}/${name}`) : name;
	const hasAppend =
		typeof vault.append === "function" ||
		typeof vault.adapter?.append === "function";

	if (!hasAppend) {
		const chunks: string[] = [];
		const result = await run({
			write: async (chunk) => {
				chunks.push(chunk);
			},
			append: async (chunk) => {
				chunks.push(chunk);
			},
		});
		const path = await saveToVault(
			vault,
			folder,
			filename,
			chunks.join(""),
			now,
		);
		return { path, result };
	}

	let chosenPath = "";
	let createdFile: unknown;
	const createUnique = async (initialChunk: string) => {
		const stampedAt = stamp(now());
		for (let attempt = 0; ; attempt++) {
			const name =
				attempt === 0
					? filename
					: withSuffix(
							filename,
							attempt === 1
								? stampedAt
								: `${stampedAt}_${attempt}`,
						);
			const candidate = join(name);
			try {
				createdFile = await vault.create(candidate, initialChunk);
				chosenPath = candidate;
				return;
			} catch (error) {
				if (!isAlreadyExists(error)) throw error;
			}
		}
	};

	const appendChunk = async (chunk: string) => {
		if (!chunk) return;
		if (createdFile && typeof vault.append === "function") {
			await vault.append(createdFile, chunk);
		} else if (typeof vault.adapter?.append === "function") {
			await vault.adapter.append(chosenPath, chunk);
		} else {
			throw new Error("Vault writer does not support incremental append.");
		}
	};

	try {
		const result = await run({
			write: async (chunk) => {
				if (!chosenPath) {
					await createUnique(chunk);
				} else {
					await appendChunk(chunk);
				}
			},
			append: async (chunk) => {
				if (!chosenPath) {
					await createUnique(chunk);
				} else {
					await appendChunk(chunk);
				}
			},
		});
		if (!chosenPath) {
			await createUnique("");
		}
		return { path: chosenPath, result };
	} catch (error) {
		if (chosenPath) {
			try {
				if (createdFile && typeof vault.delete === "function") {
					await vault.delete(createdFile, true);
				} else if (typeof vault.adapter?.remove === "function") {
					await vault.adapter.remove(chosenPath);
				}
			} catch {
				// Best-effort cleanup of partial file.
			}
		}
		throw error;
	}
}
