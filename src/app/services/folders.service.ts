import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateFolderRequest, Folder, ItemsResponse } from '../models/Folder';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
	providedIn: 'root',
})
export class FoldersService {
	private _selectedFolder$ = new BehaviorSubject<Folder | null>(null);
	private _currentFolder$ = new BehaviorSubject<string | null>(null);
	readonly router = inject(Router);
	get selectedFolder$() {
		return this._selectedFolder$.asObservable();
	}
	get currentFolder$() {
		return this._currentFolder$.asObservable();
	}

	setSelectedFolder(folder: Folder | null) {
		this._selectedFolder$.next(folder);
	}

	setCurrentFolder(id: string | null) {
		this._currentFolder$.next(id);
	}
	constructor(private http: HttpClient) {}

	getItems(parentId?: string | null): Observable<ItemsResponse> {
		const params = parentId ? { parentId } : undefined;
		return this.http.get<ItemsResponse>('/api/items', { params });
	}

	uploadFiles(
		files: FileList,
		parentId?: string | null
	): Observable<Folder | Folder[]> {
		const form = new FormData();
		Array.from(files).forEach(f => form.append('files', f));
		if (parentId) form.append('parentId', parentId);
		return this.http.post<Folder | Folder[]>('/api/items', form);
	}

	createFolder(
		body: CreateFolderRequest,
		parentId?: string | null
	): Observable<Folder> {
		return this.http.post<Folder>('/api/items', {
			...body,
			parentId,
		});
	}

	downloadFile(itemId: string): Observable<Blob> {
		return this.http.get(`/api/items/${itemId}`, { responseType: 'blob' });
	}

	deleteItem(itemId: string): Observable<void> {
		return this.http.delete<void>(`/api/items/${itemId}`);
	}

	updateFolderName(itemId: string, name: string): Observable<Folder> {
		return this.http.patch<Folder>(`/api/items/${itemId}`, { name });
	}
	// retrieveItemPath(id: string): Observable<ItemsResponse> {
	// 	return this.http.get<ItemsResponse>(`/api/items/${id}/path`);
	// }
	retrieveItemPath(id: string): Observable<ItemsResponse> {
		return this.http.get<ItemsResponse>(`/api/items/${id}/path`);
	}

	moveFolder(itemId: string, parentId?: string | null): Observable<Folder> {
		return this.http.patch<Folder>(`/api/items/${itemId}`, { parentId });
	}
	openFolder(folder: Folder) {
		this.setSelectedFolder(folder);
		localStorage.setItem('currentFolder', JSON.stringify(folder));
		this.router.navigate(['/folders', folder.id, folder.name]);
	}
}
