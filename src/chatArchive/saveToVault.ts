import { normalizePath } from "obsidian";

/** The slice of the Obsidian vault API the save helper needs. */
export interface VaultWriter {
	create(path: string, data: string): Promise<unknown>;
	createFolder?(path: string): Promise<unknown>;
	getAbstractFileByPath?(path: string): unknown;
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
