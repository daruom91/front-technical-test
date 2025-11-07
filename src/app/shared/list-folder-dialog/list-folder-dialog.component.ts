import { Component, inject, OnInit } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { Folder } from '../../models/Folder';
import { FoldersService } from '../../services/folders.service';
import {
	MatDialogActions,
	MatDialogContent,
	MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
	selector: 'ic-list-folder-dialog',
	imports: [
		MatDialogActions,
		MatDialogContent,
		MatFormFieldModule,
		MatSelectModule,
		MatInputModule,
		FormsModule,
		MatButtonModule,
	],
	templateUrl: './list-folder-dialog.component.html',
	styleUrl: './list-folder-dialog.component.scss',
})
export class ListFolderDialogComponent implements OnInit {
	folders: Folder[] = [];
	readonly foldersService = inject(FoldersService);
	readonly dialogRef = inject(MatDialogRef<ListFolderDialogComponent>);
	folderId: string = '';
	ngOnInit(): void {
		this.foldersService.getItems().subscribe({
			next: res => (this.folders = res.items.filter(item => item.folder)),
			error: err => console.error('Failed to load folders:', err),
		});
	}

	close(): void {
		this.dialogRef.close();
	}

	submit(): void {
		if (!this.folderId) {
			return;
		}
		this.dialogRef.close(this.folderId);
	}
}
