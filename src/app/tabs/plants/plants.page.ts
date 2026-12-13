import { ChangeDetectorRef, Component, inject, OnDestroy } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { Plant } from '../../models/plantduino.models';
import { PlantService } from '../../services/plant.service';

@Component({
  selector: 'app-plants',
  templateUrl: 'plants.page.html',
  styleUrls: ['plants.page.scss'],
  standalone: false,
})
export class PlantsPage implements OnDestroy {
  plants: Plant[] = [];
  selectedPlant: Plant | null = null;
  telemetryPlant: Plant | null = null;
  addPlantOpen = false;
  loading = false;
  error = false;
  private request?: Subscription;
  private readonly plantService = inject(PlantService);
  private readonly alertController = inject(AlertController);
  private readonly changeDetector = inject(ChangeDetectorRef);

  ionViewWillEnter(): void {
    this.loadPlants();
  }

  loadPlants(): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = false;
    this.changeDetector.markForCheck();
    this.request = this.plantService.list().subscribe({
      next: plants => {
        this.plants = plants;
        this.loading = false;
        this.changeDetector.detectChanges();
      },
      error: () => {
        this.error = true;
        this.loading = false;
        this.changeDetector.detectChanges();
      },
    });
  }

  onPlantCreated(): void {
    this.addPlantOpen = false;
    this.loadPlants();
  }

  async confirmDelete(plant: Plant): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Delete plant',
      message: `Are you sure you want to delete "${plant.name}"? This cannot be undone.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive', handler: () => this.deletePlant(plant) },
      ],
    });
    await alert.present();
  }

  private deletePlant(plant: Plant): void {
    this.plantService.delete(plant.id).subscribe({
      next: () => {
        this.plants = this.plants.filter(candidate => candidate.id !== plant.id);
        this.changeDetector.detectChanges();
      },
      error: () => this.showDeleteError(plant),
    });
  }

  private async showDeleteError(plant: Plant): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Could not delete plant',
      message: `"${plant.name}" was not deleted. Please try again.`,
      buttons: ['OK'],
    });
    await alert.present();
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }
}
