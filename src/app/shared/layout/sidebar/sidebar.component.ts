import {
	Component,
	inject,
	OnChanges,
	OnDestroy,
	OnInit,
	SimpleChanges,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { FolderFormComponent } from '../../folder-form/folder-form.component';
import { FoldersService } from '../../../services/folders.service';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Folder } from '../../../models/Folder';

@Component({
	selector: 'ic-sidebar',
	imports: [MatButtonModule],
	templateUrl: './sidebar.component.html',
	styleUrl: './sidebar.component.scss',
})
export class SidebarComponent implements OnInit, OnDestroy {
	readonly dialog = inject(MatDialog);
	readonly foldersService = inject(FoldersService);
	readonly route = inject(ActivatedRoute);
	readonly name = this.route.snapshot.paramMap.get('name');
	folder: Folder | null = null;
	private destroy$ = new Subject<void>();

	constructor() {
		const currentFolder = localStorage.getItem('currentFolder');
		if (currentFolder) {
			this.folder = JSON.parse(currentFolder);
		}
	}
	ngOnInit(): void {
		this.foldersService.selectedFolder$
			.pipe(takeUntil(this.destroy$))
			.subscribe(folder => {
				if (folder) {
					this.folder = folder;
				}
			});

		// Log on route param changes
		this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
			console.log('[Sidebar] Route params changed:', params);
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
