import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, RouterModule } from '@angular/router';

import { TabsPageModule } from './tabs.module';
import { TabsPage } from './tabs.page';

describe('TabsPage', () => {
  let component: TabsPage;
  let fixture: ComponentFixture<TabsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabsPageModule, RouterModule.forRoot([])],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('uses the named plant and board routes and defaults to plants', () => {
    // given
    // component and routes are set up by the beforeEach blocks above

    // then - the tab bar links to the named routes
    expect(component).toBeTruthy();
    const buttons: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('ion-tab-button');
    expect(Array.from(buttons, button => button.getAttribute('href'))).toEqual([
      '/tabs/plants',
      '/tabs/boards',
    ]);

    // then - the router configuration redirects to plants by default
    const routes = TestBed.inject(Router).config;
    const tabsRoute = routes.find(route => route.path === 'tabs');
    expect(tabsRoute?.children?.map(route => route.path)).toEqual(['plants', 'boards', '']);
    expect(tabsRoute?.children?.find(route => route.path === '')?.redirectTo).toBe('/tabs/plants');
    expect(routes.find(route => route.path === '')?.redirectTo).toBe('/tabs/plants');
  });
});
