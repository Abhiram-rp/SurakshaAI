import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuadrantDiagram } from './quadrant-diagram';

describe('QuadrantDiagram', () => {
  let component: QuadrantDiagram;
  let fixture: ComponentFixture<QuadrantDiagram>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuadrantDiagram],
    }).compileComponents();

    fixture = TestBed.createComponent(QuadrantDiagram);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
