import { TestBed } from '@angular/core/testing';

import { AppComponent } from './app.component';
import { AppModule } from './app.module';

describe('AppComponent', () => {

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppModule],
    }).compileComponents();
  });

  it('should create the app', () => {
    // given
    const fixture = TestBed.createComponent(AppComponent);

    // then
    expect(fixture.componentInstance).toBeTruthy();
  });

});
