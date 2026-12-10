import { ChangeDetectorRef, Component, inject, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { Board } from '../../models/plantduino.models';
import { BoardService } from '../../services/board.service';

@Component({
  selector: 'app-boards',
  templateUrl: 'boards.page.html',
  styleUrls: ['boards.page.scss'],
  standalone: false,
})
export class BoardsPage implements OnDestroy {
  boards: Board[] = [];
  selectedBoard: Board | null = null;
  loading = false;
  error = false;
  private request?: Subscription;
  private readonly boardService = inject(BoardService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  ionViewWillEnter(): void {
    this.loadBoards();
  }

  loadBoards(): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = false;
    this.changeDetector.markForCheck();
    this.request = this.boardService.list().subscribe({
      next: boards => {
        this.boards = boards;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = true;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }
}
