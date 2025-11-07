import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { FoldersService } from '../../services/folders.service';
import { Folder } from '../../models/Folder';
import { ApproveDialogComponent } from '../../shared/approve-dialog/approve-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { FolderFormComponent } from '../../shared/folder-form/folder-form.component';
import { Subject, takeUntil } from 'rxjs';
import { ListFolderDialogComponent } from '../../shared/list-folder-dialog/list-folder-dialog.component';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
	selector: 'ic-folder-detail',
	imports: [
		CommonModule,
		MatListModule,
		MatIconModule,
		MatMenuModule,
		MatButtonModule,
		RouterLink,
	],
	templateUrl: './folder-detail.component.html',
	styleUrl: './folder-detail.component.scss',
})
export class FolderDetailComponent implements OnInit, OnDestroy {
	readonly route = inject(ActivatedRoute);
	readonly router = inject(Router);
	readonly foldersService = inject(FoldersService);
	readonly dialog = inject(MatDialog);
	readonly _snackbar = inject(MatSnackBar);
	id = this.route.snapshot.paramMap.get('id');
	name = this.route.snapshot.paramMap.get('name');
	private destroy$ = new Subject<void>();
	items: Folder[] = [];
	error = '';
	paths: Folder[] = [];
	folder: Folder | null = null;

	ngOnInit(): void {
		this.folder = {
			id: this.id || '',
			name: this.name || '',
			folder: true,
			parentId: null,
		};
		this.loadItems();
		this.retrievePath();
		this.foldersService.currentFolder$
			.pipe(takeUntil(this.destroy$))
			.subscribe(folder => {
				if (folder) {
					this.loadItems();
				}
			});
	}

	navigateToFolder(folder: Folder): void {
		this.foldersService.openFolder(folder);
	}

	retrievePath(): void {
		this.foldersService.retrieveItemPath(this.id || '').subscribe({
			next: path => (this.paths = path.items),
			error: err => console.error('Failed to retrieve path:', err),
		});
	}

	getItemIcon(item: Folder): string {
		if (item.folder) return 'folder';
		const mt = (item.mimeType || '').toLowerCase();
		if (mt.includes('image')) return 'image';
		if (mt.includes('pdf')) return 'picture_as_pdf';
		if (mt.includes('text')) return 'description';
		if (mt.includes('audio')) return 'audiotrack';
		if (mt.includes('video')) return 'movie';
		return 'insert_drive_file';
	}

	openItem(item: Folder): void {
		if (item.folder) {
			this.navigateToFolder(item);
			this.id = item.id;
			this.loadItems();
			this.retrievePath();
		} else {
			console.log('Open file:', item);
		}
	}

	editName(item: Folder): void {
		const dialogRef = this.dialog.open(FolderFormComponent, {
			data: item,
		});

		dialogRef.afterClosed().subscribe(result => {
			console.log('The dialog was closed');
			if (result !== undefined) {
				this.foldersService
					.updateFolderName(item.id || '', result.name || '')
					.subscribe({
						next: _ => this.loadItems(),
						error: err => console.error('Rename failed:', err),
					});
			}
		});
		console.log('Edit name:', item);
		// TODO: Implement rename via PATCH /api/items/:id
	}

	download(item: Folder): void {
		if (item.folder) {
			console.log('Download is only available for files.');
			return;
		}
		this.foldersService.downloadFile(item.id).subscribe({
			next: blob => {
				const url = URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = item.name || 'download';
				a.click();
				URL.revokeObjectURL(url);
			},
			error: err => console.error('Download failed:', err),
		});
	}

	private loadItems(): void {
		this.foldersService.getItems(this.id || undefined).subscribe({
			next: res => (this.items = res.items || []),
			error: err => console.error('Failed to load items:', err),
		});
	}

	onFilesSelected(event: Event): void {
		const input = event.target as HTMLInputElement;
		if (!input.files || input.files.length === 0) return;
		this.error = '';
		this.foldersService.uploadFiles(input.files, this.id || null).subscribe({
			next: _ => {
				this.loadItems();
				input.value = '';
			},
			error: err => {
				console.error('Upload failed:', err);
				this.error = 'Upload failed';
			},
		});
	}

	deleteItem(item: Folder): void {
		const dialogRef = this.dialog.open(ApproveDialogComponent, {
			data: {
				title: 'Delete folder',
				description: 'Are you sure you want to delete this folder?',
			},
		});

		dialogRef.afterClosed().subscribe(result => {
			console.log('The dialog was closed');
			if (result !== undefined) {
				this.foldersService.deleteItem(item.id || '').subscribe({
					next: _ => this.loadItems(),
					error: err => console.error('Delete failed:', err),
				});
			}
		});
	}

	move(item: Folder): void {
		const dialogRef = this.dialog.open(ListFolderDialogComponent);

		dialogRef.afterClosed().subscribe(result => {
			console.log('The dialog was closed');
			if (result !== undefined) {
				this.foldersService.moveFolder(item.id, result).subscribe({
					next: _ => {
						this._snackbar.open('Move successful', 'Close', {
							duration: 3000,
							panelClass: ['success-snackbar'],
						});
						this.loadItems();
					},
					error: err => {
						console.error('Move failed:', err);
						this._snackbar.open('Move failed', 'Close', {
							duration: 3000,
							panelClass: ['error-snackbar'],
						});
					},
				});
			}
		});
	}

	openFolderForm(): void {
		const dialogRef = this.dialog.open(FolderFormComponent, {
			data: {
				folder: this.folder,
			},
		});

		dialogRef.afterClosed().subscribe(result => {
			if (result !== undefined) {
				this.foldersService.setCurrentFolder(result);
			}
		});
	}
	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}
}
