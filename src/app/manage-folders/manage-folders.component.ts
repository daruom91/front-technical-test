import { DatatableComponent } from '../shared/datatable/datatable.component';
import { FoldersService } from '../services/folders.service';
import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Folder } from '../models/Folder';
import { MatTableDataSource } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ApproveDialogComponent } from '../shared/approve-dialog/approve-dialog.component';
import { FolderFormComponent } from '../shared/folder-form/folder-form.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
	selector: 'ic-manage-folders',
	imports: [
		// DatatableComponent,
		CommonModule,
		MatFormFieldModule,
		MatInputModule,
		MatTableModule,
		MatSortModule,
		MatPaginatorModule,
		MatIconModule,
		MatButtonModule,
		MatMenuModule,
		MatProgressSpinnerModule,
	],
	templateUrl: './manage-folders.component.html',
	styleUrl: './manage-folders.component.scss',
})
export class ManageFoldersComponent implements OnInit, OnDestroy {
	@ViewChild(MatPaginator) paginator!: MatPaginator;
	@ViewChild(MatSort) sort!: MatSort;

	folders: Folder[] = [];
	readonly foldersService = inject(FoldersService);
	readonly router = inject(Router);

	readonly columns: string[] = ['folder', 'name', 'creation'];

	readonly displayedColumns: string[] = [...this.columns, 'actions'];
	readonly dataSource = new MatTableDataSource<Folder>();

	readonly dialog = inject(MatDialog);

	loading = false;
	private destroy$ = new Subject<void>();
	ngOnInit(): void {
		this.getFolders();

		this.foldersService.currentFolder$
			.pipe(takeUntil(this.destroy$))
			.subscribe(folder => {
				if (folder) {
					this.getFolders();
				}
			});
	}

	getFolders() {
		this.loading = true;
		this.foldersService.getItems().subscribe({
			next: data => {
				this.folders = data.items;
				this.dataSource.data = this.folders;
			},
			error: err => console.error(err),
			complete: () => (this.loading = false),
		});
	}
	applyFilter(event: Event) {
		const filterValue = (event.target as HTMLInputElement).value;
		this.dataSource.filter = filterValue.trim().toLowerCase();

		if (this.dataSource.paginator) {
			this.dataSource.paginator.firstPage();
		}
	}

	ngAfterViewInit() {
		this.dataSource.paginator = this.paginator;
		this.dataSource.sort = this.sort;
	}

	openFolder(folder: Folder) {
		this.foldersService.setSelectedFolder(folder);
		localStorage.setItem('currentFolder', JSON.stringify(folder));
		this.router.navigate(['/folders', folder.id, folder.name]);
	}

	editFolder(folder: Folder) {
		const dialogRef = this.dialog.open(FolderFormComponent, {
			data: folder,
		});

		dialogRef.afterClosed().subscribe(result => {
			if (result !== undefined) {
				this.getFolders();
			}
		});
	}

	deleteFolder(item: Folder): void {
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
					next: _ => this.getFolders(),
					error: err => console.error('Delete failed:', err),
				});
			}
		});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}
}
