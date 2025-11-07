import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListFolderDialogComponent } from './list-folder-dialog.component';

describe('ListFolderDialogComponent', () => {
  let component: ListFolderDialogComponent;
  let fixture: ComponentFixture<ListFolderDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListFolderDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListFolderDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
