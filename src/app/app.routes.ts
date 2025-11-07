import { Routes } from '@angular/router';

export const routes: Routes = [
	{
		path: 'folders',
		loadComponent: () =>
			import('./manage-folders/manage-folders.component').then(
				mod => mod.ManageFoldersComponent
			),
	},
	{
		path: 'folders/:id/:name',
		loadComponent: () =>
			import('./manage-folders/folder-detail/folder-detail.component').then(
				mod => mod.FolderDetailComponent
			),
	},
	{
		path: '**',
		redirectTo: 'folders',
	},
];
