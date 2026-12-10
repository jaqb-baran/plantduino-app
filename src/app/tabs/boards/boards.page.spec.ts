import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { BoardsPageModule } from './boards.module';
import { BoardsPage } from './boards.page';

describe('BoardsPage', () => {
  let component: BoardsPage;
  let fixture: ComponentFixture<BoardsPage>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoardsPageModule, RouterModule.forRoot([])],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(BoardsPage);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('loads boards and opens and closes their details', () => {
    // given
    const board = { id: 2, deviceKey: 'board-1', sensors: [] };

    // when
    component.ionViewWillEnter();

    // then
    expect(component.loading).toBe(true);

    // when
    http.expectOne('/api/device').flush([board]);
    fixture.detectChanges();

    // then
    const tile: HTMLButtonElement = fixture.nativeElement.querySelector('.tile');
    expect(tile.textContent).toContain('board-1');

    // when
    tile.click();
    fixture.detectChanges();

    // then
    expect(component.selectedBoard).toEqual(board);
    expect(fixture.nativeElement.querySelector('ion-modal').isOpen).toBe(true);

    // when
    fixture.nativeElement.querySelector('ion-modal').dispatchEvent(new CustomEvent('didDismiss'));

    // then
    expect(component.selectedBoard).toBeNull();
  });

  it('shows an error and retries, then shows the empty state', () => {
    // given
    component.loadBoards();

    // when
    http.expectOne('/api/device').flush('error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('Could not load boards');

    // when
    component.loadBoards();
    http.expectOne('/api/device').flush([]);
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('No boards yet');
  });
});
