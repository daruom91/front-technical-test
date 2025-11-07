export interface Folder {
	id: string;
	parentId: string | null;
	name: string;
	folder: boolean;
	creation?: string;
	modification?: string;
	filePath?: string;
	mimeType?: string;
	size?: number;
}
export interface ItemsResponse {
	items: Folder[];
}

export interface CreateFolderRequest {
	name: string;
	folder: boolean;
}
