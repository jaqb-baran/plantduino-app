import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AlertController } from '@ionic/angular';
import { PlantsPageModule } from './plants.module';
import { PlantsPage } from './plants.page';

describe('PlantsPage', () => {
  let component: PlantsPage;
  let fixture: ComponentFixture<PlantsPage>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlantsPageModule, RouterModule.forRoot([])],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(PlantsPage);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(async () => {
    await fixture.whenStable();
    http.match('/api/device').forEach(request => request.flush([]));
    http.verify();
  });

  it('loads plants and opens and closes their details', () => {
    // given
    const plant = { id: 1, name: 'Fern', sensors: [] };

    // when
    component.ionViewWillEnter();

    // then
    expect(component.loading).toBe(true);

    // when
    http.expectOne('/api/plant').flush([plant]);
    fixture.detectChanges();

    // then
    const tile: HTMLButtonElement = fixture.nativeElement.querySelector('.tile');
    expect(tile.textContent).toContain('Fern');

    // when
    tile.click();
    fixture.detectChanges();

    // then
    expect(component.selectedPlant).toEqual(plant);
    expect(fixture.nativeElement.querySelector('ion-modal').isOpen).toBe(true);

    // when
    fixture.nativeElement.querySelector('ion-modal').dispatchEvent(new CustomEvent('didDismiss'));

    // then
    expect(component.selectedPlant).toBeNull();
  });

  it('shows an error and retries, then shows the empty state', () => {
    // given
    component.loadPlants();

    // when
    http.expectOne('/api/plant').flush('error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('Could not load plants');

    // when
    component.loadPlants();
    http.expectOne('/api/plant').flush([]);
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('No plants yet');
  });

  it('opens the add plant modal and reloads plants after creating one', () => {
    // given
    http.expectNone('/api/plant');

    // when
    fixture.nativeElement.querySelector('ion-header ion-buttons ion-button').click();
    fixture.detectChanges();

    // then
    expect(component.addPlantOpen).toBe(true);

    // when
    component.onPlantCreated();

    // then
    expect(component.addPlantOpen).toBe(false);
    http.expectOne('/api/plant').flush([]);
  });

  it('treats plants without a sensors field as having no sensors', () => {
    // when
    component.loadPlants();
    http.expectOne('/api/plant').flush([{ id: 2, name: 'Cactus' }]);
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('Cactus');
    expect(fixture.nativeElement.textContent).toContain('0 sensors');
  });

  it('asks for confirmation and deletes the plant', async () => {
    // given
    component.loadPlants();
    http.expectOne('/api/plant').flush([{ id: 1, name: 'Fern', sensors: [] }, { id: 2, name: 'Basil', sensors: [] }]);
    fixture.detectChanges();
    const alertController = TestBed.inject(AlertController);
    const createSpy = vi.spyOn(alertController, 'create').mockResolvedValue({ present: async () => undefined } as never);

    // when
    await component.confirmDelete(component.plants[0]);

    // then
    const options = createSpy.mock.calls[0][0] as { message: string; buttons: { role?: string; handler?: () => void }[] };
    expect(options.message).toContain('Fern');
    http.expectNone('/api/plant/1');

    // when
    options.buttons.find(button => button.role === 'destructive')?.handler?.();
    http.expectOne({ method: 'DELETE', url: '/api/plant/1' }).flush(null);
    fixture.detectChanges();

    // then
    expect(component.plants.map(plant => plant.name)).toEqual(['Basil']);
  });
});
