import { AfterViewInit, Component, Input, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
	selector: 'ic-datatable',
	imports: [
		CommonModule,
		MatFormFieldModule,
		MatInputModule,
		MatTableModule,
		MatSortModule,
		MatPaginatorModule,
	],
	templateUrl: './datatable.component.html',
	styleUrl: './datatable.component.scss',
})
export class DatatableComponent<T> implements AfterViewInit {
	private _columns: string[] = [];
	@Input() set columns(value: string[]) {
		this._columns = value || [];
		this.displayedColumns = this._columns;
	}
	get columns(): string[] {
		return this._columns;
	}
	@Input() set data(value: T[]) {
		const next = value || [];
		this.dataSource.data = next;
		if (this._columns.length === 0 && next.length > 0) {
			// Auto-infer columns from first row when none provided
			this._columns = Object.keys(next[0] as any);
			this.displayedColumns = this._columns;
		}
	}
	displayedColumns: string[] = [];
	dataSource: MatTableDataSource<T> = new MatTableDataSource<T>();
	@ViewChild(MatPaginator) paginator!: MatPaginator;
	@ViewChild(MatSort) sort!: MatSort;

	constructor() {}

	ngAfterViewInit() {
		this.dataSource.paginator = this.paginator;
		this.dataSource.sort = this.sort;
	}

	applyFilter(event: Event) {
		const filterValue = (event.target as HTMLInputElement).value;
		this.dataSource.filter = filterValue.trim().toLowerCase();

		if (this.dataSource.paginator) {
			this.dataSource.paginator.firstPage();
		}
	}
}
