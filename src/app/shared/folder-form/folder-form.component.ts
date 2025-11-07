import { Component, inject, OnInit } from '@angular/core';
import {
	FormBuilder,
	FormsModule,
	ReactiveFormsModule,
	Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
	MAT_DIALOG_DATA,
	MatDialogActions,
	MatDialogClose,
	MatDialogContent,
	MatDialogRef,
	MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FoldersService } from '../../services/folders.service';
import { CreateFolderRequest } from '../../models/Folder';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
	selector: 'ic-folder-form',
	imports: [
		MatFormFieldModule,
		MatInputModule,
		FormsModule,
		MatButtonModule,
		MatDialogTitle,
		MatDialogContent,
		MatDialogActions,
		ReactiveFormsModule,
	],
	templateUrl: './folder-form.component.html',
	styleUrl: './folder-form.component.scss',
})
export class FolderFormComponent implements OnInit {
	readonly dialogRef = inject(MatDialogRef<FolderFormComponent>);
	readonly data = inject<any>(MAT_DIALOG_DATA);
	readonly foldersService = inject(FoldersService);
	readonly fb = inject(FormBuilder);
	readonly _snackBar = inject(MatSnackBar);

	readonly route = inject(ActivatedRoute);

	readonly id = this.route.snapshot.paramMap.get('id');
	readonly name = this.route.snapshot.paramMap.get('name');

	readonly folderForm = this.fb.group({
		name: ['', Validators.required],
		folder: true,
	});
	ngOnInit(): void {
		if (this.id) {
			console.log('Folder ID:', this.id);
			console.log('Name:', this.name);
		}
		if (this.data.id) {
			this.folderForm.patchValue(this.data);
		}
		this.folderForm.valueChanges.subscribe(v => console.log(v));
	}
	submitFolder(): void {
		if (this.folderForm.invalid) {
			return;
		}
		if (this.data?.id) {
			this.foldersService
				.updateFolderName(this.data.id, this.folderForm.value.name || '')
				.subscribe({
					next: folder => {
						this._snackBar.open('Folder updated successfully', 'Close', {
							duration: 5000,
							panelClass: ['success-snackbar'],
							horizontalPosition: 'right',
							verticalPosition: 'top',
						});
						this.dialogRef.close(folder);
					},
					error: err => console.error(err),
				});
		} else {
			this.foldersService
				.createFolder(
					this.folderForm.value as CreateFolderRequest,
					this.data?.folder?.id
				)
				.subscribe({
					next: folder => {
						this._snackBar.open('Folder created successfully', 'Close', {
							duration: 5000,
							panelClass: ['success-snackbar'],
							horizontalPosition: 'right',
							verticalPosition: 'top',
						});
						this.dialogRef.close(folder);
					},
					error: err => console.error(err),
				});
		}
	}

	close(): void {
		this.dialogRef.close();
	}
}
