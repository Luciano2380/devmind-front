import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageApp } from './page-app';

describe('PageApp', () => {
  let component: PageApp;
  let fixture: ComponentFixture<PageApp>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageApp],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PageApp);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
