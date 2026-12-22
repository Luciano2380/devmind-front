import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MenuApp } from './menu-app';

describe('MenuApp', () => {
  let component: MenuApp;
  let fixture: ComponentFixture<MenuApp>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuApp],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuApp);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
